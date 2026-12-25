"""Orkestrator Agen AI LUMA (Anggota 1 — AI Agent Engineer).

Hari 5 Upgrades:
1. Optimasi kecepatan batch 15 CV via asyncio.Semaphore(3) + rate-limit guard ringan.
2. Structured trace logging (`timestamp`, `step`, `tool_name`, `status`, `duration_ms`,
   `detail`, `formatted`) agar siap ditampilkan di Live Agent Trace UI Frontend.
3. Deteksi prompt-injection & ranking deterministik yang tetap menjaga batas
   Human-in-the-Loop (selalu berhenti di status `PENDING_APPROVAL`).
4. Kompatibel penuh ke belakang dengan `run_candidate_pipeline(...)` dan `parse_evaluation_result(...)`.
"""

import asyncio
import json
import re
import time
from collections.abc import Callable
from datetime import datetime, timedelta, timezone
from typing import Any
from urllib.parse import urlparse

from app.services.cv_evaluator import evaluate_cv, evaluate_cv_async
from app.services.cv_parser import parse_cv
from app.services.github_checker import check_github_profile, normalize_github_username
from app.services.linkedin_checker import verify_linkedin_url
from app.services.prompt_guard import detect_prompt_injection

WIB = timezone(timedelta(hours=7))
DEFAULT_MAX_CONCURRENCY = 3
DEFAULT_MIN_INTERVAL_SEC = 0.12


def _make_trace(
    *,
    step: str,
    tool_name: str,
    status: str,
    detail: str,
    candidate_name: str | None = None,
    duration_ms: int | None = None,
    on_trace: Callable[[dict[str, Any]], None] | None = None,
) -> dict[str, Any]:
    now_wib = datetime.now(WIB).strftime("%H:%M:%S WIB")
    target = f'("{candidate_name}")' if candidate_name else "()"
    dur = f" ({duration_ms}ms)" if duration_ms is not None else ""
    event: dict[str, Any] = {
        "timestamp": now_wib,
        "step": step,
        "step_name": step,
        "tool_name": tool_name,
        "status": status,
        "candidate": candidate_name,
        "duration_ms": duration_ms,
        "detail": detail,
        "formatted": f"[Tool] {step}{target} [{status.upper()}]{dur} - {detail}",
    }
    if on_trace is not None:
        on_trace(event)
    return event


def _clamp_int(value: Any, low: int, high: int) -> int:
    try:
        num = round(float(value))
    except (TypeError, ValueError):
        num = 0
    return max(low, min(high, num))


def _normalize_evaluation(raw_eval: dict[str, Any], injection_findings: list[str]) -> dict[str, Any]:
    """Pastikan struktur skor rubrik konsisten (50 + 30 + 20 = 100)."""
    tech = raw_eval.get("technical_skills") or {}
    exp = raw_eval.get("experience_projects") or {}
    port = raw_eval.get("github_linkedin") or {}

    tech_score = _clamp_int(tech.get("score", 0), 0, 50)
    exp_score = _clamp_int(exp.get("score", 0), 0, 30)
    port_score = _clamp_int(port.get("score", 0), 0, 20)
    total_score = tech_score + exp_score + port_score

    weaknesses = list(raw_eval.get("weaknesses") or [])
    if injection_findings:
        weaknesses.insert(
            0,
            "Terdeteksi upaya prompt-injection di dalam teks CV (diabaikan saat evaluasi).",
        )

    risk_notes = str(raw_eval.get("risk_notes") or "").strip()
    if not risk_notes and weaknesses:
        risk_notes = "; ".join(str(w).strip() for w in weaknesses[:2] if str(w).strip())
    elif injection_findings and "prompt-injection" not in risk_notes.lower():
        risk_notes = (
            f"Terdeteksi upaya prompt-injection di teks CV. {risk_notes}".strip()
        )

    recommendation = raw_eval.get("recommendation", "Consider")
    if injection_findings:
        recommendation = "Not Recommended"

    return {
        **raw_eval,
        "technical_skills": {
            "score": tech_score,
            "max_score": 50,
            "reason": tech.get("reason", "Tidak tersedia"),
        },
        "experience_projects": {
            "score": exp_score,
            "max_score": 30,
            "reason": exp.get("reason", "Tidak tersedia"),
        },
        "github_linkedin": {
            "score": port_score,
            "max_score": 20,
            "reason": port.get("reason", "Tidak tersedia"),
        },
        "total_score": total_score,
        "strengths": list(raw_eval.get("strengths") or []),
        "weaknesses": weaknesses,
        "risk_notes": risk_notes,
        "rejection_reason": raw_eval.get("rejection_reason"),
        "recommendation": recommendation,
        "prompt_injection_detected": bool(injection_findings),
        "injection_snippets": injection_findings[:3],
    }


