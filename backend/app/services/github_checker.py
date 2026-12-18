
import requests


GITHUB_API = "https://api.github.com"


def check_github_profile(username: str) -> dict:
    username = username.strip()

    if not username or len(username) > 39:
        raise ValueError("Username GitHub tidak valid.")

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "LUMA-Recruitment-Agent",
    }

    response = requests.get(
        f"{GITHUB_API}/users/{username}",
        headers=headers,
        timeout=15,
    )

    if response.status_code == 404:
        return {
            "success": False,
            "error": "Profil GitHub tidak ditemukan.",
        }

    response.raise_for_status()
    profile = response.json()

    repos_response = requests.get(
        f"{GITHUB_API}/users/{username}/repos",
        headers=headers,
        params={"per_page": 100, "sort": "updated"},
        timeout=15,
    )
    repos_response.raise_for_status()

    repos = repos_response.json()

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

    return {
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
