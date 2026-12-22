"use client";

import { RefObject } from "react";
import { BackendConnectionMode, DashboardTab } from "@/types/hrd";
import { HamburgerMenuIcon, TabIcon } from "@/components/TabIcons";

interface HeaderProps {
  activeTab: DashboardTab;
  mobileMenuButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenMobileMenu: () => void;
  onLoadSyntheticDemo: () => void;
  demoLoading?: boolean;
  connectionMode: BackendConnectionMode;
}

const TAB_HEADINGS: Record<DashboardTab, { title: string; subtitle?: string }> = {
  "jobs-upload": {
    title: "Lowongan dan Upload CV",
  },
  "agent-trace": {
    title: "Live Agent Trace",
  },
  "approval-gate": {
    title: "Approval Gate",
    subtitle:
      "Pilih kandidat lolos atau klik Tolak, lalu atur tanggal dan jam wawancara sebelum undangan dikirim.",
  },
  "history-audit": {
    title: "Riwayat dan Audit Log",
    subtitle:
      "Rekaman keputusan HRD, tautan Google Meet aktif, dan jejak aktivitas agen AI.",
  },
};

export function Header({
  activeTab,
  mobileMenuButtonRef,
  onOpenMobileMenu,
  onLoadSyntheticDemo,
  demoLoading = false,
  connectionMode,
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
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg border border-[#DFBE7B] bg-[#FDF3D8]/75 text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/75 active:bg-[#E6C17B] lg:hidden"
          >
            <HamburgerMenuIcon className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="flex items-center gap-2 truncate text-lg font-bold tracking-tight text-[#232C4A] sm:text-xl">
              <TabIcon
                tab={activeTab}
                className="h-5 w-5 shrink-0 text-[#8C5800]"
              />
              <span className="truncate">{current.title}</span>
            </h1>
            {current.subtitle && (
              <p className="hidden text-xs text-[#4F566F] sm:block">
                {current.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold md:inline-flex ${
              connectionMode === "live"
                ? "border-[#232C4A]/25 bg-[#ECEEF6] text-[#232C4A]"
                : connectionMode === "checking"
                ? "border-[#DFBE7B] bg-[#FDF3D8] text-[#8C5800]"
                : "border-[#E6DEC8] bg-[#FCF8EE] text-[#4F566F]"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                connectionMode === "live"
                  ? "bg-[#15803D]"
                  : connectionMode === "checking"
                  ? "bg-[#E9AA03]"
                  : "bg-[#8C5800]"
              }`}
            />
            {connectionMode === "live"
              ? "Backend Live"
              : connectionMode === "checking"
              ? "Menghubungkan..."
              : "Mode Demo Lokal"}
          </span>

          <button
            type="button"
            disabled={demoLoading}
            onClick={onLoadSyntheticDemo}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-md border border-[#C9BFA6] bg-[#FCF8EE] px-4 py-2 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/70 active:bg-[#E6C17B] disabled:opacity-60 sm:text-sm"
          >
            {demoLoading ? "Memuat Demo..." : "Coba Demo Cepat (15 CV)"}
          </button>
        </div>
      </div>
    </header>
  );
}