def _enrich_rank_risk_and_rejection(
    ranked: list[dict[str, Any]],
    top_k: int,
) -> None:
    """Menambahkan Catatan Risiko (rank 4–5 / batas bawah Top N) & Alasan Tidak Lolos (> Top N)."""
    if not ranked:
        return

    top1_score = ranked[0]["total_score"]
    cutoff_idx = min(top_k, len(ranked)) - 1
    cutoff_score = ranked[cutoff_idx]["total_score"] if cutoff_idx >= 0 else 0

    for item in ranked:
        rank = item["rank"]
        ev = item["evaluation"]
        score = item["total_score"]
        weaknesses = ev.get("weaknesses") or []
        main_gap = weaknesses[0] if weaknesses else ""

        base_risk = str(ev.get("risk_notes") or "").strip()
        notes: list[str] = [base_risk] if base_risk else []

        if rank > top_k:
            gap_to_top = max(0, cutoff_score - score)
            if ev.get("prompt_injection_detected"):
                rejection = (
                    f"Tidak lolos Top {top_k} (peringkat #{rank}): terdeteksi upaya "
                    "prompt-injection di teks CV dan tidak memenuhi rubrik utama."
                )
            elif main_gap:
                rejection = (
                    f"Tidak lolos Top {top_k} (peringkat #{rank}, skor {score}/100, "
                    f"selisih {gap_to_top} poin dari batas Top {top_k}): {main_gap}"
                )
            else:
                rejection = (
                    f"Tidak lolos Top {top_k} (peringkat #{rank}, skor {score}/100): "
                    f"skor di bawah batas Top {top_k} ({cutoff_score}/100)."
                )
            ev["rejection_reason"] = rejection
            if rejection not in notes:
                notes.append(rejection)
        elif rank >= 4:
            gap_to_first = max(0, top1_score - score)
            border_note = (
                f"Catatan risiko peringkat #{rank}: selisih {gap_to_first} poin dari peringkat #1"
            )
            if not item.get("github_verified"):
                border_note += "; portofolio GitHub belum terverifikasi"
            if main_gap:
                border_note += f"; perhatian: {main_gap}"
            if border_note not in notes:
                notes.append(border_note)
            ev["rejection_reason"] = None
        else:
            ev["rejection_reason"] = None

        final_risk = " | ".join(n for n in notes if n)
        ev["risk_notes"] = final_risk
        item["risk_notes"] = final_risk
        item["rejection_reason"] = ev["rejection_reason"]


def _extract_github_username(github_url: str | None) -> str | None:
    """Ekstrak dan normalisasi username GitHub dari URL atau teks profil."""
    if not github_url:
        return None
    normalized = normalize_github_username(github_url)
    if normalized:
        return normalized
    parts = [p for p in urlparse(github_url).path.strip("/").split("/") if p]
    return parts[0] if parts else None


def _build_unreadable_evaluation(reason: str) -> dict[str, Any]:
    """Membuat output rubrik standar (skor 0) untuk CV kosong/scan gambar/rusak."""
    return _normalize_evaluation(
        {
            "candidate_summary": reason,
            "technical_skills": {"score": 0, "reason": "Teks CV tidak terbaca"},
            "experience_projects": {"score": 0, "reason": "Teks CV tidak terbaca"},
            "github_linkedin": {"score": 0, "reason": "Teks CV tidak terbaca"},
            "strengths": [],
            "weaknesses": [reason],
            "recommendation": "Not Recommended",
        },
        [],
    )


