
import json

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Candidate, Job, Evaluation, AuditLog
from app.agents.agent_orchestrator import run_candidate_pipeline

router = APIRouter(tags=["AI Agent"])


def to_float(value, default=0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return float(default)


@router.post("/api/candidates/{candidate_id}/evaluate")
def evaluate_candidate(candidate_id: int, db: Session = Depends(get_db)):
    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id
    ).first()

    if not candidate:
        raise HTTPException(
            status_code=404,
            detail="Kandidat tidak ditemukan"
        )

    job = db.query(Job).filter(
        Job.id == candidate.job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Lowongan tidak ditemukan"
        )

    if not candidate.raw_text or not candidate.raw_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Teks CV kosong"
        )

    job_description = "\n\n".join(
        part for part in [job.description, job.criteria_text] if part
    )

    result = run_candidate_pipeline(
        filename="candidate.txt",
        content=candidate.raw_text.encode("utf-8"),
        job_description=job_description,
    )

    if not result.get("success"):
        raise HTTPException(
            status_code=500,
            detail={
                "message": "Pipeline evaluasi gagal",
                "error": result.get("error"),
                "trace": result.get("reasoning_trace", []),
            },
        )

    evaluation_data = result["evaluation"]

    technical = evaluation_data.get("technical_skills", {})
    experience = evaluation_data.get("experience_projects", {})
    portfolio = evaluation_data.get("github_linkedin", {})

    trace = result.get("reasoning_trace", [])

    evaluation = db.query(Evaluation).filter(
        Evaluation.candidate_id == candidate.id
    ).first()

    if evaluation is None:
        evaluation = Evaluation(
            candidate_id=candidate.id,
            job_id=job.id,
        )
        db.add(evaluation)

    evaluation.total_score = to_float(
        evaluation_data.get("total_score")
    )
    evaluation.skill_score = to_float(
        technical.get("score")
    )
    evaluation.experience_score = to_float(
        experience.get("score")
    )
    evaluation.portfolio_score = to_float(
        portfolio.get("score")
    )

    evaluation.summary = evaluation_data.get(
        "candidate_summary", ""
    )

    evaluation.pros = json.dumps(
        evaluation_data.get("strengths", []),
        ensure_ascii=False
    )

    evaluation.cons = json.dumps(
        evaluation_data.get("weaknesses", []),
        ensure_ascii=False
    )

    evaluation.github_verified = bool(
        result.get("github", {}).get("success")
    )

    evaluation.linkedin_verified = (
        result.get("linkedin", {}).get("valid") is True
    )

    evaluation.reasoning_trace = json.dumps(
        trace,
        ensure_ascii=False
    )

    candidate.status = "PENDING_APPROVAL"

    db.add(AuditLog(
        job_id=job.id,
        candidate_id=candidate.id,
        action="AI_EVALUATION_COMPLETED",
        details="Evaluasi AI selesai. Menunggu persetujuan HR.",
    ))

    db.commit()
    db.refresh(evaluation)

    return {
        "success": True,
        "candidate_id": candidate.id,
        "candidate_name": candidate.name,
        "evaluation_id": evaluation.id,
        "total_score": evaluation.total_score,
        "status": candidate.status,
        "message": "Evaluasi selesai dan menunggu persetujuan HR.",
    }


@router.get("/api/jobs/{job_id}/ranking")
def rank_candidates(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Lowongan tidak ditemukan"
        )

    evaluations = (
        db.query(Evaluation)
        .join(Candidate, Evaluation.candidate_id == Candidate.id)
        .filter(Evaluation.job_id == job_id)
        .order_by(
            Evaluation.total_score.desc(),
            Evaluation.created_at.asc(),
            Evaluation.id.asc()
        )
        .all()
    )

    ranking_result = []

    for rank, evaluation in enumerate(evaluations, start=1):
        evaluation.rank = rank

        candidate = evaluation.candidate

        ranking_result.append({
            "rank": rank,
            "candidate_id": candidate.id,
            "candidate_name": candidate.name,
            "total_score": evaluation.total_score,
            "status": candidate.status,
            "github_verified": evaluation.github_verified,
            "linkedin_verified": evaluation.linkedin_verified,
        })

    db.commit()

    return {
        "success": True,
        "job_id": job_id,
        "job_title": job.title,
        "total_candidates": len(ranking_result),
        "ranking": ranking_result,
    }


@router.get("/api/jobs/{job_id}/shortlist")
def get_candidate_shortlist(
    job_id: int,
    limit: int = Query(default=5, ge=1, le=100),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Lowongan tidak ditemukan"
        )

    evaluations = (
        db.query(Evaluation)
        .join(Candidate, Evaluation.candidate_id == Candidate.id)
        .filter(Evaluation.job_id == job_id)
        .order_by(
            Evaluation.total_score.desc(),
            Evaluation.created_at.asc(),
            Evaluation.id.asc()
        )
        .limit(limit)
        .all()
    )

    shortlist = []

    for rank, evaluation in enumerate(evaluations, start=1):
        candidate = evaluation.candidate

        shortlist.append({
            "rank": rank,
            "candidate_id": candidate.id,
            "candidate_name": candidate.name,
            "email": candidate.email,
            "total_score": evaluation.total_score,
            "summary": evaluation.summary,
            "pros": json.loads(evaluation.pros or "[]"),
            "cons": json.loads(evaluation.cons or "[]"),
            "status": candidate.status,
        })

    return {
        "success": True,
        "job_id": job_id,
        "job_title": job.title,
        "requested_limit": limit,
        "shortlisted_count": len(shortlist),
        "shortlist": shortlist,
        "message": "Shortlist dibuat. Persetujuan HR tetap diperlukan."
    }
