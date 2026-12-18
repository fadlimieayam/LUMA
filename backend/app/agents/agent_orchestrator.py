
import json
import re
from urllib.parse import urlparse

from app.services.cv_parser import parse_cv
from app.services.github_checker import check_github_profile
from app.services.linkedin_checker import verify_linkedin_url
from app.services.cv_evaluator import evaluate_cv


def parse_evaluation_result(result):
    if isinstance(result, dict):
        return result

    text = str(result).strip()

    # Menghapus Markdown code fence jika ada
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)

    return json.loads(text)


def run_candidate_pipeline(
    filename: str,
    content: bytes,
    job_description: str,
    suggested_slots: list | None = None,
) -> dict:

    trace = []

    # 1. Parse CV
    try:
        candidate = parse_cv(filename, content)
        trace.append({
            "step": "parse_cv",
            "status": "success"
        })
    except Exception as error:
        return {
            "success": False,
            "error": f"Gagal membaca CV: {error}",
            "reasoning_trace": [{
                "step": "parse_cv",
                "status": "failed"
            }]
        }

    # 2. Verifikasi GitHub
    github_url = candidate.get("github_url")
    github_result = {
        "success": False,
        "error": "URL GitHub tidak tersedia"
    }

    if github_url:
        username = urlparse(github_url).path.strip("/").split("/")[0]

        try:
            github_result = check_github_profile(username)
        except Exception:
            github_result = {
                "success": False,
                "error": "Verifikasi GitHub gagal"
            }

    trace.append({
        "step": "verify_github",
        "status": (
            "success" if github_result.get("success")
            else "unverified"
        )
    })

    # 3. Verifikasi LinkedIn
    linkedin_result = verify_linkedin_url(
        candidate.get("linkedin_url")
    )

    trace.append({
        "step": "verify_linkedin",
        "status": (
            "success"
            if linkedin_result.get("valid") is True
            else "unverified"
        )
    })

    # 4. Evaluasi CV menggunakan AI
    try:
        evaluation_raw = evaluate_cv(
            candidate["raw_text"],
            job_description
        )

        evaluation = parse_evaluation_result(evaluation_raw)

        trace.append({
            "step": "evaluate_cv",
            "status": "success"
        })

    except Exception as error:
        trace.append({
            "step": "evaluate_cv",
            "status": "failed"
        })

        return {
            "success": False,
            "error": f"Evaluasi CV gagal: {error}",
            "candidate": candidate,
            "github": github_result,
            "linkedin": linkedin_result,
            "reasoning_trace": trace
        }

    # 5. Siapkan usulan slot, tanpa mengunci jadwal
    slots = suggested_slots or []

    trace.append({
        "step": "suggest_slots",
        "status": "success" if slots else "pending",
    })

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
        "status": "PENDING_APPROVAL"
    }
