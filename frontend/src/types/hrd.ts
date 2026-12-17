export type DashboardTab = "jobs-upload" | "agent-trace" | "approval-gate";

export type CandidateDecision = "pending" | "selected" | "rejected";

export interface JobPosting {
  id: string;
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
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  source: "synthetic" | "local";
  status: "ready" | "parsing" | "scored";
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
  decision: CandidateDecision;
  interviewDate: string;
  interviewTime: string;
  confirmedMeetLink?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: "CONFIRMED" | "REJECTED" | "REVERTED" | "AGENT_PAUSED";
  candidateName: string;
  detail: string;
}
