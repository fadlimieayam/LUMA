# Skrip Video Demonstrasi 1-Take — LUMA (Target: 2 Menit 15 Detik)

> **Aturan Mutlak Guidebook:**
> - Durasi wajib **90 detik – 3 menit** (di luar rentang kena **penalti -5 poin**).
> - Rentang aman target tim: **1 menit 45 detik – 2 menit 45 detik** (ideal **2 menit 15 detik**).
> - **WAJIB 1-Take berkelanjutan (NO CUT / NO EDITING)** pada bagian demo aplikasi!
> - Resolusi minimal **720p** (disarankan **1080p**), audio jernih, upload YouTube status **Unlisted** (bukan Private).
> - Data 100% fiktif/sintetis (dilarang menampilkan data pribadi asli).

---

## Pembagian Peran Saat Rekaman
- **Anggota 1 (Presenter / Narator)**: Membacakan alur narasi & menjelaskan cara kerja Groq Free API + Auto-Fallback, Tool Calling, Anti Prompt-Injection, dan HITL.
- **Anggota 3 (Operator Layar)**: Mengoperasikan klik di browser dengan tempo tenang & menyorot bagian Approval Gate dengan jelas.
- **Anggota 2 (Monitor Server & Tab Bukti)**: Memastikan database demo bersih sebelum take, memantau log Render/backend, dan menyiapkan tab inbox email uji coba.
- **Anggota 4 (Stopwatch & QA)**: Memegang stopwatch dan memberi tanda senyap pada **01:00**, **01:45**, dan **02:00**.

---

## Linimasa & Skrip Bicara (Total ~2:15)

### Segmen 1 — Intro & Masalah UMKM (`0:00 – 0:20` | 20 detik)
- **Aksi Layar**: Tampilkan Landing Page Live App LUMA (mode fullscreen, zoom 100%, tanpa login).
- **Narasi**:
  > "Halo Dewan Juri Tech League 2026! Kami mempersembahkan **LUMA**, agen asisten rekrutmen dan penjadwalan wawancara untuk UMKM. Tim HRD UMKM sering kewalahan menyaring puluhan CV secara manual dan mengatur jadwal wawancara satu per satu. Dengan LUMA, HRD cukup langsung masuk tanpa login, memasukkan kriteria lowongan, dan membiarkan agen AI bekerja secara terukur namun tetap berada di bawah kendali penuh manusia."

### Segmen 2 — Seed 15 CV & Live Agent Trace (`0:20 – 0:55` | 35 detik)
- **Aksi Layar**:
  1. Klik **"Masuk ke Dashboard HRD"**.
  2. Klik tombol **"Coba Demo Cepat (15 CV Sintetis)"** (menunjukkan 1 lowongan + 15 CV fiktif termuat instan, termasuk 1 CV jebakan *prompt-injection*).
  3. Klik **"Jalankan Agen Rekrutmen"** dan pindah ke tab **Live Agent Trace**.
- **Narasi**:
  > "Kita langsung coba dengan 1 klik *Demo Cepat* berisi 15 CV sintetis. Begitu agen dijalankan, *Live Agent Trace* menampilkan langkah nyata *tool calling* secara paralel: PyMuPDF mengekstrak teks dan tautan dari CV, *Prompt Guard* menyaring upaya *prompt-injection* dan memangkas teks untuk hemat token, lalu agen memverifikasi profil GitHub serta LinkedIn. Seluruh penilaian rubrik 0 sampai 100 berjalan melalui **Groq Free API** dengan *auto-fallback* otomatis jika terjadi limit 429 atau latensi di atas 15 detik."

### Segmen 3 — Top 5, Rubric Scoring, Catatan Risiko & Verifikasi GitHub (`0:55 – 1:35` | 40 detik)
- **Aksi Layar**:
  1. Buka tab **Approval Gate (Top 5 Kandidat)**.
  2. Sorot status **`PENDING_APPROVAL`** (agen berhenti otomatis).
  3. Klik 1 kandidat peringkat teratas untuk membuka **Modal Detail** (tunjukkan pecahan skor Rubrik, ringkasan Bahasa Indonesia, dan badge verifikasi GitHub).
  4. Tunjukkan singkat **Catatan Risiko** pada kandidat peringkat 4–5 (dan sebutkan CV jebakan *Joko Jebakan* otomatis tersaring di skor rendah).
- **Narasi**:
  > "Dalam hitungan detik, agen menyusun peringkat kandidat terbaik dan **berhenti otomatis di status `PENDING_APPROVAL`**. Di sinilah batas *Human-in-the-Loop* diterapkan: agen dilarang mengirim email atau mengunci jadwal sendiri. HRD dapat membuka detail kandidat untuk melihat pecahan skor rubrik berbasis bukti, verifikasi GitHub, catatan risiko pada kandidat batas bawah, serta memastikan CV jebakan *prompt-injection* berhasil ditandai dan disingkirkan."

### Segmen 4 — Human-in-the-Loop: Atur Jadwal & Konfirmasi (`1:35 – 2:00` | 25 detik)
- **Aksi Layar**:
  1. Centang 1–2 kandidat yang dipilih lolos (dan opsional tolak 1 kandidat untuk menunjukkan cabang keputusan).
  2. Atur tanggal dan jam wawancara melalui *Date & Time Picker* (tahan kursor 2 detik).
  3. Klik tombol hijau **"Konfirmasi Undangan Wawancara"** dan konfirmasi pada dialog.
- **Narasi**:
  > "Setelah meninjau alasan AI, HRD memilih kandidat yang lolos, menentukan tanggal dan jam wawancara sendiri dengan pengecekan anti-bentrok otomatis di database, lalu menekan **Konfirmasi Undangan Wawancara**. Baru setelah persetujuan eksplisit inilah sistem mengeksekusi tindakan nyata."

### Segmen 5 — Bukti Google Meet Unik, Email Masuk & Audit Log (`2:00 – 2:15` | 15 detik)
- **Aksi Layar**:
  1. Tunjukkan notifikasi sukses & tab **Riwayat / Audit Log** yang menampilkan status `INVITED` serta link `meet.google.com/...` unik.
  2. Pindah cepat ke tab inbox email uji coba untuk memperlihatkan email undangan resmi dari Brevo lengkap dengan tombol Google Meet.
- **Narasi**:
  > "Terlihat jadwal terkunci di Audit Log, tautan Google Meet unik berhasil diterbitkan lewat Google Meet API, dan email undangan resmi langsung masuk ke kotak masuk kandidat. Cepat, transparan, 100% API gratis, dan tetap aman terkendali oleh HRD. Terima kasih!"

---

## Checklist Sebelum Mulai Take
- [ ] Mode *Do Not Disturb* aktif (tidak ada pop-up notifikasi chat/OS).
- [ ] Database demo sudah di-reset bersih & server Render sudah *warm* (`/health` = `200 OK`).
- [ ] Zoom browser `100%`–`110%`, resolusi perekam minimal `1280×720` atau `1920×1080`.
- [ ] Tab inbox email uji coba (100% akun dummy/tim) sudah terbuka di sebelahnya.
- [ ] Stopwatch siap di tangan Anggota 4.
