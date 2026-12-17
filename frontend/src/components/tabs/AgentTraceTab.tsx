"use client";

import { AgentTraceStep } from "@/types/hrd";

interface AgentTraceTabProps {
  traces: AgentTraceStep[];
  isRunning: boolean;
  hasEvaluated: boolean;
  targetCandidateCount: number;
  cvCount: number;
  onGoToUpload: () => void;
  onLoadAndRunDemo: () => void;
  onGoToApproval: () => void;
}

export function AgentTraceTab({
  traces,
  isRunning,
  hasEvaluated,
  targetCandidateCount,
  cvCount,
  onGoToUpload,
  onLoadAndRunDemo,
  onGoToApproval,
}: AgentTraceTabProps) {
  // R-27 Empty State: nothing executed yet
  if (!isRunning && !hasEvaluated && traces.length === 0) {
    return (
      <section className="rounded-[10px] border border-[#E6DEC8] bg-white p-6 sm:p-8">
        <p className="font-mono text-xs font-semibold text-[#8C5800]">
          STATE KOSONG: BELUM ADA PROSES AGEN
        </p>
        <h2 className="mt-2 text-lg font-bold text-[#232C4A]">
          Belum ada evaluasi CV yang dijalankan
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4F566F]">
          Tab ini kosong karena agen AI belum dipicu. Isi kriteria lowongan dan
          unggah minimal 1 berkas CV di Tab 01, atau langsung muat paket data
          sintetis untuk melihat urutan kerja agen.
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

  const runningStep = traces.find((t) => t.status === "running");

  return (
    <div className="space-y-6">
      {/* Top Status Banner: Either Named Loading State (R-27) or HITL PENDING_APPROVAL Gate */}
      {isRunning ? (
        <section
          aria-live="polite"
          className="rounded-[10px] border border-[#232C4A] bg-[#ECEEF6] p-5"
        >
          <p className="font-mono text-xs font-semibold text-[#232C4A]">
            SEDANG MEMPROSES ({cvCount} CV • TARGET {targetCandidateCount}{" "}
            KANDIDAT TERBAIK)
          </p>
          <h2 className="mt-1.5 text-base font-bold text-[#232C4A]">
            {runningStep
              ? `Tahap ${runningStep.stepNumber}: ${runningStep.stepName}...`
              : "Menyiapkan orkestrator agen AI..."}
          </h2>
          <p className="mt-1 text-xs text-[#4F566F]">
            Setiap tahapan dieksekusi berurutan dan akan berhenti otomatis di
            gerbang persetujuan HRD.
          </p>
        </section>
      ) : (
        <section className="flex flex-col justify-between gap-4 rounded-[10px] border-[1.5px] border-[#AE7003] bg-[#FDF3D8] p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold text-[#8C5800]">
              STATUS AGEN: PENDING_APPROVAL (GERBANG PERSETUJUAN HRD)
            </p>
            <h2 className="mt-1.5 text-base font-bold text-[#232C4A] sm:text-lg">
              Agen berhenti sebelum mengirim email atau membuat acara Google
              Calendar.
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#33395B] sm:text-sm">
              Tinjau {targetCandidateCount} kandidat terbaik, tolak kandidat
              yang tidak sesuai, dan atur tanggal serta jam wawancara di tab
              Approval Gate.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToApproval}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-md bg-[#E9AA03] px-5 py-2.5 text-sm font-bold text-[#232C4A] transition-colors hover:bg-[#D99B00] active:bg-[#C68D00]"
          >
            Tinjau Kandidat di Approval Gate
          </button>
        </section>
      )}

      {/* Chronological Pipeline Rail */}
      <section
        aria-labelledby="trace-rail-heading"
        className="rounded-[10px] border border-[#E6DEC8] bg-white p-5 sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DEC8] pb-4">
          <div>
            <h2
              id="trace-rail-heading"
              className="text-base font-bold text-[#232C4A]"
            >
              Urutan Proses Otonomi Agen AI (9router)
            </h2>
            <p className="mt-0.5 text-xs text-[#4F566F]">
              Rekaman alat yang dipanggil agen selama evaluasi CV berlangsung.
            </p>
          </div>
          <code className="rounded bg-[#ECEEF6] px-2 py-1 font-mono text-[11px] font-medium text-[#232C4A]">
            POST /api/agent/run/&#123;job_id&#125;
          </code>
        </div>

        <ol className="divide-y divide-[#E6DEC8]">
          {traces.map((step) => {
            const isWaiting = step.status === "waiting_approval";
            const isStepRunning = step.status === "running";
            const isPending = step.status === "pending";

            return (
              <li
                key={step.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:gap-5"
              >
                <div className="w-28 shrink-0">
                  <p
                    className={`font-mono text-xs font-bold ${
                      isWaiting ? "text-[#8C5800]" : "text-[#232C4A]"
                    }`}
                  >
                    TAHAP {step.stepNumber}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#4F566F]">
                    {step.timestamp}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-bold ${
                      isPending ? "text-[#4F566F]" : "text-[#232C4A]"
                    }`}
                  >
                    {step.stepName}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#8C5800]">
                    Alat: {step.toolName}
                  </p>
                  {isPending ? (
                    <div
                      aria-hidden="true"
                      className="mt-2 h-3.5 w-3/4 rounded bg-[#FCF8EE]"
                    />
                  ) : (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4F566F]">
                      {step.detail}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {isWaiting && (
                    <span className="inline-block rounded border border-[#AE7003] bg-[#FDF3D8] px-2.5 py-1 text-xs font-semibold text-[#8C5800]">
                      Menunggu Persetujuan
                    </span>
                  )}
                  {isStepRunning && (
                    <span className="inline-block rounded border border-[#232C4A] bg-[#ECEEF6] px-2.5 py-1 text-xs font-semibold text-[#232C4A]">
                      Sedang Berjalan
                    </span>
                  )}
                  {step.status === "completed" && (
                    <span className="inline-block rounded bg-[#ECEEF6] px-2.5 py-1 text-xs font-semibold text-[#232C4A]">
                      Selesai
                    </span>
                  )}
                  {isPending && (
                    <span className="inline-block rounded bg-[#FCF8EE] px-2.5 py-1 text-xs font-medium text-[#4F566F]">
                      Antre
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
