from datetime import datetime, timedelta
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from app.models import AuditLog, Candidate, Interview, Job
from app.schemas.approval import (
    ApprovalCandidateSlot,
    ApprovalConfirmItemResult,
    ApprovalConfirmResponse,
    ApprovalRejectItemResult,
    ApprovalRejectResponse,
    ApprovalScheduleResult,
)
from app.services.google_meet import create_google_meet_space
from app.services.mailer import send_interview_invitation
from app.services.schedule_service import (
    ScheduleConflictError,
    check_schedule_conflict,
    format_wib,
    lock_interview_schedule,
    to_utc_naive,
)


class ApprovalValidationError(Exception):
    """Dilempar jika data lowongan, kandidat, atau batch approval tidak valid."""


def validate_batch_schedules(
    db: Session,
    job: Job,
    approvals: List[ApprovalCandidateSlot],
) -> List[Tuple[Candidate, datetime, Optional[str]]]:
    """
    Memvalidasi seluruh kandidat dan slot jadwal sebelum membuat ruang Google Meet,
    termasuk cek bentrok dengan DB maupun bentrok antar kandidat dalam satu batch.
    """
    if not approvals:
        raise ApprovalValidationError("Daftar kandidat yang disetujui tidak boleh kosong.")

    seen_ids = set()
    for item in approvals:
        if item.candidate_id in seen_ids:
            raise ApprovalValidationError(
                f"Kandidat ID {item.candidate_id} tercantum lebih dari sekali dalam satu konfirmasi."
            )
        seen_ids.add(item.candidate_id)

    duration = job.interview_duration_minutes or 30
    validated: List[Tuple[Candidate, datetime, Optional[str]]] = []
    batch_intervals: List[Tuple[Candidate, datetime, datetime]] = []

    for item in approvals:
        cand = (
            db.query(Candidate)
            .filter(Candidate.id == item.candidate_id, Candidate.job_id == job.id)
            .first()
        )
        if not cand:
            raise ApprovalValidationError(
                f"Kandidat ID {item.candidate_id} tidak ditemukan pada lowongan ID {job.id}."
            )

        slot_dt = item.resolve_scheduled_at()

        conflict = check_schedule_conflict(
            db=db,
            scheduled_at=slot_dt,
            duration_minutes=duration,
            exclude_candidate_id=cand.id,
        )
        if conflict is not None:
            raise ScheduleConflictError(
                f"Jadwal {cand.name} bentrok dengan wawancara kandidat ID "
                f"{conflict.candidate_id} pada {format_wib(conflict.scheduled_at)}.",
                conflict_interview=conflict,
            )

        start_utc = to_utc_naive(slot_dt)
        end_utc = start_utc + timedelta(minutes=duration)
        batch_intervals.append((cand, start_utc, end_utc))
        validated.append((cand, slot_dt, item.email_override))

    # Cek bentrok antar sesama kandidat di dalam batch yang sama
    for i in range(len(batch_intervals)):
        cand_a, start_a, end_a = batch_intervals[i]
        for j in range(i + 1, len(batch_intervals)):
            cand_b, start_b, end_b = batch_intervals[j]
            if start_a < end_b and start_b < end_a:
                raise ScheduleConflictError(
                    f"Jadwal bentrok dalam satu batch antara {cand_a.name} ({format_wib(start_a)}) "
                    f"dan {cand_b.name} ({format_wib(start_b)})."
                )

    return validated


