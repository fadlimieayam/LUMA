from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class JobCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200, description="Judul posisi lowongan")
    description: Optional[str] = Field(None, description="Deskripsi singkat lowongan")
    criteria_text: str = Field(..., min_length=5, description="Kriteria bebas yang diketik HRD untuk dievaluasi AI")
    interview_duration_minutes: int = Field(default=30, ge=15, le=120)


class JobResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    criteria_text: str
    interview_duration_minutes: int
    created_at: datetime

    model_config = {"from_attributes": True}
