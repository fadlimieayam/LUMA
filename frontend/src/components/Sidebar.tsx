"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { BackendConnectionMode, DashboardTab } from "@/types/hrd";
import { HamburgerMenuIcon, TabIcon } from "@/components/TabIcons";

function ReturnArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M9 4.5L4 9L9 13.5"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 9H14.5A5 5 0 0 1 14.5 19H10"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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
  connectionMode: BackendConnectionMode;
}

const NAV_ITEMS: {
  id: DashboardTab;
  label: string;
}[] = [
  {
    id: "jobs-upload",
    label: "Lowongan dan Upload CV",
  },
  {
    id: "agent-trace",
    label: "Live Agent Trace",
  },
  {
    id: "approval-gate",
    label: "Approval Gate",
  },
  {
    id: "history-audit",
    label: "Riwayat dan Audit",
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
  connectionMode,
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
            aria-label={isIconOnly ? item.label : undefined}
            title={isIconOnly ? item.label : undefined}
            onClick={() => {
              onSelectTab(item.id);
              if (isMobileSheet) onCloseMobile();
            }}
            className={`group flex min-h-[44px] w-full items-center rounded-md px-3 py-2 text-left transition-colors ${
              isIconOnly ? "justify-center gap-1.5 px-2" : "gap-2.5"
            } ${
              isActive
                ? "bg-[#ECEEF6] text-[#232C4A]"
                : "text-[#33395B] hover:bg-[#FCF8EE] active:bg-[#F3D69C]/40"
            }`}
          >
            {/* Active marker survives icon-only collapse (shape + color + weight) */}
            <span
              aria-hidden="true"
              className={`h-5 w-[3px] shrink-0 rounded-full transition-colors ${
                isActive ? "bg-[#232C4A]" : "bg-[#E6DEC8] group-hover:bg-[#AE7003]"
              }`}
            />

            {isIconOnly ? (
              <TabIcon
                tab={item.id}
                className={`h-5 w-5 shrink-0 transition-colors ${
                  isActive
                    ? "text-[#8C5800]"
                    : "text-[#4F566F] group-hover:text-[#232C4A]"
                }`}
              />
            ) : (
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`flex min-w-0 items-center gap-2 truncate text-sm ${
                      isActive ? "font-bold text-[#232C4A]" : "font-medium text-[#232C4A]"
                    }`}
                  >
                    <TabIcon
                      tab={item.id}
                      className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                        isActive
                          ? "text-[#8C5800]"
                          : "text-[#4F566F] group-hover:text-[#8C5800]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === "approval-gate" && hasEvaluated && (
                    <span className="shrink-0 rounded bg-[#FDF3D8] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#8C5800]">
                      {candidateCount}
                    </span>
                  )}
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
            title={collapsed ? "Perluas menu samping" : "Ciutkan menu samping"}
            aria-label={
              collapsed ? "Perluas menu samping" : "Ciutkan menu samping"
            }
            className="inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-lg border border-[#DFBE7B] bg-[#FDF3D8]/75 text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/75 active:bg-[#E6C17B]"
          >
            <HamburgerMenuIcon className="h-[18px] w-[18px]" />
          </button>
        </div>

        <Link
          href="/"
          title="Back to Landing Page"
          aria-label={collapsed ? "Back to Landing Page" : undefined}
          className={`mb-5 inline-flex min-h-[44px] items-center rounded-md border border-[#DFBE7B] bg-[#FDF3D8]/75 text-xs font-semibold text-[#8C5800] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/75 hover:text-[#232C4A] ${
            collapsed ? "justify-center px-2" : "gap-2.5 px-3 py-2"
          }`}
        >
          <ReturnArrowIcon className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span>Back to Landing Page</span>}
        </Link>

        {renderNavList(collapsed, false)}

        {!collapsed && (
          <div className="mt-6 rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-3.5">
            <p className="font-mono text-[10px] font-semibold text-[#8C5800]">
              STATUS KONEKSI
            </p>
            <p className="mt-1 text-xs font-bold text-[#232C4A]">
              {connectionMode === "live"
                ? "Terhubung ke FastAPI Live"
                : connectionMode === "checking"
                ? "Memeriksa Server..."
                : "Mode Demo Lokal"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#4F566F]">
              {connectionMode === "live"
                ? "PostgreSQL aktif. Upload CV, AI, Meet & email berjalan live."
                : "Tanpa login. Fallback otomatis jika server sedang offline."}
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
              className="mb-4 inline-flex min-h-[44px] items-center gap-2.5 rounded-md border border-[#DFBE7B] bg-[#FDF3D8]/75 px-3 py-2 text-xs font-semibold text-[#8C5800] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/75 hover:text-[#232C4A]"
            >
              <ReturnArrowIcon className="h-[18px] w-[18px] shrink-0" />
              <span>Back to Landing Page</span>
            </Link>

            {renderNavList(false, true)}

            <div className="mt-6 rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-3.5">
              <p className="font-mono text-[10px] font-semibold text-[#8C5800]">
                STATUS KONEKSI
              </p>
              <p className="mt-1 text-xs font-bold text-[#232C4A]">
                {connectionMode === "live"
                  ? "Terhubung ke FastAPI Live"
                  : connectionMode === "checking"
                  ? "Memeriksa Server..."
                  : "Mode Demo Lokal"}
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