def parse_evaluation_result(result: Any) -> dict[str, Any]:
    if isinstance(result, dict):
        return result

    text = str(result).strip()
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL | re.IGNORECASE).strip()

    # Menghapus Markdown code fence jika ada
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)

    candidates = [text]
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if match:
        candidates.append(match.group(0))

    last_err: Exception | None = None
    for cand in candidates:
        for variant in (cand, re.sub(r",\s*([}\]])", r"\1", cand)):
            try:
                return json.loads(variant)
            except json.JSONDecodeError as err:
                last_err = err
    raise last_err or json.JSONDecodeError("JSON tidak valid", text, 0)


def run_candidate_pipeline(
    filename: str,
    content: bytes,
    job_description: str,
    suggested_slots: list | None = None,
) -> dict:
    """Pipeline sinkron untuk 1 kandidat (kompatibel penuh dengan versi sebelumnya)."""
    trace: list[dict[str, Any]] = []

    # 1. Parse CV
    t0 = time.perf_counter()
    try:
        candidate = parse_cv(filename, content)
        parse_ok = candidate.get("is_readable", bool(candidate.get("raw_text", "").strip()))
        trace.append(_make_trace(
            step="parse_cv",
            tool_name="cv_parser.py",
            status="success" if parse_ok else "warning",
            candidate_name=filename,
            duration_ms=int((time.perf_counter() - t0) * 1000),
            detail=candidate.get("parse_message", f"Berhasil ekstrak teks dari {filename}"),
        ))
    except Exception as error:
        trace.append(_make_trace(
            step="parse_cv",
            tool_name="cv_parser.py",
            status="failed",
            candidate_name=filename,
            duration_ms=int((time.perf_counter() - t0) * 1000),
            detail=f"Gagal membaca CV: {error}",
        ))
        return {
            "success": False,
            "error": f"Gagal membaca CV: {error}",
            "reasoning_trace": trace,
        }

    # Guard CV kosong / PDF scan gambar / file rusak -> skor 0 tanpa crash
    if not candidate.get("is_readable", True):
        unreadable_msg = candidate.get(
            "parse_message",
            "Teks tidak terbaca (kemungkinan PDF kosong atau scan gambar).",
        )
        return {
            "success": True,
            "candidate": {
                "filename": candidate["filename"],
                "email": candidate["email"],
                "github_url": candidate["github_url"],
                "linkedin_url": candidate["linkedin_url"],
            },
            "github": {"success": False, "status": "SKIPPED", "error": "Dilewati karena CV tidak terbaca"},
            "linkedin": {"valid": False, "status": "SKIPPED", "message": "Dilewati karena CV tidak terbaca"},
            "evaluation": _build_unreadable_evaluation(unreadable_msg),
            "suggested_slots": [],
            "reasoning_trace": trace,
            "status": "PENDING_APPROVAL",
        }

    # 1b. Deteksi prompt-injection
    injection_findings = detect_prompt_injection(candidate.get("raw_text", ""))
    if injection_findings:
        trace.append(_make_trace(
            step="prompt_guard",
            tool_name="prompt_guard.py",
            status="warning",
            candidate_name=filename,
            detail=f"Terdeteksi {len(injection_findings)} indikasi prompt-injection",
        ))

    # 2. Verifikasi GitHub
    t_gh = time.perf_counter()
    github_url = candidate.get("github_url")
    github_result: dict[str, Any] = {
        "success": False,
        "error": "URL GitHub tidak tersedia",
    }

    if github_url:
        username = _extract_github_username(github_url)
        if username:
            try:
                github_result = check_github_profile(username)
            except Exception as exc:
                github_result = {
                    "success": False,
                    "error": f"Verifikasi GitHub gagal: {type(exc).__name__}",
                }

    trace.append(_make_trace(
        step="verify_github",
        tool_name="github_checker.py",
        status="success" if github_result.get("success") else "unverified",
        candidate_name=filename,
        duration_ms=int((time.perf_counter() - t_gh) * 1000),
        detail=(
            f"GitHub terverifikasi ({github_result.get('public_repos', 0)} repo publik)"
            if github_result.get("success")
            else github_result.get("error", "Profil tidak terverifikasi")
        ),
    ))

    # 3. Verifikasi LinkedIn
    t_li = time.perf_counter()
    linkedin_result = verify_linkedin_url(candidate.get("linkedin_url"))
    trace.append(_make_trace(
        step="verify_linkedin",
        tool_name="linkedin_checker.py",
        status="success" if linkedin_result.get("valid") is True else "unverified",
        candidate_name=filename,
        duration_ms=int((time.perf_counter() - t_li) * 1000),
        detail=linkedin_result.get("message", "Status LinkedIn diperiksa"),
    ))

    # 4. Evaluasi CV menggunakan AI
    t_eval = time.perf_counter()
    try:
        evaluation_raw = evaluate_cv(candidate["raw_text"], job_description)
        evaluation = _normalize_evaluation(
            parse_evaluation_result(evaluation_raw),
            injection_findings,
        )
        trace.append(_make_trace(
            step="evaluate_cv",
            tool_name="cv_evaluator.py",
            status="success",
            candidate_name=filename,
            duration_ms=int((time.perf_counter() - t_eval) * 1000),
            detail=f"Skor {evaluation['total_score']}/100 ({evaluation['recommendation']})",
        ))
    except Exception as error:
        trace.append(_make_trace(
            step="evaluate_cv",
            tool_name="cv_evaluator.py",
            status="failed",
            candidate_name=filename,
            duration_ms=int((time.perf_counter() - t_eval) * 1000),
            detail=f"Evaluasi CV gagal: {error}",
        ))
        return {
            "success": False,
            "error": f"Evaluasi CV gagal: {error}",
            "candidate": candidate,
            "github": github_result,
            "linkedin": linkedin_result,
            "reasoning_trace": trace,
        }

    # 5. Siapkan usulan slot, tanpa mengunci jadwal (HITL Gate)
    slots = suggested_slots or []
    trace.append(_make_trace(
        step="suggest_slots",
        tool_name="agent_orchestrator.py",
        status="success" if slots else "pending",
        candidate_name=filename,
        detail=f"{len(slots)} slot diusulkan (STOP di PENDING_APPROVAL)",
    ))

    # 6. Hasil akhir
    return {
        "success": True,
        "candidate": {
            "filename": candidate["filename"],
            "email": candidate["email"],
            "github_url": github_url,
            "linkedin_url": candidate["linkedin_url"],
        },
        "github": github_result,
        "linkedin": linkedin_result,
        "evaluation": evaluation,
        "suggested_slots": slots,
        "reasoning_trace": trace,
        "status": "PENDING_APPROVAL",
    }


