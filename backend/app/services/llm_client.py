"""Klien LLM untuk LUMA via Groq Free API (OpenAI-compatible SDK).

Mendukung mode lokal maupun produksi cloud (Vercel/Render) melalui environment variables:
- Primary: `LLM_BASE_URL` / `OPENAI_BASE_URL` (default `https://api.groq.com/openai/v1`),
  `LLM_API_KEY` / `OPENAI_API_KEY`, `LLM_MODEL` (default `qwen/qwen3.8-27b`)
- Multi-model fallback chain: `LLM_BACKUP_MODEL` (default `openai/gpt-oss-120b`)
  + `LLM_FALLBACK_MODELS` (comma-separated, default `openai/gpt-oss-20b`),
  serta opsional provider terpisah `LLM_BACKUP_BASE_URL` & `LLM_BACKUP_API_KEY`.
- Timeout & JSON safety: `LLM_TIMEOUT_SEC` (default 15 detik),
  `LLM_MAX_OUTPUT_TOKENS` (default 1200 token), `response_format={"type": "json_object"}`.
"""

import asyncio
import logging
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from openai import (
    APIConnectionError,
    APIStatusError,
    APITimeoutError,
    AsyncOpenAI,
    BadRequestError,
    InternalServerError,
    OpenAI,
    RateLimitError,
)

# Logging: jaga log produksi tetap bersih (hanya warning/error penting)
logger = logging.getLogger(__name__)
if os.getenv("LLM_DEBUG_LOGS", "0").strip() not in ("1", "true", "TRUE"):
    for _noisy in ("httpx", "httpx2", "httpcore", "openai"):
        logging.getLogger(_noisy).setLevel(logging.WARNING)

# Load .env lokal jika ada; env var sistem/Vercel/Render selalu diprioritaskan (override=False)
ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
if ENV_PATH.exists():
    load_dotenv(dotenv_path=ENV_PATH, override=False)

BASE_URL = (
    os.getenv("LLM_BASE_URL")
    or os.getenv("OPENAI_BASE_URL")
    or "https://api.groq.com/openai/v1"
).strip()
API_KEY = (
    os.getenv("LLM_API_KEY")
    or os.getenv("OPENAI_API_KEY")
    or ""
).strip()
MODEL = (os.getenv("LLM_MODEL") or "qwen/qwen3.8-27b").strip()

BACKUP_BASE_URL = (os.getenv("LLM_BACKUP_BASE_URL") or BASE_URL).strip()
BACKUP_API_KEY = (os.getenv("LLM_BACKUP_API_KEY") or API_KEY).strip()
BACKUP_MODEL = (
    os.getenv("LLM_BACKUP_MODEL")
    or "openai/gpt-oss-120b"
).strip()
EXTRA_FALLBACK_MODELS = [
    m.strip()
    for m in os.getenv("LLM_FALLBACK_MODELS", "openai/gpt-oss-20b").split(",")
    if m.strip()
]

LLM_TIMEOUT_SEC = float(os.getenv("LLM_TIMEOUT_SEC", "15"))
LLM_MAX_OUTPUT_TOKENS = int(os.getenv("LLM_MAX_OUTPUT_TOKENS", "1200"))
LLM_TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.1"))

if not API_KEY:
    raise ValueError("OPENAI_API_KEY atau LLM_API_KEY tidak ditemukan!")

# max_retries=0 agar fallback & rate-limit retry dikontrol langsung oleh LUMA
client = OpenAI(
    base_url=BASE_URL,
    api_key=API_KEY,
    timeout=LLM_TIMEOUT_SEC,
    max_retries=0,
)

async_client = AsyncOpenAI(
    base_url=BASE_URL,
    api_key=API_KEY,
    timeout=LLM_TIMEOUT_SEC,
    max_retries=0,
)

