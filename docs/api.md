# LUMA API Documentation (Backend FastAPI)

Dokumentasi lengkap REST API Backend **LUMA — Agen Asisten Rekrutmen & Penjadwalan Wawancara** yang selaras dengan implementasi terbaru di Swagger UI (`/docs`).

- **Base URL Lokal:** `http://localhost:8000`
- **Base URL Produksi (Live):** `https://luma-backend-ten.vercel.app`
- **Swagger UI Interaktif:** `https://luma-backend-ten.vercel.app/docs` (lokal: `http://localhost:8000/docs`)
- **Total Endpoint (Feature Freeze):** 20 endpoint (8 grup)

---

## Ringkasan Daftar Endpoint

| Grup | Method | Path | Deskripsi Singkat |
| :--- | :--- | :--- | :--- |
| Health | `GET` | `/` | Info status siap server & tautan dokumentasi |
| Health | `GET` | `/health` | Cek status kesehatan server backend & jenis DB |
| Health | `GET` | `/api/health/external` | Cek koneksi live ke Supabase, GitHub, Google OAuth, Brevo |
| Jobs | `POST` | `/api/jobs` | Buat lowongan baru beserta kriteria bebas HRD |
| Jobs | `GET` | `/api/jobs` | Ambil semua daftar lowongan |
| Jobs | `GET` | `/api/jobs/{job_id}` | Ambil detail satu lowongan |
| Candidates | `POST` | `/api/candidates/upload` | Multi-upload CV (`.pdf`/`.txt`) & ekstrak metadata awal |
| Candidates | `GET` | `/api/jobs/{job_id}/candidates` | Ambil daftar kandidat pada suatu lowongan |
| Demo | `POST` | `/api/demo/seed` | Isi 1 lowongan contoh + 15 CV sintetis instan |
| Demo | `POST` | `/api/demo/reset` | Bersihkan data demo secara aman (opsional `?reseed=true`) |
| AI Agent | `POST` | `/api/agent/run/{job_id}` | Jalankan evaluasi batch AI & berhenti di `PENDING_APPROVAL` |
| AI Agent | `POST` | `/api/candidates/{candidate_id}/evaluate` | Evaluasi AI satu kandidat (PyMuPDF + GitHub + LinkedIn + LLM) |
| AI Agent | `GET` | `/api/jobs/{job_id}/ranking` | Hitung & ambil peringkat seluruh kandidat terevaluasi |
| AI Agent | `GET` | `/api/jobs/{job_id}/shortlist` | Ambil shortlist Top-N kandidat (default Top 5) |
| Schedules | `GET` | `/api/schedules` | Ambil daftar jadwal wawancara aktif terkunci |
| Schedules | `POST` | `/api/schedules/check` | Cek bentrok tanggal & jam wawancara di database |
| Approvals (HITL) | `POST` | `/api/approvals/confirm` | Kunci jadwal, buat link Google Meet unik, kirim email Brevo |
| Approvals (HITL) | `POST` | `/api/approvals/reject` | Tolak kandidat & batalkan jadwal jika ada |
| Approvals (HITL) | `GET` | `/api/approvals/history` | Riwayat keputusan HRD (`INVITED` / `REJECTED`) + link Meet |
| Audit & History | `GET` | `/api/audit-logs` | Daftar jejak audit aktivitas sistem & keputusan HRD |

---

## 1. Health Check

### `GET /health`
Memastikan server FastAPI aktif.
- **Response `200 OK`:**
```json
{
  "status": "ok",
  "service": "luma-backend"
}
```

---

## 2. Jobs (Lowongan & Kriteria Bebas HRD)

### `POST /api/jobs`
Menyimpan lowongan baru beserta teks kriteria bebas yang diketik HRD.
- **Request Body:**
```json
{
  "title": "Backend Developer UMKM",
  "description": "Membangun REST API aplikasi kasir berbasis FastAPI.",
  "criteria_text": "Menguasai Python, FastAPI, SQL, dan Git. Nilai plus jika punya GitHub aktif.",
  "interview_duration_minutes": 30
}
```
- **Response `201 Created`:**
```json
{
  "id": 1,
  "title": "Backend Developer UMKM",
  "description": "Membangun REST API aplikasi kasir berbasis FastAPI.",
  "criteria_text": "Menguasai Python, FastAPI, SQL, dan Git. Nilai plus jika punya GitHub aktif.",
  "interview_duration_minutes": 30,
  "created_at": "2026-12-19T09:00:00"
}
```

