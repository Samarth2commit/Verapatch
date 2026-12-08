import React from 'react';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { MetricStrip } from '../components/common/MetricStrip';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ScannerBadge } from '../components/common/ScannerBadge';
import {
  ShieldAlert,
  ArrowRight,
  GitPullRequest,
  CheckCircle2,
  Clock,
  ExternalLink,
  Shield,
  Activity,
  Layers,
  Terminal,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { findings, pullRequests, auditEvents } = useVeraPatch();
  const navigate = useNavigate();

  const metrics = [
    { label: 'Open Findings', value: 14, sub: '3 High/Crit', status: 'critical' as const },
    { label: 'In Remediation', value: 2, sub: 'Active loops', status: 'info' as const },
    { label: 'Validation Failed', value: 1, sub: 'Attempt retry', status: 'warning' as const },
    { label: 'Validated Fixes', value: 2, sub: 'Sandbox passed', status: 'success' as const },
    { label: 'PRs Awaiting Review', value: 3, sub: 'Human sign-off', status: 'neutral' as const },
  ];

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      {/* Top Section / Repository summary */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">PROJECT:</span>
            <span className="font-bold text-slate-900 dark:text-white text-base">VeraPatch Demo Repository</span>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-blue-50 dark:bg-blue-950 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800/80 font-bold">
              main
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
            <span>Last Scan: <strong className="text-slate-700 dark:text-slate-300">Today, 00:42 UTC</strong></span>
            <span>•</span>
            <span>Pipeline Status: <strong className="text-[#059669] dark:text-emerald-400 font-semibold">HEALTHY (Isolated Sandbox Online)</strong></span>
            <span>•</span>
            <span>Target: <strong className="text-slate-700 dark:text-slate-300">Python 3.12 / PostgreSQL 15</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/remediations/rem-1024')}
            className="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Triage Findings</span>
          </button>
        </div>
      </div>

      {/* Metric row */}
      <MetricStrip metrics={metrics} />

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT (7 cols): Recent Remediation Activity */}
        <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-xs">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#0E1522]">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Remediation Activity</h2>
            </div>
            <button
              onClick={() => navigate('/remediations')}
              className="text-xs text-[#2563EB] dark:text-blue-400 hover:underline flex items-center gap-1 font-mono font-bold"
            >
              <span>View all (2)</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 dark:bg-[#0B0F17] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Finding</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Repository</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Attempt</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                {/* SQL Injection Row */}
                <tr
                  onClick={() => navigate('/remediations/rem-1024')}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">SQL Injection in user query</div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">VP-1024 • CWE-89</div>
                  </td>
                  <td className="py-3 px-3">
                    <SeverityBadge severity="HIGH" size="sm" />
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                    verapatch-demo
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status="PR_CREATED" size="sm" />
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 text-[11px]">
                    Attempt 2 / 3
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-[#2563EB] dark:text-blue-400 text-xs font-mono font-bold hover:underline">
                      Inspect →
                    </span>
                  </td>
                </tr>

                {/* OS Command Injection Row */}
                <tr
                  onClick={() => navigate('/remediations/rem-1025')}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">OS Command Injection in PDF export</div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">VP-1025 • CWE-78</div>
                  </td>
                  <td className="py-3 px-3">
                    <SeverityBadge severity="CRITICAL" size="sm" />
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                    verapatch-demo
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status="VALIDATION_FAILED" size="sm" />
                  </td>
                  <td className="py-3 px-3 font-mono text-[#DC2626] dark:text-rose-400 text-[11px]">
                    Attempt 1 (Retry)
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-[#2563EB] dark:text-blue-400 text-xs font-mono font-bold hover:underline">
                      Inspect →
                    </span>
                  </td>
                </tr>

                {/* Dependency Vulnerability Row */}
                <tr
                  onClick={() => navigate('/pull-requests/pr-141')}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">urllib3 Header Injection</div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">VP-1026 • CVE-2023-45803</div>
                  </td>
                  <td className="py-3 px-3">
                    <SeverityBadge severity="HIGH" size="sm" />
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                    verapatch-demo
                  </td>
                  <td className="py-3 px-3">
                    <StatusBadge status="PR_CREATED" size="sm" />
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 text-[11px]">
                    Attempt 1 / 3
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-[#2563EB] dark:text-blue-400 text-xs font-mono font-bold hover:underline">
                      PR #141 →
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT (5 cols): Active Validation Pipeline */}
        <div className="lg:col-span-5 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Active Remediation Pipeline</h2>
              </div>
              <span className="text-[11px] font-mono text-[#059669] dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/60 font-bold">
                VP-1024 Validated
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 font-sans">
              Candidate patch evaluated inside isolated sandbox container <code className="text-[#2563EB] dark:text-blue-400 font-bold">sbx-container-18c7e</code>.
            </p>

            <div className="space-y-2 mb-4">
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-1.5">
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>1. Finding: SQL Injection</span>
                  <span className="text-[#059669] dark:text-emerald-400 font-bold">INGESTED</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>2. Context: SQLAlchemy 2.0 AST</span>
                  <span className="text-[#059669] dark:text-emerald-400 font-bold">COLLECTED</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>3. Policy: Human Review Required</span>
                  <span className="text-[#059669] dark:text-emerald-400 font-bold">ENFORCED</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>4. Candidate Diff (Attempt 2)</span>
                  <span className="text-[#059669] dark:text-emerald-400 font-bold">GENERATED</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>5. Sandbox Checks (6/6)</span>
                  <span className="text-[#059669] dark:text-emerald-400 font-bold">ALL PASSED</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                  <span>6. Pull Request #142</span>
                  <span className="text-[#2563EB] dark:text-blue-400 font-bold">AWAITING APPROVAL</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              onClick={() => navigate('/remediations/rem-1024')}
              className="w-full py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-mono font-bold border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Inspect VP-1024 Pipeline &amp; Diff</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Secondary Area: Recent Findings + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Findings Table (8 cols) */}
        <div className="lg:col-span-8 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-[#0E1522]">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Security Findings</h2>
            </div>
            <button
              onClick={() => navigate('/findings')}
              className="text-xs text-[#2563EB] dark:text-blue-400 hover:underline font-mono font-bold flex items-center gap-1"
            >
              <span>View all findings (8)</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/70 dark:bg-[#0B0F17] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Severity</th>
                  <th className="py-2.5 px-3">Finding</th>
                  <th className="py-2.5 px-3">Scanner</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                {findings.slice(0, 5).map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => navigate(`/findings/${f.id}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <SeverityBadge severity={f.severity} size="sm" />
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{f.title}</div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {f.findingKey} • {f.cwe || f.cve || f.ruleId}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <ScannerBadge scanner={f.scanner} />
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600 dark:text-slate-400 text-[11px]">
                      {f.file}:{f.line}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={f.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-[#2563EB] dark:text-blue-400 text-xs font-mono font-bold hover:underline">
                        Review →
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Timeline (4 cols) */}
        <div className="lg:col-span-4 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Activity Log</h2>
            </div>
            <button
              onClick={() => navigate('/audit')}
              className="text-xs text-[#2563EB] dark:text-blue-400 hover:underline font-mono font-bold"
            >
              Full Audit →
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[340px] pr-1 font-sans">
            {auditEvents.slice(0, 5).map((item) => (
              <div key={item.id} className="text-xs border-l-2 border-[#2563EB] pl-3 py-0.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-0.5">
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{item.actor}</span>
                  <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="text-slate-800 dark:text-slate-200 font-medium text-xs">{item.action}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">
                  {item.reference}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
