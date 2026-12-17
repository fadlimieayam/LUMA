from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class CandidateBrief(BaseModel):
    id: int
    job_id: int
    name: str
    email: Optional[str] = None
    file_name: str
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    status: str
    created_at: datetime


class CandidateUploadResponse(BaseModel):
    job_id: int
    uploaded_count: int
    candidates: List[CandidateBrief]


class ScheduleCheckRequest(BaseModel):
    job_id: int
    scheduled_at: datetime = Field(..., description="Tanggal & jam wawancara format ISO-8601, misal 2026-12-21T10:00:00+07:00")
    duration_minutes: Optional[int] = Field(None, ge=15, le=120)


class ScheduleCheckResponse(BaseModel):
    available: bool
    message: str
    conflict_interview_id: Optional[int] = None
    conflict_scheduled_at: Optional[datetime] = None


class InterviewResponse(BaseModel):
    id: int
    job_id: int
    candidate_id: int
    scheduled_at: datetime
    meet_link: Optional[str] = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
