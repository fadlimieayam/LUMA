"""Klien LLM untuk LUMA via Groq Free API (OpenAI-compatible SDK).

Mendukung mode lokal maupun produksi cloud (Vercel/Render) melalui environment variables:
- Primary: `LLM_BASE_URL` / `OPENAI_BASE_URL` (default `https://api.groq.com/openai/v1`),
  `LLM_API_KEY` / `OPENAI_API_KEY`, `LLM_MODEL` (default `qwen/qwen3.8-27b`)
- Backup (opsional provider terpisah di cloud): `LLM_BACKUP_BASE_URL`,
  `LLM_BACKUP_API_KEY`, `LLM_BACKUP_MODEL` (default `openai/gpt-oss-120b`)
- Timeout & hemat token: `LLM_TIMEOUT_SEC` (default 15 detik),
  `LLM_MAX_OUTPUT_TOKENS` (default 700 token)
"""

import asyncio
import logging
import os
import time
from pathlib import Path

from dotenv import load_dotenv
from openai import (
    APIConnectionError,
    APITimeoutError,
    AsyncOpenAI,
    InternalServerError,
    OpenAI,
    RateLimitError,
)

# Logging: jaga log produksi tetap bersih (hanya warning/error penting)
logger = logging.getLogger(__name__)
if os.getenv("LLM_DEBUG_LOGS", "0").strip() not in ("1", "true", "TRUE"):
    for _noisy in ("httpx", "httpx2", "httpcore", "openai"):
        logging.getLogger(_noisy).setLevel(logging.WARNING)

# Load .env lokal jika ada; env var sistem/Render selalu diprioritaskan (override=False)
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

LLM_TIMEOUT_SEC = float(os.getenv("LLM_TIMEOUT_SEC", "15"))
LLM_MAX_OUTPUT_TOKENS = int(os.getenv("LLM_MAX_OUTPUT_TOKENS", "700"))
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

# Client backup terpisah jika cloud memakai provider cadangan berbeda (mis. Groq/OpenRouter)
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
    TimeoutError,
)


def has_backup_provider() -> bool:
    """True jika ada model atau endpoint cadangan yang berbeda dari primary."""
    return bool(
        BACKUP_MODEL
        and (BACKUP_MODEL != MODEL or BACKUP_BASE_URL != BASE_URL)
    )


def get_llm_config_summary() -> dict[str, object]:
    """Ringkasan konfigurasi LLM aman (tanpa API key) untuk diagnosa cloud/lokal."""
    is_local = "localhost" in BASE_URL or "127.0.0.1" in BASE_URL
    return {
        "mode": "local" if is_local else "cloud",
        "primary_base_url": BASE_URL,
        "primary_model": MODEL,
        "backup_base_url": BACKUP_BASE_URL,
        "backup_model": BACKUP_MODEL,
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
) -> str:
    """Mengirim permintaan sinkron ke model tertentu."""
    target_client = backup_client if use_backup_client else client
    response = target_client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        temperature=LLM_TEMPERATURE,
        max_tokens=LLM_MAX_OUTPUT_TOKENS,
    )

    return response.choices[0].message.content or ""


async def _request_model_async(
    prompt: str,
    system_prompt: str,
    model: str,
    *,
    use_backup_client: bool = False,
) -> str:
    """Mengirim permintaan asinkron ke model tertentu."""
    target_client = backup_async_client if use_backup_client else async_client
    response = await target_client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        temperature=LLM_TEMPERATURE,
        max_tokens=LLM_MAX_OUTPUT_TOKENS,
    )

    return response.choices[0].message.content or ""


def call_llm(
    prompt: str,
    system_prompt: str = "You are an AI assistant.",
) -> str:
    """Memanggil model utama dan otomatis beralih ke backup jika limit/lambat (>15s)."""
    t0 = time.perf_counter()
    try:
        logger.debug("Menggunakan model utama: %s", MODEL)
        return _request_model(prompt, system_prompt, MODEL)

    except _FALLBACK_EXCEPTIONS as error:
        elapsed = round(time.perf_counter() - t0, 2)
        logger.warning(
            "Model utama gagal (%s setelah %.2fs). Beralih ke backup: %s",
            type(error).__name__,
            elapsed,
            BACKUP_MODEL,
        )

        if not has_backup_provider():
            raise

        return _request_model(
            prompt,
            system_prompt,
            BACKUP_MODEL,
            use_backup_client=True,
        )


async def call_llm_async(
    prompt: str,
    system_prompt: str = "You are an AI assistant.",
    max_rate_retries: int = 2,
    timeout_sec: float | None = None,
) -> tuple[str, str]:
    """Memanggil model secara async dengan guard timeout (>15s), retry 429, & fallback.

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
                wait_sec = 2.0 * (attempt + 1)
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
                "Model utama gagal/lambat (%s setelah %.2fs, batas %.1fs). Beralih ke backup: %s",
                type(error).__name__,
                elapsed,
                effective_timeout,
                BACKUP_MODEL,
            )
            break

    if has_backup_provider():
        logger.warning(
            "Beralih ke backup model: %s (sebab: %s)",
            BACKUP_MODEL,
            type(last_error).__name__ if last_error else "unknown",
        )
        content = await asyncio.wait_for(
            _request_model_async(
                prompt,
                system_prompt,
                BACKUP_MODEL,
                use_backup_client=True,
            ),
            timeout=effective_timeout,
        )
        return content, BACKUP_MODEL

    raise last_error or RuntimeError("Gagal memanggil LLM.")
