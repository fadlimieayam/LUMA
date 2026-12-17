import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import (
    APIConnectionError,
    APITimeoutError,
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
    "gemini/gemini-3.7-flash"
)

if not API_KEY:
    raise ValueError("OPENAI_API_KEY tidak ditemukan!")

if not BASE_URL:
    raise ValueError("OPENAI_BASE_URL tidak ditemukan!")

if not MODEL:
    raise ValueError("LLM_MODEL tidak ditemukan!")

# max_retries=0 agar fallback dikontrol oleh aplikasi LUMA
client = OpenAI(
    base_url=BASE_URL,
    api_key=API_KEY,
    timeout=60,
    max_retries=0
)


def _request_model(prompt, system_prompt, model):
    """Mengirim permintaan ke model tertentu."""
    response = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2
    )

    return response.choices[0].message.content


def call_llm(
    prompt: str,
    system_prompt: str = "You are an AI assistant."
):
    """Memanggil model utama dan beralih ke backup jika terjadi gangguan."""

    try:
        logger.info("Menggunakan model utama: %s", MODEL)

        return _request_model(
            prompt,
            system_prompt,
            MODEL
        )

    except (
        RateLimitError,
        APITimeoutError,
        APIConnectionError,
        InternalServerError,
    ) as error:

        logger.warning(
            "Model utama gagal (%s). Beralih ke backup: %s",
            type(error).__name__,
            BACKUP_MODEL
        )

        if BACKUP_MODEL == MODEL:
            raise

        return _request_model(
            prompt,
            system_prompt,
            BACKUP_MODEL
        )
