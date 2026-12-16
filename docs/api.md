# LUMA API Contract (Backend <-> Frontend)

Base URL lokal: `http://localhost:8000`

## 1. Health Check
- `GET /health`
- Response `200`: `{"status": "ok", "service": "luma-backend"}`

## 2. Buat Lowongan & Rubrik
- `POST /api/jobs`
- Body:
```json
{
  "title": "Frontend Developer Junior",
  "rubric": "Skill React/TS (40), Proyek (25), Pengalaman (15), Kejelasan CV (10), Portofolio (10)"
}
```
- Response `201`: `{"job_id": "job_001", "status": "CREATED"}`

## 3. Upload Batch CV (PDF / TXT)
- `POST /api/jobs/{job_id}/upload-cvs` (`multipart/form-data`, field `files`)
- Response `200`: `{"uploaded": 5, "candidate_ids": ["cv_1", "cv_2", "..."]}`

## 4. Jalankan Agen Otonom (9router + Tool Calling)
- `POST /api/jobs/{job_id}/run`
- Response `202`: `{"job_id": "job_001", "status": "RUNNING"}`
- Cek progress live: `GET /api/jobs/{job_id}/status`

## 5. Ambil Usulan Top 5 (Approval Gate)
- `GET /api/jobs/{job_id}/proposals`
- Response `200`:
```json
{
  "proposal_id": "prop_001",
  "status": "PENDING_APPROVAL",
  "candidates": [
    {
      "candidate_id": "cv_1",
      "name": "Andi Pratama (Fiktif)",
      "email": "andi.dummy@example.com",
      "score": 88,
      "github_verified": true,
      "summary": "Cocok kuat di React/TS dengan 4 repo asli aktif.",
      "proposed_slot": "2026-12-23T10:00:00+07:00"
    }
  ]
}
```

## 6. Konfirmasi Undangan Wawancara (Human-in-the-Loop Executor)
- `POST /api/proposals/{proposal_id}/confirm`
- Body:
```json
{
  "approved": [
    {"candidate_id": "cv_1", "slot": "2026-12-23T10:00:00+07:00"}
  ]
}
```
- Response `200`: mengembalikan `meet_link`, `calendar_event_id`, dan status `INVITED`.
