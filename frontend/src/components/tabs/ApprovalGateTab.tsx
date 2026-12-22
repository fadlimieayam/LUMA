"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AuditLogEntry,
  BackendConnectionMode,
  CandidateEvaluation,
} from "@/types/hrd";
import { LumaDatePicker } from "@/components/LumaDatePicker";
import { LumaTimePicker } from "@/components/LumaTimePicker";

interface ApprovalGateTabProps {
  hasEvaluated: boolean;
  candidates: CandidateEvaluation[];
  auditLogs: AuditLogEntry[];
  connectionMode: BackendConnectionMode;
  isLiveJob: boolean;
  confirming: boolean;
  onToggleSelect: (id: string) => void;
  onRejectCandidate: (id: string) => Promise<void> | void;
  onRevertReject: (id: string) => void;
  onUpdateSchedule: (id: string, date: string, time: string) => void;
  onConfirmInvitations: (
    emailOverride?: string
  ) => Promise<{ ok: boolean; message: string }>;
  onGoToUpload: () => void;
  onLoadAndRunDemo: () => void;
  onGoToHistory: () => void;
}

export function ApprovalGateTab({
  hasEvaluated,
  candidates,
  auditLogs,
  connectionMode,
  isLiveJob,
  confirming,
  onToggleSelect,
  onRejectCandidate,
  onRevertReject,
  onUpdateSchedule,
  onConfirmInvitations,
  onGoToUpload,
  onLoadAndRunDemo,
  onGoToHistory,
}: ApprovalGateTabProps) {
  const [showModal, setShowModal] = useState(false);
  const [detailCandidateId, setDetailCandidateId] = useState<string | null>(
    null
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "selected" | "pending" | "rejected"
  >("all");
  const [emailOverride, setEmailOverride] = useState("");
  const [confirmedBanner, setConfirmedBanner] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmTriggerRef = useRef<HTMLButtonElement | null>(null);
  const detailCloseRef = useRef<HTMLButtonElement | null>(null);

  const selectedCandidates = candidates.filter(
    (c) => c.decision === "selected"
  );
  const rejectedCount = candidates.filter(
    (c) => c.decision === "rejected"
  ).length;
  const pendingCount = candidates.filter(
    (c) => c.decision === "pending"
  ).length;

  const filteredCandidates = useMemo(() => {
    if (statusFilter === "all") return candidates;
    return candidates.filter((c) => c.decision === statusFilter);
  }, [candidates, statusFilter]);

  const detailCandidate = useMemo(
    () => candidates.find((c) => c.id === detailCandidateId) ?? null,
    [candidates, detailCandidateId]
  );

  useEffect(() => {
    if (!showModal) return;
    cancelBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming) {
        setShowModal(false);
        confirmTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal, confirming]);

  useEffect(() => {
    if (!detailCandidateId) return;
    detailCloseRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDetailCandidateId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailCandidateId]);

  if (!hasEvaluated || candidates.length === 0) {
    return (
      <section className="rounded-[10px] border border-[#E6DEC8] bg-white p-6 sm:p-8">
        <p className="font-mono text-xs font-semibold text-[#8C5800]">
          STATE KOSONG: APPROVAL GATE BELUM TERISI
        </p>
        <h2 className="mt-2 text-lg font-bold text-[#232C4A]">
          Belum ada kandidat yang siap ditinjau
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4F566F]">
          Jalankan agen AI terlebih dahulu pada tab Lowongan dan Upload CV untuk
          mendapatkan daftar kandidat terbaik beserta alasan penilaian rubrik
          dan jadwal wawancara.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onGoToUpload}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#232C4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#33395B]"
          >
            Buka Tab Lowongan dan CV
          </button>
          <button
            type="button"
            onClick={onLoadAndRunDemo}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#C9BFA6] bg-[#FCF8EE] px-5 py-2.5 text-sm font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/70"
          >
            Coba Demo Cepat (15 CV)
          </button>
        </div>
      </section>
    );
  }

  const handleConfirmSubmit = async () => {
    const trimmedEmail = emailOverride.trim() || undefined;
    const result = await onConfirmInvitations(trimmedEmail);
    setConfirmedBanner(result);
    if (result.ok) {
      setShowModal(false);
      confirmTriggerRef.current?.focus();
    }
  };

  return (
    <div className="space-y-6">
      {confirmedBanner && (
        <div
          role={confirmedBanner.ok ? "status" : "alert"}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-[10px] border p-4 text-sm ${
            confirmedBanner.ok
              ? "border-[#232C4A] bg-[#ECEEF6] text-[#232C4A]"
              : "border-[#A62626] bg-[#FDF2F2] text-[#A62626]"
          }`}
        >
          <p className="font-medium">{confirmedBanner.message}</p>
          <div className="flex items-center gap-2">
            {confirmedBanner.ok && (
              <button
                type="button"
                onClick={onGoToHistory}
                className="inline-flex min-h-[36px] items-center rounded bg-[#232C4A] px-3 text-xs font-semibold text-white hover:bg-[#33395B]"
              >
                Lihat di Riwayat
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmedBanner(null)}
              className="inline-flex min-h-[36px] items-center rounded border border-current bg-white px-3 text-xs font-semibold hover:bg-[#FCF8EE]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Decision Summary Action Bar + Filter Pills */}
      <section className="space-y-3 rounded-[10px] border border-[#E6DEC8] bg-white p-4 sm:px-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-[#232C4A]">
              Menampilkan {candidates.length} Kandidat Terbaik (
              {isLiveJob && connectionMode === "live"
                ? "Evaluasi AI Live"
                : "Data Sintetis Lokal"}
              ): {selectedCandidates.length} Dipilih, {rejectedCount} Ditolak
            </p>
            <p className="mt-0.5 text-xs text-[#4F566F]">
              Klik nama kandidat atau tombol <strong>Lihat Detail</strong> untuk
              membuka rincian skor, ringkasan CV, dan profil GitHub/LinkedIn.
            </p>
          </div>

          <button
            ref={confirmTriggerRef}
            type="button"
            disabled={selectedCandidates.length === 0 || confirming}
            onClick={() => setShowModal(true)}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-md bg-[#232C4A] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#33395B] disabled:bg-[#C9BFA6] disabled:text-[#4F566F]"
          >
            Konfirmasi Undangan ({selectedCandidates.length} Terpilih)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#E6DEC8] pt-3">
          {(
            [
              { id: "all", label: `Semua (${candidates.length})` },
              { id: "selected", label: `Dipilih (${selectedCandidates.length})` },
              { id: "pending", label: `Menunggu (${pendingCount})` },
              { id: "rejected", label: `Ditolak (${rejectedCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`inline-flex min-h-[34px] items-center rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                statusFilter === f.id
                  ? "bg-[#232C4A] text-white"
                  : "border border-[#E6DEC8] bg-[#FCF8EE] text-[#232C4A] hover:bg-[#F3D69C]/60"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Candidate Dossier Rows */}
      <div className="space-y-4">
        {filteredCandidates.map((cand) => {
          const rankIndex = candidates.findIndex((c) => c.id === cand.id);
          const isSelected = cand.decision === "selected";
          const isRejected = cand.decision === "rejected";

          return (
            <article
              key={cand.id}
              className={`rounded-[10px] border bg-white p-5 transition-colors ${
                isSelected
                  ? "border-[1.5px] border-[#232C4A]"
                  : isRejected
                  ? "border-[#E6DEC8] bg-[#FCF8EE]/80"
                  : "border-[#E6DEC8]"
              }`}
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                {/* Left: Checkbox + Initials + Details */}
                <div className="flex items-start gap-3.5">
                  <label
                    htmlFor={`select-${cand.id}`}
                    className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-md hover:bg-[#FCF8EE]"
                  >
                    <input
                      id={`select-${cand.id}`}
                      type="checkbox"
                      checked={isSelected}
                      disabled={isRejected}
                      onChange={() => onToggleSelect(cand.id)}
                      aria-label={`Pilih ${cand.name} untuk wawancara`}
                      className="h-5 w-5 rounded border-[#C9BFA6] accent-[#232C4A]"
                    />
                  </label>

                  <div
                    aria-hidden="true"
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#AE7003] bg-[#FDF3D8] font-mono text-xs font-bold text-[#232C4A]"
                  >
                    {cand.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#8C5800]">
                        #{String(rankIndex + 1).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailCandidateId(cand.id)}
                        className={`text-left text-base font-bold underline-offset-4 hover:underline ${
                          isRejected
                            ? "text-[#4F566F] line-through"
                            : "text-[#232C4A]"
                        }`}
                      >
                        {cand.name}
                      </button>
                      <span className="rounded bg-[#ECEEF6] px-2 py-0.5 font-mono text-xs font-semibold text-[#232C4A]">
                        [Skor: {Math.round(cand.score)}/100]
                      </span>
                      {isRejected && (
                        <span className="rounded border border-[#A62626] bg-[#FDF2F2] px-2 py-0.5 text-xs font-semibold text-[#A62626]">
                          Status: Ditolak
                        </span>
                      )}
                      {cand.confirmedMeetLink && (
                        <span className="rounded bg-[#FDF3D8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#8C5800]">
                          Terkonfirmasi
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-xs text-[#4F566F]">
                      {cand.email} • {cand.roleApplied}
                    </p>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#232C4A]">
                      {cand.reasoning}
                    </p>

                    {cand.confirmedMeetLink && (
                      <p className="mt-2 font-mono text-xs text-[#8C5800]">
                        Tautan Meet:{" "}
                        {cand.confirmedMeetLink.startsWith("http") ? (
                          <a
                            href={cand.confirmedMeetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline underline-offset-2 hover:text-[#232C4A]"
                          >
                            {cand.confirmedMeetLink}
                          </a>
                        ) : (
                          cand.confirmedMeetLink
                        )}
                      </p>
                    )}

                    {/* Verification Chips + Detail Trigger */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded px-2.5 py-0.5 font-medium ${
                          cand.githubVerified
                            ? "bg-[#ECEEF6] text-[#232C4A]"
                            : "border border-[#AE7003] bg-[#FDF3D8] text-[#8C5800]"
                        }`}
                      >
                        {cand.githubVerified
                          ? "GitHub Terverifikasi"
                          : "GitHub Perlu Cek Manual"}
                      </span>
                      <span
                        className={`rounded px-2.5 py-0.5 font-medium ${
                          cand.linkedinVerified
                            ? "bg-[#ECEEF6] text-[#232C4A]"
                            : "border border-[#AE7003] bg-[#FDF3D8] text-[#8C5800]"
                        }`}
                      >
                        {cand.linkedinVerified
                          ? "LinkedIn Valid"
                          : "LinkedIn Perlu Cek Manual"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailCandidateId(cand.id)}
                        className="rounded border border-[#C9BFA6] bg-[#FCF8EE] px-2.5 py-0.5 text-xs font-semibold text-[#232C4A] transition-colors hover:bg-[#F3D69C]/70"
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right: Date & Time Interview Schedule + Reject / Select Controls */}
                <div className="w-full shrink-0 space-y-3 border-t border-[#E6DEC8] pt-4 lg:w-[340px] lg:border-t-0 lg:pt-0">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`date-${cand.id}`}
                        className="mb-1 block text-[11px] font-semibold text-[#4F566F]"
                      >
                        Tanggal Wawancara
                      </label>
                      <LumaDatePicker
                        id={`date-${cand.id}`}
                        disabled={isRejected}
                        value={cand.interviewDate}
                        onChange={(nextDate) =>
                          onUpdateSchedule(
                            cand.id,
                            nextDate,
                            cand.interviewTime
                          )
                        }
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`time-${cand.id}`}
                        className="mb-1 block text-[11px] font-semibold text-[#4F566F]"
                      >
                        Jam Wawancara
                      </label>
                      <LumaTimePicker
                        id={`time-${cand.id}`}
                        disabled={isRejected}
                        value={cand.interviewTime}
                        onChange={(nextTime) =>
                          onUpdateSchedule(
                            cand.id,
                            cand.interviewDate,
                            nextTime
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    {isRejected ? (
                      <button
                        type="button"
                        onClick={() => onRevertReject(cand.id)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md border border-[#C9BFA6] bg-white px-3.5 py-2 text-xs font-semibold text-[#232C4A] hover:bg-[#FCF8EE]"
                      >
                        Batalkan Tolak
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onRejectCandidate(cand.id)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#A62626] bg-[#FDF2F2] px-4 py-2 text-xs font-semibold text-[#A62626] transition-colors hover:bg-[#FCE4E4]"
                        >
                          Tolak
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleSelect(cand.id)}
                          className={`inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                            isSelected
                              ? "bg-[#232C4A] text-white hover:bg-[#33395B]"
                              : "border border-[#C9BFA6] bg-white text-[#232C4A] hover:bg-[#FCF8EE]"
                          }`}
                        >
                          {isSelected ? "Dipilih" : "Pilih Kandidat"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Compact Recent Audit Log Preview */}
      <section
        aria-labelledby="audit-log-heading"
        className="rounded-[10px] border border-[#E6DEC8] bg-white p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="audit-log-heading"
            className="text-sm font-bold text-[#232C4A]"
          >
            Audit Log Keputusan HRD (Sesi Aktif)
          </h2>
          <button
            type="button"
            onClick={onGoToHistory}
            className="font-mono text-xs font-semibold text-[#8C5800] underline-offset-2 hover:underline"
          >
            Buka Tab Riwayat Lengkap ({auditLogs.length})
          </button>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-[#4F566F]">
            Belum ada keputusan yang dicatat. Pilih kandidat lalu konfirmasi
            undangan, atau klik Tolak untuk merekam log keputusan.
          </p>
        ) : (
          <ul className="divide-y divide-[#E6DEC8] text-xs">
            {auditLogs.slice(0, 5).map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-baseline justify-between gap-2 py-2.5"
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
                  <span className="font-semibold text-[#232C4A]">
                    {log.candidateName}:
                  </span>
                  <span className="text-[#4F566F]">{log.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Candidate Detail Modal */}
      {detailCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => setDetailCandidateId(null)}
            className="fixed inset-0 bg-[#232C4A]/50"
          />

          <div className="relative z-10 max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[10px] border border-[#E6DEC8] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E6DEC8] pb-4">
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#AE7003] bg-[#FDF3D8] font-mono text-sm font-bold text-[#232C4A]"
                >
                  {detailCandidate.initials}
                </div>
                <div>
                  <h3
                    id="candidate-detail-title"
                    className="text-lg font-bold text-[#232C4A]"
                  >
                    {detailCandidate.name}
                  </h3>
                  <p className="text-xs text-[#4F566F]">
                    {detailCandidate.email} • {detailCandidate.roleApplied}
                  </p>
                </div>
              </div>
              <button
                ref={detailCloseRef}
                type="button"
                onClick={() => setDetailCandidateId(null)}
                className="inline-flex min-h-[38px] items-center rounded-md border border-[#C9BFA6] bg-[#FCF8EE] px-3 text-xs font-semibold text-[#232C4A] hover:bg-[#F3D69C]/70"
              >
                Tutup
              </button>
            </div>

            {/* Score Summary Bar */}
            <div className="mt-4 rounded-lg border border-[#E6DEC8] bg-[#FCF8EE] p-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#232C4A]">
                <span>Skor Kecocokan Rubrik AI</span>
                <span className="font-mono text-sm text-[#8C5800]">
                  {Math.round(detailCandidate.score)} / 100
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E6DEC8]">
                <div
                  style={{
                    width: `${Math.min(100, Math.max(0, detailCandidate.score))}%`,
                  }}
                  className="h-full rounded-full bg-[#232C4A]"
                />
              </div>
            </div>

            {/* Reasoning & CV Summary */}
            <div className="mt-4 space-y-3">
              <div>
                <p className="font-mono text-[11px] font-semibold text-[#8C5800]">
                  RINGKASAN PENILAIAN AGEN AI
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#232C4A]">
                  {detailCandidate.reasoning}
                </p>
              </div>

              {detailCandidate.cvSnippet && (
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#8C5800]">
                    PRATINJAU TEKS CV
                  </p>
                  <p className="mt-1 rounded-md border border-[#E6DEC8] bg-[#FCF8EE] p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-[#232C4A]">
                    {detailCandidate.cvSnippet}
                  </p>
                </div>
              )}

              {detailCandidate.matchedSkills.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#8C5800]">
                    SKILL TERDETEKSI
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {detailCandidate.matchedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded bg-[#ECEEF6] px-2.5 py-0.5 text-xs font-medium text-[#232C4A]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Portfolio Verification Links */}
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E6DEC8] p-3">
                  <p className="text-[11px] font-semibold text-[#4F566F]">
                    Profil GitHub
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#232C4A]">
                    {detailCandidate.githubVerified
                      ? "Terverifikasi Aktif"
                      : "Perlu Cek Manual"}
                  </p>
                  {detailCandidate.githubUrl &&
                  detailCandidate.githubUrl.startsWith("http") ? (
                    <a
                      href={detailCandidate.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block truncate font-mono text-[11px] text-[#8C5800] underline underline-offset-2 hover:text-[#232C4A]"
                    >
                      {detailCandidate.githubUrl}
                    </a>
                  ) : (
                    <p className="mt-1 font-mono text-[11px] text-[#4F566F]">
                      Tidak tercantum di CV
                    </p>
                  )}
                </div>

                <div className="rounded-lg border border-[#E6DEC8] p-3">
                  <p className="text-[11px] font-semibold text-[#4F566F]">
                    Profil LinkedIn
                  </p>
                  <p className="mt-0.5 text-xs font-bold text-[#232C4A]">
                    {detailCandidate.linkedinVerified
                      ? "Tautan Valid"
                      : "Perlu Cek Manual"}
                  </p>
                  {detailCandidate.linkedinUrl &&
                  detailCandidate.linkedinUrl.startsWith("http") ? (
                    <a
                      href={detailCandidate.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block truncate font-mono text-[11px] text-[#8C5800] underline underline-offset-2 hover:text-[#232C4A]"
                    >
                      {detailCandidate.linkedinUrl}
                    </a>
                  ) : (
                    <p className="mt-1 font-mono text-[11px] text-[#4F566F]">
                      Tidak tercantum di CV
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-[#E6DEC8] pt-4">
              {detailCandidate.decision !== "rejected" && (
                <button
                  type="button"
                  onClick={() => {
                    onRejectCandidate(detailCandidate.id);
                    setDetailCandidateId(null);
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-md border border-[#A62626] bg-[#FDF2F2] px-4 text-xs font-semibold text-[#A62626] hover:bg-[#FCE4E4]"
                >
                  Tolak Kandidat
                </button>
              )}
              {detailCandidate.decision !== "rejected" && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleSelect(detailCandidate.id);
                    setDetailCandidateId(null);
                  }}
                  className="inline-flex min-h-[42px] items-center rounded-md bg-[#232C4A] px-4 text-xs font-bold text-white hover:bg-[#33395B]"
                >
                  {detailCandidate.decision === "selected"
                    ? "Batal Pilih"
                    : "Pilih untuk Wawancara"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            aria-hidden="true"
            onClick={() => {
              if (confirming) return;
              setShowModal(false);
              confirmTriggerRef.current?.focus();
            }}
            className="fixed inset-0 bg-[#232C4A]/50"
          />

          <div className="relative z-10 w-full max-w-lg rounded-[10px] border border-[#E6DEC8] bg-white p-6 shadow-2xl">
            <p className="font-mono text-[11px] font-semibold text-[#8C5800]">
              KONFIRMASI HUMAN-IN-THE-LOOP
            </p>
            <h3
              id="confirm-modal-title"
              className="mt-1 text-lg font-bold text-[#232C4A]"
            >
              Kirim Undangan Wawancara ke {selectedCandidates.length} Kandidat?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#4F566F]">
              {isLiveJob && connectionMode === "live"
                ? "Tindakan ini mengunci jadwal di database, membuat tautan Google Meet unik per kandidat, dan mengirim email undangan resmi melalui Brevo."
                : "Saat ini berjalan pada mode prototipe lokal (simulasi pembuatan tautan Meet dan pencatatan Audit Log)."}
            </p>

            <ul className="mt-4 max-h-40 space-y-1.5 overflow-y-auto rounded-md border border-[#E6DEC8] bg-[#FCF8EE] p-3 font-mono text-xs text-[#232C4A]">
              {selectedCandidates.map((cand, idx) => (
                <li key={cand.id}>
                  {idx + 1}. {cand.name} | {cand.interviewDate} (
                  {cand.interviewTime})
                </li>
              ))}
            </ul>

            {isLiveJob && connectionMode === "live" && (
              <div className="mt-4">
                <label
                  htmlFor="email-override-input"
                  className="mb-1 block text-xs font-semibold text-[#232C4A]"
                >
                  Email Tujuan Uji Coba / Demo (Opsional)
                </label>
                <input
                  id="email-override-input"
                  type="email"
                  value={emailOverride}
                  onChange={(e) => setEmailOverride(e.target.value)}
                  placeholder="Kosongkan untuk pakai email CV, atau isi email tim untuk demo"
                  className="min-h-[42px] w-full rounded-md border border-[#C9BFA6] bg-white px-3 py-2 text-xs text-[#232C4A] placeholder:text-[#4F566F]/80 focus:border-[#232C4A]"
                />
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                ref={cancelBtnRef}
                type="button"
                disabled={confirming}
                onClick={() => {
                  setShowModal(false);
                  confirmTriggerRef.current?.focus();
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#C9BFA6] bg-white px-4 py-2 text-xs font-semibold text-[#232C4A] hover:bg-[#FCF8EE] disabled:opacity-60"
              >
                Batal (Esc)
              </button>
              <button
                type="button"
                disabled={confirming}
                onClick={handleConfirmSubmit}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#232C4A] px-5 py-2 text-xs font-bold text-white hover:bg-[#33395B] disabled:opacity-60"
              >
                {confirming
                  ? "Membuat Meet & Mengirim Email..."
                  : "Buat Link Meet dan Kirim Email"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
