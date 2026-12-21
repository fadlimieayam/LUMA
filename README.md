<p align="center">
  <img src="docs/Luma_logo_krem.png" alt="LUMA Logo" width="180">
</p>  

# LUMA — Agen Asisten Rekrutmen & Penjadwalan Wawancara UMKM/Startup

> **Tech League 2026 — GDGoC IPB University (Cabang Software Development)**  
> Tema: *"Agentic Era: Human-AI Collaboration in the Digital Economy"*

**LUMA** adalah asisten AI otonom berbasis *tool calling* dan **Human-in-the-Loop (Approval Gate)** yang membantu tim HR UMKM/Startup menyaring banyak CV (PDF) secara cepat berdasarkan **kriteria teks bebas yang diketik langsung oleh HRD**, memverifikasi portofolio GitHub/LinkedIn secara otomatis, dan mengirim link **Google Meet unik** + **email undangan resmi** hanya setelah HRD mengecek Top 5 dan menentukan tanggal wawancara — menggunakan **9router** dan **100% API gratis**.

- **Live Deployment**: `[Isi URL Vercel/Live App sebelum submit]`
- **Video Demonstrasi (90 dtk – 3 mnt)**: `[Isi URL YouTube Unlisted / Google Drive]`
- **Diagram Arsitektur & Workflow**: [FigJam Board](https://www.figma.com/board/WuZTrgNxILrIXDGLQPOx05)

---

## Key Features

1. **Akses Langsung Tanpa Login, Upload CV Dulu & Kriteria Bebas + Target Top N**: HRD/juri langsung membuka Dashboard tanpa login, **mengunggah banyak CV PDF sekaligus** (atau klik **Demo Cepat 15 CV Sintetis**), lalu mengetik **kriteria lowongan secara bebas** dan menentukan **berapa kandidat yang dibutuhkan (`Top N`)**.
2. **Alur Otonomi & Dynamic Rubric Scoring via 9router**: Mengekstrak teks, email, dan tautan portofolio dari PDF (`PyMuPDF`), mengubah kriteria bebas HRD menjadi rubrik skor dinamis (0–100) dalam format JSON terstruktur (Pydantic), lengkap dengan proteksi *prompt injection* dan auto-fallback saat kena limit (`429`).
3. **Verifikasi Portofolio Otomatis (Gratis)**: Mengecek keaslian akun GitHub (jumlah repo asli vs *fork*, bahasa utama, aktivitas) via **GitHub REST API** serta validasi tautan **LinkedIn**.
4. **Human-in-the-Loop (Cek Top N, Atur Tanggal & Approval Gate)**: LUMA menyajikan **N kandidat terbaik** sesuai permintaan HRD beserta skor dan ringkasan alasan (`PENDING_APPROVAL`). HRD meninjau detail kandidat, memilih yang lolos, **mengatur sendiri tanggal & jam wawancara** (dengan cek anti-bentrok di database internal), lalu mengklik **"Konfirmasi Undangan Wawancara"**.
5. **Link Google Meet Unik & Email Resmi Otomatis**: Setelah HRD menekan konfirmasi, backend mengunci jadwal di database (`Supabase`/`SQLite`), membuat link **Google Meet asli & unik** per pelamar lewat **Google Meet REST API** (scope sempit `meetings.space.created`), mengirim email undangan resmi lewat **Brevo Free API**, dan menyimpannya ke **Audit Log**.

---

## Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | Next.js, React, Tailwind CSS | Landing Page ringkas, Dashboard HRD tanpa login, Live Agent Trace, Approval Gate & Atur Tanggal UI |
| **Backend** | Python 3.11+, FastAPI, Pydantic | REST API, CV Parser (`PyMuPDF`), Schedule Lock Service, Approval Executor |
| **AI & LLM Gateway** | **9router** (OpenAI-compatible) | Multi-provider LLM gratis (Gemini Free / Groq / OpenRouter `:free`) + auto-fallback `429` |
| **External APIs (100% Gratis)** | GitHub REST API, Google Meet REST API, Brevo Free API | Verifikasi portofolio, generate link Google Meet unik (`POST /v2/spaces`), kirim email resmi (300/hari) |
| **Database & Deployment** | SQLite (lokal) / Supabase Free, Vercel, Render | Penyimpanan jadwal/audit log & hosting gratis |

---

## System Prerequisites

- **Python** `>= 3.11`
- **Node.js** `>= 20` & `npm`
- **9router** berjalan lokal (`http://localhost:20128/v1`) atau endpoint OpenAI-compatible gratis
- Akun **Google Cloud Console** (gratis) dengan **Google Meet REST API** aktif (scope: `meetings.space.created`)
- Akun **Brevo** (gratis, 300 email/hari) untuk API pengiriman email undangan

---

## Environment Variables

Salin `.env.example` menjadi `.env` di root/backend lalu isi nilai berikut:

| Variabel | Wajib | Deskripsi |
| :--- | :---: | :--- |
| `OPENAI_BASE_URL` | Ya | URL endpoint 9router (default: `http://localhost:20128/v1`) |
| `OPENAI_API_KEY` | Ya | API key 9router / provider LLM gratis |
| `LLM_MODEL` | Ya | Nama model yang dirutekan 9router (mis. `gemini/gemini-2.5-flash-lite`) |
| `GITHUB_TOKEN` | Opsional | GitHub Personal Access Token gratis (naikkan limit ke 5.000 req/jam) |
| `GOOGLE_CLIENT_ID` | Ya | OAuth 2.0 Client ID dari Google Cloud Console (Google Meet REST API) |
| `GOOGLE_CLIENT_SECRET` | Ya | OAuth 2.0 Client Secret dari Google Cloud Console |
| `GOOGLE_REFRESH_TOKEN` | Ya | Refresh token dari 1x OAuth backend (scope `meetings.space.created`) |
| `BREVO_API_KEY` | Ya | API Key Brevo Free untuk mengirim email undangan resmi |
| `BREVO_SENDER_EMAIL` | Ya | Alamat email pengirim terverifikasi di Brevo |
| `DATABASE_URL` | Ya | Connection string SQLite (`sqlite:///./app.db`) atau Supabase PostgreSQL |
| `NEXT_PUBLIC_API_URL` | Ya | URL Backend FastAPI untuk Frontend Next.js |

---

## Getting Started

### 1. Clone Repositori
```bash
git clone https://github.com/USERNAME/LUMA.git
cd LUMA
cp .env.example .env
```

### 2. Jalankan Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Jalankan Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Buka `http://localhost:3000` di browser.

---

## Usage Example

1. Buka Dashboard HRD **LUMA** (langsung masuk tanpa login), **upload beberapa file CV PDF** dulu (atau klik **"Coba Demo Cepat"** untuk memuat 15 CV sintetis di `backend/sample_cvs/`), lalu ketik **kriteria lowongan secara bebas** dan pilih **jumlah kandidat yang dibutuhkan (`Top N`)**.
2. Klik **"Jalankan Agen Rekrutmen"** dan pantau *Live Agent Trace* saat LUMA mengekstrak PDF, membaca kriteria HRD, melakukan *rubric scoring* via 9router, dan memverifikasi portofolio GitHub/LinkedIn.
3. Pada halaman **Approval Gate (Top N)**, tinjau skor, ringkasan alasan AI, badge verifikasi, serta detail CV tiap kandidat.
4. Pilih kandidat yang lolos, **atur tanggal & jam wawancara**, lalu klik **"Konfirmasi Undangan Wawancara"** → sistem otomatis mengunci jadwal di database (anti bentrok), menerbitkan link **Google Meet unik**, mengirim **email undangan resmi** via Brevo, dan mencatatnya di **Audit Log**.

---

## Demo Credentials & Data Privacy

- **Akses Aplikasi**: Dapat langsung diakses **tanpa login** (dilengkapi tombol **Coba Demo Cepat 15 CV** untuk *smoke test* instan).
- **Data Pengujian**: Seluruh berkas CV dan alamat email pengujian yang digunakan pada demo adalah **100% data sintetis/fiktif**.
- **Keamanan OAuth**: Integrasi Google di backend hanya menggunakan scope sempit `meetings.space.created` (hanya membuat ruang Meet baru, tidak mengakses kalender atau kotak masuk pribadi).

---

## License & Acknowledgments

- Dirilis di bawah lisensi **[MIT License](./LICENSE)**.
- Menggunakan pustaka open-source: FastAPI, Next.js, Tailwind CSS, PyMuPDF, Pydantic, dan OpenAI Python SDK.
- Seluruh penggunaan alat bantu AI selama proses pengembangan telah dideklarasikan secara transparan pada **Surat Pernyataan Orisinalitas**.
