from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from app.models import AuditLog, Candidate, Interview, Job
from app.schemas.audit import (
    ApprovalHistoryItem,
    ApprovalHistoryResponse,
    AuditLogItem,
    AuditLogListResponse,
)
from app.services.schedule_service import format_wib


def list_audit_logs(
    db: Session,
    job_id: Optional[int] = None,
    action: Optional[str] = None,
    limit: int = 50,
) -> AuditLogListResponse:
    """Mengambil catatan audit log beserta nama kandidat dan judul lowongan."""
    query = (
        db.query(AuditLog, Job.title, Candidate.name)
        .outerjoin(Job, AuditLog.job_id == Job.id)
        .outerjoin(Candidate, AuditLog.candidate_id == Candidate.id)
    )

    if job_id is not None:
        query = query.filter(AuditLog.job_id == job_id)
    if action and action.strip():
        query = query.filter(AuditLog.action == action.strip().upper())

    total = query.count()
    rows = (
        query.order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
        .limit(limit)
        .all()
    )

    items = [
        AuditLogItem(
            id=log.id,
            job_id=log.job_id,
            job_title=job_title,
            candidate_id=log.candidate_id,
            candidate_name=candidate_name,
            action=log.action,
            details=log.details,
            created_at=log.created_at,
            timestamp_wib=format_wib(log.created_at),
        )
        for log, job_title, candidate_name in rows
    ]
    return AuditLogListResponse(total=total, items=items)


def list_approval_history(
    db: Session,
    job_id: Optional[int] = None,
    status_filter: Optional[str] = None,
) -> ApprovalHistoryResponse:
    """Mengambil riwayat kandidat yang sudah diputuskan HRD (INVITED / REJECTED)."""
    target_statuses = ["INVITED", "REJECTED"]
    if status_filter and status_filter.strip():
        normalized = status_filter.strip().upper()
        if normalized not in ("INVITED", "REJECTED"):
            raise ValueError("Filter status hanya mendukung 'INVITED' atau 'REJECTED'.")
        target_statuses = [normalized]

    query = (
        db.query(Candidate, Job.title, Interview)
        .join(Job, Candidate.job_id == Job.id)
        .outerjoin(Interview, Interview.candidate_id == Candidate.id)
        .filter(Candidate.status.in_(target_statuses))
    )
    if job_id is not None:
        query = query.filter(Candidate.job_id == job_id)

    rows = query.all()
    if not rows:
        return ApprovalHistoryResponse(
            total=0,
            invited_count=0,
            rejected_count=0,
            items=[],
        )

    candidate_ids = [cand.id for cand, _, _ in rows]
    decision_logs = (
        db.query(AuditLog)
        .filter(
            AuditLog.candidate_id.in_(candidate_ids),
            AuditLog.action.in_(["APPROVAL_CONFIRMED", "APPROVAL_REJECTED"]),
        )
        .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
        .all()
    )

    latest_log_by_key: Dict[tuple, AuditLog] = {}
    for log in decision_logs:
        key = (log.candidate_id, log.action)
        if key not in latest_log_by_key:
            latest_log_by_key[key] = log

    items: List[ApprovalHistoryItem] = []
    invited_count = 0
    rejected_count = 0

    for cand, job_title, interview in rows:
        decision = cand.status
        if decision == "INVITED":
            invited_count += 1
            confirmed_log = latest_log_by_key.get((cand.id, "APPROVAL_CONFIRMED"))
            email_sent_at = (
                confirmed_log.created_at
                if confirmed_log
                else (interview.created_at if interview else cand.created_at)
            )
            email_sent_at_wib = format_wib(email_sent_at)
            decided_at = email_sent_at
            notes = confirmed_log.details if confirmed_log else None
        else:
            rejected_count += 1
            rejected_log = latest_log_by_key.get((cand.id, "APPROVAL_REJECTED"))
            email_sent_at = None
            email_sent_at_wib = None
            decided_at = rejected_log.created_at if rejected_log else cand.created_at
            notes = rejected_log.details if rejected_log else None

        items.append(
            ApprovalHistoryItem(
                candidate_id=cand.id,
                candidate_name=cand.name,
                email=cand.email,
                job_id=cand.job_id,
                job_title=job_title,
                decision=decision,
                scheduled_at=interview.scheduled_at if interview else None,
                scheduled_at_wib=format_wib(interview.scheduled_at) if interview else None,
                meet_link=interview.meet_link if interview else None,
                interview_status=interview.status if interview else None,
                email_sent_at=email_sent_at,
                email_sent_at_wib=email_sent_at_wib,
                decided_at=decided_at,
                decided_at_wib=format_wib(decided_at),
                notes=notes,
            )
        )

    items.sort(key=lambda item: item.decided_at, reverse=True)

    return ApprovalHistoryResponse(
        total=len(items),
        invited_count=invited_count,
        rejected_count=rejected_count,
        items=items,
    )
