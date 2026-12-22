export type DashboardTab =
  | "jobs-upload"
  | "agent-trace"
  | "approval-gate"
  | "history-audit";

export type CandidateDecision = "pending" | "selected" | "rejected";

export type BackendConnectionMode = "checking" | "live" | "offline";

export interface JobPosting {
  id: string;
  backendId?: number;
  title: string;
  department: string;
  experienceLevel: string;
  targetCandidateCount: number;
  requiredSkills: string[];
  description: string;
  updatedAt: string;
}

export interface UploadedCV {
  id: string;
  backendCandidateId?: number;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  source: "synthetic" | "local" | "backend";
  status: "ready" | "parsing" | "scored";
  file?: File;
}

export interface AgentTraceStep {
  id: string;
  stepNumber: string;
  timestamp: string;
  stepName: string;
  toolName: string;
  status: "pending" | "running" | "completed" | "waiting_approval";
  detail: string;
}

export interface CandidateEvaluation {
  id: string;
  backendId?: number;
  initials: string;
  name: string;
  email: string;
  roleApplied: string;
  score: number;
  githubUrl: string;
  githubVerified: boolean;
  linkedinUrl: string;
  linkedinVerified: boolean;
  matchedSkills: string[];
  reasoning: string;
  cvSnippet?: string;
  decision: CandidateDecision;
  interviewDate: string;
  interviewTime: string;
  confirmedMeetLink?: string;
  emailStatus?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  candidateName: string;
  detail: string;
  jobTitle?: string;
}

export interface ApprovalHistoryRecord {
  candidateId: number;
  candidateName: string;
  email: string | null;
  jobId: number;
  jobTitle: string;
  decision: string;
  scheduledAtWib: string | null;
  meetLink: string | null;
  interviewStatus: string | null;
  emailSentAtWib: string | null;
  decidedAtWib: string;
  notes: string | null;
}
