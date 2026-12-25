"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ApprovalHistoryRecord,
  AuditLogEntry,
  BackendConnectionMode,
} from "@/types/hrd";

interface HistoryAuditTabProps {
  connectionMode: BackendConnectionMode;
  historyItems: ApprovalHistoryRecord[];
  auditLogs: AuditLogEntry[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function HistoryAuditTab({
  connectionMode,
  historyItems,
  auditLogs,
  loading,
  error,
  onRefresh,
}: HistoryAuditTabProps) {
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "INVITED" | "REJECTED"
  >("ALL");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [sortOpen, setSortOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sortOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        sortMenuRef.current &&
        !sortMenuRef.current.contains(e.target as Node)
      ) {
        setSortOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSortOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [sortOpen]);

  const filteredHistory = useMemo(() => {
    const base =
      statusFilter === "ALL"
        ? historyItems
        : historyItems.filter(
            (item) => item.decision.toUpperCase() === statusFilter
          );
    return sortOrder === "newest" ? base : [...base].reverse();
  }, [historyItems, statusFilter, sortOrder]);

  const displayedAuditLogs = useMemo(() => {
    return sortOrder === "newest" ? auditLogs : [...auditLogs].reverse();
  }, [auditLogs, sortOrder]);

  const invitedCount = historyItems.filter(
    (item) => item.decision.toUpperCase() === "INVITED"
  ).length;
  const rejectedCount = historyItems.filter(
    (item) => item.decision.toUpperCase() === "REJECTED"
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Filter & Refresh Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#E6DEC8] bg-white p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "ALL", label: `Semua (${historyItems.length})` },
              { id: "INVITED", label: `Diundang (${invitedCount})` },
              { id: "REJECTED", label: `Ditolak (${rejectedCount})` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setStatusFilter(opt.id)}
              className={`inline-flex min-h-[38px] items-center rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === opt.id
                  ? "bg-[#232C4A] text-white"
                  : "border border-[#E6DEC8] bg-[#FCF8EE] text-[#232C4A] hover:bg-[#F3D69C]/60"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div ref={sortMenuRef} className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              aria-label="Urutkan riwayat"
              onClick={() => setSortOpen((prev) => !prev)}
              className="inline-flex h-[38px] items-center justify-between gap-2.5 rounded-md border border-[#C9BFA6] bg-white px-3.5 text-xs font-semibold text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#FCF8EE]"
            >
              <span>
                Urutkan: {sortOrder === "newest" ? "Terbaru" : "Terlama"}
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className={`h-4 w-4 shrink-0 text-[#4F566F] transition-transform duration-150 ${
                  sortOpen ? "rotate-180" : ""
                }`}
              >
                <path
                  d="M6 8l4 4 4-4"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {sortOpen && (
              <div
                role="listbox"
                aria-label="Pilihan urutan riwayat"
                className="absolute left-0 z-30 mt-1.5 w-44 rounded-lg border border-[#E6DEC8] bg-white p-1 shadow-lg sm:right-0 sm:left-auto"
              >
                {(
                  [
                    { value: "newest", label: "Urutkan: Terbaru" },
                    { value: "oldest", label: "Urutkan: Terlama" },
                  ] as const
                ).map((opt) => {
                  const active = sortOrder === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setSortOrder(opt.value);
                        setSortOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? "bg-[#FDF3D8] font-bold text-[#232C4A]"
                          : "font-medium text-[#232C4A] hover:bg-[#FCF8EE]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#AE7003]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="inline-flex h-[38px] items-center justify-center rounded-md border border-[#C9BFA6] bg-[#FCF8EE] px-3.5 text-xs font-semibold text-[#232C4A] transition-colors hover:border-[#AE7003] hover:bg-[#F3D69C]/70 disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Muat Ulang Data"}
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-[10px] border border-[#A62626] bg-[#FDF2F2] p-4 text-xs font-medium text-[#A62626]"
        >
          {error}
        </div>
      )}

      {/* Approval History Section */}
      <section
        aria-labelledby="approval-history-heading"
        className="rounded-[10px] border border-[#E6DEC8] bg-white p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DEC8] pb-3">
          <div>
            <h2
              id="approval-history-heading"
              className="text-base font-bold text-[#232C4A]"
            >
              Riwayat Keputusan HRD dan Jadwal Wawancara
            </h2>
            <p className="mt-0.5 text-xs text-[#4F566F]">
              {connectionMode === "live"
                ? "Disinkronkan langsung dari PostgreSQL backend."
                : "Menampilkan catatan keputusan dari sesi prototipe lokal."}
            </p>
          </div>
          <code className="rounded bg-[#ECEEF6] px-2 py-1 font-mono text-[11px] font-medium text-[#232C4A]">
            GET /api/approvals/history
          </code>
        </div>

        {loading && historyItems.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#4F566F]">
            Mengambil riwayat keputusan dari server...
          </p>
        ) : filteredHistory.length === 0 ? (
          <div className="rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-5 text-xs text-[#4F566F]">
            Belum ada riwayat keputusan untuk filter ini. Konfirmasi undangan
            atau tolak kandidat di tab Approval Gate untuk melihat rekamannya di
            sini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E6DEC8] font-mono text-[11px] text-[#4F566F]">
                  <th className="py-2.5 pr-4 font-semibold">Kandidat</th>
                  <th className="py-2.5 pr-4 font-semibold">Lowongan</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 pr-4 font-semibold">Jadwal (WIB)</th>
                  <th className="py-2.5 pr-4 font-semibold">Google Meet</th>
                  <th className="py-2.5 font-semibold">Diputuskan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DEC8]">
                {filteredHistory.map((item) => {
                  const isInvited = item.decision.toUpperCase() === "INVITED";
                  return (
                    <tr
                      key={`${item.candidateId}-${item.decidedAtWib}`}
                      className="align-top"
                    >
                      <td className="py-3 pr-4">
                        <p className="font-bold text-[#232C4A]">
                          {item.candidateName}
                        </p>
                        {item.email && (
                          <p className="mt-0.5 text-[11px] text-[#4F566F]">
                            {item.email}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-[#232C4A]">
                        {item.jobTitle}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                            isInvited
                              ? "bg-[#FDF3D8] text-[#8C5800]"
                              : "border border-[#A62626]/40 bg-[#FDF2F2] text-[#A62626]"
                          }`}
                        >
                          {item.decision}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[11px] text-[#232C4A]">
                        {item.scheduledAtWib || "-"}
                      </td>
                      <td className="py-3 pr-4">
                        {item.meetLink ? (
                          item.meetLink.startsWith("http") ? (
                            <a
                              href={item.meetLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded bg-[#ECEEF6] px-2 py-1 font-mono text-[11px] font-semibold text-[#232C4A] underline-offset-2 hover:bg-[#F3D69C]/70 hover:underline"
                            >
                              Buka Meet
                            </a>
                          ) : (
                            <span className="font-mono text-[11px] text-[#8C5800]">
                              {item.meetLink}
                            </span>
                          )
                        ) : (
                          <span className="text-[#4F566F]">-</span>
                        )}
                      </td>
                      <td className="py-3 font-mono text-[11px] text-[#4F566F]">
                        {item.decidedAtWib}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Audit Log Trail Section */}
      <section
        aria-labelledby="full-audit-heading"
        className="rounded-[10px] border border-[#E6DEC8] bg-white p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DEC8] pb-3">
          <div>
            <h2
              id="full-audit-heading"
              className="text-base font-bold text-[#232C4A]"
            >
              Audit Log Aktivitas Sistem dan Agen AI
            </h2>
            <p className="mt-0.5 text-xs text-[#4F566F]">
              Menampilkan {displayedAuditLogs.length} catatan aktivitas terbaru.
            </p>
          </div>
          <code className="rounded bg-[#ECEEF6] px-2 py-1 font-mono text-[11px] font-medium text-[#232C4A]">
            GET /api/audit-logs
          </code>
        </div>

        {displayedAuditLogs.length === 0 ? (
          <p className="text-xs text-[#4F566F]">
            Belum ada catatan audit log yang tersimpan.
          </p>
        ) : (
          <ul className="divide-y divide-[#E6DEC8] text-xs">
            {displayedAuditLogs.map((log) => (
              <li
                key={log.id}
                className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-[11px] text-[#4F566F]">
                    {log.timestamp}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      log.action.includes("REJECT")
                        ? "bg-[#FDF2F2] text-[#A62626]"
                        : log.action.includes("CONFIRM")
                        ? "bg-[#FDF3D8] text-[#8C5800]"
                        : "bg-[#ECEEF6] text-[#232C4A]"
                    }`}
                  >
                    {log.action}
                  </span>
                  {log.candidateName && (
                    <span className="font-semibold text-[#232C4A]">
                      {log.candidateName}:
                    </span>
                  )}
                  <span className="text-[#4F566F]">{log.detail}</span>
                </div>
                {log.jobTitle && (
                  <span className="shrink-0 font-mono text-[11px] text-[#8C5800]">
                    {log.jobTitle}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
