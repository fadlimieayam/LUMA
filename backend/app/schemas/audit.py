from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel


class AuditLogItem(BaseModel):
    """Satu entri jejak audit aktivitas sistem dan keputusan HRD."""

    id: int
    job_id: Optional[int] = None
    job_title: Optional[str] = None
    candidate_id: Optional[int] = None
    candidate_name: Optional[str] = None
    action: str
    details: Optional[str] = None
    created_at: datetime
    timestamp_wib: str


class AuditLogListResponse(BaseModel):
    """Respons daftar audit logs beserta total entri sesuai filter."""

    total: int
    items: List[AuditLogItem]


class ApprovalHistoryItem(BaseModel):
    """Ringkasan keputusan HRD (INVITED / REJECTED) beserta jadwal, link Meet, dan waktu email."""

    candidate_id: int
    candidate_name: str
    email: Optional[str] = None
    job_id: int
    job_title: str
    decision: str
    scheduled_at: Optional[datetime] = None
    scheduled_at_wib: Optional[str] = None
    meet_link: Optional[str] = None
    interview_status: Optional[str] = None
    email_sent_at: Optional[datetime] = None
    email_sent_at_wib: Optional[str] = None
    decided_at: datetime
    decided_at_wib: str
    notes: Optional[str] = None


class ApprovalHistoryResponse(BaseModel):
    """Respons riwayat approval kandidat yang telah diputuskan HRD."""

    total: int
    invited_count: int
    rejected_count: int
    items: List[ApprovalHistoryItem]