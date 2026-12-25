import {
  AgentTraceStep,
  CandidateEvaluation,
  JobPosting,
  UploadedCV,
} from "@/types/hrd";

export const SYNTHETIC_JOB: JobPosting = {
  id: "job-sintetis-01",
  title: "Junior Frontend Engineer (Next.js)",
  department: "Engineering",
  experienceLevel: "0-2 Tahun / Fresh Graduate",
  targetCandidateCount: 5,
  requiredSkills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "REST API"],
  description:
    "Prioritaskan kandidat dengan portofolio GitHub aktif pada proyek React/Next.js serta pengalaman integrasi REST API.",
  updatedAt: "Data Sintetis",
};

export const SYNTHETIC_CVS: UploadedCV[] = [
  {
    id: "cv-s1",
    fileName: "CV_Kandidat_Sintetis_01.pdf",
    fileSize: "412 KB",
    uploadedAt: "Paket Demo",
    source: "synthetic",
    status: "ready",
  },
  {
    id: "cv-s2",
    fileName: "CV_Kandidat_Sintetis_02.pdf",
    fileSize: "385 KB",
    uploadedAt: "Paket Demo",
    source: "synthetic",
    status: "ready",
  },
  {
    id: "cv-s3",
    fileName: "CV_Kandidat_Sintetis_03.pdf",
    fileSize: "520 KB",
    uploadedAt: "Paket Demo",
    source: "synthetic",
    status: "ready",
  },
  {
    id: "cv-s4",
    fileName: "CV_Kandidat_Sintetis_04.pdf",
    fileSize: "298 KB",
    uploadedAt: "Paket Demo",
    source: "synthetic",
    status: "ready",
  },
  {
    id: "cv-s5",
    fileName: "CV_Kandidat_Sintetis_05.pdf",
    fileSize: "440 KB",
    uploadedAt: "Paket Demo",
    source: "synthetic",
    status: "ready",
  },
];

export const PIPELINE_TEMPLATE_STEPS: Omit<AgentTraceStep, "timestamp" | "status">[] = [
  {
    id: "step-01",
    stepNumber: "01",
    stepName: "Ekstrak Teks CV (PyMuPDF) dan Sanitasi",
    toolName: "cv_parser.py + sanitasi prompt-injection",
    detail:
      "Mengekstrak teks bersih dari seluruh berkas PDF/TXT dan menyaring pola instruksi tersembunyi sebelum diteruskan ke model bahasa.",
  },
  {
    id: "step-02",
    stepNumber: "02",
    stepName: "AI Baca Kriteria dan Skoring Rubrik (0-100)",
    toolName: "llm_client.py via Groq Free API (auto-fallback 429)",
    detail:
      "Menghitung kecocokan kriteria lowongan dan rubrik penilaian beserta ringkasan alasan tertulis per kandidat.",
  },
  {
    id: "step-03",
    stepNumber: "03",
    stepName: "Verifikasi Profil GitHub dan Tautan LinkedIn",
    toolName: "check_github_profile() & verify_linkedin_url()",
    detail:
      "Memeriksa validitas repositori GitHub publik melalui GitHub REST API serta pemeriksaan HTTP aman untuk tautan LinkedIn.",
  },
  {
    id: "step-04",
    stepNumber: "04",
    stepName: "Temukan Kandidat Terbaik sesuai Jumlah yang Ditentukan",
    toolName: "top_k ranking + google_calendar.freebusy",
    detail:
      "Menyusun daftar peringkat kandidat teratas sesuai angka pilihan HRD dan membaca slot jadwal kosong di Google Calendar.",
  },
  {
    id: "step-05",
    stepNumber: "05",
    stepName: "Berhenti di Status Pending (Approval Gate HRD)",
    toolName: "PENDING_APPROVAL",
    detail:
      "Tidak ada email atau link Google Meet yang dikirim otomatis. Menunggu HRD meninjau, memilih atau menolak, serta mengatur tanggal dan jam wawancara.",
  },
];

