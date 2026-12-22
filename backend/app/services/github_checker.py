"""Verifikasi profil GitHub via GitHub REST API dengan cache & fallback aman."""

import os
import re
from urllib.parse import urlparse

import requests

GITHUB_API = "https://api.github.com"
_USERNAME_REGEX = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$")
_GITHUB_CACHE: dict[str, dict] = {}


def normalize_github_username(raw_value: str | None) -> str | None:
    """Membersihkan input username atau URL GitHub; return None jika tidak valid/typo."""
    if not raw_value:
        return None

    value = raw_value.strip()
    if not value:
        return None

    # Jika caller mengirim URL lengkap seperti https://github.com/octocat
    if "github.com/" in value.lower():
        parsed = urlparse(value if value.startswith(("http://", "https://")) else f"https://{value}")
        if parsed.hostname not in ("github.com", "www.github.com"):
            return None
        parts = [p for p in parsed.path.strip("/").split("/") if p]
        value = parts[0] if parts else ""

    value = value.lstrip("@").strip()
    if not _USERNAME_REGEX.match(value):
        return None
    return value


def check_github_profile(username: str) -> dict:
    """Memeriksa eksistensi akun GitHub, jumlah repo publik, stars, dan bahasa utama.

    Tidak melempar exception untuk typo URL/username, 404, 403 rate-limit, atau gangguan jaringan.
    """
    clean_username = normalize_github_username(username)
    if not clean_username:
        return {
            "success": False,
            "status": "INVALID_USERNAME",
            "error": "URL/username GitHub tidak valid.",
        }

    cache_key = clean_username.lower()
    if cache_key in _GITHUB_CACHE:
        return _GITHUB_CACHE[cache_key]

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "LUMA-Recruitment-Agent",
    }
    token = (os.getenv("GITHUB_TOKEN") or "").strip()
    if token and not any(p in token.lower() for p in ("your_", "placeholder", "isi_")):
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = requests.get(
            f"{GITHUB_API}/users/{clean_username}",
            headers=headers,
            timeout=10,
        )
        # Jika token tidak valid / kedaluwarsa (401), fallback otomatis tanpa token
        if response.status_code == 401 and "Authorization" in headers:
            headers.pop("Authorization", None)
            response = requests.get(
                f"{GITHUB_API}/users/{clean_username}",
                headers=headers,
                timeout=10,
            )
    except requests.RequestException as exc:
        return {
            "success": False,
            "status": "NETWORK_ERROR",
            "error": f"Gagal terhubung ke GitHub API ({type(exc).__name__}).",
        }

    if response.status_code == 404:
        res = {
            "success": False,
            "status": "NOT_FOUND",
            "error": "Profil GitHub tidak ditemukan (periksa typo username).",
        }
        _GITHUB_CACHE[cache_key] = res
        return res

    if response.status_code == 403:
        return {
            "success": False,
            "status": "RATE_LIMITED",
            "error": "Rate-limit GitHub API tercapai (HTTP 403).",
        }

    if response.status_code != 200:
        return {
            "success": False,
            "status": "HTTP_ERROR",
            "error": f"GitHub API mengembalikan HTTP {response.status_code}.",
        }

    profile = response.json()

    try:
        repos_response = requests.get(
            f"{GITHUB_API}/users/{clean_username}/repos",
            headers=headers,
            params={"per_page": 100, "sort": "updated"},
            timeout=10,
        )
        repos = repos_response.json() if repos_response.status_code == 200 else []
    except requests.RequestException:
        repos = []

    languages: dict[str, int] = {}
    total_stars = 0
    repositories: list[dict] = []

    for repo in repos:
        if repo.get("fork"):
            continue

        language = repo.get("language")
        if language:
            languages[language] = languages.get(language, 0) + 1

        total_stars += repo.get("stargazers_count", 0)

        repositories.append({
            "name": repo["name"],
            "description": repo.get("description"),
            "language": language,
            "stars": repo.get("stargazers_count", 0),
            "url": repo["html_url"],
            "updated_at": repo.get("updated_at"),
        })

    result = {
        "success": True,
        "status": "VERIFIED",
        "username": profile["login"],
        "name": profile.get("name"),
        "public_repos": profile.get("public_repos", 0),
        "followers": profile.get("followers", 0),
        "total_stars": total_stars,
        "languages": languages,
        "repositories": repositories,
        "profile_url": profile["html_url"],
    }
    _GITHUB_CACHE[cache_key] = result
    return result