async def _evaluate_single_record_async(
    record: dict[str, Any],
    job_description: str,
    semaphore: asyncio.Semaphore,
    rate_lock: asyncio.Lock,
    last_call_ts: list[float],
    min_interval_sec: float,
    verify_external: bool = True,
    on_trace: Callable[[dict[str, Any]], None] | None = None,
) -> dict[str, Any]:
    name = record.get("name") or record.get("filename") or "kandidat"
    raw_text = record.get("raw_text") or ""
    github_url = record.get("github_url")
    linkedin_url = record.get("linkedin_url")
    trace: list[dict[str, Any]] = []

    async with semaphore:
        # 1. Deteksi prompt-injection
        injection_findings = detect_prompt_injection(raw_text)
        if injection_findings:
            trace.append(_make_trace(
                step="prompt_guard",
                tool_name="prompt_guard.py",
                status="warning",
                candidate_name=name,
                detail=f"Terdeteksi {len(injection_findings)} indikasi prompt-injection (ditandai & diabaikan)",
                on_trace=on_trace,
            ))

        # 2. Guard CV kosong / terlalu pendek (< 50 karakter)
        if len(raw_text.strip()) < 50:
            reason = "Teks tidak terbaca: CV kosong atau PDF scan gambar (< 50 karakter)."
            trace.append(_make_trace(
                step="parse_cv",
                tool_name="cv_parser.py",
                status="warning",
                candidate_name=name,
                detail=reason,
                on_trace=on_trace,
            ))
            evaluation = _build_unreadable_evaluation(reason)
            if injection_findings:
                evaluation = _normalize_evaluation(evaluation, injection_findings)
            return {
                "id": record.get("id"),
                "name": name,
                "email": record.get("email"),
                "github_url": github_url,
                "linkedin_url": linkedin_url,
                "github_verified": False,
                "linkedin_verified": False,
                "evaluation": evaluation,
                "total_score": 0,
                "model_used": None,
                "reasoning_trace": trace,
                "status": "PENDING_APPROVAL",
            }

        # 3. Verifikasi GitHub & LinkedIn paralel (non-blocking)
        async def _run_gh() -> dict[str, Any]:
            if not verify_external or not github_url:
                return {"success": False, "error": "URL GitHub tidak tersedia"}
            username = _extract_github_username(github_url)
            if not username:
                return {"success": False, "error": "Username GitHub tidak valid"}
            t_gh = time.perf_counter()
            try:
                res = await asyncio.to_thread(check_github_profile, username)
            except Exception as exc:
                res = {"success": False, "error": f"Gagal cek GitHub: {type(exc).__name__}"}
            trace.append(_make_trace(
                step="verify_github",
                tool_name="github_checker.py",
                status="success" if res.get("success") else "unverified",
                candidate_name=name,
                duration_ms=int((time.perf_counter() - t_gh) * 1000),
                detail=(
                    f"GitHub @{username}: {res.get('public_repos', 0)} repo publik"
                    if res.get("success")
                    else res.get("error", "Profil tidak ditemukan")
                ),
                on_trace=on_trace,
            ))
            return res

        async def _run_li() -> dict[str, Any]:
            if not verify_external or not linkedin_url:
                return {"valid": False, "status": "NOT_PROVIDED", "message": "URL LinkedIn tidak tersedia"}
            t_li = time.perf_counter()
            res = await asyncio.to_thread(verify_linkedin_url, linkedin_url)
            trace.append(_make_trace(
                step="verify_linkedin",
                tool_name="linkedin_checker.py",
                status="success" if res.get("valid") is True else "unverified",
                candidate_name=name,
                duration_ms=int((time.perf_counter() - t_li) * 1000),
                detail=res.get("message", "LinkedIn diperiksa"),
                on_trace=on_trace,
            ))
            return res

        gh_res, li_res = await asyncio.gather(_run_gh(), _run_li())

        gh_summary = (
            f"GitHub terverifikasi: {gh_res.get('public_repos', 0)} repo publik, "
            f"{gh_res.get('total_stars', 0)} stars."
            if gh_res.get("success")
            else gh_res.get("error", "Tidak tersedia")
        )
        cv_input = f"{raw_text}\n\n[INFO VERIFIKASI GITHUB]: {gh_summary}"

        # 4. Rate-limit guard + evaluasi LLM via Groq Free API
        async with rate_lock:
            now = time.perf_counter()
            wait = min_interval_sec - (now - last_call_ts[0])
            if wait > 0:
                await asyncio.sleep(wait)
            last_call_ts[0] = time.perf_counter()

        t_eval = time.perf_counter()
        model_used: str | None = None
        try:
            raw_json, model_used = await evaluate_cv_async(cv_input, job_description)
            evaluation = _normalize_evaluation(
                parse_evaluation_result(raw_json),
                injection_findings,
            )
            trace.append(_make_trace(
                step="evaluate_cv",
                tool_name="cv_evaluator.py",
                status="success",
                candidate_name=name,
                duration_ms=int((time.perf_counter() - t_eval) * 1000),
                detail=f"Skor {evaluation['total_score']}/100 via {model_used}",
                on_trace=on_trace,
            ))
        except Exception as exc:
            evaluation = _normalize_evaluation(
                {
                    "candidate_summary": f"Evaluasi fallback karena gangguan LLM: {exc}",
                    "technical_skills": {"score": 0, "reason": "Fallback"},
                    "experience_projects": {"score": 0, "reason": "Fallback"},
                    "github_linkedin": {"score": 10 if gh_res.get("success") else 0, "reason": gh_summary},
                    "strengths": [],
                    "weaknesses": ["Gagal memproses via LLM"],
                    "recommendation": "Consider",
                },
                injection_findings,
            )
            trace.append(_make_trace(
                step="evaluate_cv",
                tool_name="cv_evaluator.py",
                status="failed",
                candidate_name=name,
                duration_ms=int((time.perf_counter() - t_eval) * 1000),
                detail=f"Evaluasi gagal: {type(exc).__name__}",
                on_trace=on_trace,
            ))

        return {
            "id": record.get("id"),
            "name": name,
            "email": record.get("email"),
            "github_url": github_url,
            "linkedin_url": linkedin_url,
            "github_verified": bool(gh_res.get("success")),
            "linkedin_verified": li_res.get("valid") is True,
            "evaluation": evaluation,
            "total_score": evaluation["total_score"],
            "model_used": model_used,
            "reasoning_trace": trace,
            "status": "PENDING_APPROVAL",
        }


