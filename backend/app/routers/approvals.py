from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.approval import (
    ApprovalConfirmRequest,
    ApprovalConfirmResponse,
    ApprovalRejectRequest,
    ApprovalRejectResponse,
)
from app.schemas.audit import ApprovalHistoryResponse
from app.services.approval_service import (
    ApprovalValidationError,
    confirm_and_invite_candidates,
    reject_candidates,
)
from app.services.audit_service import list_approval_history
from app.services.google_meet import GoogleMeetError
from app.services.mailer import MailerError
from app.services.schedule_service import ScheduleConflictError

router = APIRouter(prefix="/api/approvals", tags=["Approvals (HITL)"])


@router.post("/confirm", response_model=ApprovalConfirmResponse)
async def confirm_approvals(
    payload: ApprovalConfirmRequest,
    db: Session = Depends(get_db),
):
    """
    Konfirmasi Approval Gate oleh HRD: kunci jadwal wawancara di DB,
    buat link Google Meet unik per pelamar, dan kirim email undangan resmi via Brevo.
    """
    try:
        return await confirm_and_invite_candidates(
            db=db,
            job_id=payload.job_id,
            approvals=payload.approvals,
        )
    except ApprovalValidationError as exc:
        status_code = 404 if "tidak ditemukan" in str(exc).lower() else 400
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc
    except ScheduleConflictError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    except (GoogleMeetError, MailerError) as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/reject", response_model=ApprovalRejectResponse)
def reject_approvals(
    payload: ApprovalRejectRequest,
    db: Session = Depends(get_db),
):
    """Menolak satu atau lebih kandidat pada Approval Gate dan mencatat ke audit_logs."""
    try:
        return reject_candidates(
            db=db,
            job_id=payload.job_id,
            candidate_ids=payload.resolve_candidate_ids(),
            reason=payload.reason,
        )
    except ApprovalValidationError as exc:
        status_code = 404 if "tidak ditemukan" in str(exc).lower() else 400
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc


@router.get("/history", response_model=ApprovalHistoryResponse)
def get_approval_history(
    job_id: Optional[int] = None,
    status: Optional[str] = Query(
        None, description="Filter status: INVITED atau REJECTED"
    ),
    db: Session = Depends(get_db),
):
    """Mengambil riwayat kandidat yang disetujui atau ditolak beserta jadwal dan link Meet."""
    try:
        return list_approval_history(db=db, job_id=job_id, status_filter=status)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