# Client backup terpisah jika cloud memakai provider cadangan berbeda
if BACKUP_BASE_URL != BASE_URL or BACKUP_API_KEY != API_KEY:
    backup_client = OpenAI(
        base_url=BACKUP_BASE_URL,
        api_key=BACKUP_API_KEY or API_KEY,
        timeout=LLM_TIMEOUT_SEC,
        max_retries=0,
    )
    backup_async_client = AsyncOpenAI(
        base_url=BACKUP_BASE_URL,
        api_key=BACKUP_API_KEY or API_KEY,
        timeout=LLM_TIMEOUT_SEC,
        max_retries=0,
    )
else:
    backup_client = client
    backup_async_client = async_client

_FALLBACK_EXCEPTIONS = (
    RateLimitError,
    APITimeoutError,
    APIConnectionError,
    InternalServerError,
    APIStatusError,
    TimeoutError,
    ValueError,
)


def get_fallback_models() -> list[str]:
    """Mengembalikan daftar berurutan model cadangan (unik, tidak duplikat)."""
    models: list[str] = []
    for m in [BACKUP_MODEL, *EXTRA_FALLBACK_MODELS]:
        if m and m not in models and (m != MODEL or BACKUP_BASE_URL != BASE_URL):
            models.append(m)
    return models


def has_backup_provider() -> bool:
    """True jika ada minimal satu model atau endpoint cadangan."""
    return len(get_fallback_models()) > 0


def get_llm_config_summary() -> dict[str, object]:
    """Ringkasan konfigurasi LLM aman (tanpa API key) untuk diagnosa cloud/lokal."""
    is_local = "localhost" in BASE_URL or "127.0.0.1" in BASE_URL
    return {
        "mode": "local" if is_local else "cloud",
        "primary_base_url": BASE_URL,
        "primary_model": MODEL,
        "backup_base_url": BACKUP_BASE_URL,
        "backup_model": BACKUP_MODEL,
        "fallback_models": get_fallback_models(),
        "separate_backup_provider": BACKUP_BASE_URL != BASE_URL,
        "timeout_sec": LLM_TIMEOUT_SEC,
        "max_output_tokens": LLM_MAX_OUTPUT_TOKENS,
        "temperature": LLM_TEMPERATURE,
    }


def _request_model(
    prompt: str,
    system_prompt: str,
    model: str,
    *,
    use_backup_client: bool = False,
    json_mode: bool = True,
) -> str:
    """Mengirim permintaan sinkron ke model tertentu (dengan JSON mode otomatis)."""
    target_client = backup_client if use_backup_client else client
    kwargs: dict[str, object] = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        "temperature": LLM_TEMPERATURE,
        "max_tokens": LLM_MAX_OUTPUT_TOKENS,
    }
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}

    try:
        response = target_client.chat.completions.create(**kwargs)
    except BadRequestError as err:
        # Jika model tertentu tidak mendukung response_format=json_object, ulangi tanpa json_object
        if json_mode and "response_format" in str(err).lower():
            kwargs.pop("response_format", None)
            response = target_client.chat.completions.create(**kwargs)
        else:
            raise

    content = (response.choices[0].message.content or "").strip()
    if not content:
        raise ValueError(f"Model {model} mengembalikan respons kosong.")
    return content


async def _request_model_async(
    prompt: str,
    system_prompt: str,
    model: str,
    *,
    use_backup_client: bool = False,
    json_mode: bool = True,
) -> str:
    """Mengirim permintaan asinkron ke model tertentu (dengan JSON mode otomatis)."""
    target_client = backup_async_client if use_backup_client else async_client
    kwargs: dict[str, object] = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        "temperature": LLM_TEMPERATURE,
        "max_tokens": LLM_MAX_OUTPUT_TOKENS,
    }
    if json_mode:
        kwargs["response_format"] = {"type": "json_object"}

    try:
        response = await target_client.chat.completions.create(**kwargs)
    except BadRequestError as err:
        if json_mode and "response_format" in str(err).lower():
            kwargs.pop("response_format", None)
            response = await target_client.chat.completions.create(**kwargs)
        else:
            raise

    content = (response.choices[0].message.content or "").strip()
    if not content:
        raise ValueError(f"Model {model} mengembalikan respons kosong.")
    return content


