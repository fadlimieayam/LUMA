import json
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AuditLog, Candidate, Evaluation, Job
from app.services.cv_evaluator import evaluate_cv
from app.services.github_checker import check_github_profile

router = APIRouter(prefix="/api/agent", tags=["AI Agent"])


def _extract_json_from_llm(raw_text: str) -> Dict[str, Any]:
    """Ambil dan perbaiki objek JSON dari output LLM secara aman."""
    cleaned = raw_text.strip()
    # Hapus blok <think>...</think> bila model menyertakan penalaran internal
    cleaned = re.sub(r"<think>.*?</think>", "", cleaned, flags=re.DOTALL | re.IGNORECASE).strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)

    candidates = [cleaned]
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if match:
        candidates.append(match.group(0))

    last_err: Exception | None = None
    for text in candidates:
        for variant in (
            text,
            re.sub(r",\s*([}\]])", r"\1", text),  # hapus trailing comma
        ):
            try:
                return json.loads(variant)
            except json.JSONDecodeError as err:
                last_err = err
    raise last_err or json.JSONDecodeError("JSON tidak valid", cleaned, 0)


def _extract_github_username(github_url: Optional[str]) -> Optional[str]:
    if not github_url:
        return None
    match = re.search(r"github\.com/([a-zA-Z0-9-]+)", github_url, re.IGNORECASE)
    return match.group(1) if match else None


@router.post("/run/{job_id}")
def run_agent_for_job(job_id: int, db: Session = Depends(get_db)):
    """
    Menjalankan evaluasi AI (Rubric Scoring + Verifikasi GitHub) untuk semua kandidat pada job_id,
    menyimpan hasil ke tabel `evaluations`, menyusun Top 5, dan BERHENTI di status `PENDING_APPROVAL`
    (Human-in-the-Loop Gate).
    """
    job = db.query(Job).filter(Job.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Lowongan dengan ID {job_id} tidak ditemukan.")

    candidates = db.query(Candidate).filter(Candidate.job_id == job_id).all()
    if not candidates:
        raise HTTPException(status_code=400, detail="Belum ada kandidat yang diunggah untuk lowongan ini.")

    job_context = f"Posisi: {job.title}\nDeskripsi: {job.description or '-'}\nKriteria HRD: {job.criteria_text}"
    traces: List[Dict[str, str]] = []
    evaluated_rows: List[tuple[Candidate, Evaluation]] = []

    for cand in candidates:
        ts = datetime.now(timezone.utc).strftime("%H:%M:%S")
        gh_username = _extract_github_username(cand.github_url)
        gh_verified = False
        gh_summary = "Tidak ada URL GitHub."

        if gh_username:
            try:
                gh_data = check_github_profile(gh_username)
                if gh_data.get("success"):
                    gh_verified = True
                    gh_summary = (
                        f"GitHub @{gh_username}: {gh_data.get('public_repos', 0)} repo publik, "
                        f"{gh_data.get('total_stars', 0)} stars."
                    )
                else:
                    gh_summary = gh_data.get("error", "Profil GitHub tidak ditemukan.")
            except Exception as exc:
                gh_summary = f"Gagal cek GitHub: {exc}"

        traces.append({
            "timestamp": ts,
            "step_name": f"Verifikasi Portofolio ({cand.name})",
            "tool_name": "github_checker.py",
            "status": "completed",
            "detail": gh_summary,
        })

        cv_input = f"{cand.raw_text or ''}\n\n[INFO VERIFIKASI GITHUB]: {gh_summary}"
        try:
            raw_eval = evaluate_cv(cv_text=cv_input, job_description=job_context)
            parsed = _extract_json_from_llm(raw_eval)
        except Exception as exc:
            parsed = {
                "candidate_summary": f"Evaluasi fallback karena gangguan LLM: {exc}",
                "technical_skills": {"score": 0, "reason": "Fallback"},
                "experience_projects": {"score": 0, "reason": "Fallback"},
                "github_linkedin": {"score": 10 if gh_verified else 0, "reason": gh_summary},
                "total_score": 10 if gh_verified else 0,
                "strengths": [],
                "weaknesses": ["Gagal memproses via LLM"],
            }

        skill_score = float(parsed.get("technical_skills", {}).get("score", 0))
        exp_score = float(parsed.get("experience_projects", {}).get("score", 0))
        port_score = float(parsed.get("github_linkedin", {}).get("score", 0))
        total_score = float(parsed.get("total_score", skill_score + exp_score + port_score))

        existing_eval = db.query(Evaluation).filter(Evaluation.candidate_id == cand.id).first()
        if existing_eval:
            eval_obj = existing_eval
        else:
            eval_obj = Evaluation(candidate_id=cand.id, job_id=job_id)
            db.add(eval_obj)

        eval_obj.total_score = total_score
        eval_obj.skill_score = skill_score
        eval_obj.experience_score = exp_score
        eval_obj.portfolio_score = port_score
        eval_obj.summary = parsed.get("candidate_summary", "")
        eval_obj.pros = json.dumps(parsed.get("strengths", []), ensure_ascii=False)
        eval_obj.cons = json.dumps(parsed.get("weaknesses", []), ensure_ascii=False)
        eval_obj.github_verified = gh_verified
        eval_obj.linkedin_verified = bool(cand.linkedin_url)
        eval_obj.reasoning_trace = json.dumps(parsed, ensure_ascii=False)

        evaluated_rows.append((cand, eval_obj))

    # Urutkan skor tertinggi ke terendah untuk menyusun peringkat & Top 5
    evaluated_rows.sort(key=lambda item: item[1].total_score, reverse=True)

    top_candidates_payload = []
    for idx, (cand, eval_obj) in enumerate(evaluated_rows, start=1):
        eval_obj.rank = idx
        # HITL Gate: berhenti di PENDING_APPROVAL, tidak boleh kirim email / buat Meet
        cand.status = "PENDING_APPROVAL" if idx <= 5 else "EVALUATED"
        if idx <= 5:
            top_candidates_payload.append({
                "id": cand.id,
                "rank": idx,
                "name": cand.name,
                "email": cand.email,
                "score": eval_obj.total_score,
                "github_url": cand.github_url,
                "github_verified": eval_obj.github_verified,
                "linkedin_url": cand.linkedin_url,
                "linkedin_verified": eval_obj.linkedin_verified,
                "summary": eval_obj.summary,
                "status": cand.status,
            })

    db.add(
        AuditLog(
            job_id=job_id,
            action="AGENT_RUN_COMPLETED",
            details=f"Agen mengevaluasi {len(evaluated_rows)} kandidat dan berhenti di PENDING_APPROVAL (Top 5 siap direview HRD).",
        )
    )
    db.commit()

    return {
        "job_id": job_id,
        "status": "PENDING_APPROVAL",
        "evaluated_count": len(evaluated_rows),
        "traces": traces,
        "top_candidates": top_candidates_payload,
    }
