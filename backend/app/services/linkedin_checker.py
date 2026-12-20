"""Verifikasi URL profil LinkedIn dengan fallback aman (tidak crash pada 403/999)."""

from urllib.parse import urlparse

import httpx


def verify_linkedin_url(url: str | None) -> dict:
    """Memeriksa format dan keterjangkauan URL profil LinkedIn kandidat."""
    if not url or not str(url).strip():
        return {
            "valid": False,
            "status": "NOT_PROVIDED",
            "message": "URL LinkedIn tidak tersedia",
        }

    cleaned = str(url).strip()
    try:
        parsed = urlparse(cleaned)
    except ValueError:
        return {
            "valid": False,
            "status": "INVALID_URL",
            "message": "Format URL LinkedIn tidak valid",
        }

    if (
        parsed.scheme != "https"
        or parsed.hostname not in ("linkedin.com", "www.linkedin.com")
        or not parsed.path.startswith("/in/")
        or len(parsed.path.strip("/").split("/")) < 2
    ):
        return {
            "valid": False,
            "status": "INVALID_URL",
            "message": "Format URL LinkedIn tidak valid",
        }

    try:
        with httpx.Client(
            timeout=10,
            follow_redirects=False,
        ) as client:
            response = client.get(
                cleaned,
                headers={"User-Agent": "Mozilla/5.0"},
            )

        if response.status_code == 200:
            return {
                "valid": True,
                "status": "ACCESSIBLE",
                "message": "URL dapat diakses",
            }

        return {
            "valid": None,
            "status": "UNVERIFIED",
            "message": f"LinkedIn memberikan HTTP {response.status_code}",
        }

    except httpx.HTTPError:
        return {
            "valid": None,
            "status": "UNVERIFIED",
            "message": "Tidak dapat memverifikasi URL",
        }