async def lock_schedules_and_create_meets(
    db: Session,
    job_id: int,
    approvals: List[ApprovalCandidateSlot],
) -> List[ApprovalScheduleResult]:
    """
    Memvalidasi batch jadwal, membuat link Google Meet unik per pelamar,
    mengunci jadwal di tabel `interviews`, dan mencatatnya ke `audit_logs`.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise ApprovalValidationError(f"Lowongan dengan ID {job_id} tidak ditemukan.")

    validated_items = validate_batch_schedules(db=db, job=job, approvals=approvals)
    results: List[ApprovalScheduleResult] = []

    for cand, slot_dt, email_override in validated_items:
        meet_info = await create_google_meet_space()
        meet_link = meet_info["meet_link"]

        interview = lock_interview_schedule(
            db=db,
            job_id=job.id,
            candidate_id=cand.id,
            scheduled_at=slot_dt,
            meet_link=meet_link,
        )

        wib_str = format_wib(interview.scheduled_at)
        db.add(
            AuditLog(
                job_id=job.id,
                candidate_id=cand.id,
                action="SCHEDULE_LOCKED_WITH_MEET",
                details=f"Jadwal wawancara dikunci pada {wib_str} dengan link {meet_link}",
            )
        )
        db.commit()

        results.append(
            ApprovalScheduleResult(
                candidate_id=cand.id,
                candidate_name=cand.name,
                email=email_override or cand.email,
                interview_id=interview.id,
                scheduled_at=interview.scheduled_at,
                scheduled_at_wib=wib_str,
                meet_link=meet_link,
                space_name=meet_info.get("space_name"),
                meeting_code=meet_info.get("meeting_code"),
                status=interview.status,
            )
        )

    return results


async def confirm_and_invite_candidates(
    db: Session,
    job_id: int,
    approvals: List[ApprovalCandidateSlot],
) -> ApprovalConfirmResponse:
    """
    Eksekutor Approval Gate: memvalidasi jadwal & email, mengunci jadwal + link Meet unik,
    mengirim email undangan resmi via Brevo, mengubah status kandidat menjadi INVITED,
    dan mencatat ke audit_logs.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise ApprovalValidationError(f"Lowongan dengan ID {job_id} tidak ditemukan.")

    validated_items = validate_batch_schedules(db=db, job=job, approvals=approvals)
    for cand, _, email_override in validated_items:
        target_email = (email_override or cand.email or "").strip()
        if not target_email:
            raise ApprovalValidationError(
                f"Kandidat '{cand.name}' (ID {cand.id}) tidak memiliki alamat email tujuan."
            )

    locked_schedules = await lock_schedules_and_create_meets(
        db=db,
        job_id=job_id,
        approvals=approvals,
    )

    results: List[ApprovalConfirmItemResult] = []
    duration = job.interview_duration_minutes or 30

    for item in locked_schedules:
        cand = db.query(Candidate).filter(Candidate.id == item.candidate_id).first()
        target_email = (item.email or "").strip()

        mail_res = await send_interview_invitation(
            to_email=target_email,
            to_name=item.candidate_name,
            job_title=job.title,
            scheduled_time_str=item.scheduled_at_wib,
            meet_link=item.meet_link,
            duration_minutes=duration,
        )

        cand.status = "INVITED"
        db.add(
            AuditLog(
                job_id=job.id,
                candidate_id=cand.id,
                action="APPROVAL_CONFIRMED",
                details=(
                    f"Undangan wawancara dikirim ke {target_email} | "
                    f"Jadwal: {item.scheduled_at_wib} | Meet: {item.meet_link}"
                ),
            )
        )
        db.commit()

        results.append(
            ApprovalConfirmItemResult(
                candidate_id=cand.id,
                candidate_name=item.candidate_name,
                email=target_email,
                interview_id=item.interview_id,
                scheduled_at=item.scheduled_at,
                scheduled_at_wib=item.scheduled_at_wib,
                meet_link=item.meet_link,
                email_status="sent",
                message_id=mail_res.get("messageId"),
                candidate_status="INVITED",
            )
        )

    return ApprovalConfirmResponse(
        job_id=job.id,
        status="CONFIRMED",
        sent_count=len(results),
        results=results,
    )


def reject_candidates(
    db: Session,
    job_id: int,
    candidate_ids: List[int],
    reason: Optional[str] = None,
) -> ApprovalRejectResponse:
    """
    Menolak satu atau lebih kandidat pada Approval Gate, membatalkan jadwal interview
    jika ada yang berstatus SCHEDULED, dan mencatat keputusan ke audit_logs.
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise ApprovalValidationError(f"Lowongan dengan ID {job_id} tidak ditemukan.")

    candidates_to_reject: List[Candidate] = []
    for cid in candidate_ids:
        cand = (
            db.query(Candidate)
            .filter(Candidate.id == cid, Candidate.job_id == job.id)
            .first()
        )
        if not cand:
            raise ApprovalValidationError(
                f"Kandidat ID {cid} tidak ditemukan pada lowongan ID {job.id}."
            )
        candidates_to_reject.append(cand)

    results: List[ApprovalRejectItemResult] = []
    detail_reason = reason or "Tidak dipilih pada Approval Gate"

    for cand in candidates_to_reject:
        cand.status = "REJECTED"
        interview_cancelled = False

        scheduled_interview = (
            db.query(Interview)
            .filter(Interview.candidate_id == cand.id, Interview.status == "SCHEDULED")
            .first()
        )
        if scheduled_interview:
            scheduled_interview.status = "CANCELLED"
            interview_cancelled = True

        db.add(
            AuditLog(
                job_id=job.id,
                candidate_id=cand.id,
                action="APPROVAL_REJECTED",
                details=f"Kandidat ditolak oleh HRD. Alasan: {detail_reason}",
            )
        )

        results.append(
            ApprovalRejectItemResult(
                candidate_id=cand.id,
                candidate_name=cand.name,
                status="REJECTED",
                interview_cancelled=interview_cancelled,
            )
        )

    db.commit()

    return ApprovalRejectResponse(
        job_id=job.id,
        status="REJECTED",
        rejected_count=len(results),
        results=results,
    )