def call_llm(
    prompt: str,
    system_prompt: str = "You are an AI assistant.",
) -> str:
    """Memanggil model utama dan otomatis berpindah ke rantai model cadangan bila limit/error."""
    t0 = time.perf_counter()
    last_error: Exception | None = None

    try:
        logger.debug("Menggunakan model utama: %s", MODEL)
        return _request_model(prompt, system_prompt, MODEL)
    except _FALLBACK_EXCEPTIONS as error:
        last_error = error
        elapsed = round(time.perf_counter() - t0, 2)
        logger.warning(
            "Model utama %s gagal (%s setelah %.2fs). Mencoba model cadangan...",
            MODEL,
            type(error).__name__,
            elapsed,
        )

    for fb_model in get_fallback_models():
        try:
            logger.warning("Beralih ke model cadangan: %s", fb_model)
            return _request_model(
                prompt,
                system_prompt,
                fb_model,
                use_backup_client=True,
            )
        except _FALLBACK_EXCEPTIONS as fb_err:
            last_error = fb_err
            logger.warning(
                "Model cadangan %s juga gagal (%s). Lanjut ke model berikutnya...",
                fb_model,
                type(fb_err).__name__,
            )

    raise last_error or RuntimeError("Semua model LLM gagal merespons.")


async def call_llm_async(
    prompt: str,
    system_prompt: str = "You are an AI assistant.",
    max_rate_retries: int = 1,
    timeout_sec: float | None = None,
) -> tuple[str, str]:
    """Memanggil model secara async dengan guard timeout (>15s), retry 429, & rantai fallback.

    Mengembalikan tuple: (content, model_used).
    """
    effective_timeout = LLM_TIMEOUT_SEC if timeout_sec is None else timeout_sec
    last_error: Exception | None = None

    for attempt in range(max_rate_retries + 1):
        t0 = time.perf_counter()
        try:
            logger.debug("Async call menggunakan model utama: %s", MODEL)
            content = await asyncio.wait_for(
                _request_model_async(prompt, system_prompt, MODEL),
                timeout=effective_timeout,
            )
            return content, MODEL
        except RateLimitError as error:
            last_error = error
            if attempt < max_rate_retries:
                wait_sec = 1.5 * (attempt + 1)
                logger.warning(
                    "Rate limit pada model utama %s (attempt %d), tunggu %.1fs",
                    MODEL, attempt + 1, wait_sec,
                )
                await asyncio.sleep(wait_sec)
                continue
            break
        except _FALLBACK_EXCEPTIONS as error:
            last_error = error
            elapsed = round(time.perf_counter() - t0, 2)
            logger.warning(
                "Model utama %s gagal/lambat (%s setelah %.2fs, batas %.1fs). Beralih ke cadangan...",
                MODEL,
                type(error).__name__,
                elapsed,
                effective_timeout,
            )
            break

    for fb_model in get_fallback_models():
        try:
            logger.warning(
                "Beralih ke backup model: %s (sebab: %s)",
                fb_model,
                type(last_error).__name__ if last_error else "unknown",
            )
            content = await asyncio.wait_for(
                _request_model_async(
                    prompt,
                    system_prompt,
                    fb_model,
                    use_backup_client=True,
                ),
                timeout=effective_timeout,
            )
            return content, fb_model
        except _FALLBACK_EXCEPTIONS as fb_err:
            last_error = fb_err
            logger.warning(
                "Backup model %s juga gagal (%s).",
                fb_model,
                type(fb_err).__name__,
            )

    raise last_error or RuntimeError("Gagal memanggil LLM.")
