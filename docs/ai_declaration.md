# Daftar Deklarasi Model AI & Alat Bantu AI (Bahan Surat Pernyataan Orisinalitas)

> Dokumen ini disiapkan oleh **Anggota 1 (AI Agent & 9router Engineer)** untuk memenuhi aturan wajib deklarasi penggunaan AI pada **Guidebook Tech League 2026 (GDGoC IPB) halaman 20** (tidak mendeklarasikan penggunaan AI berakibat diskualifikasi).  
> Harap diverifikasi kembali bersama seluruh anggota tim (Anggota 2, 3, & 4) sebelum disalin ke template resmi **Surat Pernyataan Orisinalitas** (`ipb.link/orisinalitas-tech-league`).

---

## 1. Model AI & Gateway yang Berjalan di Dalam Aplikasi (Runtime)

| Komponen / Model | Penyedia / Platform | Peran di Dalam Aplikasi LUMA | Status Biaya |
| :--- | :--- | :--- | :--- |
| **9router** (OpenAI-compatible API Gateway) | 9router (lokal / sidecar cloud) | Merutekan permintaan LLM dari backend FastAPI dan menangani auto-fallback jika terjadi limit (`HTTP 429`) atau latensi tinggi (`>15s`). | Gratis / Open-source |
| **Gemini 3.5 Flash Lite** (`gemini/gemini-3.5-flash-lite`) | Google AI Studio / Gemini API | Model utama untuk mengubah kriteria bebas HRD menjadi evaluasi rubrik skor (0–100), ringkasan kandidat, kelebihan/kekurangan, dan catatan risiko dalam format JSON. | Tier Gratis |
| **Gemini 3.7 Flash** (`gemini/gemini-3.7-flash`) | Google AI Studio / Gemini API | Model cadangan (*backup*) apabila model utama mengalami *rate-limit* (`429`) atau *timeout* (`>15 detik`). | Tier Gratis |
| **Groq / OpenRouter `:free`** *(opsional via env var `LLM_BACKUP_BASE_URL`)* | Groq / OpenRouter | Penyedia cadangan lintas-provider di lingkungan cloud (Render) bila penyedia utama sedang lambat atau mencapai batas kuota. | Tier Gratis |

---

## 2. Alat Bantu AI Selama Proses Pengembangan (Development)

*(Catatan untuk tim: centang/sesuaikan sesuai alat bantu yang benar-benar dipakai masing-masing anggota sebelum menandatangani Surat Orisinalitas.)*

| Alat Bantu AI | Kategori | Lingkup Penggunaan oleh Tim | Pengawasan Manusia |
| :--- | :--- | :--- | :--- |
| **Google Antigravity / Gemini** | AI Coding Assistant | Membantu perancangan struktur kode, *refactoring*, pembuatan unit test (`pytest`), penyusunan dokumentasi teknis, serta pengecekan *edge case*. | Seluruh kode ditinjau, diuji (`pytest`, uji localhost/live), dan disesuaikan langsung oleh anggota tim. |
| **GitHub Copilot / ChatGPT / Claude** *(hapus yang tidak dipakai tim)* | AI Assistant | Referensi sintaks, debugging error ringan, dan penyempurnaan kalimat Bahasa Indonesia pada UI/dokumentasi. | Seluruh keputusan arsitektur, integrasi API, dan pengujian akhir dikerjakan oleh tim. |

---

## 3. Pernyataan Kepatuhan Keamanan, Privasi & Human-in-the-Loop

1. **100% Data Sintetis/Fiktif**: Seluruh 15 CV demo, nama kandidat, dan alamat email pengujian di dalam aplikasi merupakan data fiktif (tidak menggunakan data pribadi nyata).
2. **Proteksi Prompt-Injection**: Teks CV dibersihkan, dibungkus dalam tag `<cv_data>...</cv_data>`, dipangkas cerdas (`<= 4.000` karakter untuk efisiensi token), dan dideteksi dari instruksi manipulatif sebelum masuk ke model LLM.
3. **Human-in-the-Loop (Approval Gate)**: Agen AI **dilarang** mengirim email undangan atau membuat tautan Google Meet secara otomatis. Seluruh hasil evaluasi berhenti di status `PENDING_APPROVAL` hingga HRD meninjau dan menekan konfirmasi secara eksplisit.
4. **Tanggung Jawab Penuh Tim**: Tim bertanggung jawab penuh atas keaslian arsitektur, kualitas kode, keamanan kredensial, dan kebenaran seluruh klaim pada Proposal Teknis, Video Demo, dan Repositori Publik.
