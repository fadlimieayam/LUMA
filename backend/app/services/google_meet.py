import os
from pathlib import Path
import httpx
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parents[3] / ".env"
load_dotenv(dotenv_path=ENV_PATH)

GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_MEET_SPACES_URL = "https://meet.googleapis.com/v2/spaces"


class GoogleMeetError(Exception):
    """Error saat autentikasi atau pembuatan ruang Google Meet."""


async def get_google_access_token() -> str:
    """
    Menukar GOOGLE_REFRESH_TOKEN menjadi access_token segar via Google OAuth2 Token endpoint.
    """
    client_id = os.getenv("GOOGLE_CLIENT_ID", "").strip()
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET", "").strip()
    refresh_token = os.getenv("GOOGLE_REFRESH_TOKEN", "").strip()

    if not client_id or not client_secret or not refresh_token or refresh_token == "your_google_refresh_token":
        raise GoogleMeetError(
            "Kredensial Google Meet (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN) "
            "belum lengkap di .env"
        )

    payload = {
        "client_id": client_id,
        "client_secret": client_secret,
        "refresh_token": refresh_token,
        "grant_type": "refresh_token",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(GOOGLE_TOKEN_URL, data=payload)
        if resp.status_code != 200:
            raise GoogleMeetError(
                f"Gagal refresh Google access token ({resp.status_code}): {resp.text}"
            )
        data = resp.json()
        access_token = data.get("access_token")
        if not access_token:
            raise GoogleMeetError("Response OAuth Google tidak berisi access_token.")
        return access_token


async def create_google_meet_space() -> dict:
    """
    Memanggil Google Meet REST API (POST /v2/spaces) untuk membuat ruang rapat
    dan mengembalikan link `https://meet.google.com/...` yang unik.
    """
    access_token = await get_google_access_token()

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(GOOGLE_MEET_SPACES_URL, json={}, headers=headers)
        if resp.status_code not in (200, 201):
            raise GoogleMeetError(
                f"Gagal membuat Google Meet space ({resp.status_code}): {resp.text}"
            )
        data = resp.json()
        meet_link = data.get("meetingUri")
        if not meet_link:
            raise GoogleMeetError(f"Google Meet API tidak mengembalikan meetingUri: {data}")

        return {
            "meet_link": meet_link,
            "space_name": data.get("name"),
            "meeting_code": data.get("meetingCode"),
        }
