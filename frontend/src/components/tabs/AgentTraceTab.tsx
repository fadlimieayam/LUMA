"use client";

import { AgentTraceStep } from "@/types/hrd";

interface AgentTraceTabProps {
  traces: AgentTraceStep[];
  onGoToApproval: () => void;
}

export function AgentTraceTab({ traces, onGoToApproval }: AgentTraceTabProps) {
  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Status Agen: PENDING_APPROVAL (Human-in-the-Loop)
            </span>
          </div>
          <p className="mt-1 text-sm text-amber-900">
            Agen AI selesai menyaring 5 CV contoh dan menemukan slot Google
            Calendar. Menunggu persetujuan HRD sebelum mengirim undangan.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToApproval}
          className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
        >
          Buka Approval Gate →
        </button>
      </div>

      {/* Ringkasan Metrik Dummy */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total CV Diproses</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">5 / 5</p>
          <p className="mt-1 text-xs text-emerald-600">0 error ekstraksi</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">LLM Gateway</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">9router</p>
          <p className="mt-1 text-xs text-slate-500">Auto-fallback aktif</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Slot Jadwal Ditemukan</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">6 Slot</p>
          <p className="mt-1 text-xs text-indigo-600">Google Calendar FreeBusy</p>
        </div>
      </div>

      {/* Timeline Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Jejak Langkah Agen AI (Live Agent Trace)
            </h2>
            <p className="text-xs text-slate-500">
              Nantinya mengambil data dari{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-indigo-600">
                POST /api/agent/run/&#123;job_id&#125;
              </code>
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            Log Dummy
          </span>
        </div>

        <ol className="space-y-3">
          {traces.map((trace, index) => {
            const isWaiting = trace.status === "waiting_approval";
            return (
              <li
                key={trace.id}
                className={`flex gap-3.5 rounded-xl border p-4 ${
                  isWaiting
                    ? "border-amber-200 bg-amber-50/70"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isWaiting
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {isWaiting ? "!" : index + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {trace.stepName}
                    </p>
                    <span className="font-mono text-xs text-slate-500">
                      {trace.timestamp} WIB
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-indigo-700">
                    Tool: {trace.toolName}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {trace.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
