import os
import requests


GITHUB_API = "https://api.github.com"
_GITHUB_CACHE: dict[str, dict] = {}


def check_github_profile(username: str) -> dict:
    username = username.strip().lstrip("@")

    if not username or len(username) > 39:
        raise ValueError("Username GitHub tidak valid.")

    cache_key = username.lower()
    if cache_key in _GITHUB_CACHE:
        return _GITHUB_CACHE[cache_key]

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "LUMA-Recruitment-Agent",
    }
    if token := os.getenv("GITHUB_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = requests.get(
            f"{GITHUB_API}/users/{username}",
            headers=headers,
            timeout=10,
        )
    except requests.RequestException as exc:
        return {
            "success": False,
            "error": f"Gagal terhubung ke GitHub API ({type(exc).__name__}).",
        }

    if response.status_code == 404:
        res = {
            "success": False,
            "error": "Profil GitHub tidak ditemukan.",
        }
        _GITHUB_CACHE[cache_key] = res
        return res

    if response.status_code == 403:
        return {
            "success": False,
            "error": "Rate-limit GitHub API tercapai (HTTP 403).",
        }

    response.raise_for_status()
    profile = response.json()

    try:
        repos_response = requests.get(
            f"{GITHUB_API}/users/{username}/repos",
            headers=headers,
            params={"per_page": 100, "sort": "updated"},
            timeout=10,
        )
        repos = repos_response.json() if repos_response.status_code == 200 else []
    except requests.RequestException:
        repos = []

    languages = {}
    total_stars = 0
    repositories = []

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
