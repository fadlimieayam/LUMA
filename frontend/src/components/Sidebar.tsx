"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { DashboardTab } from "@/types/hrd";

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  candidateCount: number;
  hasEvaluated: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onCheckBackendHealth: () => void;
  checkingHealth: boolean;
}

const NAV_ITEMS: {
  id: DashboardTab;
  num: string;
  label: string;
  subtitle: string;
}[] = [
  {
    id: "jobs-upload",
    num: "01",
    label: "Lowongan dan Upload CV",
    subtitle: "Kriteria, jumlah dan berkas",
  },
  {
    id: "agent-trace",
    num: "02",
    label: "Live Agent Trace",
    subtitle: "Pantau proses agen AI",
  },
  {
    id: "approval-gate",
    num: "03",
    label: "Approval Gate",
    subtitle: "Pilih, tolak dan atur jadwal",
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  candidateCount,
  hasEvaluated,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onCheckBackendHealth,
  checkingHealth,
}: SidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const renderNavList = (isIconOnly: boolean, isMobileSheet: boolean) => (
    <nav aria-label="Navigasi alur rekrutmen" className="flex-1 space-y-1.5">
      {!isIconOnly && (
        <p className="px-3 pb-1 font-mono text-[11px] font-semibold tracking-wide text-[#4F566F]">
          ALUR REKRUTMEN
        </p>
      )}
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-label={isIconOnly ? `${item.num} ${item.label}` : undefined}
            title={isIconOnly ? `${item.num} ${item.label}` : undefined}
            onClick={() => {
              onSelectTab(item.id);
              if (isMobileSheet) onCloseMobile();
            }}
            className={`group flex min-h-[52px] w-full items-center rounded-md px-3 py-2.5 text-left transition-colors ${
              isIconOnly ? "justify-center gap-1.5 px-2" : "gap-3"
            } ${
              isActive
                ? "bg-[#ECEEF6] text-[#232C4A]"
                : "text-[#33395B] hover:bg-[#FCF8EE] active:bg-[#F3D69C]/40"
            }`}
          >
            {/* Active marker survives icon-only collapse (shape + color + weight) */}
            <span
              aria-hidden="true"
              className={`h-7 w-[3px] shrink-0 rounded-full transition-colors ${
                isActive ? "bg-[#232C4A]" : "bg-[#E6DEC8] group-hover:bg-[#AE7003]"
              }`}
            />

            {isIconOnly ? (
              <span
                className={`font-mono text-xs ${
                  isActive ? "font-bold text-[#232C4A]" : "font-medium text-[#4F566F]"
                }`}
              >
                {item.num}
              </span>
            ) : (
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-sm ${
                      isActive ? "font-bold text-[#232C4A]" : "font-medium text-[#232C4A]"
                    }`}
                  >
                    <span className="mr-1.5 font-mono text-xs font-semibold text-[#8C5800]">
                      {item.num}
                    </span>
                    {item.label}
                  </span>
                  {item.id === "approval-gate" && hasEvaluated && (
                    <span className="shrink-0 rounded bg-[#FDF3D8] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#8C5800]">
                      {candidateCount}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-xs text-[#4F566F]">
                  {item.subtitle}
                </span>
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Menu samping ruang kerja"
        className={`hidden shrink-0 flex-col border-r border-[#E6DEC8] bg-white transition-[width] duration-200 lg:flex ${
          collapsed ? "w-[84px] px-3 py-5" : "w-[276px] px-4 py-5"
        }`}
      >
        <div
          className={`mb-5 flex items-center ${
            collapsed ? "flex-col gap-3" : "justify-between gap-2"
          }`}
        >
          <Link href="/" className="rounded-md px-1 py-0.5 text-[#232C4A]">
            <span className="font-heading block text-xl font-extrabold tracking-tight">
              {collapsed ? "L" : "LUMA"}
            </span>
            {!collapsed && (
              <span className="block text-xs text-[#4F566F]">
                Ruang Kerja HRD
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={
              collapsed ? "Perluas menu samping" : "Ciutkan menu samping"
            }
            className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-2.5 py-1.5 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/60"
          >
            {collapsed ? ">>" : "Ciutkan"}
          </button>
        </div>

        <Link
          href="/"
          title="Kembali ke Landing Page"
          aria-label={collapsed ? "Kembali ke Landing Page" : undefined}
          className={`mb-5 inline-flex min-h-[44px] items-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-3 py-2 text-xs font-semibold text-[#8C5800] transition-colors hover:bg-[#F3D69C]/50 ${
            collapsed ? "justify-center px-2 font-mono" : "gap-2"
          }`}
        >
          <span aria-hidden="true" className="font-mono">
            &lt;-
          </span>
          {!collapsed && <span>Kembali ke Landing Page</span>}
        </Link>

        {renderNavList(collapsed, false)}

        {!collapsed && (
          <div className="mt-6 rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-3.5">
            <p className="font-mono text-[10px] font-semibold text-[#8C5800]">
              STATUS KONEKSI
            </p>
            <p className="mt-1 text-xs font-bold text-[#232C4A]">
              Mode Prototipe (Data Sintetis)
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#4F566F]">
              Tanpa login. Siap disambungkan ke FastAPI Backend.
            </p>
            <button
              type="button"
              onClick={onCheckBackendHealth}
              disabled={checkingHealth}
              className="mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center rounded-md border border-[#C9BFA6] bg-white px-3 py-1.5 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/40 disabled:opacity-60"
            >
              {checkingHealth ? "Memeriksa /health..." : "Uji Koneksi /health"}
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Drawer Sheet */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          <div
            className="fixed inset-0 bg-[#232C4A]/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-[300px] max-w-[85vw] flex-col bg-white p-4 shadow-xl">
            <div className="mb-5 flex items-center justify-between border-b border-[#E6DEC8] pb-4">
              <div>
                <p className="font-heading text-lg font-extrabold text-[#232C4A]">LUMA</p>
                <p className="text-xs text-[#4F566F]">Ruang Kerja HRD</p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-3 text-xs font-semibold text-[#232C4A] hover:bg-[#F3D69C]/60"
              >
                Tutup
              </button>
            </div>

            <Link
              href="/"
              onClick={onCloseMobile}
              className="mb-4 inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E6DEC8] bg-[#FCF8EE] px-3 py-2 text-xs font-semibold text-[#8C5800] hover:bg-[#F3D69C]/50"
            >
              <span aria-hidden="true" className="font-mono">
                &lt;-
              </span>
              <span>Kembali ke Landing Page</span>
            </Link>

            {renderNavList(false, true)}

            <div className="mt-6 rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-3.5">
              <p className="font-mono text-[10px] font-semibold text-[#8C5800]">
                STATUS KONEKSI
              </p>
              <p className="mt-1 text-xs font-bold text-[#232C4A]">
                Mode Prototipe (Data Sintetis)
              </p>
              <button
                type="button"
                onClick={() => {
                  onCloseMobile();
                  onCheckBackendHealth();
                }}
                disabled={checkingHealth}
                className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-[#C9BFA6] bg-white px-3 py-2 text-xs font-semibold text-[#232C4A] hover:bg-[#F3D69C]/40"
              >
                Uji Koneksi /health
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