### `GET /api/jobs`
Mengambil daftar seluruh lowongan (urut terbaru).

### `GET /api/jobs/{job_id}`
Mengambil detail satu lowongan berdasarkan `job_id`. Mengembalikan `404` jika tidak ditemukan.

---

## 3. Candidates (Multi-Upload CV)

### `POST /api/candidates/upload`
Menerima banyak file CV (`.pdf` atau `.txt`, maks 5 MB/file) melalui `multipart/form-data`.
- **Form Data:**
  - `job_id` *(int, wajib)*: ID lowongan tujuan
  - `files` *(array of files, wajib)*: satu atau lebih file `.pdf`/`.txt`
- **Response `200 OK`:**
```json
{
  "job_id": 1,
  "uploaded_count": 2,
  "candidates": [
    {
      "id": 1,
      "job_id": 1,
      "name": "Raka Pratama",
      "email": "raka@example.com",
      "file_name": "CV_Raka_Pratama.pdf",
      "github_url": "https://github.com/rakapratama",
      "linkedin_url": "https://linkedin.com/in/rakapratama",
      "status": "UPLOADED",
      "created_at": "2026-12-19T09:05:00"
    }
  ]
}
```

### `GET /api/jobs/{job_id}/candidates`
Mengambil daftar seluruh kandidat yang telah diunggah pada `job_id`.

---

## 4. Demo Cepat (Data Sintetis)

### `POST /api/demo/seed`
Mengisi 1 lowongan contoh dan 15 CV sintetis (100% fiktif, termasuk 1 CV jebakan *prompt-injection*) dalam 1 klik.
- **Response `200 OK`:**
```json
{
  "job_id": 1,
  "seeded_candidates": 15,
  "message": "Berhasil mengisi 1 lowongan dan 15 CV sintetis."
}
```

---

## 5. AI Agent (Evaluasi, Ranking & Shortlist)

### `POST /api/agent/run/{job_id}`
Menjalankan evaluasi batch AI (*Rubric Scoring* via `Groq Free API` + verifikasi GitHub) untuk seluruh kandidat pada `job_id`, menyusun Top 5, dan **berhenti di status `PENDING_APPROVAL`** (*Human-in-the-Loop Gate*).
- **Response `200 OK`:**
```json
{
  "job_id": 1,
  "status": "PENDING_APPROVAL",
  "evaluated_count": 15,
  "traces": [
    {
      "timestamp": "09:10:01",
      "step_name": "Verifikasi Portofolio (Raka Pratama)",
      "tool_name": "github_checker.py",
      "status": "completed",
      "detail": "GitHub @octocat: 8 repo publik, 120 stars."
    }
  ],
  "top_candidates": [
    {
      "id": 1,
      "rank": 1,
      "name": "Raka Pratama (Fiktif)",
      "email": "raka.pratama@example.com",
      "score": 92.0,
      "github_url": "https://github.com/octocat",
      "github_verified": true,
      "linkedin_url": "https://linkedin.com/in/raka-pratama",
      "linkedin_verified": true,
      "summary": "Sangat sesuai dengan kriteria Python & FastAPI.",
      "status": "PENDING_APPROVAL"
    }
  ]
}
```

### `POST /api/candidates/{candidate_id}/evaluate`
Menjalankan pipeline evaluasi AI (`agent_orchestrator.py`: CV parser + GitHub + LinkedIn + LLM Rubric Scoring) untuk 1 kandidat dan menetapkan status `PENDING_APPROVAL`.

### `GET /api/jobs/{job_id}/ranking`
Menghitung ulang dan mengembalikan peringkat seluruh kandidat yang sudah dievaluasi pada `job_id`.

### `GET /api/jobs/{job_id}/shortlist`
Mengambil daftar shortlist Top-N kandidat untuk direview HRD.
- **Query Params:** `limit` *(int, default `5`, rentang `1–100`)*

---

## 6. Schedules (Jadwal Internal & Anti-Bentrok)

### `GET /api/schedules`
Mengambil seluruh jadwal wawancara aktif (`SCHEDULED`) yang sudah dikunci di database.
- **Query Params:** `job_id` *(int, opsional)*

