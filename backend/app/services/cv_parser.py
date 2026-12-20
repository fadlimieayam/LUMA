"""Ekstraksi teks & metadata CV (PDF/TXT) untuk Agen AI LUMA.

Menangani edge case umum secara aman tanpa crash:
- File kosong (0 byte / hanya spasi)
- PDF scan gambar (valid PDF tetapi teks < MIN_READABLE_CV_CHARS)
- PDF rusak / bukan PDF valid
- Format file selain PDF/TXT (tetap melempar ValueError agar caller tahu)
"""

import re
from pathlib import Path

import pymupdf

MIN_READABLE_CV_CHARS = 50

EMAIL_REGEX = re.compile(
    r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
)

GITHUB_REGEX = re.compile(
    r"(?:https?://)?(?:www\.)?github\.com/([a-zA-Z0-9-]+)",
    re.IGNORECASE,
)

LINKEDIN_REGEX = re.compile(
    r"(?:https?://)?(?:www\.)?linkedin\.com/in/([a-zA-Z0-9_-]+)",
    re.IGNORECASE,
)


def extract_cv_text(filename: str, content: bytes) -> str:
    """Mengekstrak teks mentah dari byte file `.pdf` atau `.txt`."""
    ext = Path(filename).suffix.lower()

    if ext == ".pdf":
        if not content:
            return ""
        try:
            with pymupdf.open(stream=content, filetype="pdf") as doc:
                text = "\n".join(page.get_text("text") for page in doc)
        except Exception as exc:
            raise ValueError(f"Teks tidak terbaca: file PDF rusak atau tidak valid ({type(exc).__name__}).") from exc

    elif ext == ".txt":
        text = content.decode("utf-8", errors="replace")

    else:
        raise ValueError("Format CV harus PDF atau TXT.")

    return text.strip()


def extract_cv_metadata(raw_text: str) -> dict:
    """Mengambil email, URL GitHub, dan URL LinkedIn dari teks CV."""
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
    """Mem-parsing file CV menjadi dict teks + metadata + status keterbacaan."""
    safe_name = Path(filename).name
    ext = Path(safe_name).suffix.lower()

    if ext not in (".pdf", ".txt"):
        raise ValueError("Format CV harus PDF atau TXT.")

    if not content:
        return {
            "filename": safe_name,
            "raw_text": "",
            "email": None,
            "github_url": None,
            "linkedin_url": None,
            "is_readable": False,
            "parse_status": "EMPTY_FILE",
            "parse_message": "Teks tidak terbaca: file CV kosong (0 byte).",
        }

    try:
        raw_text = extract_cv_text(safe_name, content)
    except ValueError as exc:
        return {
            "filename": safe_name,
            "raw_text": "",
            "email": None,
            "github_url": None,
            "linkedin_url": None,
            "is_readable": False,
            "parse_status": "CORRUPT_FILE",
            "parse_message": str(exc),
        }

    if len(raw_text) == 0:
        return {
            "filename": safe_name,
            "raw_text": "",
            "email": None,
            "github_url": None,
            "linkedin_url": None,
            "is_readable": False,
            "parse_status": "SCANNED_OR_EMPTY",
            "parse_message": "Teks tidak terbaca: kemungkinan PDF scan gambar (0 teks) atau file kosong.",
        }

    is_readable = len(raw_text) >= MIN_READABLE_CV_CHARS
    parse_status = "OK" if is_readable else "TOO_SHORT"
    parse_message = (
        "Berhasil membaca teks CV."
        if is_readable
        else f"Teks tidak cukup untuk dievaluasi ({len(raw_text)} karakter < {MIN_READABLE_CV_CHARS})."
    )

    return {
        "filename": safe_name,
        "raw_text": raw_text,
        **extract_cv_metadata(raw_text),
        "is_readable": is_readable,
        "parse_status": parse_status,
        "parse_message": parse_message,
    }
