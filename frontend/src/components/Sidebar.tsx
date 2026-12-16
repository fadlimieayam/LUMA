"use client";

import { DashboardTab } from "@/types/hrd";

interface SidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  candidateCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: DashboardTab;
  label: string;
  subtitle: string;
  badge?: string;
}[] = [
  {
    id: "jobs-upload",
    label: "Lowongan & Upload CV",
    subtitle: "Input kriteria & unggah berkas",
  },
  {
    id: "agent-trace",
    label: "Live Agent Trace",
    subtitle: "Pantau langkah kerja AI",
    badge: "AI",
  },
  {
    id: "approval-gate",
    label: "Approval Gate (Top 5)",
    subtitle: "Tinjau & kirim undangan",
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  candidateCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              L
            </div>
            <div>
              <p className="text-base font-bold tracking-tight text-slate-900">
                LUMA HRD
              </p>
              <p className="text-xs text-slate-500">AI Recruitment Assistant</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Tutup menu"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 p-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu Utama
          </p>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-start justify-between rounded-xl px-3.5 py-3 text-left transition-colors ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div
                    className={`mt-0.5 text-xs ${
                      isActive ? "text-indigo-600/80" : "text-slate-500"
                    }`}
                  >
                    {item.subtitle}
                  </div>
                </div>

                {item.id === "approval-gate" ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    {candidateCount}
                  </span>
                ) : item.badge ? (
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Footer Info */}
        <div className="border-t border-slate-200 p-4">
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 ring-1 ring-slate-200/80">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Mode Dummy (Hari 1)
            </div>
            <p className="mt-1 leading-relaxed text-slate-500">
              Tampilan ini masih memakai data contoh. Akan disambungkan ke API
              FastAPI Anggota 2 di Hari 3.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
