"use client";

import { DashboardTab } from "@/types/hrd";

interface HeaderProps {
  activeTab: DashboardTab;
  onOpenMobileMenu: () => void;
  onQuickDemo: () => void;
}

const TAB_TITLES: Record<DashboardTab, { title: string; description: string }> = {
  "jobs-upload": {
    title: "Lowongan & Upload CV",
    description: "Tentukan kriteria posisi dan unggah kumpulan CV pelamar (PDF/TXT).",
  },
  "agent-trace": {
    title: "Live Agent Trace",
    description: "Pantau proses parsing CV, verifikasi profil, dan penilaian rubrik AI.",
  },
  "approval-gate": {
    title: "Approval Gate — 5 Kandidat Teratas",
    description: "Tinjau rekomendasi AI dan konfirmasi jadwal wawancara Google Meet.",
  },
};

export function Header({
  activeTab,
  onOpenMobileMenu,
  onQuickDemo,
}: HeaderProps) {
  const current = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden"
          aria-label="Buka menu"
        >
          ☰
        </button>
        <div>
          <h1 className="text-base font-bold text-slate-900 sm:text-lg">
            {current.title}
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            {current.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="hidden items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200 md:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Data Dummy
        </span>
        <button
          type="button"
          onClick={onQuickDemo}
          className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:text-sm"
        >
          ⚡ Coba Demo Cepat (Data Sintetis)
        </button>
      </div>
    </header>
  );
}
