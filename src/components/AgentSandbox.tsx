import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Terminal, CheckCircle2, Cpu, Eye, FileText, Database, ShieldAlert, Sparkles } from 'lucide-react';

interface ScenarioStep {
  time: string;
  agent: string;
  type: 'DISPATCH' | 'OCR' | 'TOOL_CALL' | 'STATE_SYNC' | 'VERIFIED';
  message: string;
  detail?: string;
  durationMs: number;
}

interface Scenario {
  id: string;
  name: string;
  tagline: string;
  targetSystem: string;
  steps: ScenarioStep[];
  statePayload: Record<string, any>;
}

const SCENARIOS: Scenario[] = [
  {
    id: 'jarvis',
    name: 'JARVIS Multimodal Orchestration',
    tagline: 'MediaPipe 3D gesture stream -> GPT-4o subtask planner -> 6-Agent pool dispatch',
    targetSystem: 'JARVIS Desktop Workspace (FastAPI + Redis + Socket.IO)',
    steps: [
      {
        time: '00:00.012',
        agent: 'VisionSensor',
        type: 'TOOL_CALL',
        message: 'MediaPipe WASM: Extracted 21 3D hand landmarks @ 60 FPS',
        detail: 'Detected gesture: PINCH_ZOOM (confidence: 0.982, wrist_delta: [-0.02, 0.14])',
        durationMs: 14,
      },
      {
        time: '00:00.028',
        agent: 'Gateway',
        type: 'DISPATCH',
        message: 'Socket.IO payload ingested into FastAPI Orchestration Gateway',
        detail: 'Dispatched to GPT-4o Intent Classifier with active desktop context window',
        durationMs: 16,
      },
      {
        time: '00:00.045',
        agent: 'CEO Agent',
        type: 'TOOL_CALL',
        message: 'Intent: "Navigate to neural architecture notes and run unit test suite"',
        detail: 'Subtask split: [Task 1: Focus Obsidian Graph Node #428], [Task 2: Exec pytest]',
        durationMs: 24,
      },
      {
        time: '00:00.071',
        agent: 'Engineer Agent',
        type: 'STATE_SYNC',
        message: 'Redis Pub/Sub: Acquired lock token `agent:engineer:lock`',
        detail: 'Triggered desktop IPC bridge -> Docked terminal and launched test runner',
        durationMs: 19,
      },
      {
        time: '00:00.098',
        agent: 'QA Agent',
        type: 'VERIFIED',
        message: 'Obsidian Graph transformed & 14 unit tests passed (0 failures, 18ms latency)',
        detail: 'State synchronized back to UI; released Redis lock; returned to passive listening',
        durationMs: 12,
      },
    ],
    statePayload: {
      session_id: 'sess_jv_94829',
      fps: 60.1,
      active_agents: ['CEO', 'Engineer', 'VoiceCommander', 'Executor', 'Researcher', 'QA'],
      current_gesture: 'PINCH_ZOOM',
      active_tool: 'obsidian_ipc_bridge',
      redis_channel: 'workspace:events:main',
      status: 'SYNCHRONIZED',
      total_latency_ms: 85,
    },
  },
  {
    id: 'apexmedlaw',
    name: 'ApexMedLaw Clinical OCR & RAG',
    tagline: '500+ page medical record OCR -> ICD-10 entity extraction -> 100% citation anchors',
    targetSystem: 'ApexMedLaw Pipeline (PyMuPDF + Claude 3.5 Sonnet + Firebase)',
    steps: [
      {
        time: '00:00.018',
        agent: 'PDFParser',
        type: 'OCR',
        message: 'Ingested 542-page scanned inpatient hospital chart',
        detail: 'PyMuPDF coordinate extraction completed; identified 1,840 text blocks',
        durationMs: 28,
      },
      {
        time: '00:00.052',
        agent: 'LayoutEngine',
        type: 'TOOL_CALL',
        message: 'Applied hierarchical segmentation & clinical encounter chunking',
        detail: 'Detected 4 distinct hospitalizations: ED admission, ICU, post-op ward, discharge',
        durationMs: 34,
      },
      {
        time: '00:00.094',
        agent: 'ClaudeSonnet',
        type: 'DISPATCH',
        message: 'Prompted Claude 3.5 Sonnet with clinical extraction ontology',
        detail: 'Extracted 38 chronological medical events with exact ICD-10 standardized codes',
        durationMs: 42,
      },
      {
        time: '00:00.138',
        agent: 'CitationAuditor',
        type: 'VERIFIED',
        message: 'Deterministic verification: 100% page provenance validation',
        detail: 'Every event mapped to exact page number and bounding box coordinates [x0, y0, x1, y1]',
        durationMs: 21,
      },
      {
        time: '00:00.162',
        agent: 'BriefingExporter',
        type: 'STATE_SYNC',
        message: 'Generated trial-ready litigation chronology with clickable source anchors',
        detail: 'Updated Firestore collection `cases/2026-NLC-841/chronology`',
        durationMs: 15,
      },
    ],
    statePayload: {
      case_id: 'CASE-2026-NLC-841',
      page_count: 542,
      extracted_incidents: 38,
      provenance_rate: '100.0%',
      icd10_codes_normalized: ['I21.9', 'E11.65', 'Z95.1', 'N17.9'],
      llm_model: 'claude-3-5-sonnet-20241022',
      reduction_in_review_time: '-70%',
      status: 'VERIFIED_LEGAL_BRIEF',
    },
  },
  {
    id: 'mccia',
    name: 'MCCIA Tally & TDS Reconciliation',
    tagline: 'Multi-thousand row Tally ERP XML parsing -> Form 26AS matching -> Ledger audit',
    targetSystem: 'MCCIA Financial Reconciler (FastAPI + Pandas + Tally XML)',
    steps: [
      {
        time: '00:00.010',
        agent: 'IngestionWorker',
        type: 'TOOL_CALL',
        message: 'Parsed raw XML ledger export from Tally Prime (4,892 transactions)',
        detail: 'Normalized vendor PAN, invoice date, gross amount, and TDS deduction buckets',
        durationMs: 18,
      },
      {
        time: '00:00.035',
        agent: 'TaxMatcher',
        type: 'DISPATCH',
        message: 'Cross-referenced records against TRACES Form 26AS government repository',
        detail: 'Applied fuzzy PAN matching and 1-rupee rounding tolerance threshold',
        durationMs: 25,
      },
      {
        time: '00:00.068',
        agent: 'ReconciliationCore',
        type: 'STATE_SYNC',
        message: 'Reconciliation pass: 4,869 transactions perfectly matched (99.53%)',
        detail: 'Isolated 23 mismatch discrepancies (21 timing differences, 2 PAN mismatches)',
        durationMs: 33,
      },
      {
        time: '00:00.092',
        agent: 'AuditReporter',
        type: 'VERIFIED',
        message: 'Generated actionable MSME discrepancy audit report & executive spreadsheet',
        detail: 'Eliminated 3 days of manual accounting review; execution finished in 92ms',
        durationMs: 14,
      },
    ],
    statePayload: {
      organization: 'MCCIA Pune Advisory',
      fiscal_quarter: 'Q3-2025-26',
      total_ledger_rows: 4892,
      matched_records: 4869,
      unmatched_discrepancies: 23,
      reconciliation_rate: '99.53%',
      time_saved: '3 business days -> 92ms',
      status: 'AUDIT_COMPLETE',
    },
  },
];

