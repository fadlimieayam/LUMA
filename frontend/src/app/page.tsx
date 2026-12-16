"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { JobsUploadTab } from "@/components/tabs/JobsUploadTab";
import { AgentTraceTab } from "@/components/tabs/AgentTraceTab";
import { ApprovalGateTab } from "@/components/tabs/ApprovalGateTab";
import {
  MOCK_AGENT_TRACES,
  MOCK_JOB,
  MOCK_TOP_CANDIDATES,
  MOCK_UPLOADED_CVS,
} from "@/data/mockData";
import { DashboardTab } from "@/types/hrd";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("jobs-upload");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const handleQuickDemo = () => {
    setDemoNotice(
      "Mode Demo Sintetis aktif: menampilkan hasil contoh untuk 5 kandidat teratas."
    );
    setActiveTab("approval-gate");
    setTimeout(() => setDemoNotice(null), 4000);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        candidateCount={MOCK_TOP_CANDIDATES.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickDemo={handleQuickDemo}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {/* Tab Switcher Mobile/Quick Access */}
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {(
              [
                { id: "jobs-upload", label: "1. Lowongan & CV" },
                { id: "agent-trace", label: "2. Live Agent Trace" },
                { id: "approval-gate", label: "3. Approval Gate (5)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {demoNotice && (
            <div className="mb-5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs font-medium text-indigo-800">
              ⚡ {demoNotice}
            </div>
          )}

          {activeTab === "jobs-upload" && (
            <JobsUploadTab
              initialJob={MOCK_JOB}
              uploadedCvs={MOCK_UPLOADED_CVS}
              onRunAgentDummy={() => setActiveTab("agent-trace")}
            />
          )}

          {activeTab === "agent-trace" && (
            <AgentTraceTab
              traces={MOCK_AGENT_TRACES}
              onGoToApproval={() => setActiveTab("approval-gate")}
            />
          )}

          {activeTab === "approval-gate" && (
            <ApprovalGateTab candidates={MOCK_TOP_CANDIDATES} />
          )}
        </main>
      </div>
    </div>
  );
}
