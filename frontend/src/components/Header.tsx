"use client";

import { RefObject } from "react";
import { DashboardTab } from "@/types/hrd";

interface HeaderProps {
  activeTab: DashboardTab;
  mobileMenuButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenMobileMenu: () => void;
  onLoadSyntheticDemo: () => void;
}

const TAB_HEADINGS: Record<DashboardTab, { title: string; subtitle: string }> = {
  "jobs-upload": {
    title: "01. Lowongan dan Upload CV",
    subtitle:
      "Tetapkan kriteria posisi, jumlah kandidat terbaik yang dicari, dan unggah berkas CV (PDF atau TXT).",
  },
  "agent-trace": {
    title: "02. Live Agent Trace",
    subtitle:
      "Pantau urutan proses otonomi agen AI (9router) hingga berhenti di status PENDING_APPROVAL.",
  },
  "approval-gate": {
    title: "03. Approval Gate: Kandidat Terbaik",
    subtitle:
      "Pilih kandidat lolos atau klik Tolak, lalu atur tanggal dan jam wawancara sebelum undangan dikirim.",
  },
};

export function Header({
  activeTab,
  mobileMenuButtonRef,
  onOpenMobileMenu,
  onLoadSyntheticDemo,
}: HeaderProps) {
  const current = TAB_HEADINGS[activeTab];

  return (
    <header className="sticky top-0 z-20 border-b border-[#E6DEC8] bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            ref={mobileMenuButtonRef}
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="inline-flex h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-2.5 text-xs font-bold text-[#232C4A] hover:bg-[#F3D69C]/60 lg:hidden"
          >
            Menu
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-[#232C4A] sm:text-xl">
              {current.title}
            </h1>
            <p className="hidden text-xs text-[#4F566F] sm:block">
              {current.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLoadSyntheticDemo}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md border border-[#C9BFA6] bg-[#FCF8EE] px-4 py-2 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/70 active:bg-[#E6C17B] sm:text-sm"
        >
          Muat Data Sintetis (Demo)
        </button>
      </div>
    </header>
  );
}
