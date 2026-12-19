"use client";

import { useEffect, useRef, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { TabIcon } from "@/components/TabIcons";
import { JobsUploadTab } from "@/components/tabs/JobsUploadTab";
import { AgentTraceTab } from "@/components/tabs/AgentTraceTab";
import { ApprovalGateTab } from "@/components/tabs/ApprovalGateTab";
import {
  PIPELINE_TEMPLATE_STEPS,
  SYNTHETIC_CANDIDATES,
  SYNTHETIC_CVS,
  SYNTHETIC_JOB,
} from "@/data/mockData";
import {
  AgentTraceStep,
  AuditLogEntry,
  CandidateEvaluation,
  DashboardTab,
  JobPosting,
  UploadedCV,
} from "@/types/hrd";

function nowWib(): string {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("jobs-upload");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuButtonRef = useRef<HTMLButtonElement | null>(null);

  const [job, setJob] = useState<JobPosting | null>(null);
  const [uploadedCvs, setUploadedCvs] = useState<UploadedCV[]>([]);
  const [traces, setTraces] = useState<AgentTraceStep[]>([]);
  const [isRunningAgent, setIsRunningAgent] = useState(false);
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [candidates, setCandidates] = useState<CandidateEvaluation[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // R-27 Real Error State Banner when probing backend /health
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [backendOk, setBackendOk] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleCloseMobile = () => {
    setMobileMenuOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  const handleCheckBackendHealth = async () => {
    setCheckingHealth(true);
    setBackendError(null);
    setBackendOk(null);
    const apiBase =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetch(`${apiBase}/health`, {
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      setBackendOk(`Backend FastAPI merespons aktif di ${apiBase}/health.`);
    } catch {
      setBackendError(
        `Backend FastAPI (${apiBase}/health) belum aktif. Mode prototipe lokal tetap berjalan.`
      );
    } finally {
      window.clearTimeout(timeout);
      setCheckingHealth(false);
    }
  };

  const handleAddFiles = (fileList: FileList) => {
    const newItems: UploadedCV[] = Array.from(fileList).map((f, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      fileName: f.name,
      fileSize: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      uploadedAt: nowWib(),
      source: "local",
      status: "ready",
    }));
    setUploadedCvs((prev) => [...prev, ...newItems].slice(0, 15));
  };

  const handleRemoveCv = (id: string) => {
    setUploadedCvs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSyntheticCvs = () => {
    setUploadedCvs(SYNTHETIC_CVS);
  };

  const runProgressiveAgent = (activeJob: JobPosting) => {
    clearTimers();
    setActiveTab("agent-trace");
    setIsRunningAgent(true);
    setHasEvaluated(false);

    const initialSteps: AgentTraceStep[] = PIPELINE_TEMPLATE_STEPS.map(
      (tpl, idx) => ({
        ...tpl,
        timestamp: idx === 0 ? nowWib() : "[Menunggu]",
        status: idx === 0 ? "running" : "pending",
      })
    );
    setTraces(initialSteps);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stepDelay = prefersReduced ? 60 : 380;

    PIPELINE_TEMPLATE_STEPS.forEach((_, idx) => {
      const tId = window.setTimeout(() => {
        setTraces((prev) =>
          prev.map((step, i) => {
            if (i < idx) {
              return {
                ...step,
                status: "completed",
                timestamp:
                  step.timestamp === "[Menunggu]" ? nowWib() : step.timestamp,
              };
            }
            if (i === idx) {
              const isLast = idx === PIPELINE_TEMPLATE_STEPS.length - 1;
              return {
                ...step,
                timestamp: nowWib(),
                status: isLast ? "waiting_approval" : "running",
              };
            }
            return step;
          })
        );

        if (idx === PIPELINE_TEMPLATE_STEPS.length - 1) {
          const count = Math.max(
            1,
            Math.min(SYNTHETIC_CANDIDATES.length, activeJob.targetCandidateCount)
          );
          const ranked = SYNTHETIC_CANDIDATES.slice(0, count).map((c) => ({
            ...c,
            roleApplied: activeJob.title,
          }));
          setCandidates(ranked);
          setIsRunningAgent(false);
          setHasEvaluated(true);
          setAuditLogs((prev) => [
            {
              id: `log-${Date.now()}`,
              timestamp: nowWib(),
              action: "AGENT_PAUSED",
              candidateName: `${ranked.length} Kandidat Terbaik`,
              detail: `Agen berhenti di PENDING_APPROVAL untuk posisi "${activeJob.title}".`,
            },
            ...prev,
          ]);
        }
      }, (idx + 1) * stepDelay);
      timersRef.current.push(tId);
    });
  };

  const handleLoadSyntheticDemo = () => {
    const demoJob = { ...SYNTHETIC_JOB };
    setJob(demoJob);
    setUploadedCvs(SYNTHETIC_CVS);
    runProgressiveAgent(demoJob);
  };

  const handleRunAgent = () => {
    const effectiveJob = job ?? SYNTHETIC_JOB;
    runProgressiveAgent(effectiveJob);
  };

  const handleToggleSelect = (id: string) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              decision: c.decision === "selected" ? "pending" : "selected",
            }
          : c
      )
    );
  };

  const handleRejectCandidate = (id: string) => {
    const target = candidates.find((c) => c.id === id);
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, decision: "rejected" } : c))
    );
    if (target) {
      setAuditLogs((prev) => [
        {
          id: `log-rej-${Date.now()}`,
          timestamp: nowWib(),
          action: "REJECTED",
          candidateName: target.name,
          detail: "Status diubah menjadi Ditolak oleh HRD.",
        },
        ...prev,
      ]);
    }
  };

  const handleRevertReject = (id: string) => {
    const target = candidates.find((c) => c.id === id);
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, decision: "pending" } : c))
    );
    if (target) {
      setAuditLogs((prev) => [
        {
          id: `log-rev-${Date.now()}`,
          timestamp: nowWib(),
          action: "REVERTED",
          candidateName: target.name,
          detail: "Status penolakan dibatalkan, kembali menunggu keputusan.",
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateSchedule = (id: string, date: string, time: string) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, interviewDate: date, interviewTime: time } : c
      )
    );
  };

  const handleConfirmInvitations = () => {
    const chosen = candidates.filter((c) => c.decision === "selected");
    setCandidates((prev) =>
      prev.map((c) =>
        c.decision === "selected"
          ? {
              ...c,
              confirmedMeetLink: `[Simulasi] https://meet.google.com/luma-${c.initials.toLowerCase()}`,
            }
          : c
      )
    );
    const entries: AuditLogEntry[] = chosen.map((c, i) => ({
      id: `log-conf-${Date.now()}-${i}`,
      timestamp: nowWib(),
      action: "CONFIRMED",
      candidateName: c.name,
      detail: `Jadwal ${c.interviewDate} (${c.interviewTime}) dikonfirmasi (simulasi Meet dan email).`,
    }));
    setAuditLogs((prev) => [...entries, ...prev]);
  };

  return (
    <div className="flex min-h-screen bg-[#FCF8EE] text-[#232C4A]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        candidateCount={candidates.length}
        hasEvaluated={hasEvaluated}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={handleCloseMobile}
        onCheckBackendHealth={handleCheckBackendHealth}
        checkingHealth={checkingHealth}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          mobileMenuButtonRef={mobileMenuButtonRef}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLoadSyntheticDemo={handleLoadSyntheticDemo}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {/* R-27 Real Error / Success State Banner for Backend /health Check */}
          {backendError && (
            <div
              role="alert"
              className="mb-5 flex flex-col justify-between gap-3 rounded-[10px] border border-[#A62626] bg-[#FDF2F2] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono text-[11px] font-bold text-[#A62626]">
                  STATE ERROR: KONEKSI BACKEND TERPUTUS
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#232C4A]">
                  {backendError}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={handleCheckBackendHealth}
                  className="inline-flex min-h-[40px] items-center rounded-md bg-[#A62626] px-3.5 text-xs font-semibold text-white hover:bg-[#8E1F1F]"
                >
                  Coba Hubungkan Ulang
                </button>
                <button
                  type="button"
                  onClick={() => setBackendError(null)}
                  className="inline-flex min-h-[40px] items-center rounded-md border border-[#C9BFA6] bg-white px-3 text-xs font-semibold text-[#232C4A] hover:bg-[#FCF8EE]"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}

          {backendOk && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 rounded-[10px] border border-[#232C4A] bg-[#ECEEF6] p-4 text-xs font-medium text-[#232C4A]"
            >
              <span>{backendOk}</span>
              <button
                type="button"
                onClick={() => setBackendOk(null)}
                className="rounded border border-[#232C4A] bg-white px-2.5 py-1 text-xs font-semibold"
              >
                Tutup
              </button>
            </div>
          )}

          {/* Mobile Tab Switcher (always accessible alongside drawer) */}
          <div
            role="tablist"
            aria-label="Pilihan tahap alur rekrutmen"
            className="mb-5 grid grid-cols-3 gap-1.5 lg:hidden"
          >
            {(
              [
                { id: "jobs-upload", label: "Lowongan" },
                { id: "agent-trace", label: "Trace AI" },
                { id: "approval-gate", label: "Approval" },
              ] as const
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-2 py-2 text-center text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#232C4A] text-white"
                      : "border border-[#E6DEC8] bg-white text-[#232C4A] hover:bg-[#FCF8EE]"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <TabIcon
                    tab={tab.id}
                    className={`h-4 w-4 shrink-0 ${
                      isSelected ? "text-[#F3D69C]" : "text-[#8C5800]"
                    }`}
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === "jobs-upload" && (
            <JobsUploadTab
              job={job}
              uploadedCvs={uploadedCvs}
              onSaveJob={setJob}
              onAddFiles={handleAddFiles}
              onRemoveCv={handleRemoveCv}
              onLoadSyntheticCvs={handleLoadSyntheticCvs}
              onRunAgent={handleRunAgent}
            />
          )}

          {activeTab === "agent-trace" && (
            <AgentTraceTab
              traces={traces}
              isRunning={isRunningAgent}
              hasEvaluated={hasEvaluated}
              targetCandidateCount={job?.targetCandidateCount ?? 5}
              cvCount={uploadedCvs.length}
              onGoToUpload={() => setActiveTab("jobs-upload")}
              onLoadAndRunDemo={handleLoadSyntheticDemo}
              onGoToApproval={() => setActiveTab("approval-gate")}
            />
          )}

          {activeTab === "approval-gate" && (
            <ApprovalGateTab
              hasEvaluated={hasEvaluated}
              candidates={candidates}
              auditLogs={auditLogs}
              onToggleSelect={handleToggleSelect}
              onRejectCandidate={handleRejectCandidate}
              onRevertReject={handleRevertReject}
              onUpdateSchedule={handleUpdateSchedule}
              onConfirmInvitations={handleConfirmInvitations}
              onGoToUpload={() => setActiveTab("jobs-upload")}
              onLoadAndRunDemo={handleLoadSyntheticDemo}
            />
          )}
        </main>
      </div>
    </div>
  );
}
