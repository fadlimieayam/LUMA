# LUMA — Agen Asisten Rekrutmen & Penjadwalan Wawancara UMKM/Startup

> **Tech League 2026 — GDGoC IPB University (Cabang Software Development)**  
> Tema: *"Agentic Era: Human-AI Collaboration in the Digital Economy"*

**LUMA** adalah asisten AI otonom berbasis *tool calling* dan **Human-in-the-Loop (Approval Gate)** yang membantu tim HR UMKM/Startup menyaring ratusan CV, memverifikasi portofolio GitHub/LinkedIn secara otomatis, mencocokkan slot kosong Google Calendar, dan mengirim undangan Google Meet + email resmi hanya setelah disetujui HRD—menggunakan **9router** dan **100% API gratis**.

- **Live Deployment**: `[Isi URL Vercel/Live App sebelum submit]`
- **Video Demonstrasi (90 dtk – 3 mnt)**: `[Isi URL YouTube Unlisted / Google Drive]`
- **Diagram Arsitektur & Workflow**: [FigJam Board](https://www.figma.com/board/WuZTrgNxILrIXDGLQPOx05)

---

## Key Features

1. **Alur Otonomi & Rubric Scoring via 9router**: Mengekstrak teks CV (PDF/TXT), menilai kecocokan skill terhadap rubrik lowongan dalam format JSON terstruktur (Pydantic), dengan proteksi *prompt injection* dan auto-fallback saat rate-limit (`429`).
2. **Verifikasi Portofolio Otomatis (Gratis)**: Mengecek keaslian akun GitHub (jumlah repo asli vs *fork*, bahasa, aktivitas *push*) via GitHub REST API serta validasi tautan LinkedIn/portofolio publik.
3. **Pencocokan Slot Google Calendar**: Membaca jadwal sibuk pewawancara melalui Google Calendar API (`freebusy.query`) dan menyusun rekomendasi slot wawancara bebas bentrok.
4. **Human-in-the-Loop (Approval Gate)**: LUMA hanya menyusun usulan Top 5 kandidat (`PENDING_APPROVAL`). Penguncian kalender, pembuatan link **Google Meet**, dan pengiriman email undangan resmi hanya dieksekusi oleh backend setelah HRD mengklik **"Konfirmasi Undangan Wawancara"**.
5. **1-Click Demo Mode (Data Sintetis)**: Dilengkapi tombol muat contoh CV fiktif agar pengujian (*smoke test*) dapat dilakukan secara instan tanpa data pribadi nyata.

---

## Tech Stack

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend** | Next.js 15, React, Tailwind CSS | Dashboard HRD LUMA, Live Agent Trace, Approval Gate UI |
| **Backend** | Python 3.11+, FastAPI, Pydantic | REST API, CV Parser (`PyMuPDF`), Approval Executor |
| **AI & LLM Gateway** | **9router** (OpenAI-compatible) | Multi-provider LLM gratis (Gemini Free / Groq / OpenRouter `:free`) |
| **External APIs (100% Gratis)** | GitHub REST API, Google Calendar & Meet API, Gmail API / Brevo | Verifikasi portofolio, penjadwalan otomatis, pengiriman undangan |
| **Database & Deployment** | SQLite / Supabase Free, Vercel, Render | Penyimpanan & hosting gratis |

---

## System Prerequisites

- **Python** `>= 3.11`
- **Node.js** `>= 20` & `npm`
- **9router** berjalan lokal (`http://localhost:20128/v1`) atau endpoint OpenAI-compatible gratis
- Akun **Google Cloud Console** (gratis) dengan Calendar API & Gmail API aktif

---

## Environment Variables

Salin `.env.example` menjadi `.env` di root/backend lalu isi nilai berikut:

| Variabel | Wajib | Deskripsi |
| :--- | :---: | :--- |
| `OPENAI_BASE_URL` | Ya | URL endpoint 9router (default: `http://localhost:20128/v1`) |
| `OPENAI_API_KEY` | Ya | API key 9router / provider LLM gratis |
| `LLM_MODEL` | Ya | Nama model yang dirutekan 9router (mis. `gemini/gemini-2.5-flash-lite`) |
| `GITHUB_TOKEN` | Opsional | GitHub Personal Access Token gratis (naikkan limit ke 5.000 req/jam) |
| `GOOGLE_CLIENT_ID` | Ya | OAuth 2.0 Client ID dari Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Ya | OAuth 2.0 Client Secret dari Google Cloud Console |
| `DATABASE_URL` | Ya | Connection string SQLite (`sqlite:///./app.db`) atau Supabase |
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

1. Buka Dashboard HRD **LUMA** lalu buat lowongan baru (atau klik **"Muat Contoh CV"** untuk memakai dataset CV sintetis di `backend/sample_cvs/`).
2. Klik **"Jalankan Agen Rekrutmen"** dan pantau *Live Agent Trace* saat LUMA melakukan parsing CV, *rubric scoring* via 9router, cek GitHub/LinkedIn, dan membaca slot kosong Google Calendar.
3. Pada halaman **Approval Gate**, tinjau Top 5 kandidat, skor, badge verifikasi, alasan AI, dan usulan jadwal.
4. Centang kandidat yang lolos lalu klik **"Konfirmasi Undangan Wawancara"** → sistem otomatis membuat link Google Meet, mengunci kalender, dan mengirim email undangan resmi.

---

## Demo Credentials

- **Akses Aplikasi**: Dapat langsung diakses **tanpa login** (atau menggunakan tombol **1-Click Load Sample CVs** pada halaman utama).
- **Data Pengujian**: Seluruh CV dan alamat email yang digunakan pada demo adalah **100% data sintetis/fiktif**.

---

## License & Acknowledgments

- Dirilis di bawah lisensi **[MIT License](./LICENSE)**.
- Menggunakan pustaka open-source: FastAPI, Next.js, Tailwind CSS, PyMuPDF, Pydantic, dan OpenAI Python SDK.
- Seluruh penggunaan alat bantu AI selama proses pengembangan telah dideklarasikan secara transparan pada **Surat Pernyataan Orisinalitas**.
