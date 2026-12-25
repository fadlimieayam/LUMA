"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { TabIcon } from "@/components/TabIcons";
import { JobsUploadTab } from "@/components/tabs/JobsUploadTab";
import { AgentTraceTab } from "@/components/tabs/AgentTraceTab";
import { ApprovalGateTab } from "@/components/tabs/ApprovalGateTab";
import { HistoryAuditTab } from "@/components/tabs/HistoryAuditTab";
import {
  PIPELINE_TEMPLATE_STEPS,
  SYNTHETIC_CANDIDATES,
  SYNTHETIC_CVS,
  SYNTHETIC_JOB,
} from "@/data/mockData";
import { API_BASE_URL, ApiError, lumaApi } from "@/lib/api";
import {
  AgentTraceStep,
  ApprovalHistoryRecord,
  AuditLogEntry,
  BackendConnectionMode,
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

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "KP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getDefaultInterviewDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDefaultTimeForIndex(index: number): string {
  const hour = 9 + (index % 7);
  const minute = index % 2 === 0 ? "00" : "30";
  return `${String(hour).padStart(2, "0")}:${minute}`;
}

function extractStartTimeHHMM(rawTime: string): string {
  const match = /(\d{1,2}):(\d{2})/.exec(rawTime || "");
  if (!match) return rawTime.trim();
  return `${match[1].padStart(2, "0")}:${match[2]}`;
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
  const [agentLoadingMessage, setAgentLoadingMessage] = useState<string | null>(
    null
  );
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [candidates, setCandidates] = useState<CandidateEvaluation[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Live backend connection & history state
  const [connectionMode, setConnectionMode] =
    useState<BackendConnectionMode>("checking");
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [backendOk, setBackendOk] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const [historyItems, setHistoryItems] = useState<ApprovalHistoryRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const refreshHistoryAndAudit = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const [histRes, auditRes] = await Promise.all([
        lumaApi.getApprovalHistory(),
        lumaApi.getAuditLogs({ limit: 50 }),
      ]);

      setHistoryItems(
        histRes.items.map((item) => ({
          candidateId: item.candidate_id,
          candidateName: item.candidate_name,
          email: item.email,
          jobId: item.job_id,
          jobTitle: item.job_title,
          decision: item.decision,
          scheduledAtWib: item.scheduled_at_wib,
          meetLink: item.meet_link,
          interviewStatus: item.interview_status,
          emailSentAtWib: item.email_sent_at_wib,
          decidedAtWib: item.decided_at_wib,
          notes: item.notes,
        }))
      );

      setAuditLogs(
        auditRes.items.map((log) => ({
          id: `be-log-${log.id}`,
          timestamp: log.timestamp_wib,
          action: log.action,
          candidateName: log.candidate_name ?? log.job_title ?? "Sistem",
          detail: log.details ?? "",
          jobTitle: log.job_title ?? undefined,
        }))
      );
      setConnectionMode("live");
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal memuat riwayat dari backend.";
      setHistoryError(msg);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const probeHealth = useCallback(async (showFeedbackBanner: boolean) => {
    setCheckingHealth(true);
    if (showFeedbackBanner) {
      setBackendError(null);
      setBackendOk(null);
    }

    try {
      const health = await lumaApi.checkHealth();
      setConnectionMode("live");
      if (showFeedbackBanner) {
        setBackendOk(
          `Terhubung ke Backend Live (${API_BASE_URL}) • DB: ${health.db ?? "aktif"}.`
        );
      }
      return true;
    } catch {
      setConnectionMode("offline");
      if (showFeedbackBanner) {
        setBackendError(
          `Backend FastAPI (${API_BASE_URL}/health) belum aktif. Mode demo lokal tetap berjalan.`
        );
      }
      return false;
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  // Auto-check live backend health on initial mount
  useEffect(() => {
    void probeHealth(false);
  }, [probeHealth]);

  // Auto-load live history & audit logs whenever HRD opens tab 4
  useEffect(() => {
    if (activeTab === "history-audit" && connectionMode === "live") {
      void refreshHistoryAndAudit();
    }
  }, [activeTab, connectionMode, refreshHistoryAndAudit]);

  const handleCloseMobile = () => {
    setMobileMenuOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  const handleCheckBackendHealth = () => {
    void probeHealth(true);
  };

  const handleAddFiles = (fileList: FileList) => {
    const newItems: UploadedCV[] = Array.from(fileList).map((f, idx) => ({
      id: `local-${Date.now()}-${idx}`,
      fileName: f.name,
      fileSize: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      uploadedAt: nowWib(),
      source: "local",
      status: "ready",
      file: f,
    }));
    setUploadedCvs((prev) => [...prev, ...newItems].slice(0, 15));
  };

  const handleRemoveCv = (id: string) => {
    setUploadedCvs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSyntheticCvs = () => {
    setUploadedCvs(SYNTHETIC_CVS);
  };

  // Fallback progressive local simulation (used only when backend is offline/unreachable)
  const runLocalSimulatedAgent = (activeJob: JobPosting) => {
    clearTimers();
    setActiveTab("agent-trace");
    setIsRunningAgent(true);
    setAgentLoadingMessage(null);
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
    const stepDelay = prefersReduced ? 60 : 360;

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
              detail: `Agen berhenti di PENDING_APPROVAL untuk posisi "${activeJob.title}" (mode lokal).`,
            },
            ...prev,
          ]);
        }
      }, (idx + 1) * stepDelay);
      timersRef.current.push(tId);
    });
  };

  const executeLiveAgentRun = async (
    backendJobId: number,
    activeJob: JobPosting,
    targetCount: number
  ) => {
    clearTimers();
    setActiveTab("agent-trace");
    setIsRunningAgent(true);
    setHasEvaluated(false);
    setBackendError(null);
    setAgentLoadingMessage(
      "Menjalankan orkestrator AI live (PyMuPDF, GitHub Checker, dan Rubric Scoring)..."
    );

    setTraces([
      {
        id: "live-init-1",
        stepNumber: "01",
        timestamp: nowWib(),
        stepName: "Mengirim permintaan evaluasi batch ke FastAPI Cloud",
        toolName: `POST /api/agent/run/${backendJobId}`,
        status: "running",
        detail: `Mengevaluasi seluruh CV untuk posisi "${activeJob.title}" dan menyusun kandidat terbaik.`,
      },
    ]);

    const res = await lumaApi.runAgent(backendJobId);

    const mappedTraces: AgentTraceStep[] = res.traces.map((t, idx) => ({
      id: `live-trace-${idx}`,
      stepNumber: String(idx + 1).padStart(2, "0"),
      timestamp: t.timestamp || nowWib(),
      stepName: t.step_name,
      toolName: t.tool_name,
      status: t.status === "completed" ? "completed" : "completed",
      detail: t.detail,
    }));

    mappedTraces.push({
      id: "live-trace-hitl",
      stepNumber: String(mappedTraces.length + 1).padStart(2, "0"),
      timestamp: nowWib(),
      stepName: "Berhenti di Gerbang Persetujuan HRD (PENDING_APPROVAL)",
      toolName: "approval_gate",
      status: "waiting_approval",
      detail: `Berhasil mengevaluasi ${res.evaluated_count} CV dan menyiapkan ${res.top_candidates.length} kandidat teratas untuk ditinjau HRD.`,
    });

    const defaultDate = getDefaultInterviewDate();
    const mappedCandidates: CandidateEvaluation[] = res.top_candidates
      .slice(0, Math.max(1, targetCount))
      .map((c, idx) => ({
        id: `be-cand-${c.id}`,
        backendId: c.id,
        initials: getInitials(c.name),
        name: c.name,
        email: c.email || "email-belum-terdeteksi@example.com",
        roleApplied: activeJob.title,
        score: c.score,
        githubUrl: c.github_url || "",
        githubVerified: c.github_verified,
        linkedinUrl: c.linkedin_url || "",
        linkedinVerified: c.linkedin_verified,
        matchedSkills: activeJob.requiredSkills,
        reasoning:
          c.summary || "Evaluasi AI selesai. Silakan tinjau detail kandidat.",
        decision: "pending",
        interviewDate: defaultDate,
        interviewTime: getDefaultTimeForIndex(idx),
      }));

    setTraces(mappedTraces);
    setCandidates(mappedCandidates);
    setIsRunningAgent(false);
    setAgentLoadingMessage(null);
    setHasEvaluated(true);
    setConnectionMode("live");

    // Sync audit log silently in background
    void refreshHistoryAndAudit();
  };

  const handleLoadSyntheticDemo = async () => {
    setBackendError(null);
    setBackendOk(null);

    const isOnline =
      connectionMode === "live" ? true : await probeHealth(false);

    if (isOnline) {
      try {
        setActiveTab("agent-trace");
        setIsRunningAgent(true);
        setAgentLoadingMessage(
          "Mengisi 1 lowongan contoh + 15 CV sintetis ke PostgreSQL (POST /api/demo/seed)..."
        );

        const seeded = await lumaApi.seedDemo();
        const [jobDetail, seededCands] = await Promise.all([
          lumaApi.getJob(seeded.job_id),
          lumaApi.listJobCandidates(seeded.job_id),
        ]);

        const liveJob: JobPosting = {
          id: `be-job-${jobDetail.id}`,
          backendId: jobDetail.id,
          title: jobDetail.title,
          department: "Engineering",
          experienceLevel: "0-2 Tahun",
          targetCandidateCount: 5,
          requiredSkills: jobDetail.criteria_text
            .split(/[,.;]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 6),
          description: jobDetail.description || jobDetail.criteria_text,
          updatedAt: nowWib(),
        };

        setJob(liveJob);
        setUploadedCvs(
          seededCands.map((c) => ({
            id: `be-cv-${c.id}`,
            backendCandidateId: c.id,
            fileName: c.file_name,
            fileSize: "Sintetis DB",
            uploadedAt: nowWib(),
            source: "backend",
            status: "ready",
          }))
        );

        await executeLiveAgentRun(jobDetail.id, liveJob, 5);
        return;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal menjalankan demo live di backend.";
        setBackendError(
          `${msg} Beralih otomatis ke simulasi demo lokal agar tetap bisa dicoba.`
        );
        setIsRunningAgent(false);
        setAgentLoadingMessage(null);
      }
    }

    const demoJob = { ...SYNTHETIC_JOB };
    setJob(demoJob);
    setUploadedCvs(SYNTHETIC_CVS);
    runLocalSimulatedAgent(demoJob);
  };

  const handleRunAgent = async (latestJob: JobPosting) => {
    setBackendError(null);
    setBackendOk(null);

    const localFiles = uploadedCvs
      .map((item) => item.file)
      .filter((f): f is File => Boolean(f));

    const isOnline =
      connectionMode === "live" ? true : await probeHealth(false);

    if (isOnline && (localFiles.length > 0 || latestJob.backendId)) {
      try {
        setActiveTab("agent-trace");
        setIsRunningAgent(true);
        setAgentLoadingMessage("Menyimpan kriteria lowongan ke backend...");

        let backendJobId = latestJob.backendId;
        if (!backendJobId || localFiles.length > 0) {
          const createdJob = await lumaApi.createJob({
            title: latestJob.title,
            description:
              latestJob.description ||
              `Lowongan ${latestJob.title} (${latestJob.department}, ${latestJob.experienceLevel})`,
            criteria_text: [
              `Skill wajib: ${latestJob.requiredSkills.join(", ")}.`,
              latestJob.description,
            ]
              .filter(Boolean)
              .join(" "),
            interview_duration_minutes: 30,
          });
          backendJobId = createdJob.id;
          setJob({ ...latestJob, backendId: backendJobId });
        }

        if (localFiles.length > 0) {
          setAgentLoadingMessage(
            `Mengunggah ${localFiles.length} berkas CV ke server FastAPI...`
          );
          await lumaApi.uploadCandidates(backendJobId, localFiles);
        }

        await executeLiveAgentRun(
          backendJobId,
          { ...latestJob, backendId: backendJobId },
          latestJob.targetCandidateCount
        );
        return;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Gagal menjalankan agen live di backend.";
        setBackendError(
          `${msg} Anda tetap bisa mencoba ulang atau gunakan tombol Coba Demo Cepat.`
        );
        setIsRunningAgent(false);
        setAgentLoadingMessage(null);
        return;
      }
    }

    runLocalSimulatedAgent(latestJob);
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

  const handleRejectCandidate = async (id: string) => {
    const target = candidates.find((c) => c.id === id);
    if (!target) return;

    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, decision: "rejected" } : c))
    );

    if (job?.backendId && target.backendId && connectionMode === "live") {
      try {
        await lumaApi.rejectCandidate({
          job_id: job.backendId,
          candidate_id: target.backendId,
          reason: "Ditolak oleh HRD pada Approval Gate",
        });
        void refreshHistoryAndAudit();
        return;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Gagal mencatat penolakan.";
        setBackendError(msg);
      }
    }

    setAuditLogs((prev) => [
      {
        id: `log-rej-${Date.now()}`,
        timestamp: nowWib(),
        action: "APPROVAL_REJECTED",
        candidateName: target.name,
        detail: "Status diubah menjadi Ditolak oleh HRD.",
      },
      ...prev,
    ]);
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

  const handleConfirmInvitations = async (
    emailOverride?: string
  ): Promise<{ ok: boolean; message: string }> => {
    const chosen = candidates.filter((c) => c.decision === "selected");
    if (chosen.length === 0) {
      return { ok: false, message: "Pilih minimal 1 kandidat terlebih dahulu." };
    }

    const canUseLive =
      connectionMode === "live" &&
      Boolean(job?.backendId) &&
      chosen.every((c) => typeof c.backendId === "number");

    if (canUseLive && job?.backendId) {
      setConfirming(true);
      try {
        const res = await lumaApi.confirmApprovals({
          job_id: job.backendId,
          approvals: chosen.map((c) => ({
            candidate_id: c.backendId as number,
            interview_date: c.interviewDate.trim(),
            interview_time: extractStartTimeHHMM(c.interviewTime),
            ...(emailOverride ? { email_override: emailOverride } : {}),
          })),
        });

        const byId = new Map(res.results.map((r) => [r.candidate_id, r]));
        setCandidates((prev) =>
          prev.map((c) => {
            const match = c.backendId ? byId.get(c.backendId) : undefined;
            if (!match) return c;
            return {
              ...c,
              confirmedMeetLink: match.meet_link,
              emailStatus: match.email_status,
            };
          })
        );

        void refreshHistoryAndAudit();
        return {
          ok: true,
          message: `Berhasil mengonfirmasi ${res.sent_count} undangan wawancara! Tautan Google Meet unik telah dibuat dan email Brevo terkirim.`,
        };
      } catch (err) {
        const msg =
          err instanceof ApiError
            ? err.message
            : "Gagal mengirim konfirmasi ke backend.";
        return { ok: false, message: msg };
      } finally {
        setConfirming(false);
      }
    }

    // Local simulation fallback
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
      action: "APPROVAL_CONFIRMED",
      candidateName: c.name,
      detail: `Jadwal ${c.interviewDate} (${c.interviewTime}) dikonfirmasi (simulasi lokal).`,
    }));
    setAuditLogs((prev) => [...entries, ...prev]);

    const localHistory: ApprovalHistoryRecord[] = chosen.map((c, i) => ({
      candidateId: 1000 + i,
      candidateName: c.name,
      email: emailOverride || c.email,
      jobId: 0,
      jobTitle: job?.title || c.roleApplied,
      decision: "INVITED",
      scheduledAtWib: `${c.interviewDate}, ${c.interviewTime} WIB`,
      meetLink: `[Simulasi] https://meet.google.com/luma-${c.initials.toLowerCase()}`,
      interviewStatus: "SCHEDULED",
      emailSentAtWib: nowWib(),
      decidedAtWib: nowWib(),
      notes: "Simulasi lokal",
    }));
    setHistoryItems((prev) => [...localHistory, ...prev]);

    return {
      ok: true,
      message: `Berhasil mencatat konfirmasi untuk ${chosen.length} kandidat terpilih (mode simulasi lokal).`,
    };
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
        connectionMode={connectionMode}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          mobileMenuButtonRef={mobileMenuButtonRef}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLoadSyntheticDemo={handleLoadSyntheticDemo}
          demoLoading={isRunningAgent}
          connectionMode={connectionMode}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:pb-6">
          {backendError && (
            <div
              role="alert"
              className="mb-5 flex flex-col justify-between gap-3 rounded-[10px] border border-[#A62626] bg-[#FDF2F2] p-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-mono text-[11px] font-bold text-[#A62626]">
                  PEMBERITAHUAN KONEKSI BACKEND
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

          {activeTab === "jobs-upload" && (
            <JobsUploadTab
              job={job}
              uploadedCvs={uploadedCvs}
              onSaveJob={setJob}
              onAddFiles={handleAddFiles}
              onRemoveCv={handleRemoveCv}
              onLoadSyntheticCvs={handleLoadSyntheticCvs}
              onRunAgent={handleRunAgent}
              isSubmitting={isRunningAgent}
            />
          )}

          {activeTab === "agent-trace" && (
            <AgentTraceTab
              traces={traces}
              isRunning={isRunningAgent}
              hasEvaluated={hasEvaluated}
              targetCandidateCount={job?.targetCandidateCount ?? 5}
              cvCount={uploadedCvs.length}
              loadingMessage={agentLoadingMessage}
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
              connectionMode={connectionMode}
              isLiveJob={Boolean(job?.backendId)}
              confirming={confirming}
              onToggleSelect={handleToggleSelect}
              onRejectCandidate={handleRejectCandidate}
              onRevertReject={handleRevertReject}
              onUpdateSchedule={handleUpdateSchedule}
              onConfirmInvitations={handleConfirmInvitations}
              onGoToUpload={() => setActiveTab("jobs-upload")}
              onLoadAndRunDemo={handleLoadSyntheticDemo}
              onGoToHistory={() => setActiveTab("history-audit")}
            />
          )}

          {activeTab === "history-audit" && (
            <HistoryAuditTab
              connectionMode={connectionMode}
              historyItems={historyItems}
              auditLogs={auditLogs}
              loading={historyLoading}
              error={historyError}
              onRefresh={() => void refreshHistoryAndAudit()}
            />
          )}
        </main>

        {/* Fixed Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Navigasi bawah mobile"
          suppressHydrationWarning
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6DEC8] bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(35,44,74,0.06)] backdrop-blur-xs lg:hidden"
        >
          <div
            role="tablist"
            aria-label="Pilihan tahap alur rekrutmen"
            className="mx-auto grid max-w-lg grid-cols-4 px-2 pt-1.5 pb-1.5"
          >
            {(
              [
                { id: "jobs-upload", label: "Lowongan" },
                { id: "agent-trace", label: "Trace AI" },
                { id: "approval-gate", label: "Approval" },
                { id: "history-audit", label: "Riwayat" },
              ] as const
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-center transition-colors ${
                    isSelected
                      ? "text-[#232C4A]"
                      : "text-[#4F566F] hover:text-[#232C4A] active:bg-[#FCF8EE]"
                  }`}
                >
                  <span className="relative inline-flex items-center justify-center">
                    <TabIcon
                      tab={tab.id}
                      className={`h-5 w-5 shrink-0 transition-colors ${
                        isSelected ? "text-[#8C5800]" : "text-[#4F566F]"
                      }`}
                    />
                    {tab.id === "approval-gate" &&
                      hasEvaluated &&
                      candidates.length > 0 && (
                        <span className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#232C4A] px-1 font-mono text-[10px] font-bold text-[#F3D69C]">
                          {candidates.length}
                        </span>
                      )}
                  </span>
                  <span
                    className={`truncate text-[11px] leading-none ${
                      isSelected ? "font-bold text-[#232C4A]" : "font-medium"
                    }`}
                  >
                    {tab.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 h-[2.5px] w-7 rounded-full transition-colors ${
                      isSelected ? "bg-[#AE7003]" : "bg-transparent"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
