from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.audit import AuditLogListResponse
from app.services.audit_service import list_audit_logs

router = APIRouter(prefix="/api/audit-logs", tags=["Audit & History"])


@router.get("", response_model=AuditLogListResponse)
def get_audit_logs(
    job_id: Optional[int] = None,
    action: Optional[str] = Query(
        None,
        description="Filter jenis aksi, misal APPROVAL_CONFIRMED, APPROVAL_REJECTED, UPLOAD_CVS",
    ),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """Mengambil daftar jejak audit aktivitas sistem dan keputusan HRD."""
    return list_audit_logs(db=db, job_id=job_id, action=action, limit=limit)
