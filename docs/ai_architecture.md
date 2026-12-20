# Ringkasan Arsitektur AI LUMA (Bahan Proposal Teknis — Bab 3 & 4)

Dokumen ini merangkum arsitektur agen AI, alur *tool calling*, mekanisme gateway **9router**, keamanan anti *prompt-injection*, serta batas *Human-in-the-Loop (HITL)* yang dikembangkan oleh **Anggota 1 (AI Agent & 9router Engineer)**.

---

## 1. Gambaran Umum & Diagram Alur

```mermaid
flowchart LR
    A["Input CV (PDF/TXT)<br/>Upload / Demo Seed 15 CV"] --> B["cv_parser.py<br/>PyMuPDF + Edge-Case Guard"]
    B --> C["prompt_guard.py<br/>Sanitasi & Deteksi Injection"]
    C --> D["Verifier Tools<br/>github_checker.py & linkedin_checker.py"]
    D --> E["cv_evaluator.py<br/>Rubric Scoring 0–100 via 9router"]
    E --> F["9router Gateway<br/>Primary -> Fallback (429 / Timeout)"]
    F --> G["agent_orchestrator.py<br/>Ranking + Structured Trace Log"]
    G --> H["STOP: PENDING_APPROVAL<br/>Human-in-the-Loop (Approval Gate)"]
    H -->|HRD Klik Konfirmasi| I["Eksekusi Nyata<br/>Google Meet + Email Brevo + Audit Log"]
```

---

## 2. Cara Kerja 9router & Auto-Fallback (Anti Error 429)

- Backend FastAPI terhubung ke **9router** (`OPENAI_BASE_URL`, standar OpenAI SDK) melalui modul `backend/app/services/llm_client.py`.
- Pengaturan `max_retries=0` pada SDK dipakai agar strategi **retry backoff** dan **fallback model** dikontrol penuh oleh LUMA:
  1. **Model Utama (`LLM_MODEL`)**: `gemini/gemini-3.5-flash-lite` — cepat dan hemat untuk evaluasi JSON rubrik.
  2. **Model Cadangan (`LLM_BACKUP_MODEL`)**: `gemini/gemini-3.7-flash` (atau model gratis lain di 9router seperti Groq/OpenRouter).
- Jika model utama mengalami `RateLimitError` (HTTP 429), `APITimeoutError` (> 15 detik), `APIConnectionError`, atau `InternalServerError`, sistem otomatis menunggu singkat (pada mode async) lalu beralih ke model cadangan tanpa menggagalkan keseluruhan proses rekrutmen.

---

## 3. Penanganan Edge Case & Keamanan Anti Prompt-Injection

| Skenario / Risiko | Penanganan di LUMA | Hasil |
|---|---|---|
| File CV kosong (0 byte) | `cv_parser.py` menandai `EMPTY_FILE` (`is_readable=False`) | Skor `0`, tidak crash |
| PDF scan gambar (0 teks) / teks `< 50` karakter | `cv_parser.py` menandai `SCANNED_OR_EMPTY` / `TOO_SHORT` | Skor `0`, pesan `"Teks tidak terbaca..."` |
| PDF rusak / korup | `pymupdf` error ditangkap rapi -> `CORRUPT_FILE` | Pesan jelas, alur tetap jalan |
| URL/username GitHub typo atau HTTP 403/404 | `github_checker.py` validasi regex + cache + status terstruktur | `INVALID_USERNAME` / `NOT_FOUND` / `RATE_LIMITED` |
| LinkedIn memblokir bot (HTTP 403/999) | `linkedin_checker.py` fallback ke `UNVERIFIED` | Tidak crash |
| Teks jebakan (*prompt-injection*) di CV | `prompt_guard.py` menetralkan tag `<`/`>`, karakter kontrol, dan mendeteksi pola manipulasi skor ID/EN | CV ditandai `prompt_injection_detected=True`, rekomendasi `Not Recommended`, turun ke peringkat terbawah |

---

## 4. Evaluasi Berbasis Rubrik (0–100) & Optimasi 15 CV

- Skor dipecah ke tiga kategori terukur (**anti-halusinasi**) dan selalu di-*clamp* otomatis:
  - **Technical Skills**: 0–50 poin
  - **Experience & Projects**: 0–30 poin
  - **GitHub & LinkedIn**: 0–20 poin
  - **Total**: 0–100 poin
- Untuk evaluasi batch 15 CV, `agent_orchestrator.py` memakai **`asyncio.Semaphore(3)`** + *rate-limit guard* (`min_interval_sec=0.12s`) sehingga 15 CV selesai dalam **~7–8 detik** tanpa memicu blokir limit API gratis.
- Setiap langkah dicatat dalam format **structured trace** (`timestamp`, `step`, `tool_name`, `status`, `candidate`, `duration_ms`, `detail`, `formatted`) untuk ditampilkan langsung di UI *Live Agent Trace*.

---

## 5. Batas Human-in-the-Loop (Approval Gate)

- Agen AI **hanya** bertugas membaca CV, memverifikasi profil publik, memberi skor rubrik, menyusun peringkat Top 5, dan menyiapkan usulan slot.
- Agen **wajib berhenti** di status `PENDING_APPROVAL` dan **dilarang** mengirim email undangan atau membuat tautan rapat secara mandiri.
- Eksekusi nyata (kunci jadwal, Google Meet, email Brevo, dan audit log) hanya berjalan setelah HRD secara eksplisit mengonfirmasi kandidat pilihan di antarmuka web.
