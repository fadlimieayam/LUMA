<div align="center">
  <img src="docs/Luma_logo_krem.png" alt="LUMA Logo" width="160" />

  <h1>LUMA</h1>
  <p><strong>Agen Asisten Rekrutmen &amp; Penjadwalan Wawancara Berbasis AI untuk UMKM/Startup</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Tech%20League%202026-GDGoC%20IPB-1F3864?style=flat-square" alt="Tech League 2026" />
    <img src="https://img.shields.io/badge/Backend-FastAPI%20%2B%20Python%203.11+-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/Frontend-Next.js%20%2B%20Tailwind-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/LLM%20API-Groq%20Free%20(OpenAI%20SDK)-2F5597?style=flat-square" alt="Groq Free API" />
    <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="#fitur-utama">Fitur Utama</a> •
    <a href="#arsitektur--alur-kerja">Arsitektur</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#cara-instalasi">Instalasi</a> •
    <a href="#alur-penggunaan">Demo</a> •
    <a href="docs/api.md">API Docs</a>
  </p>
</div>

---

> **Tech League 2026 — GDGoC IPB University (Cabang Software Development)**  
> Tema: *"Agentic Era: Human-AI Collaboration in the Digital Economy"*

**LUMA** adalah asisten rekrutmen otonom berbasis *tool calling* dan **Human-in-the-Loop (Approval Gate)** yang membantu HRD UMKM/Startup menyaring puluhan CV (PDF/TXT) secara cepat berdasarkan **kriteria teks bebas dari HRD**, memverifikasi portofolio GitHub/LinkedIn secara otomatis, serta menerbitkan link **Google Meet unik** dan **email undangan resmi** hanya setelah HRD meninjau kandidat terpilih dan menentukan jadwal wawancara — seluruhnya menggunakan **Groq Free API** dan **100% API gratis**.

### Tautan Penting

