import {
  AgentTraceStep,
  CandidateEvaluation,
  JobPosting,
  UploadedCV,
} from "@/types/hrd";

export const MOCK_JOB: JobPosting = {
  id: "job-001",
  title: "Junior Frontend Engineer (Next.js & React)",
  department: "Engineering",
  experienceLevel: "0–2 Tahun / Fresh Graduate",
  requiredSkills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "REST API"],
  description:
    "Membangun antarmuka web modern yang responsif, terintegrasi dengan layanan REST API FastAPI, serta kolaborasi erat dengan tim AI & Backend.",
  createdAt: "16 Des 2026",
};

export const MOCK_UPLOADED_CVS: UploadedCV[] = [
  {
    id: "cv-1",
    fileName: "CV_Raka_Pratama_Frontend.pdf",
    fileSize: "412 KB",
    uploadedAt: "12:01 WIB",
    status: "scored",
  },
  {
    id: "cv-2",
    fileName: "CV_Nadia_Kusuma_ReactDev.pdf",
    fileSize: "385 KB",
    uploadedAt: "12:01 WIB",
    status: "scored",
  },
  {
    id: "cv-3",
    fileName: "CV_Bima_Saputra_Fullstack.pdf",
    fileSize: "520 KB",
    uploadedAt: "12:01 WIB",
    status: "scored",
  },
  {
    id: "cv-4",
    fileName: "CV_Siti_Rahmawati_UIEng.pdf",
    fileSize: "298 KB",
    uploadedAt: "12:02 WIB",
    status: "scored",
  },
  {
    id: "cv-5",
    fileName: "CV_Dimas_Wijaya_WebDev.pdf",
    fileSize: "440 KB",
    uploadedAt: "12:02 WIB",
    status: "scored",
  },
];

export const MOCK_AGENT_TRACES: AgentTraceStep[] = [
  {
    id: "trace-1",
    timestamp: "12:03:01",
    stepName: "Ekstraksi Teks CV & Sanitasi",
    toolName: "cv_parser.py (PyMuPDF)",
    status: "completed",
    detail:
      "Berhasil mengekstrak 5 file PDF. Tidak ditemukan pola Prompt-Injection berbahaya.",
  },
  {
    id: "trace-2",
    timestamp: "12:03:05",
    stepName: "Verifikasi Profil GitHub Publik",
    toolName: "check_github_profile()",
    status: "completed",
    detail:
      "4 dari 5 kandidat memiliki repositori aktif Next.js/React dalam 6 bulan terakhir.",
  },
  {
    id: "trace-3",
    timestamp: "12:03:09",
    stepName: "Verifikasi Tautan LinkedIn",
    toolName: "verify_linkedin_url()",
    status: "completed",
    detail: "Semua URL LinkedIn valid dan dapat diakses (HTTP 200 / fallback aman).",
  },
  {
    id: "trace-4",
    timestamp: "12:03:14",
    stepName: "Evaluasi Rubric Scoring (0–100)",
    toolName: "llm_client.py (via 9router)",
    status: "completed",
    detail:
      "Penilaian otomatis selesai dengan bobot Skill (50%), Proyek (30%), Pengalaman (20%).",
  },
  {
    id: "trace-5",
    timestamp: "12:03:18",
    stepName: "Cek Slot Kosong Google Calendar",
    toolName: "google_calendar.py (freebusy.query)",
    status: "completed",
    detail:
      "Ditemukan 6 slot wawancara kosong pada Kamis & Jumat (18–19 Des 2026).",
  },
  {
    id: "trace-6",
    timestamp: "12:03:19",
    stepName: "Menunggu Persetujuan HRD (Human-in-the-Loop)",
    toolName: "PENDING_APPROVAL",
    status: "waiting_approval",
    detail:
      "Agen berhenti di Approval Gate. Silakan tinjau 5 kandidat teratas sebelum undangan Google Meet & email dikirim.",
  },
];

