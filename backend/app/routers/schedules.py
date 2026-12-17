from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Job
from app.schemas.upload import InterviewResponse, ScheduleCheckRequest, ScheduleCheckResponse
from app.services.schedule_service import (
    check_schedule_conflict,
    format_wib,
    list_scheduled_interviews,
)

router = APIRouter(prefix="/api/schedules", tags=["Schedules"])


@router.get("", response_model=List[InterviewResponse])
def get_schedules(job_id: Optional[int] = None, db: Session = Depends(get_db)):
    """Ambil daftar seluruh jadwal wawancara aktif yang sudah dikunci di database."""
    return list_scheduled_interviews(db=db, job_id=job_id)


@router.post("/check", response_model=ScheduleCheckResponse)
def check_schedule(payload: ScheduleCheckRequest, db: Session = Depends(get_db)):
    """Cek apakah tanggal & jam wawancara pilihan HRD bentrok dengan jadwal lain di DB."""
    job = db.query(Job).filter(Job.id == payload.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Lowongan ID {payload.job_id} tidak ditemukan.")

    duration = payload.duration_minutes or job.interview_duration_minutes or 30
    conflict = check_schedule_conflict(
        db=db,
        scheduled_at=payload.scheduled_at,
        duration_minutes=duration,
    )
    if conflict is not None:
        return ScheduleCheckResponse(
            available=False,
            message=f"Jadwal bentrok dengan wawancara kandidat ID {conflict.candidate_id} pada {format_wib(conflict.scheduled_at)}.",
            conflict_interview_id=conflict.id,
            conflict_scheduled_at=conflict.scheduled_at,
        )

    return ScheduleCheckResponse(
        available=True,
        message=f"Slot jadwal tersedia ({format_wib(payload.scheduled_at)}, durasi {duration} menit).",
    )