export const INTERVIEW_TIME_OPTIONS = [
  "09:00 - 09:45 WIB",
  "10:30 - 11:15 WIB",
  "13:30 - 14:15 WIB",
  "15:00 - 15:45 WIB",
  "16:00 - 16:45 WIB",
];

export const SYNTHETIC_CANDIDATES: CandidateEvaluation[] = [
  {
    id: "cand-01",
    initials: "K1",
    name: "Kandidat Sintetis 01",
    email: "kandidat-01@example.com",
    roleApplied: "Junior Frontend Engineer (Next.js)",
    score: 94,
    githubUrl: "https://github.com/example-k1",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/example-k1",
    linkedinVerified: true,
    matchedSkills: ["Next.js", "React", "TypeScript", "Tailwind CSS", "REST API"],
    reasoning:
      "[Alasan AI Sintetis] Seluruh skill wajib terpenuhi dengan 3 proyek portofolio Next.js App Router aktif di GitHub serta pengalaman integrasi API.",
    decision: "pending",
    interviewDate: "2026-12-18",
    interviewTime: "09:00 - 09:45 WIB",
  },
  {
    id: "cand-02",
    initials: "K2",
    name: "Kandidat Sintetis 02",
    email: "kandidat-02@example.com",
    roleApplied: "Junior Frontend Engineer (Next.js)",
    score: 89,
    githubUrl: "https://github.com/example-k2",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/example-k2",
    linkedinVerified: true,
    matchedSkills: ["Next.js", "React", "Tailwind CSS", "REST API"],
    reasoning:
      "[Alasan AI Sintetis] Kuat pada komponen antarmuka responsif dan integrasi REST API. Pengalaman TypeScript masih tingkat dasar.",
    decision: "pending",
    interviewDate: "2026-12-18",
    interviewTime: "10:30 - 11:15 WIB",
  },
  {
    id: "cand-03",
    initials: "K3",
    name: "Kandidat Sintetis 03",
    email: "kandidat-03@example.com",
    roleApplied: "Junior Frontend Engineer (Next.js)",
    score: 85,
    githubUrl: "https://github.com/example-k3",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/example-k3",
    linkedinVerified: true,
    matchedSkills: ["React", "TypeScript", "REST API"],
    reasoning:
      "[Alasan AI Sintetis] Berpengalaman fullstack dengan React dan FastAPI. Belum mencantumkan Next.js secara eksplisit namun adaptif.",
    decision: "pending",
    interviewDate: "2026-12-18",
    interviewTime: "13:30 - 14:15 WIB",
  },
  {
    id: "cand-04",
    initials: "K4",
    name: "Kandidat Sintetis 04",
    email: "kandidat-04@example.com",
    roleApplied: "Junior Frontend Engineer (Next.js)",
    score: 81,
    githubUrl: "https://github.com/example-k4",
    githubVerified: true,
    linkedinUrl: "https://linkedin.com/in/example-k4",
    linkedinVerified: false,
    matchedSkills: ["Next.js", "Tailwind CSS", "React"],
    reasoning:
      "[Alasan AI Sintetis] Portofolio antarmuka rapi dan terstruktur. Tautan LinkedIn gagal diverifikasi otomatis, disarankan cek manual.",
    decision: "pending",
    interviewDate: "2026-12-19",
    interviewTime: "09:00 - 09:45 WIB",
  },
  {
    id: "cand-05",
    initials: "K5",
    name: "Kandidat Sintetis 05",
    email: "kandidat-05@example.com",
    roleApplied: "Junior Frontend Engineer (Next.js)",
    score: 76,
    githubUrl: "https://github.com/example-k5",
    githubVerified: false,
    linkedinUrl: "https://linkedin.com/in/example-k5",
    linkedinVerified: true,
    matchedSkills: ["React", "Tailwind CSS"],
    reasoning:
      "[Alasan AI Sintetis] Dasar React dan Tailwind cukup baik, namun akun GitHub belum memiliki repositori publik terbaru.",
    decision: "pending",
    interviewDate: "2026-12-19",
    interviewTime: "10:30 - 11:15 WIB",
  },
];
