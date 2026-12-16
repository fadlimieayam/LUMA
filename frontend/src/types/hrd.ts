export type DashboardTab = "jobs-upload" | "agent-trace" | "approval-gate";

export interface JobPosting {
  id: string;
  title: string;
  department: string;
  experienceLevel: string;
  requiredSkills: string[];
  description: string;
  createdAt: string;
}

export interface UploadedCV {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  status: "ready" | "parsing" | "scored";
}

export interface AgentTraceStep {
  id: string;
  timestamp: string;
  stepName: string;
  toolName: string;
  status: "completed" | "running" | "waiting_approval";
  detail: string;
}

export interface CandidateEvaluation {
  id: string;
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
  recommendedSlot: string;
  availableSlots: string[];
}
