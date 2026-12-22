from datetime import datetime, timedelta, timezone
import re
from typing import List, Optional
from pydantic import BaseModel, Field, model_validator

WIB = timezone(timedelta(hours=7))


class ApprovalCandidateSlot(BaseModel):
    """Data jadwal wawancara kandidat yang disetujui HRD pada Approval Gate."""

    candidate_id: int
    selected_slot: Optional[datetime] = Field(
        None,
        description="ISO-8601 datetime, misal 2026-12-21T10:00:00+07:00",
    )
    interview_date: Optional[str] = Field(
        None,
        description="Format YYYY-MM-DD (kompatibel dengan LumaDatePicker)",
    )
    interview_time: Optional[str] = Field(
        None,
        description="Format HH:MM (kompatibel dengan LumaTimePicker)",
    )
    email_override: Optional[str] = Field(
        None,
        description="Opsional: alamat email tujuan khusus demo/uji coba",
    )

    def resolve_scheduled_at(self) -> datetime:
        """Menghasilkan datetime timezone-aware (WIB) dari selected_slot atau pasangan interview_date/time."""
        if self.selected_slot is not None:
            if self.selected_slot.tzinfo is None:
                return self.selected_slot.replace(tzinfo=WIB)
            return self.selected_slot

        if self.interview_date and self.interview_time:
            time_match = re.search(r"(\d{1,2}):(\d{2})", self.interview_time.strip())
            normalized_time = (
                f"{int(time_match.group(1)):02d}:{time_match.group(2)}"
                if time_match
                else self.interview_time.strip()
            )
            combined = f"{self.interview_date.strip()} {normalized_time}"
            try:
                parsed = datetime.strptime(combined, "%Y-%m-%d %H:%M")
            except ValueError as exc:
                raise ValueError(
                    "Format interview_date/interview_time harus YYYY-MM-DD dan HH:MM."
                ) from exc
            return parsed.replace(tzinfo=WIB)

        raise ValueError(
            "Wajib menyertakan selected_slot atau pasangan interview_date dan interview_time."
        )

    @model_validator(mode="after")
    def _validate_slot_presence(self) -> "ApprovalCandidateSlot":
        self.resolve_scheduled_at()
        return self


class ApprovalConfirmRequest(BaseModel):
    """Payload permintaan konfirmasi jadwal wawancara dari HRD."""

    job_id: int
    approvals: List[ApprovalCandidateSlot] = Field(..., min_length=1)


class ApprovalScheduleResult(BaseModel):
    """Hasil penguncian jadwal dan pembuatan tautan Google Meet unik per kandidat."""

    candidate_id: int
    candidate_name: str
    email: Optional[str] = None
    interview_id: int
    scheduled_at: datetime
    scheduled_at_wib: str
    meet_link: str
    space_name: Optional[str] = None
    meeting_code: Optional[str] = None
    status: str


class ApprovalConfirmItemResult(BaseModel):
    """Hasil eksekusi undangan wawancara per kandidat pada Approval Gate."""

    candidate_id: int
    candidate_name: str
    email: str
    interview_id: int
    scheduled_at: datetime
    scheduled_at_wib: str
    meet_link: str
    email_status: str
    message_id: Optional[str] = None
    candidate_status: str


class ApprovalConfirmResponse(BaseModel):
    """Respons akhir setelah HRD mengonfirmasi undangan wawancara."""

    job_id: int
    status: str
    sent_count: int
    results: List[ApprovalConfirmItemResult]


class ApprovalRejectRequest(BaseModel):
    """Payload permintaan penolakan kandidat pada Approval Gate."""

    job_id: int
    candidate_id: Optional[int] = Field(
        None, description="ID satu kandidat yang ditolak"
    )
    candidate_ids: Optional[List[int]] = Field(
        None, description="Daftar ID kandidat yang ditolak"
    )
    reason: Optional[str] = Field(
        None, description="Alasan penolakan opsional dari HRD"
    )

    def resolve_candidate_ids(self) -> List[int]:
        """Menggabungkan candidate_id tunggal dan candidate_ids menjadi list unik berurutan."""
        ids: List[int] = []
        seen = set()
        if self.candidate_id is not None:
            ids.append(self.candidate_id)
            seen.add(self.candidate_id)
        if self.candidate_ids:
            for cid in self.candidate_ids:
                if cid not in seen:
                    ids.append(cid)
                    seen.add(cid)
        if not ids:
            raise ValueError("Wajib menyertakan candidate_id atau candidate_ids.")
        return ids

    @model_validator(mode="after")
    def _validate_candidate_ids(self) -> "ApprovalRejectRequest":
        self.resolve_candidate_ids()
        return self


class ApprovalRejectItemResult(BaseModel):
    """Hasil penolakan per kandidat pada Approval Gate."""

    candidate_id: int
    candidate_name: str
    status: str
    interview_cancelled: bool


class ApprovalRejectResponse(BaseModel):
    """Respons akhir setelah HRD menolak kandidat."""

    job_id: int
    status: str
    rejected_count: int
    results: List[ApprovalRejectItemResult]
