from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routers import agent, approvals, audit, candidates, demo, evaluation, jobs, schedules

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


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "luma-backend"}
