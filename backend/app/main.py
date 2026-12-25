import os
import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.database import Base, IS_SQLITE, engine
from app.routers import agent, approvals, audit, candidates, demo, evaluation, jobs, schedules
from app.services.google_meet import get_google_access_token

# Buat tabel database otomatis saat server start
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LUMA — Agen Rekrutmen & Penjadwalan Wawancara API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs.router)
app.include_router(candidates.router)
app.include_router(schedules.router)
app.include_router(agent.router)
app.include_router(demo.router)
app.include_router(evaluation.router)
app.include_router(approvals.router)
app.include_router(audit.router)


@app.get("/")
def root():
    return {
        "service": "luma-backend",
        "status": "ready",
        "db": "sqlite" if IS_SQLITE else "postgresql",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "luma-backend", "db": "sqlite" if IS_SQLITE else "postgresql"}


@app.get("/api/health/external")
async def external_health_check():
    """Uji konektivitas non-destruktif ke seluruh layanan eksternal (DB, GitHub, Google OAuth, Brevo)."""
    results = {}

    # 1. Database (Supabase PostgreSQL / SQLite)
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        results["database"] = {"ok": True, "type": "sqlite" if IS_SQLITE else "postgresql"}
    except Exception as exc:
        results["database"] = {"ok": False, "error": str(exc)}

    async with httpx.AsyncClient(timeout=10.0) as client:
        # 2. GitHub REST API
        try:
            r_gh = await client.get(
                "https://api.github.com/zen",
                headers={"User-Agent": "LUMA-Recruitment-Agent"},
            )
            results["github_api"] = {"ok": r_gh.status_code == 200, "status_code": r_gh.status_code}
        except Exception as exc:
            results["github_api"] = {"ok": False, "error": str(exc)}

        # 3. Google OAuth Token (untuk Google Meet REST API)
        try:
            token = await get_google_access_token()
            results["google_meet_oauth"] = {"ok": bool(token)}
        except Exception as exc:
            results["google_meet_oauth"] = {"ok": False, "error": str(exc)}

        # 4. Brevo API (cek akun tanpa mengirim email)
        brevo_key = os.getenv("BREVO_API_KEY", "").strip()
        if not brevo_key or brevo_key == "your_brevo_free_api_key_here":
            results["brevo_api"] = {"ok": False, "error": "BREVO_API_KEY belum dikonfigurasi"}
        else:
            try:
                r_br = await client.get(
                    "https://api.brevo.com/v3/account",
                    headers={"accept": "application/json", "api-key": brevo_key},
                )
                results["brevo_api"] = {"ok": r_br.status_code == 200, "status_code": r_br.status_code}
            except Exception as exc:
                results["brevo_api"] = {"ok": False, "error": str(exc)}

    all_ok = all(item.get("ok") for item in results.values())
    return {"status": "ok" if all_ok else "degraded", "checks": results}