export const MOCK_INTERVIEW_SLOTS = [
  "Kamis, 18 Des 2026 • 09:00 – 09:45 WIB",
  "Kamis, 18 Des 2026 • 10:30 – 11:15 WIB",
  "Kamis, 18 Des 2026 • 13:30 – 14:15 WIB",
  "Jumat, 19 Des 2026 • 09:00 – 09:45 WIB",
  "Jumat, 19 Des 2026 • 11:00 – 11:45 WIB",
  "Jumat, 19 Des 2026 • 14:00 – 14:45 WIB",
];

export const MOCK_TOP_CANDIDATES: CandidateEvaluation[] = [
  {
    id: "cand-1",
    name: "Raka Pratama",
    email: "raka.pratama@example.com",
    roleApplied: "Junior Frontend Engineer",
    score: 94,
    githubUrl: "https://github.com/rakapratama-dev",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/rakapratama",
    linkedinVerified: true,
    matchedSkills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "REST API"],
    reasoning:
      "Memenuhi seluruh skill wajib dengan 3 proyek portofolio Next.js App Router aktif di GitHub serta pengalaman magang 6 bulan membangun dashboard SaaS.",
    recommendedSlot: MOCK_INTERVIEW_SLOTS[0],
    availableSlots: MOCK_INTERVIEW_SLOTS,
  },
  {
    id: "cand-2",
    name: "Nadia Kusuma",
    email: "nadia.kusuma@example.com",
    roleApplied: "Junior Frontend Engineer",
    score: 89,
    githubUrl: "https://github.com/nadiakusuma",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/nadiakusuma",
    linkedinVerified: true,
    matchedSkills: ["Next.js", "React", "Tailwind CSS", "REST API"],
    reasoning:
      "Kuat di desain antarmuka responsif dan integrasi API. TypeScript masih tingkat dasar, namun kontribusi proyek tim di GitHub sangat rapi.",
    recommendedSlot: MOCK_INTERVIEW_SLOTS[1],
    availableSlots: MOCK_INTERVIEW_SLOTS,
  },
  {
    id: "cand-3",
    name: "Bima Saputra",
    email: "bima.saputra@example.com",
    roleApplied: "Junior Frontend Engineer",
    score: 85,
    githubUrl: "https://github.com/bimasaputra",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/bimasaputra",
    linkedinVerified: true,
    matchedSkills: ["React", "TypeScript", "REST API"],
    reasoning:
      "Berpengalaman fullstack dengan React dan FastAPI. Belum mencantumkan Next.js secara eksplisit, tetapi cepat beradaptasi berdasarkan riwayat proyek.",
    recommendedSlot: MOCK_INTERVIEW_SLOTS[2],
    availableSlots: MOCK_INTERVIEW_SLOTS,
  },
  {
    id: "cand-4",
    name: "Siti Rahmawati",
    email: "siti.rahmawati@example.com",
    roleApplied: "Junior Frontend Engineer",
    score: 81,
    githubUrl: "https://github.com/sitirahmawati",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/sitirahmawati",
    linkedinVerified: false,
    matchedSkills: ["Next.js", "Tailwind CSS", "React"],
    reasoning:
      "Portofolio UI sangat bersih dan fokus pada aksesibilitas. Tautan LinkedIn tidak dapat diverifikasi otomatis, disarankan cek manual saat wawancara.",
    recommendedSlot: MOCK_INTERVIEW_SLOTS[3],
    availableSlots: MOCK_INTERVIEW_SLOTS,
  },
  {
    id: "cand-5",
    name: "Dimas Wijaya",
    email: "dimas.wijaya@example.com",
    roleApplied: "Junior Frontend Engineer",
    score: 76,
    githubUrl: "https://github.com/dimaswijaya",
    githubVerified: false,
    linkedinUrl: "https://linkedin.com/in/dimaswijaya",
    linkedinVerified: true,
    matchedSkills: ["React", "Tailwind CSS"],
    reasoning:
      "Memiliki dasar React & Tailwind yang cukup baik dari bootcamp, namun repositori GitHub belum memiliki commit publik terbaru.",
    recommendedSlot: MOCK_INTERVIEW_SLOTS[4],
    availableSlots: MOCK_INTERVIEW_SLOTS,
  },
];
