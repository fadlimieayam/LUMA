
import re
from pathlib import Path

import pymupdf

EMAIL_REGEX = re.compile(
    r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
)

GITHUB_REGEX = re.compile(
    r"https?://(?:www\.)?github\.com/([a-zA-Z0-9-]+)",
    re.IGNORECASE,
)

LINKEDIN_REGEX = re.compile(
    r"https?://(?:www\.)?linkedin\.com/in/([a-zA-Z0-9_-]+)",
    re.IGNORECASE,
)


def extract_cv_text(filename: str, content: bytes) -> str:
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        with pymupdf.open(stream=content, filetype="pdf") as doc:
            text = "\n".join(page.get_text("text") for page in doc)

    elif ext == ".txt":
        text = content.decode("utf-8", errors="replace")

    else:
        raise ValueError("Format CV harus PDF atau TXT.")

    return text.strip()


def extract_cv_metadata(raw_text: str) -> dict:
    email_match = EMAIL_REGEX.search(raw_text)
    github_match = GITHUB_REGEX.search(raw_text)
    linkedin_match = LINKEDIN_REGEX.search(raw_text)

    return {
        "email": email_match.group(0) if email_match else None,
        "github_url": (
            f"https://github.com/{github_match.group(1)}"
            if github_match else None
        ),
        "linkedin_url": (
            f"https://www.linkedin.com/in/{linkedin_match.group(1)}"
            if linkedin_match else None
        ),
    }


def parse_cv(filename: str, content: bytes) -> dict:
    raw_text = extract_cv_text(filename, content)

    return {
        "filename": Path(filename).name,
        "raw_text": raw_text,
        **extract_cv_metadata(raw_text),
    }
