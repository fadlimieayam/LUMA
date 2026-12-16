# Daftar Endpoint API yang Dibutuhkan Frontend (dari Anggota 2 — Backend FastAPI)

Dokumen ini berisi daftar endpoint REST API yang dibutuhkan oleh Frontend (`/frontend`) agar bisa terhubung dengan Backend FastAPI dan Agen AI.

Base URL lokal sementara: `http://localhost:8000` (disarankan menggunakan variabel environment `NEXT_PUBLIC_API_BASE_URL` di Frontend).

---

## 1. Health Check
- **Method & Path:** `GET /health`
- **Kegunaan:** Memastikan server backend aktif sebelum demo atau saat halaman dibuka.
- **Contoh Response (`200 OK`):**
```json
{
  "status": "ok"
}
```

---

## 2. Lowongan Kerja (Jobs)
### a. Simpan Lowongan & Kriteria Skill
- **Method & Path:** `POST /api/jobs`
- **Kegunaan:** Menyimpan kriteria posisi dari Tab 1 (*Lowongan & Upload CV*).
- **Contoh Request Body:**
```json
{
  "title": "Junior Frontend Engineer",
  "department": "Engineering",
  "experience_level": "0-2 Tahun",
  "required_skills": ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  "description": "Membangun antarmuka web modern yang terhubung ke FastAPI."
}
```
- **Contoh Response (`201 Created`):**
```json
{
  "id": "job-001",
  "title": "Junior Frontend Engineer",
  "created_at": "2026-12-16T12:00:00Z"
}
```

### b. Ambil Daftar Lowongan
- **Method & Path:** `GET /api/jobs`
- **Kegunaan:** Menampilkan daftar lowongan tersimpan di Dashboard HRD.

---

## 3. Multi-Upload CV Kandidat
- **Method & Path:** `POST /api/candidates/upload`
- **Content-Type:** `multipart/form-data`
- **Kegunaan:** Menerima banyak file CV (PDF/TXT) sekaligus dari komponen Drag & Drop di Tab 1.
- **Field Form Data:**
  - `job_id`: string (ID lowongan)
  - `files`: array file PDF/TXT
- **Contoh Response (`200 OK`):**
```json
{
  "job_id": "job-001",
  "uploaded_count": 5,
  "candidates": [
    { "id": "cand-1", "file_name": "CV_Raka_Pratama.pdf", "status": "ready" }
  ]
}
```

---

## 4. Demo Cepat (Data Sintetis)
- **Method & Path:** `POST /api/demo/seed`
- **Kegunaan:** Dipanggil saat HRD/Juri menekan tombol **"Coba Demo Cepat (Data Sintetis)"** di Header untuk langsung mengisi 1 lowongan + 15 CV sintetis.
- **Contoh Response (`200 OK`):**
```json
{
  "job_id": "demo-job-001",
  "message": "Berhasil mengisi 1 lowongan dan 15 CV sintetis."
}
```

---

## 5. Jalankan Agen AI & Live Trace
- **Method & Path:** `POST /api/agent/run/{job_id}`
- **Kegunaan:** Memicu orkestrator Agen AI (parse CV -> verifikasi GitHub/LinkedIn -> Rubric Scoring -> cek jadwal Calendar) dan berhenti di status `PENDING_APPROVAL`.
- **Contoh Response (`200 OK`):**
```json
{
  "job_id": "job-001",
  "status": "PENDING_APPROVAL",
  "traces": [
    {
      "timestamp": "12:03:01",
      "step_name": "Ekstraksi Teks CV & Sanitasi",
      "tool_name": "cv_parser.py",
      "status": "completed",
      "detail": "5 CV berhasil diekstrak."
    }
  ],
  "top_candidates": [
    {
      "id": "cand-1",
      "name": "Raka Pratama",
      "email": "raka@example.com",
      "score": 94,
      "github_url": "https://github.com/rakapratama-dev",
      "github_verified": true,
      "linkedin_url": "https://linkedin.com/in/rakapratama",
      "linkedin_verified": true,
      "matched_skills": ["Next.js", "React", "TypeScript"],
      "reasoning": "Memenuhi seluruh skill wajib dengan proyek aktif.",
      "recommended_slot": "2026-12-18T09:00:00+07:00"
    }
  ]
}
```

---

## 6. Slot Jadwal Google Calendar
- **Method & Path:** `GET /api/calendar/slots`
- **Kegunaan:** Mengisi pilihan dropdown ubah jam wawancara alternatif untuk masing-masing kandidat di Tab 3 (*Approval Gate*).
- **Contoh Response (`200 OK`):**
```json
{
  "slots": [
    {
      "start": "2026-12-18T09:00:00+07:00",
      "end": "2026-12-18T09:45:00+07:00",
      "label": "Kamis, 18 Des 2026 • 09:00 – 09:45 WIB"
    }
  ]
}
```

---

## 7. Approval Gate (Konfirmasi / Tolak Undangan)
### a. Konfirmasi Undangan Wawancara
- **Method & Path:** `POST /api/approvals/confirm`
- **Kegunaan:** Dipanggil saat HRD klik tombol hijau **"Konfirmasi Undangan Wawancara"** di Tab 3. Backend membuat event Google Calendar + link Google Meet dan mengirim email undangan.
- **Contoh Request Body:**
```json
{
  "job_id": "job-001",
  "approvals": [
    {
      "candidate_id": "cand-1",
      "selected_slot": "2026-12-18T09:00:00+07:00"
    }
  ]
}
```
- **Contoh Response (`200 OK`):**
```json
{
  "status": "CONFIRMED",
  "sent_count": 1,
  "results": [
    {
      "candidate_id": "cand-1",
      "meet_link": "https://meet.google.com/abc-defg-hij",
      "email_status": "sent"
    }
  ]
}
```

### b. Tolak / Batalkan Kandidat (Opsional)
- **Method & Path:** `POST /api/approvals/reject`
- **Kegunaan:** Mencatat kandidat yang tidak dipilih HRD ke `audit_logs`.

---

## Catatan CORS untuk Anggota 2
Mohon aktifkan `CORSMiddleware` di FastAPI agar mengizinkan origin lokal `http://localhost:3000` (dan nantinya domain Vercel saat deploy).