### `POST /api/schedules/check`
Mengecek apakah tanggal & jam wawancara pilihan HRD bentrok dengan jadwal lain di database.
- **Request Body:**
```json
{
  "job_id": 1,
  "scheduled_at": "2026-12-23T10:00:00+07:00",
  "duration_minutes": 30
}
```
- **Response `200 OK`:**
```json
{
  "available": true,
  "message": "Slot jadwal tersedia (23 Dec 2026, 10:00 WIB, durasi 30 menit).",
  "conflict_interview_id": null,
  "conflict_scheduled_at": null
}
```

---

## 7. Approvals (Human-in-the-Loop Gate Executor)

### `POST /api/approvals/confirm`
Dipanggil saat HRD menekan **"Konfirmasi Undangan Wawancara"**. Backend memvalidasi seluruh jadwal (anti-bentrok DB maupun antar kandidat dalam batch), membuat **link Google Meet unik per pelamar** via Google Meet REST API (`POST /v2/spaces`), mengunci jadwal di tabel `interviews`, mengirim email undangan HTML resmi via **Brevo API**, mengubah status kandidat ke `INVITED`, dan mencatat ke `audit_logs`.
- **Request Body** *(mendukung `selected_slot` ISO-8601 ATAU pasangan `interview_date` + `interview_time`; `email_override` opsional untuk demo)*:
```json
{
  "job_id": 1,
  "approvals": [
    {
      "candidate_id": 1,
      "interview_date": "2026-12-23",
      "interview_time": "10:00",
      "email_override": "penkfuad@gmail.com"
    }
  ]
}
```
- **Response `200 OK`:**
```json
{
  "job_id": 1,
  "status": "CONFIRMED",
  "sent_count": 1,
  "results": [
    {
      "candidate_id": 1,
      "candidate_name": "Raka Pratama (Fiktif)",
      "email": "penkfuad@gmail.com",
      "interview_id": 1,
      "scheduled_at": "2026-12-23T03:00:00",
      "scheduled_at_wib": "23 Dec 2026, 10:00 WIB",
      "meet_link": "https://meet.google.com/abc-defg-hij",
      "email_status": "sent",
      "message_id": "<20261218...@smtp-relay.mailin.fr>",
      "candidate_status": "INVITED"
    }
  ]
}
```
- **Kode Error:** `400` (input/email tidak valid), `404` (job/kandidat tidak ditemukan), `409` (jadwal bentrok), `502` (gangguan Google Meet API / Brevo API).

### `POST /api/approvals/reject`
Menolak satu atau lebih kandidat pada Approval Gate, membatalkan jadwal `Interview` jika ada, dan mencatat ke `audit_logs`.
- **Request Body** *(bisa pakai `candidate_id` tunggal atau `candidate_ids` array)*:
```json
{
  "job_id": 1,
  "candidate_ids": [2, 3],
  "reason": "Belum sesuai kriteria teknis"
}
```

### `GET /api/approvals/history`
Mengambil riwayat kandidat yang sudah diputuskan HRD (`INVITED` atau `REJECTED`) beserta jadwal WIB, `meet_link`, waktu pengiriman email, dan catatan keputusan.
- **Query Params:**
  - `job_id` *(int, opsional)*
  - `status` *(string, opsional: `INVITED` atau `REJECTED`)*

---

## 8. Audit & History

### `GET /api/audit-logs`
Mengambil daftar jejak audit aktivitas sistem dan keputusan HRD (urut terbaru).
- **Query Params:**
  - `job_id` *(int, opsional)*
  - `action` *(string, opsional, misal `APPROVAL_CONFIRMED`, `APPROVAL_REJECTED`, `UPLOAD_CVS`)*
  - `limit` *(int, default `50`, rentang `1–200`)*
- **Response `200 OK`:**
```json
{
  "total": 2,
  "items": [
    {
      "id": 10,
      "job_id": 1,
      "job_title": "Backend Developer UMKM",
      "candidate_id": 1,
      "candidate_name": "Raka Pratama (Fiktif)",
      "action": "APPROVAL_CONFIRMED",
      "details": "Undangan wawancara dikirim ke penkfuad@gmail.com | Jadwal: 23 Dec 2026, 10:00 WIB | Meet: https://meet.google.com/abc-defg-hij",
      "created_at": "2026-12-19T09:15:00",
      "timestamp_wib": "19 Dec 2026, 16:15 WIB"
    }
  ]
}
```
