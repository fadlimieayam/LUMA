
import os
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

# Ambil .env dari root project LUMA
ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

BASE_URL = os.getenv("OPENAI_BASE_URL")
API_KEY = os.getenv("OPENAI_API_KEY")
MODEL = os.getenv("LLM_MODEL")

if not API_KEY:
    raise ValueError("OPENAI_API_KEY tidak ditemukan!")

if not BASE_URL:
    raise ValueError("OPENAI_BASE_URL tidak ditemukan!")

if not MODEL:
    raise ValueError("LLM_MODEL tidak ditemukan!")

client = OpenAI(
    base_url=BASE_URL,
    api_key=API_KEY,
    timeout=60
)


def call_llm(
    prompt: str,
    system_prompt: str = "You are an AI assistant."
):
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2
    )

    return response.choices[0].message.content