async def run_batch_candidates_async(
    candidates: list[dict[str, Any]],
    job_description: str,
    *,
    suggested_slots: list[str] | None = None,
    top_k: int = 5,
    max_concurrency: int = DEFAULT_MAX_CONCURRENCY,
    min_interval_sec: float = DEFAULT_MIN_INTERVAL_SEC,
    verify_external: bool = True,
    on_trace: Callable[[dict[str, Any]], None] | None = None,
) -> dict[str, Any]:
    """Menjalankan evaluasi paralel untuk sekumpulan kandidat (misal 15 CV) secara aman.

    Berhenti ketat di status `PENDING_APPROVAL` (Human-in-the-Loop Gate).
    """
    t_start = time.perf_counter()
    semaphore = asyncio.Semaphore(max_concurrency)
    rate_lock = asyncio.Lock()
    last_call_ts = [0.0]

    all_traces: list[dict[str, Any]] = []
    all_traces.append(_make_trace(
        step="batch_start",
        tool_name="agent_orchestrator.py",
        status="success",
        detail=f"Memulai evaluasi {len(candidates)} CV (Semaphore={max_concurrency})",
        on_trace=on_trace,
    ))

    results = await asyncio.gather(
        *(
            _evaluate_single_record_async(
                cand,
                job_description,
                semaphore=semaphore,
                rate_lock=rate_lock,
                last_call_ts=last_call_ts,
                min_interval_sec=min_interval_sec,
                verify_external=verify_external,
                on_trace=on_trace,
            )
            for cand in candidates
        )
    )

    for item in results:
        all_traces.extend(item["reasoning_trace"])

    # Urutkan deterministik: bebas prompt-injection dulu -> skor tertinggi -> skill -> github_verified
    ranked = sorted(
        results,
        key=lambda r: (
            not r["evaluation"]["prompt_injection_detected"],
            r["total_score"],
            r["evaluation"]["technical_skills"]["score"],
            r["github_verified"],
        ),
        reverse=True,
    )

    slots = suggested_slots or []
    for idx, item in enumerate(ranked, start=1):
        item["rank"] = idx
        item["is_top_5"] = idx <= top_k
        item["is_top_n"] = idx <= top_k
        item["status"] = "PENDING_APPROVAL" if idx <= top_k else "EVALUATED"
        if idx <= top_k and idx - 1 < len(slots):
            item["suggested_slot"] = slots[idx - 1]

    _enrich_rank_risk_and_rejection(ranked, top_k=top_k)

    top_candidates = ranked[:top_k]
    elapsed_sec = round(time.perf_counter() - t_start, 2)

    all_traces.append(_make_trace(
        step="hitl_gate",
        tool_name="agent_orchestrator.py",
        status="pending_approval",
        duration_ms=int(elapsed_sec * 1000),
        detail=(
            f"STOP di PENDING_APPROVAL ({len(top_candidates)} kandidat teratas siap direview HRD; "
            f"tidak ada email/event dikirim)"
        ),
        on_trace=on_trace,
    ))

    return {
        "status": "PENDING_APPROVAL",
        "metrics": {
            "total_candidates": len(candidates),
            "elapsed_sec": elapsed_sec,
            "max_concurrency": max_concurrency,
            "injection_flagged_count": sum(
                1 for r in ranked if r["evaluation"]["prompt_injection_detected"]
            ),
            "trace_count": len(all_traces),
        },
        "top_candidates": top_candidates,
        "ranked_candidates": ranked,
        "traces": all_traces,
    }
