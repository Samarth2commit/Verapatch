import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ScannerBadge } from '../components/common/ScannerBadge';
import { PipelineStepper } from '../components/common/PipelineStepper';
import {
  FileCode,
  ShieldAlert,
  ArrowRight,
  Wrench,
  Layers,
  ChevronDown,
  ChevronRight,
  Database,
  ExternalLink,
  PackageCheck,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const FindingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getFindingById, getRemediationJobById, startRemediation } = useVeraPatch();
  const navigate = useNavigate();

  const finding = getFindingById(id || 'find-1024');
  const remediationJob = finding ? getRemediationJobById(finding.remediationJobId || finding.id) : undefined;
  const [contextExpanded, setContextExpanded] = useState(true);

  if (!finding) {
    return (
      <div className="text-center py-16 space-y-4 font-sans">
        <ShieldAlert className="w-12 h-12 text-[#DC2626] mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Finding Not Found</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">The finding identifier "{id}" does not exist.</p>
        <button
          onClick={() => navigate('/findings')}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-mono"
        >
          Back to Findings
        </button>
      </div>
    );
  }

  const handleStartRemediate = () => {
    const job = startRemediation(finding.id);
    navigate(`/remediations/${job.id}`);
  };

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      {/* Header */}
      <PageHeader
        title={finding.title}
        subtitle={`${finding.findingKey} • ${finding.cwe || finding.cve || finding.ruleId} • Ingested via ${finding.scanner}`}
        breadcrumbs={[{ label: 'Findings', href: '/findings' }, { label: finding.findingKey }]}
        badge={<SeverityBadge severity={finding.severity} />}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={finding.status} />
            {remediationJob ? (
              <button
                onClick={() => navigate(`/remediations/${remediationJob.id}`)}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Open Remediation Workspace →</span>
              </button>
            ) : (
              <button
                onClick={handleStartRemediate}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Trigger Remediation Loop</span>
              </button>
            )}
          </div>
        }
      />

      {/* Main Grid: Left Details + Right Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (8 cols): Description, Evidence, Affected Code */}
        <div className="lg:col-span-8 space-y-5">
          {/* Finding Overview & Security Evidence */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
            <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono mb-3">
              Vulnerability Description
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">{finding.description}</p>

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#2563EB] dark:text-blue-400 mb-1.5">
                <ShieldAlert className="w-3.5 h-3.5" />
                Security Evidence &amp; Data Flow Trace:
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-mono leading-relaxed">
                {finding.securityEvidence}
              </p>
            </div>

            {/* Dependency info if Trivy */}
            {finding.dependencyInfo && (
              <div className="mt-4 p-3.5 rounded-lg bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-900/60 text-xs font-mono">
                <div className="flex items-center gap-2 font-bold text-[#0284C7] dark:text-sky-300 mb-2">
                  <PackageCheck className="w-4 h-4" />
                  Software Composition Analysis (SCA):
                </div>
                <div className="grid grid-cols-2 gap-2 text-slate-700 dark:text-slate-300">
                  <div>
                    <span className="text-slate-400">Package: </span>
                    <strong className="text-slate-900 dark:text-white">{finding.dependencyInfo.packageName}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Installed: </span>
                    <span className="text-[#DC2626] font-bold">{finding.dependencyInfo.installedVersion}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Vulnerable: </span>
                    <span>{finding.dependencyInfo.vulnerableVersions}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Target Safe Version: </span>
                    <span className="text-[#059669] font-bold">{finding.dependencyInfo.fixedVersion}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Affected Code Snippet */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#0E1522] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between font-mono text-xs">
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold">
                <FileCode className="w-4 h-4 text-[#2563EB]" />
                <span>{finding.file}</span>
                <span className="text-slate-400 font-normal">
                  (Lines {finding.line} - {finding.endLine || finding.line + 5})
                </span>
              </div>
              <span className="text-[11px] text-[#DC2626] font-bold bg-red-50 dark:bg-rose-950/60 px-2 py-0.5 rounded border border-red-200 dark:border-rose-800/80">
                Vulnerable Code Sink
              </span>
            </div>

            <div className="p-4 bg-slate-900 text-slate-200 overflow-x-auto text-xs font-mono leading-relaxed">
              <pre>
                <code>{finding.codeSnippet}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Metadata & Remediation Pipeline */}
        <div className="lg:col-span-4 space-y-5">
          {/* Metadata Card */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 font-mono text-xs shadow-xs">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">
              Finding Metadata
            </h3>
            <div className="space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Repository:</span>
                <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[170px]">{finding.repository}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Branch:</span>
                <span className="text-slate-800 dark:text-slate-200">{finding.branch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Scanner Engine:</span>
                <ScannerBadge scanner={finding.scanner} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Rule ID:</span>
                <span className="text-slate-700 dark:text-slate-300 truncate max-w-[170px]" title={finding.ruleId}>{finding.ruleId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">First Detected:</span>
                <span className="text-slate-700 dark:text-slate-300">
                  {new Date(finding.detectedAt).toLocaleDateString()}
                </span>
              </div>
              {finding.prNumber && (
                <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-400">Linked PR:</span>
                  <button
                    onClick={() => navigate(`/pull-requests/pr-${finding.prNumber}`)}
                    className="text-[#2563EB] dark:text-blue-400 hover:underline flex items-center gap-1 font-bold"
                  >
                    <span>PR #{finding.prNumber}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Pipeline Stage Tracker */}
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider font-mono mb-3 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
              <span>Remediation Progress</span>
              <span className="text-[#2563EB] font-bold text-[11px]">
                {remediationJob ? `Stage: ${remediationJob.currentStage}` : 'Idle'}
              </span>
            </h3>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[#059669] dark:text-emerald-300 font-medium">
                <span>1. Finding Ingestion</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[#059669] dark:text-emerald-300 font-medium">
                <span>2. Context Engine</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[#059669] dark:text-emerald-300 font-medium">
                <span>3. Security Policy</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[#059669] dark:text-emerald-300 font-medium">
                <span>4. AI Patch Candidate</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[#059669] dark:text-emerald-300 font-medium">
                <span>5. Sandbox Validation</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-[#2563EB] dark:text-blue-300 font-bold">
                <span>6. Pull Request</span>
                <span className="text-[10px] bg-blue-100 dark:bg-blue-900 px-1.5 py-0.5 rounded text-[#2563EB] dark:text-blue-300">
                  Human Gate
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER SECTION: Relevant Project Context (Context Engine) */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div
          onClick={() => setContextExpanded(!contextExpanded)}
          className="px-5 py-3.5 bg-slate-50 dark:bg-[#0E1522] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer select-none"
        >
          <div className="flex items-center gap-2.5">
            <Database className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
              Targeted Project Context (Context Engine)
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono hidden md:inline">
              — Selective AST, dependencies &amp; tests (No whole-repo dumps)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#2563EB] font-semibold">
              {contextExpanded ? 'Collapse' : 'Expand Context'}
            </span>
            {contextExpanded ? (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
          </div>
        </div>

        {contextExpanded && (
          <div className="p-5 space-y-5 text-xs font-mono">
            {/* Tech Stack Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 dark:bg-[#090D14] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-slate-400 block text-[11px]">Language &amp; Dialect</span>
                <strong className="text-slate-900 dark:text-slate-200">Python 3.12 (Typed)</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Framework</span>
                <strong className="text-slate-900 dark:text-slate-200">FastAPI 0.110</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Database Layer</span>
                <strong className="text-slate-900 dark:text-slate-200">SQLAlchemy 2.0.28 (PostgreSQL)</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Test Suite</span>
                <strong className="text-slate-900 dark:text-slate-200">Pytest 8.1.1 (Coverage enabled)</strong>
              </div>
            </div>

            {/* Relevant Files & Rationale */}
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-2">
                <span>Relevant Source Files Selected:</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  (Identified via static dependency graph &amp; AST caller resolution)
                </span>
              </div>
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <strong className="text-[#0284C7] dark:text-sky-300">src/database/query.py</strong>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Contains target vulnerable query function <code className="text-slate-700 dark:text-slate-300">search_users_by_query()</code> at line 142.
                    </div>
                  </div>
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300 shrink-0 font-bold">
                    Direct Sink
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <strong className="text-[#0284C7] dark:text-sky-300">src/api/routes/users.py</strong>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      HTTP routing handler passing untrusted user input string to database query layer.
                    </div>
                  </div>
                  <span className="text-[10px] bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300 shrink-0 font-bold">
                    Source Caller
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <strong className="text-[#0284C7] dark:text-sky-300">tests/test_user_query.py</strong>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Unit test suite containing <code className="text-slate-700 dark:text-slate-300">test_user_query_validation()</code> for sandbox validation.
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60 px-2 py-0.5 rounded shrink-0 font-bold">
                    Validation Target
                  </span>
                </div>
              </div>
            </div>

            {/* Factual Rationale */}
            <div className="p-3.5 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60">
              <div className="font-bold text-[#2563EB] dark:text-blue-300 mb-1">
                Context Selection Rationale (Deterministic):
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                <li>Scoped AST extraction specifically to database query layer and SQLAlchemy 2.0 cursor types.</li>
                <li>Excluded unrelated payment billing logic and frontend bundle to minimize LLM token bloat and hallucination risk.</li>
                <li>Loaded framework bound parameter dialect rules (<code className="text-[#2563EB] dark:text-blue-300 font-bold">sqlalchemy.text()</code> with parameter dictionary).</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
