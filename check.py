
import os
from dotenv import dotenv_values
from openai import OpenAI

env = dotenv_values(".env")

key = env.get("OPENAI_API_KEY")
base_url = env.get("OPENAI_BASE_URL")

print("Key tersedia:", bool(key))
print("Panjang key:", len(key or ""))
print("Base URL:", base_url)

client = OpenAI(
    base_url=base_url,
    api_key=key,
    timeout=30
)

try:
    models = client.models.list()
    print("\nSDK berhasil autentikasi!")
    print("Jumlah model:", len(models.data))
except Exception as e:
    print("\nSDK gagal:")
    print(type(e).__name__, e)
