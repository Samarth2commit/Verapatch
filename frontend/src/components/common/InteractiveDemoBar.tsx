import React, { useState } from 'react';
import { Play, RotateCcw, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const InteractiveDemoBar: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<number>(10); // Default to completed state for full exploration

  const demoSteps = [
    { title: '1. Ingestion', desc: 'Semgrep detects SQLi (VP-1024)', route: '/findings/find-1024' },
    { title: '2. Context Engine', desc: 'Selective AST & tests extracted', route: '/findings/find-1024' },
    { title: '3. Policy Check', desc: 'Human approval gate enforced', route: '/policies' },
    { title: '4. Attempt 1 Patch', desc: 'AI regex string fix generated', route: '/remediations/rem-1024' },
    { title: '5. Sandbox Check', desc: 'Unit test fails (raw query)', route: '/validation/val-run-00240' },
    { title: '6. Retry Feedback', desc: 'Failure evidence sent to agent', route: '/remediations/rem-1024' },
    { title: '7. Attempt 2 Patch', desc: 'Parameterized query generated', route: '/remediations/rem-1024' },
    { title: '8. Sandbox Passed', desc: 'All 6/6 checks verified', route: '/validation/val-run-00241' },
    { title: '9. PR Created', desc: 'PR #142 opened with evidence', route: '/pull-requests/pr-142' },
    { title: '10. Human Sign-off', desc: 'AppSec approves fix', route: '/pull-requests/pr-142' },
  ];

  return (
    <div className="bg-[#0e1726] border-b border-teal-900/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
        </span>
        <span className="font-mono font-semibold text-teal-300">SCENARIO:</span>
        <span className="text-slate-200 font-medium">
          SQL Injection Remediation & Validation Loop (<strong className="text-teal-400">VP-1024</strong>)
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto py-1">
        <span className="text-[11px] text-slate-400 font-mono hidden xl:inline">Key Milestones:</span>
        <button
          onClick={() => navigate('/findings/find-1024')}
          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[11px] flex items-center gap-1 border border-slate-700"
        >
          <span>Finding Ingested</span>
        </button>
        <ArrowRight className="w-3 h-3 text-slate-400" />
        <button
          onClick={() => navigate('/remediations/rem-1024')}
          className="px-2.5 py-1 rounded bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 font-mono text-[11px] flex items-center gap-1 border border-rose-800/60"
        >
          <AlertTriangle className="w-3 h-3 text-rose-400" />
          <span>Attempt 1 (Test Failed)</span>
        </button>
        <ArrowRight className="w-3 h-3 text-slate-400" />
        <button
          onClick={() => navigate('/remediations/rem-1024')}
          className="px-2.5 py-1 rounded bg-emerald-950/50 hover:bg-emerald-900/60 text-emerald-300 font-mono text-[11px] flex items-center gap-1 border border-emerald-800/60"
        >
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>Attempt 2 (Validated)</span>
        </button>
        <ArrowRight className="w-3 h-3 text-slate-400" />
        <button
          onClick={() => navigate('/pull-requests/pr-142')}
          className="px-2.5 py-1 rounded bg-teal-950/50 hover:bg-teal-900/60 text-teal-300 font-mono text-[11px] flex items-center gap-1 border border-teal-800/60"
        >
          <ShieldCheck className="w-3 h-3 text-teal-400" />
          <span>PR #142 Human Review</span>
        </button>
      </div>
    </div>
  );
};
