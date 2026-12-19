"use client";

import { useEffect, useRef, useState } from "react";
import { AuditLogEntry, CandidateEvaluation } from "@/types/hrd";
import { LumaDatePicker } from "@/components/LumaDatePicker";
import { LumaTimePicker } from "@/components/LumaTimePicker";

interface ApprovalGateTabProps {
  hasEvaluated: boolean;
  candidates: CandidateEvaluation[];
  auditLogs: AuditLogEntry[];
  onToggleSelect: (id: string) => void;
  onRejectCandidate: (id: string) => void;
  onRevertReject: (id: string) => void;
  onUpdateSchedule: (id: string, date: string, time: string) => void;
  onConfirmInvitations: () => void;
  onGoToUpload: () => void;
  onLoadAndRunDemo: () => void;
}

export function ApprovalGateTab({
  hasEvaluated,
  candidates,
  auditLogs,
  onToggleSelect,
  onRejectCandidate,
  onRevertReject,
  onUpdateSchedule,
  onConfirmInvitations,
  onGoToUpload,
  onLoadAndRunDemo,
}: ApprovalGateTabProps) {
  const [showModal, setShowModal] = useState(false);
  const [confirmedBanner, setConfirmedBanner] = useState<string | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const confirmTriggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedCandidates = candidates.filter(
    (c) => c.decision === "selected"
  );
  const rejectedCount = candidates.filter(
    (c) => c.decision === "rejected"
  ).length;

  useEffect(() => {
    if (!showModal) return;
    cancelBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowModal(false);
        confirmTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal]);

  // R-27 Empty State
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
            Muat dan Jalankan Demo Sintetis
          </button>
        </div>
      </section>
    );
  }

  const handleConfirmSubmit = () => {
    const count = selectedCandidates.length;
    onConfirmInvitations();
    setShowModal(false);
    setConfirmedBanner(
      `Berhasil mencatat konfirmasi untuk ${count} kandidat terpilih (mode simulasi lokal, tercatat pada Audit Log di bawah).`
    );
    confirmTriggerRef.current?.focus();
  };

  return (
    <div className="space-y-6">
      {confirmedBanner && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#232C4A] bg-[#ECEEF6] p-4 text-sm text-[#232C4A]"
        >
          <p className="font-medium">{confirmedBanner}</p>
          <button
            type="button"
            onClick={() => setConfirmedBanner(null)}
            className="inline-flex min-h-[36px] items-center rounded border border-[#232C4A] bg-white px-3 text-xs font-semibold text-[#232C4A] hover:bg-[#FCF8EE]"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Decision Summary Action Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#E6DEC8] bg-white p-4 sm:flex-row sm:items-center sm:px-5">
        <div>
          <p className="text-sm font-bold text-[#232C4A]">
            Menampilkan {candidates.length} Kandidat Terbaik (Data Sintetis):{" "}
            {selectedCandidates.length} Dipilih, {rejectedCount} Ditolak
          </p>
          <p className="mt-0.5 text-xs text-[#4F566F]">
            Terhubung ke{" "}
            <code className="rounded bg-[#ECEEF6] px-1.5 py-0.5 font-mono text-[11px] text-[#232C4A]">
              POST /api/approvals/confirm
            </code>{" "}
            dan{" "}
            <code className="rounded bg-[#ECEEF6] px-1.5 py-0.5 font-mono text-[11px] text-[#232C4A]">
              POST /api/approvals/reject
            </code>
          </p>
        </div>

        <button
          ref={confirmTriggerRef}
          type="button"
          disabled={selectedCandidates.length === 0}
          onClick={() => setShowModal(true)}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-md bg-[#232C4A] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#33395B] disabled:bg-[#C9BFA6] disabled:text-[#4F566F]"
        >
          Konfirmasi Undangan ({selectedCandidates.length} Terpilih)
        </button>
      </section>

      {/* Candidate Dossier Rows */}
      <div className="space-y-4">
        {candidates.map((cand, index) => {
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

                  {/* Honest Initials Circle Placeholder (R-23) */}
                  <div
                    aria-hidden="true"
                    className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#AE7003] bg-[#FDF3D8] font-mono text-xs font-bold text-[#232C4A]"
                  >
                    {cand.initials}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#8C5800]">
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                      <h3
                        className={`text-base font-bold ${
                          isRejected
                            ? "text-[#4F566F] line-through"
                            : "text-[#232C4A]"
                        }`}
                      >
                        {cand.name}
                      </h3>
                      <span className="rounded bg-[#ECEEF6] px-2 py-0.5 font-mono text-xs font-semibold text-[#232C4A]">
                        [Skor: {cand.score}/100]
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
                        Tautan Meet: {cand.confirmedMeetLink}
                      </p>
                    )}

                    {/* Verification Chips (Functional status only, R-09) */}
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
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

      {/* Real Session Audit Log (per FigJam: Jadwal & Audit Log Tersimpan) */}
      <section
        aria-labelledby="audit-log-heading"
        className="rounded-[10px] border border-[#E6DEC8] bg-white p-5"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2
            id="audit-log-heading"
            className="text-sm font-bold text-[#232C4A]"
          >
            Audit Log Keputusan HRD (Sesi Aktif)
          </h2>
          <span className="font-mono text-[11px] text-[#4F566F]">
            {auditLogs.length} catatan
          </span>
        </div>

        {auditLogs.length === 0 ? (
          <p className="text-xs text-[#4F566F]">
            Belum ada keputusan yang dicatat. Pilih kandidat lalu konfirmasi
            undangan, atau klik Tolak untuk merekam log keputusan.
          </p>
        ) : (
          <ul className="divide-y divide-[#E6DEC8] text-xs">
            {auditLogs.map((log) => (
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
                      log.action === "REJECTED"
                        ? "bg-[#FDF2F2] text-[#A62626]"
                        : log.action === "CONFIRMED"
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

      {/* Accessible Confirmation Modal (Only element with soft drop shadow, R-12) */}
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
              Pada mode terhubung Backend nanti, tindakan ini membuat acara
              Google Calendar beserta tautan Google Meet dan mengirim email
              undangan resmi. Saat ini berjalan dalam mode simulasi lokal.
            </p>

            <ul className="mt-4 max-h-48 space-y-1.5 overflow-y-auto rounded-md border border-[#E6DEC8] bg-[#FCF8EE] p-3 font-mono text-xs text-[#232C4A]">
              {selectedCandidates.map((cand, idx) => (
                <li key={cand.id}>
                  {idx + 1}. {cand.name} | {cand.interviewDate} ({cand.interviewTime})
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                ref={cancelBtnRef}
                type="button"
                onClick={() => {
                  setShowModal(false);
                  confirmTriggerRef.current?.focus();
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#C9BFA6] bg-white px-4 py-2 text-xs font-semibold text-[#232C4A] hover:bg-[#FCF8EE]"
              >
                Batal (Esc)
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#232C4A] px-5 py-2 text-xs font-bold text-white hover:bg-[#33395B]"
              >
                Buat Link Meet dan Kirim Email
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
