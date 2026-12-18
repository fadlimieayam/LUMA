
import httpx
from urllib.parse import urlparse


def verify_linkedin_url(url: str | None) -> dict:
    if not url:
        return {
            "valid": False,
            "status": "NOT_PROVIDED",
            "message": "URL LinkedIn tidak tersedia"
        }

    parsed = urlparse(url.strip())

    if (
        parsed.scheme != "https"
        or parsed.hostname not in ("linkedin.com", "www.linkedin.com")
        or not parsed.path.startswith("/in/")
    ):
        return {
            "valid": False,
            "status": "INVALID_URL",
            "message": "Format URL LinkedIn tidak valid"
        }

    try:
        with httpx.Client(
            timeout=10,
            follow_redirects=False
        ) as client:
            response = client.get(
                url,
                headers={"User-Agent": "Mozilla/5.0"}
            )

        if response.status_code == 200:
            return {
                "valid": True,
                "status": "ACCESSIBLE",
                "message": "URL dapat diakses"
            }

        return {
            "valid": None,
            "status": "UNVERIFIED",
            "message": f"LinkedIn memberikan HTTP {response.status_code}"
        }

    except httpx.HTTPError:
        return {
            "valid": None,
            "status": "UNVERIFIED",
            "message": "Tidak dapat memverifikasi URL"
        }
