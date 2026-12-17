from datetime import datetime, timedelta, timezone
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models import Interview, Job

WIB = timezone(timedelta(hours=7))


class ScheduleConflictError(Exception):
    """Dilempar ketika slot jadwal wawancara bentrok dengan jadwal lain di database."""

    def __init__(self, message: str, conflict_interview: Optional[Interview] = None):
        super().__init__(message)
        self.conflict_interview = conflict_interview


def to_utc_naive(dt: datetime) -> datetime:
    """
    Konversi datetime ke UTC naive untuk penyimpanan & perbandingan konsisten di SQLite/Postgres.
    Jika input tidak memiliki timezone (naive), diasumsikan dalam WIB (UTC+7).
    """
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=WIB)
    return dt.astimezone(timezone.utc).replace(tzinfo=None)


def format_wib(dt: datetime) -> str:
    """Format datetime (UTC naive atau aware) menjadi teks terbaca WIB."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    wib_dt = dt.astimezone(WIB)
    return wib_dt.strftime("%d %b %Y, %H:%M WIB")


def check_schedule_conflict(
    db: Session,
    scheduled_at: datetime,
    duration_minutes: int = 30,
    exclude_candidate_id: Optional[int] = None,
) -> Optional[Interview]:
    """
    Mengecek apakah rentang [scheduled_at, scheduled_at + duration_minutes)
    bentrok dengan jadwal wawancara lain yang berstatus SCHEDULED di database.
    Mengembalikan objek Interview yang bentrok jika ada, atau None jika slot aman.
    """
    new_start = to_utc_naive(scheduled_at)
    new_end = new_start + timedelta(minutes=duration_minutes)

    query = db.query(Interview).filter(Interview.status == "SCHEDULED")
    if exclude_candidate_id is not None:
        query = query.filter(Interview.candidate_id != exclude_candidate_id)

    existing_interviews = query.all()
    for existing in existing_interviews:
        existing_duration = (
            existing.job.interview_duration_minutes
            if existing.job and existing.job.interview_duration_minutes
            else 30
        )
        existing_start = existing.scheduled_at
        if existing_start.tzinfo is not None:
            existing_start = existing_start.astimezone(timezone.utc).replace(tzinfo=None)
        existing_end = existing_start + timedelta(minutes=existing_duration)

        # Kondisi overlap dua interval waktu: startA < endB dan startB < endA
        if new_start < existing_end and existing_start < new_end:
            return existing

    return None


def lock_interview_schedule(
    db: Session,
    job_id: int,
    candidate_id: int,
    scheduled_at: datetime,
    meet_link: Optional[str] = None,
) -> Interview:
    """
    Validasi bentrok lalu mengunci (simpan/update) jadwal wawancara kandidat ke tabel `interviews`.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    duration = job.interview_duration_minutes if job and job.interview_duration_minutes else 30

    conflict = check_schedule_conflict(
        db=db,
        scheduled_at=scheduled_at,
        duration_minutes=duration,
        exclude_candidate_id=candidate_id,
    )
    if conflict is not None:
        raise ScheduleConflictError(
            f"Jadwal bentrok dengan wawancara kandidat ID {conflict.candidate_id} "
            f"pada {format_wib(conflict.scheduled_at)}.",
            conflict_interview=conflict,
        )

    normalized_time = to_utc_naive(scheduled_at)

    existing_for_candidate = (
        db.query(Interview).filter(Interview.candidate_id == candidate_id).first()
    )
    if existing_for_candidate:
        existing_for_candidate.job_id = job_id
        existing_for_candidate.scheduled_at = normalized_time
        if meet_link is not None:
            existing_for_candidate.meet_link = meet_link
        existing_for_candidate.status = "SCHEDULED"
        db.commit()
        db.refresh(existing_for_candidate)
        return existing_for_candidate

    interview = Interview(
        job_id=job_id,
        candidate_id=candidate_id,
        scheduled_at=normalized_time,
        meet_link=meet_link,
        status="SCHEDULED",
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)
    return interview


def list_scheduled_interviews(
    db: Session, job_id: Optional[int] = None
) -> List[Interview]:
    """Ambil daftar jadwal wawancara aktif yang sudah terkunci di database."""
    query = db.query(Interview).filter(Interview.status == "SCHEDULED")
    if job_id is not None:
        query = query.filter(Interview.job_id == job_id)
    return query.order_by(Interview.scheduled_at.asc()).all()
