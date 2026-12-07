import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PipelineStepper } from '../components/common/PipelineStepper';
import { CodeDiffViewer } from '../components/common/CodeDiffViewer';
import {
  ShieldCheck,
  FileText,
  GitPullRequest,
  CheckCircle2,
  Lock,
  ChevronRight,
  Shield,
  Clock,
  Sparkles,
  Terminal,
} from 'lucide-react';

export const RemediationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getRemediationJobById } = useVeraPatch();
  const navigate = useNavigate();

  const [activeAttempt, setActiveAttempt] = useState<1 | 2>(2);
  const [showTracebackModal, setShowTracebackModal] = useState(false);

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto font-sans">
      {/* Top Header Line */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
        <div>
          {/* Title and Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-mono tracking-tight">
              CWE-89: SQL Injection in user search query
            </h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-red-50 dark:bg-rose-950/60 text-[#DC2626] dark:text-rose-400 border border-red-200 dark:border-rose-900/60">
              CRITICAL
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              CVSS 8.2
            </span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              CWE-89
            </span>
          </div>

          {/* Subtitle / Metadata row */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-slate-400" />
              Semgrep Rule: <strong className="text-slate-700 dark:text-slate-200">python.lang.security.audit.sqli</strong>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#2563EB] animate-pulse"></span>
              Status: <strong className="text-slate-800 dark:text-slate-200 font-semibold">Validation Sandbox Running (Attempt 2 of 3)</strong>
            </span>
            <span>•</span>
            <span>
              Target: <code className="text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded">src/database/query.py:141</code>
            </span>
          </div>
        </div>

        {/* Action Buttons (Primary, Outlined) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => navigate('/policies')}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
            <span>Inspect SEC-PROD-04</span>
          </button>

          <button
            onClick={() => navigate('/validation/val-run-00241')}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Raw Logs</span>
          </button>

          <button
            onClick={() => navigate('/pull-requests/pr-142')}
            className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <GitPullRequest className="w-3.5 h-3.5" />
            <span>Open Pull Request #142</span>
          </button>
        </div>
      </div>

      {/* Horizontal Pipeline Stepper */}
      <PipelineStepper />

      {/* Dual Attempt Selector Row */}
      <div className="grid grid-cols-1 gap-2.5">
        {/* Attempt 1 Failed Box */}
        <div
          onClick={() => setActiveAttempt(1)}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono ${
            activeAttempt === 1
              ? 'bg-red-50/90 dark:bg-rose-950/30 border-red-300 dark:border-rose-800/80 shadow-xs'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-red-100 dark:bg-rose-950 text-[#DC2626] dark:text-rose-400 border border-red-200 dark:border-rose-800 shrink-0">
              ATTEMPT 1: FAILED
            </span>
            <span className="text-slate-700 dark:text-slate-300">
              Unit test <code className="text-slate-900 dark:text-white font-bold">test_user_query_validation</code> broken: raw string unescaped.
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowTracebackModal(true);
            }}
            className="text-[#2563EB] dark:text-blue-400 hover:underline flex items-center gap-1 text-xs font-semibold shrink-0"
          >
            <span>View Traceback</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Attempt 2 Injected Fix Box */}
        <div
          onClick={() => setActiveAttempt(2)}
          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono ${
            activeAttempt === 2
              ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800/80 shadow-xs'
              : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
              ATTEMPT 2: INJECTED FIX
            </span>
            <span className="text-slate-700 dark:text-slate-300">
              AST Parameterization dictionary injected. Unit regression regenerated with mock DB connection cursor.
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#059669] dark:text-emerald-400 font-semibold text-xs shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
            <span>Passing Unit Suite</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Diff Viewer + Right Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column (7 cols): Code Diff Viewer */}
        <div className="lg:col-span-7 space-y-4">
          <CodeDiffViewer />
        </div>

        {/* Right Column (5 cols): Validation Matrix, Guardrails, Human Gate */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          {/* 1. Validation Evidence Matrix */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-sans">
                  Validation Evidence Matrix
                </h3>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Sandbox Run #2: 5 of 5 Security Assertions Passing
                </div>
              </div>

              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                ALL GREEN
              </span>
            </div>

            {/* Matrix table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase pb-1 border-b border-slate-100 dark:border-slate-800/60">
                <span>VALIDATION STEP</span>
                <div className="flex gap-6 pr-1">
                  <span>STATUS</span>
                  <span>DURATION</span>
                </div>
              </div>

              {/* Step 1 */}
              <div className="flex items-center justify-between py-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1 transition-colors">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">Build & Compilation Check</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Docker Python 3.12-slim container</div>
                  </div>
                </div>
                <div className="flex items-center gap-5 shrink-0">
                  <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    PASS
                  </span>
                  <span className="text-slate-500 text-[11px] w-10 text-right">14.2s</span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-center justify-between py-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1 transition-colors">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">Unit Tests (test_query.py)</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Pytest 8.1.0 • 14 tests executed</div>
                  </div>
                </div>
                <div className="flex items-center gap-5 shrink-0">
                  <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    PASS
                  </span>
                  <span className="text-slate-500 text-[11px] w-10 text-right">2.8s</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-center justify-between py-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1 transition-colors">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">Semgrep AST Rescan</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Rule: python.lang.security.audit.sqli</div>
                  </div>
                </div>
                <div className="flex items-center gap-5 shrink-0">
                  <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    CLEAN
                  </span>
                  <span className="text-slate-500 text-[11px] w-10 text-right">3.4s</span>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-center justify-between py-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1 transition-colors">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">Trivy Dependency Scan</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">requirements.txt (0 new vulnerabilities)</div>
                  </div>
                </div>
                <div className="flex items-center gap-5 shrink-0">
                  <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    PASS
                  </span>
                  <span className="text-slate-500 text-[11px] w-10 text-right">8.1s</span>
                </div>
              </div>

              {/* Step 5 */}
              <div className="flex items-center justify-between py-1 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded px-1 transition-colors">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">Regression Suite (API)</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Integration tests on /api/v1/users/{'{id}'}</div>
                  </div>
                </div>
                <div className="flex items-center gap-5 shrink-0">
                  <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                    PASS
                  </span>
                  <span className="text-slate-500 text-[11px] w-10 text-right">19.7s</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Project Context & Active Guardrails */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-sans">
              Project Context & Active Guardrails
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-50 dark:bg-[#090D14] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Runtime Stack</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Python 3.12 / FastAPI</span>
              </div>
              <div className="bg-slate-50 dark:bg-[#090D14] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Database Client</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">psycopg2-binary 2.9.9</span>
              </div>
              <div className="bg-slate-50 dark:bg-[#090D14] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Sandbox Environment</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">Ephemeral MicroVM #841</span>
              </div>
              <div className="bg-slate-50 dark:bg-[#090D14] p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block">Active Policy Set</span>
                <span className="font-bold text-[#2563EB] dark:text-blue-400">SEC-PROD-04 (Strict)</span>
              </div>
            </div>
          </div>

          {/* 3. Human AppSec Gate */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-sans">
                  Human AppSec Gate
                </h3>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Mandatory policy compliance rule prior to code merge.
                </div>
              </div>

              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                ENFORCED
              </span>
            </div>

            {/* Policy requirement box */}
            <div className="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-lg p-3 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-300">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                <span>Policy Requirement SEC-PROD-04</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed font-sans">
                Production database queries with High/Critical CVSS vulnerability remediations must receive manual code signature verification from an AppSec Engineer.
              </p>
            </div>

            {/* Sign off row */}
            <div className="flex items-center justify-between pt-1 text-xs font-mono">
              <span className="text-slate-500 dark:text-slate-400">Sign-off: Required (1)</span>
              <button
                onClick={() => navigate('/pull-requests/pr-142')}
                className="font-bold text-[#DC2626] dark:text-rose-400 hover:underline"
              >
                Pending AppSec Approval →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Traceback Modal for Attempt 1 */}
      {showTracebackModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4 font-mono">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl max-w-2xl w-full p-5 shadow-xl space-y-3">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-[#DC2626] dark:text-rose-400 flex items-center gap-2">
                <span>Attempt 1 Sandbox Failure Traceback</span>
              </h3>
              <button
                onClick={() => setShowTracebackModal(false)}
                className="text-slate-400 hover:text-slate-800 dark:hover:text-white text-xs px-2 py-1 rounded"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-slate-900 text-slate-200 p-3.5 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap leading-relaxed">
{`================================= FAILURES =================================
________________________ test_user_query_validation _________________________

    def test_user_query_validation(db_conn):
        payload = "' OR 1=1 --"
>       cursor.execute(f"SELECT * FROM users WHERE id = '{payload}'")
E       AssertionError: Raw f-string query detected in database cursor execution.
E       Expected parameter binding with %(id)s placeholder and parameter dictionary.
E       VeraPatch Policy SEC-PROD-04 Violation: String interpolation is disallowed.

tests/test_query.py:28: AssertionError
========================= 1 failed, 13 passed in 1.42s =========================`}
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-900/60 text-xs text-slate-700 dark:text-slate-300">
              <strong className="text-[#2563EB] dark:text-blue-300 block mb-1">Retry Controller Action:</strong>
              Extracted failure assertion details and injected psycopg2 parameterization requirement into Attempt 2 prompt.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
