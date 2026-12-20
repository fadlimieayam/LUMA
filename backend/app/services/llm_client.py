"""Klien LLM untuk LUMA via gateway 9router (OpenAI-compatible API).

Mendukung pemanggilan sinkron (`call_llm`) dan asinkron (`call_llm_async`)
dengan timeout terukur, retry backoff HTTP 429, serta auto-fallback ke
`LLM_BACKUP_MODEL` agar proses evaluasi tetap stabil saat salah satu model limit.
"""

import asyncio
import logging
import os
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

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load .env dari root project LUMA
ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

BASE_URL = os.getenv("OPENAI_BASE_URL")
API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("LLM_MODEL")
BACKUP_MODEL = os.getenv(
    "LLM_BACKUP_MODEL",
    "gemini/gemini-3.7-flash",
)
LLM_TIMEOUT_SEC = float(os.getenv("LLM_TIMEOUT_SEC", "15"))

if not API_KEY:
    raise ValueError("OPENAI_API_KEY tidak ditemukan!")

if not BASE_URL:
    raise ValueError("OPENAI_BASE_URL tidak ditemukan!")

if not MODEL:
    raise ValueError("LLM_MODEL tidak ditemukan!")

# max_retries=0 agar fallback & rate-limit retry dikontrol oleh aplikasi LUMA
client = OpenAI(
    base_url=BASE_URL,
    api_key=API_KEY,
    timeout=LLM_TIMEOUT_SEC,
    max_retries=0,
)

# Async client untuk evaluasi paralel 15 CV (Semaphore diatur di orchestrator)
async_client = AsyncOpenAI(
    base_url=BASE_URL,
    api_key=API_KEY,
    timeout=LLM_TIMEOUT_SEC,
    max_retries=0,
)

_FALLBACK_EXCEPTIONS = (
    RateLimitError,
    APITimeoutError,
    APIConnectionError,
    InternalServerError,
)


def _request_model(prompt: str, system_prompt: str, model: str) -> str:
    """Mengirim permintaan sinkron ke model tertentu."""
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
    )

    return response.choices[0].message.content or ""


async def _request_model_async(prompt: str, system_prompt: str, model: str) -> str:
    """Mengirim permintaan asinkron ke model tertentu."""
    response = await async_client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
    )

    return response.choices[0].message.content or ""


def call_llm(
    prompt: str,
    system_prompt: str = "You are an AI assistant.",
) -> str:
    """Memanggil model utama dan beralih ke backup jika terjadi gangguan."""
    try:
        logger.info("Menggunakan model utama: %s", MODEL)
        return _request_model(prompt, system_prompt, MODEL)

    except _FALLBACK_EXCEPTIONS as error:
        logger.warning(
            "Model utama gagal (%s). Beralih ke backup: %s",
            type(error).__name__,
            BACKUP_MODEL,
        )

        if BACKUP_MODEL == MODEL:
            raise

        return _request_model(prompt, system_prompt, BACKUP_MODEL)


async def call_llm_async(
    prompt: str,
    system_prompt: str = "You are an AI assistant.",
    max_rate_retries: int = 2,
) -> tuple[str, str]:
    """Memanggil model secara async dengan retry backoff 429 & fallback otomatis.

    Mengembalikan tuple: (content, model_used).
    """
    last_error: Exception | None = None

    for attempt in range(max_rate_retries + 1):
        try:
            logger.info("Async call menggunakan model utama: %s", MODEL)
            content = await _request_model_async(prompt, system_prompt, MODEL)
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
            logger.warning(
                "Model utama gagal (%s). Beralih ke backup: %s",
                type(error).__name__,
                BACKUP_MODEL,
            )
            break

    if BACKUP_MODEL and BACKUP_MODEL != MODEL:
        logger.warning(
            "Beralih ke backup model: %s (sebab: %s)",
            BACKUP_MODEL,
            type(last_error).__name__ if last_error else "unknown",
        )
        content = await _request_model_async(prompt, system_prompt, BACKUP_MODEL)
        return content, BACKUP_MODEL

    raise last_error or RuntimeError("Gagal memanggil LLM.")