| Sumber Daya | Tautan |
| :--- | :--- |
| **Live Deployment Frontend (Tanpa Login)** | `[Isi URL Vercel Frontend sebelum submit]` |
| **Live Backend API & Swagger UI** | [`https://luma-backend-ten.vercel.app/docs`](https://luma-backend-ten.vercel.app/docs) |
| **Video Demonstrasi (1-Take, 90 dtk – 3 mnt)** | `[Isi URL YouTube Unlisted sebelum submit]` |
| **Diagram Workflow (FigJam)** | [Workflow Agen Rekrutmen UMKM — Otonomi & HITL](https://www.figma.com/board/WuZTrgNxILrIXDGLQPOx05) |
| **Dokumentasi API Backend** | [`docs/api.md`](docs/api.md) |
| **Ringkasan Arsitektur AI & Auto-Fallback** | [`docs/ai_architecture.md`](docs/ai_architecture.md) |
| **Deklarasi Model & Alat Bantu AI** | [`docs/ai_declaration.md`](docs/ai_declaration.md) |

---

## Fitur Utama

1. **Akses Langsung Tanpa Login + Demo Cepat 15 CV**  
   HRD maupun dewan juri langsung membuka Dashboard tanpa login, mengunggah banyak CV PDF/TXT sekaligus (atau klik **Coba Demo Cepat 15 CV Sintetis**), mengetik **kriteria lowongan bebas**, dan memilih jumlah kandidat **Top N**.
2. **Alur Otonomi & Dynamic Rubric Scoring via Groq Free API**  
   Mengekstrak teks, email, dan tautan portofolio dari PDF (`PyMuPDF`), menangani *edge case* (file kosong, PDF scan gambar, PDF rusak), mengubah kriteria HRD menjadi rubrik skor terukur (0–100), serta melindungi evaluasi dari *prompt-injection* dan keterbatasan kuota melalui *auto-fallback* `429` & *timeout guard* (`>15s`).
3. **Verifikasi Portofolio Otomatis (Gratis)**  
   Memeriksa keaslian akun **GitHub** (jumlah repositori publik non-*fork*, bintang, bahasa utama) melalui GitHub REST API serta memvalidasi format dan keterjangkauan URL **LinkedIn** dengan fallback aman.
4. **Human-in-the-Loop (Approval Gate) & Catatan Risiko**  
   Agen selalu **berhenti di status `PENDING_APPROVAL`**. HRD dapat meninjau *Live Agent Trace*, skor per kategori, alasan AI, **Catatan Risiko** (peringkat 4–5), dan **Alasan Tidak Lolos** (di luar Top N), lalu memilih kandidat lolos/tolak serta mengatur tanggal & jam wawancara (dengan validasi anti-bentrok di database internal).
5. **Link Google Meet Unik & Email Undangan Resmi Otomatis**  
   Setelah HRD menekan **"Konfirmasi Undangan Wawancara"**, backend mengunci jadwal di database (`SQLite`/`Supabase`), membuat ruang **Google Meet unik** via Google Meet REST API (scope sempit `meetings.space.created`), mengirim email HTML resmi via **Brevo Free API**, dan mencatat jejak lengkap di **Audit Log**.

---

## Arsitektur & Alur Kerja

```mermaid
flowchart LR
    A["1. Input HRD<br/>Upload CV PDF / Demo 15 CV<br/>+ Kriteria Bebas & Top N"] --> B["2. Otonomi Agen AI<br/>PyMuPDF + Prompt Guard<br/>GitHub & LinkedIn Verifier"]
    B --> C["3. Groq Free API<br/>Rubric Scoring 0–100<br/>Auto-Fallback 429 / >15s"]
    C --> D["4. STOP: Approval Gate (HITL)<br/>Status PENDING_APPROVAL<br/>HRD Cek Skor & Atur Jadwal"]
    D -->|Konfirmasi HRD| E["5. Eksekusi Nyata<br/>Kunci Jadwal DB + Google Meet<br/>+ Email Brevo + Audit Log"]
```

Detail lengkap mekanisme *auto-fallback*, sanitasi *prompt-injection*, dan efisiensi token tersedia di [`docs/ai_architecture.md`](docs/ai_architecture.md).

---

## Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | Next.js, React, Tailwind CSS | Landing Page, Dashboard HRD tanpa login, Live Agent Trace, Approval Gate & Date/Time Picker |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy, Pydantic | REST API, CV Parser (`PyMuPDF`), Schedule Lock Service, Approval Executor |
| **AI & LLM API** | **Groq Free API** (OpenAI-compatible SDK) | Model utama `qwen/qwen3.8-27b` + auto-fallback `openai/gpt-oss-120b` (`429` & timeout `>15s`) |
| **External APIs (Gratis)** | GitHub REST API, Google Meet REST API, Brevo Free API | Verifikasi portofolio, generate link Meet unik (`POST /v2/spaces`), kirim email undangan (300/hari) |
| **Database & Hosting** | SQLite (lokal) / Supabase PostgreSQL (`NullPool`), Vercel | Penyimpanan lowongan, evaluasi, jadwal wawancara, audit log & hosting gratis |

### Struktur Proyek

```text
LUMA/
├── backend/
│   ├── app/
│   │   ├── agents/          # Orkestrator AI async, structured trace, & ranking HITL
│   │   ├── routers/         # Endpoint FastAPI (jobs, candidates, agent, approvals, audit, demo)
│   │   ├── schemas/         # Kontrak request/response Pydantic
│   │   └── services/        # llm_client, cv_parser, prompt_guard, github/linkedin, meet, mailer
│   ├── api/             # Entry point ASGI untuk deployment Vercel
│   ├── vercel.json      # Konfigurasi deployment backend FastAPI ke Vercel
│   ├── sample_cvs/      # Dataset CV sintetis pengujian
│   └── tests/           # Unit test modul AI (pytest)
├── frontend/            # Aplikasi Next.js + Tailwind CSS (Dashboard HRD)
├── docs/                # Dokumentasi API, Arsitektur AI, Deklarasi AI, & aset logo
└── render.yaml          # Blueprint opsional deployment backend ke Render
```

---

## Prasyarat & Environment Variables

### Prasyarat Sistem
- **Python** `>= 3.11` dan **Node.js** `>= 20` (`npm`)
- Akun **Groq** gratis (`https://api.groq.com/openai/v1`) atau endpoint OpenAI-compatible gratis lainnya
- Akun **Google Cloud Console** (Google Meet REST API aktif, scope `meetings.space.created`)
- Akun **Brevo** (tier gratis 300 email/hari)

### Konfigurasi `.env`

Buat file `.env` di root proyek lalu isi variabel berikut:

| Variabel | Wajib | Deskripsi |
| :--- | :---: | :--- |
| `OPENAI_BASE_URL` / `LLM_BASE_URL` | Ya | Endpoint OpenAI-compatible Groq (`https://api.groq.com/openai/v1`) |
| `OPENAI_API_KEY` / `LLM_API_KEY` | Ya | API key Groq Free (`gsk_...`) |
| `LLM_MODEL` | Ya | Model utama (contoh: `qwen/qwen3.8-27b`) |
| `LLM_BACKUP_MODEL` | Opsional | Model cadangan saat `429` atau lambat `>15s` (contoh: `openai/gpt-oss-120b`) |
| `LLM_BACKUP_BASE_URL` / `LLM_BACKUP_API_KEY` | Opsional | Endpoint & API key provider cadangan terpisah di cloud (mis. Groq/OpenRouter) |
| `LLM_TIMEOUT_SEC` | Opsional | Batas tunggu per request sebelum fallback (default: `15`) |
| `GITHUB_TOKEN` | Opsional | GitHub Personal Access Token gratis (meningkatkan limit ke 5.000 req/jam) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Ya | Kredensial OAuth 2.0 Google Cloud Console (Google Meet REST API) |
| `GOOGLE_REFRESH_TOKEN` | Ya | Refresh token dari 1x OAuth backend (scope `meetings.space.created`) |
| `BREVO_API_KEY` | Ya | API key Brevo Free untuk pengiriman email undangan wawancara |
| `SENDER_EMAIL` / `SENDER_NAME` | Ya | Identitas email pengirim terverifikasi di Brevo |
| `DATABASE_URL` | Ya | Connection string SQLite (`sqlite:///./app.db`) atau Supabase PostgreSQL |
| `NEXT_PUBLIC_API_BASE_URL` | Ya | URL Backend FastAPI yang diakses oleh Frontend Next.js (default: `https://luma-backend-ten.vercel.app`) |

---

## Cara Instalasi

### 1. Clone Repositori
```bash
git clone https://github.com/fadlimieayam/LUMA.git
cd LUMA
# Buat file .env sesuai tabel Konfigurasi .env di atas
```

### 2. Jalankan Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Jalankan Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000` di browser (Swagger API tersedia di `http://localhost:8000/docs`).

### 4. Jalankan Unit Test AI
```bash
cd backend
pytest -v tests/test_ai_modules.py
```

---

## Alur Penggunaan

1. Buka Dashboard HRD **LUMA** (langsung masuk tanpa login), unggah beberapa file CV PDF/TXT — atau klik **"Coba Demo Cepat"** untuk memuat 15 CV sintetis secara instan — lalu ketik kriteria lowongan dan jumlah kandidat (**Top N**).
2. Jalankan agen dan pantau **Live Agent Trace** saat LUMA mengekstrak CV, menyaring *prompt-injection*, mengevaluasi rubrik via Groq Free API, dan memverifikasi GitHub/LinkedIn.
3. Di tab **Approval Gate**, tinjau skor, alasan AI, badge verifikasi, serta catatan risiko kandidat.
4. Pilih kandidat yang lolos, **atur tanggal & jam wawancara**, lalu klik **"Konfirmasi Undangan Wawancara"** untuk mengunci jadwal (anti-bentrok), menerbitkan link **Google Meet unik**, mengirim **email undangan resmi** via Brevo, dan mencatatnya di **Audit Log**.

---

## Privasi Data & Keamanan HITL

- **Tanpa Login**: Seluruh fitur demo dapat diuji langsung oleh dewan juri tanpa hambatan autentikasi.
- **100% Data Sintetis**: Seluruh CV demo dan alamat email pengujian bersifat fiktif (tidak menggunakan data pribadi asli).
- **Scope OAuth Minimal**: Integrasi Google hanya memakai scope `meetings.space.created` (tidak membaca Gmail maupun Google Calendar pengguna).
- **Approval Gate Ketat**: Agen AI tidak pernah mengirim email atau mengunci jadwal sebelum ada persetujuan eksplisit dari HRD.

---

## Tim Pengembang

| Peran | Tanggung Jawab Utama |
| :--- | :--- |
| **Anggota 1** | AI Agent, LLM Auto-Fallback (Groq), CV Parser, Prompt Guard & Verifier Tools |
| **Anggota 2** | Backend FastAPI, Database (SQLite/Supabase), Google Meet REST API & Brevo Mailer |
| **Anggota 3** | Frontend Dashboard HRD (Next.js + Tailwind CSS) & Deployment Vercel |
| **Anggota 4** | QA Pengujian, Dataset 15 CV Sintetis, Proposal Teknis, Poster & Administrasi Lomba |

---

## Lisensi & Pengakuan

- Dirilis di bawah lisensi **[MIT License](./LICENSE)**.
- Dibangun menggunakan ekosistem *open-source*: FastAPI, Next.js, Tailwind CSS, PyMuPDF, Pydantic, SQLAlchemy, dan OpenAI Python SDK.
- Seluruh penggunaan model dan alat bantu AI telah didokumentasikan secara transparan di [`docs/ai_declaration.md`](docs/ai_declaration.md) serta dideklarasikan pada **Surat Pernyataan Orisinalitas**.