export const AgentSandbox: React.FC = () => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('jarvis');
  const [activeStepIndex, setActiveStepIndex] = useState<number>(-1);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'logs' | 'telemetry'>('logs');
  const logContainerRef = useRef<HTMLDivElement>(null);

  const currentScenario = SCENARIOS.find((s) => s.id === selectedScenarioId) || SCENARIOS[0];

  const handleStartSimulation = () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveStepIndex(0);

    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < currentScenario.steps.length) {
        setActiveStepIndex(currentStep);
      } else {
        clearInterval(interval);
        setIsRunning(false);
      }
    }, 600);
  };

  const handleReset = () => {
    setIsRunning(false);
    setActiveStepIndex(-1);
  };

  const handleScenarioChange = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    setIsRunning(false);
    setActiveStepIndex(-1);
  };

  // Auto-scroll logs
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [activeStepIndex]);

  // Badge color mapping
  const getTypeBadge = (type: ScenarioStep['type']) => {
    switch (type) {
      case 'VERIFIED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'TOOL_CALL':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'DISPATCH':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      case 'OCR':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'STATE_SYNC':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const visibleSteps = activeStepIndex === -1 ? [] : currentScenario.steps.slice(0, activeStepIndex + 1);

  return (
    <section className="py-16 md:py-24 relative" id="sandbox">
      <div className="container-bounded">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161A23] border border-white/[0.08] text-xs font-mono text-[#94A3B8] mb-3">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>LIVE AI TELEMETRY ENGINE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
              Interactive Agent Sandbox
            </h2>
            <p className="text-sm sm:text-base text-[#94A3B8] mt-2 max-w-xl">
              Simulate real-time multi-agent execution, tool dispatching, and state synchronization across Arya's deployed production architectures.
            </p>
          </div>

          {/* Scenario Selector Pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#11141B] border border-white/[0.08] rounded-xl">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                onClick={() => handleScenarioChange(sc.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  selectedScenarioId === sc.id
                    ? 'bg-[#1C222E] text-[#F8FAFC] border border-white/[0.12] shadow-sm'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#161A23]'
                }`}
              >
                {sc.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Terminal macOS Frame */}
        <div className="atelier-card overflow-hidden border border-white/[0.1] shadow-2xl bg-[#0D1017]">
          {/* macOS Title Bar */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#11141B] border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]" />
              <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]" />
              <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]" />
              <span className="ml-2 text-xs font-mono text-[#94A3B8] hidden sm:inline">
                telemetry://{currentScenario.id}-worker.internal
              </span>
            </div>

            {/* View Tabs */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#161A23] rounded-lg p-0.5 border border-white/[0.06] text-xs">
                <button
                  onClick={() => setActiveTab('logs')}
                  className={`px-2.5 py-1 rounded font-medium transition-colors ${
                    activeTab === 'logs'
                      ? 'bg-[#1F2633] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  Stream Logs
                </button>
                <button
                  onClick={() => setActiveTab('telemetry')}
                  className={`px-2.5 py-1 rounded font-medium transition-colors ${
                    activeTab === 'telemetry'
                      ? 'bg-[#1F2633] text-[#F8FAFC]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  State JSON
                </button>
              </div>

              {/* Action Controls */}
              <button
                onClick={handleStartSimulation}
                disabled={isRunning}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{isRunning ? 'Executing...' : 'Run Pipeline'}</span>
              </button>
              <button
                onClick={handleReset}
                title="Reset simulation"
                className="p-1 text-[#94A3B8] hover:text-white bg-[#161A23] hover:bg-[#1C222E] rounded-lg border border-white/[0.06] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Subheader: Target details & active state */}
          <div className="px-5 py-2.5 bg-[#0F1218] border-b border-white/[0.06] flex flex-wrap items-center justify-between text-xs gap-3">
            <div className="flex items-center gap-2 text-[#94A3B8]">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-mono text-[#F8FAFC]">{currentScenario.targetSystem}</span>
            </div>
            <div className="flex items-center gap-4 text-[11px] font-mono text-[#64748B]">
              <span>STATUS: {isRunning ? 'EXECUTING' : activeStepIndex >= 0 ? 'COMPLETED' : 'IDLE'}</span>
              <span className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                LATENCY: {isRunning ? '18ms' : activeStepIndex >= 0 ? '0ms' : '--'}
              </span>
            </div>
          </div>

          {/* Terminal Body */}
          <div className="p-4 sm:p-6 min-h-[340px] max-h-[440px] overflow-y-auto" ref={logContainerRef}>
            {activeTab === 'logs' ? (
              <div className="space-y-3 font-mono text-xs">
                {activeStepIndex === -1 ? (
                  <div className="h-[280px] flex flex-col items-center justify-center text-center text-[#64748B] space-y-3">
                    <Terminal className="w-10 h-10 opacity-30 text-[#94A3B8]" />
                    <div>
                      <p className="text-sm font-medium text-[#94A3B8]">Pipeline Ready for Execution</p>
                      <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                        Click <span className="text-emerald-400 font-semibold">"Run Pipeline"</span> to dispatch synthetic events through {currentScenario.name}.
                      </p>
                    </div>
                  </div>
                ) : (
                  visibleSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#11141B]/80 border border-white/[0.06] hover:border-white/[0.12] transition-all animate-fadeIn"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="text-[#64748B] text-[11px]">{step.time}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border bg-[#161A23] text-[#F8FAFC]">
                          @{step.agent}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${getTypeBadge(step.type)}`}>
                          {step.type}
                        </span>
                        <span className="text-[10px] text-[#64748B] ml-auto">
                          +{step.durationMs}ms
                        </span>
                      </div>
                      <div className="text-[#F8FAFC] font-medium text-xs sm:text-sm pl-1">
                        {step.message}
                      </div>
                      {step.detail && (
                        <div className="mt-1.5 text-[11px] text-[#94A3B8] bg-[#0A0C10] p-2 rounded border border-white/[0.04]">
                          {step.detail}
                        </div>
                      )}
                    </div>
                  ))
                )}
                {isRunning && (
                  <div className="flex items-center gap-2 text-xs text-emerald-400/80 pt-2 animate-pulse font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span>Awaiting next event loop cycle...</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#0A0C10] p-4 rounded-xl border border-white/[0.06] text-xs font-mono text-[#94A3B8] overflow-x-auto">
                <div className="flex items-center justify-between text-[11px] text-[#64748B] mb-2 pb-2 border-b border-white/[0.06]">
                  <span>// LIVE SYNCHRONIZED REDIS / STATE SNAPSHOT</span>
                  <span className="text-emerald-400">STATUS: 200 OK</span>
                </div>
                <pre className="text-emerald-300/90 leading-relaxed font-mono">
                  {JSON.stringify(currentScenario.statePayload, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Terminal Footer Info */}
          <div className="px-4 py-2.5 bg-[#11141B] border-t border-white/[0.06] flex items-center justify-between text-[11px] text-[#64748B]">
            <div className="flex items-center gap-2">
              <span className="status-dot-active" />
              <span>Isolated Client-side Simulation • Zero Live API Rate Limiting</span>
            </div>
            <span className="font-mono">Engine: Python 3.12 / Redis 7.2 / WASM</span>
          </div>
        </div>
      </div>
    </section>
  );
};
