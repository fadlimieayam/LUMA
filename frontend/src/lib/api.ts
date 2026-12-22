export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://luma-backend-ten.vercel.app"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function fetchJson<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = 25000, ...init } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errBody = await res.json();
        if (typeof errBody?.detail === "string") {
          detail = errBody.detail;
        } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
          detail = errBody.detail[0].msg;
        }
      } catch {
        // Ignore JSON parse error on non-JSON error responses
      }
      throw new ApiError(detail, res.status);
    }

    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        "Permintaan ke server melebihi batas waktu. Server cloud mungkin sedang sibuk atau cold-start.",
        408
      );
    }
    throw new ApiError(
      `Tidak dapat terhubung ke server backend (${API_BASE_URL}).`,
      0
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export interface HealthResponse {
  status: string;
  service: string;
  db?: string;
}

export interface BackendJobResponse {
  id: number;
  title: string;
  description: string | null;
  criteria_text: string;
  interview_duration_minutes: number;
  created_at: string;
}

export interface BackendCandidateBrief {
  id: number;
  job_id: number;
  name: string;
  email: string | null;
  file_name: string;
  github_url: string | null;
  linkedin_url: string | null;
  status: string;
  created_at: string;
}

export interface BackendUploadResponse {
  job_id: number;
  uploaded_count: number;
  candidates: BackendCandidateBrief[];
}

export interface BackendDemoSeedResponse {
  job_id: number;
  seeded_candidates: number;
  message: string;
}

export interface BackendAgentTraceItem {
  timestamp: string;
  step_name: string;
  tool_name: string;
  status: string;
  detail: string;
}

export interface BackendTopCandidate {
  id: number;
  rank: number;
  name: string;
  email: string | null;
  score: number;
  github_url: string | null;
  github_verified: boolean;
  linkedin_url: string | null;
  linkedin_verified: boolean;
  summary: string;
  status: string;
}

export interface BackendAgentRunResponse {
  job_id: number;
  status: string;
  evaluated_count: number;
  traces: BackendAgentTraceItem[];
  top_candidates: BackendTopCandidate[];
}

export interface BackendScheduleCheckResponse {
  available: boolean;
  message: string;
  conflict_interview_id: number | null;
  conflict_scheduled_at: string | null;
}

export interface BackendApprovalConfirmResult {
  candidate_id: number;
  candidate_name: string;
  email: string;
  interview_id: number;
  scheduled_at: string;
  scheduled_at_wib: string;
  meet_link: string;
  email_status: string;
  message_id?: string | null;
  candidate_status: string;
}

export interface BackendApprovalConfirmResponse {
  job_id: number;
  status: string;
  sent_count: number;
  results: BackendApprovalConfirmResult[];
}

export interface BackendApprovalHistoryItem {
  candidate_id: number;
  candidate_name: string;
  email: string | null;
  job_id: number;
  job_title: string;
  decision: string;
  scheduled_at: string | null;
  scheduled_at_wib: string | null;
  meet_link: string | null;
  interview_status: string | null;
  email_sent_at: string | null;
  email_sent_at_wib: string | null;
  decided_at: string;
  decided_at_wib: string;
  notes: string | null;
}

export interface BackendApprovalHistoryResponse {
  total: number;
  invited_count: number;
  rejected_count: number;
  items: BackendApprovalHistoryItem[];
}

export interface BackendAuditLogItem {
  id: number;
  job_id: number | null;
  job_title: string | null;
  candidate_id: number | null;
  candidate_name: string | null;
  action: string;
  details: string | null;
  created_at: string;
  timestamp_wib: string;
}

export interface BackendAuditLogListResponse {
  total: number;
  items: BackendAuditLogItem[];
}

export const lumaApi = {
  checkHealth: () => fetchJson<HealthResponse>("/health", { timeoutMs: 20000 }),

  createJob: (payload: {
    title: string;
    description: string;
    criteria_text: string;
    interview_duration_minutes?: number;
  }) =>
    fetchJson<BackendJobResponse>("/api/jobs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        interview_duration_minutes: 30,
        ...payload,
      }),
    }),

  getJob: (jobId: number) => fetchJson<BackendJobResponse>(`/api/jobs/${jobId}`),

  uploadCandidates: (jobId: number, files: File[]) => {
    const formData = new FormData();
    formData.append("job_id", String(jobId));
    files.forEach((f) => formData.append("files", f));
    return fetchJson<BackendUploadResponse>("/api/candidates/upload", {
      method: "POST",
      body: formData,
      timeoutMs: 45000,
    });
  },

  listJobCandidates: (jobId: number) =>
    fetchJson<BackendCandidateBrief[]>(`/api/jobs/${jobId}/candidates`),

  seedDemo: () =>
    fetchJson<BackendDemoSeedResponse>("/api/demo/seed", {
      method: "POST",
      timeoutMs: 25000,
    }),

  runAgent: (jobId: number) =>
    fetchJson<BackendAgentRunResponse>(`/api/agent/run/${jobId}`, {
      method: "POST",
      timeoutMs: 120000,
    }),

  checkSchedule: (payload: {
    job_id: number;
    scheduled_at: string;
    duration_minutes?: number;
  }) =>
    fetchJson<BackendScheduleCheckResponse>("/api/schedules/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ duration_minutes: 30, ...payload }),
    }),

  confirmApprovals: (payload: {
    job_id: number;
    approvals: {
      candidate_id: number;
      interview_date: string;
      interview_time: string;
      email_override?: string;
    }[];
  }) =>
    fetchJson<BackendApprovalConfirmResponse>("/api/approvals/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      timeoutMs: 60000,
    }),

  rejectCandidate: (payload: {
    job_id: number;
    candidate_id: number;
    reason?: string;
  }) =>
    fetchJson<unknown>("/api/approvals/reject", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  getApprovalHistory: (params?: { job_id?: number; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.job_id) qs.set("job_id", String(params.job_id));
    if (params?.status) qs.set("status", params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return fetchJson<BackendApprovalHistoryResponse>(
      `/api/approvals/history${suffix}`
    );
  },

  getAuditLogs: (params?: { job_id?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.job_id) qs.set("job_id", String(params.job_id));
    if (params?.limit) qs.set("limit", String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return fetchJson<BackendAuditLogListResponse>(`/api/audit-logs${suffix}`);
  },
};
