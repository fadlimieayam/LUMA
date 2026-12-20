import os
import re
from pathlib import Path
from typing import List, Optional
import pymupdf
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AuditLog, Candidate, Job
from app.schemas.upload import CandidateBrief, CandidateUploadResponse

router = APIRouter(tags=["Candidates"])

UPLOAD_DIR = (
    Path("/tmp/luma_uploads")
    if os.getenv("VERCEL")
    else Path(__file__).resolve().parents[2] / "uploads"
)
ALLOWED_EXTENSIONS = {".pdf", ".txt"}
MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024  # 2 MB per file

EMAIL_REGEX = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
GITHUB_REGEX = re.compile(r"(?:https?://)?(?:www\.)?github\.com/([a-zA-Z0-9-]+)", re.IGNORECASE)
LINKEDIN_REGEX = re.compile(r"(?:https?://)?(?:www\.)?linkedin\.com/in/([a-zA-Z0-9_-]+)", re.IGNORECASE)


def _extract_text_from_bytes(filename: str, content: bytes) -> str:
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        text_parts = []
        with pymupdf.open(stream=content, filetype="pdf") as doc:
            for page in doc:
                text_parts.append(page.get_text("text"))
        return "\n".join(text_parts).strip()
    if ext == ".txt":
        return content.decode("utf-8", errors="ignore").strip()
    return ""


def _guess_name_from_filename(filename: str) -> str:
    stem = Path(filename).stem
    cleaned = re.sub(r"^(cv|resume|lamaran)[_\-\s]*", "", stem, flags=re.IGNORECASE)
    cleaned = re.sub(r"[_\-]+", " ", cleaned).strip()
    return cleaned.title() if cleaned else stem


def _extract_basic_metadata(filename: str, raw_text: str) -> tuple[str, Optional[str], Optional[str], Optional[str]]:
    email_match = EMAIL_REGEX.search(raw_text)
    email = email_match.group(0) if email_match else None

    github_match = GITHUB_REGEX.search(raw_text)
    github_url = f"https://github.com/{github_match.group(1)}" if github_match else None

    linkedin_match = LINKEDIN_REGEX.search(raw_text)
    linkedin_url = f"https://linkedin.com/in/{linkedin_match.group(1)}" if linkedin_match else None

    # Ambil nama kandidat dari baris pertama teks jika pendek & wajar, atau fallback dari nama file
    name = _guess_name_from_filename(filename)
    for line in raw_text.splitlines():
        candidate_line = line.strip()
        if 2 <= len(candidate_line) <= 60 and "@" not in candidate_line and "http" not in candidate_line.lower():
            if not any(kw in candidate_line.lower() for kw in ("curriculum vitae", "resume", "daftar riwayat")):
                name = candidate_line
                break

    return name, email, github_url, linkedin_url


@router.post(
    "/api/candidates/upload",
    response_model=CandidateUploadResponse,
    status_code=status.HTTP_200_OK,
)
async def upload_candidates(
    job_id: int = Form(..., description="ID lowongan tujuan"),
    files: List[UploadFile] = File(..., description="Satu atau lebih file CV (.pdf atau .txt)"),
    db: Session = Depends(get_db),
):
    """Menerima multi-file CV PDF/TXT dari UI HRD, ekstrak metadata awal, dan simpan ke database."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Lowongan dengan ID {job_id} tidak ditemukan.")

    if not files:
        raise HTTPException(status_code=400, detail="Minimal 1 file CV harus diunggah.")

    job_upload_dir = UPLOAD_DIR / f"job_{job_id}"
    job_upload_dir.mkdir(parents=True, exist_ok=True)

    saved_candidates: List[CandidateBrief] = []

    for upload_file in files:
        original_name = Path(upload_file.filename or "cv.pdf").name
        ext = Path(original_name).suffix.lower()

        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail=f"File '{original_name}' tidak didukung. Gunakan format .pdf atau .txt.",
            )

        content = await upload_file.read()
        if len(content) == 0:
            raise HTTPException(status_code=400, detail=f"File '{original_name}' kosong (0 byte).")
        if len(content) > MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=400,
                detail=f"File '{original_name}' melebihi batas ukuran 2 MB.",
            )

        # Simpan salinan file sementara di folder uploads lokal
        file_path = job_upload_dir / original_name
        file_path.write_bytes(content)

        try:
            raw_text = _extract_text_from_bytes(original_name, content)
        except Exception as exc:
            raise HTTPException(
                status_code=400,
                detail=f"Gagal membaca isi file '{original_name}': {exc}",
            )

        name, email, github_url, linkedin_url = _extract_basic_metadata(original_name, raw_text)

        candidate = Candidate(
            job_id=job_id,
            name=name,
            email=email,
            filename=original_name,
            raw_text=raw_text,
            github_url=github_url,
            linkedin_url=linkedin_url,
            status="UPLOADED",
        )
        db.add(candidate)
        db.flush()

        saved_candidates.append(
            CandidateBrief(
                id=candidate.id,
                job_id=candidate.job_id,
                name=candidate.name,
                email=candidate.email,
                file_name=candidate.filename,
                github_url=candidate.github_url,
                linkedin_url=candidate.linkedin_url,
                status=candidate.status,
                created_at=candidate.created_at,
            )
        )

    db.add(
        AuditLog(
            job_id=job_id,
            action="UPLOAD_CVS",
            details=f"Berhasil mengunggah {len(saved_candidates)} file CV untuk lowongan '{job.title}'.",
        )
    )
    db.commit()

    return CandidateUploadResponse(
        job_id=job_id,
        uploaded_count=len(saved_candidates),
        candidates=saved_candidates,
    )


@router.get("/api/jobs/{job_id}/candidates", response_model=List[CandidateBrief])
def list_job_candidates(job_id: int, db: Session = Depends(get_db)):
    """Ambil semua kandidat yang sudah diunggah untuk lowongan tertentu."""
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Lowongan dengan ID {job_id} tidak ditemukan.")

    candidates = (
        db.query(Candidate)
        .filter(Candidate.job_id == job_id)
        .order_by(Candidate.id.asc())
        .all()
    )
    return [
        CandidateBrief(
            id=c.id,
            job_id=c.job_id,
            name=c.name,
            email=c.email,
            file_name=c.filename,
            github_url=c.github_url,
            linkedin_url=c.linkedin_url,
            status=c.status,
            created_at=c.created_at,
        )
        for c in candidates
    ]
