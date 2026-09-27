import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ScannerBadge } from '../components/common/ScannerBadge';
import { Search, Filter, ArrowUpDown, ShieldAlert, Wrench, ExternalLink, RefreshCw } from 'lucide-react';
import { Severity, ScannerType, FindingStatus } from '../types';

export const FindingsPage: React.FC = () => {
  const { findings, startRemediation } = useVeraPatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const searchQuery = searchParams.get('q') || '';
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [scannerFilter, setScannerFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'severity' | 'date' | 'status'>('severity');

  const filteredFindings = useMemo(() => {
    return findings
      .filter((f) => {
        if (severityFilter !== 'ALL' && f.severity !== severityFilter) return false;
        if (scannerFilter !== 'ALL' && f.scanner !== scannerFilter) return false;
        if (statusFilter !== 'ALL' && f.status !== statusFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = f.title.toLowerCase().includes(q);
          const matchKey = f.findingKey.toLowerCase().includes(q);
          const matchFile = f.file.toLowerCase().includes(q);
          const matchCwe = f.cwe?.toLowerCase().includes(q);
          const matchCve = f.cve?.toLowerCase().includes(q);
          if (!matchTitle && !matchKey && !matchFile && !matchCwe && !matchCve) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'severity') {
          const order: Record<Severity, number> = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1, INFO: 0 };
          return order[b.severity] - order[a.severity];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [findings, severityFilter, scannerFilter, statusFilter, searchQuery, sortBy]);

  const handleStartRemediation = (e: React.MouseEvent, findingId: string) => {
    e.stopPropagation();
    const job = startRemediation(findingId);
    navigate(`/remediations/${job.id}`);
  };

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Security Findings"
        subtitle="Ingested from Semgrep SAST and Trivy SCA scanners, normalized into unified VeraPatch schema."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Findings' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {filteredFindings.length} findings
          </span>
        }
      />

      {/* Filter & Search Toolbar */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search findings, CWE, CVE, files..."
              value={searchQuery}
              onChange={(e) => setSearchParams(e.target.value ? { q: e.target.value } : {})}
              className="w-full bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-[#2563EB] font-mono"
            />
          </div>

          {/* Severity Filter */}
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#2563EB] font-mono"
          >
            <option value="ALL">Severity: All</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Scanner Filter */}
          <select
            value={scannerFilter}
            onChange={(e) => setScannerFilter(e.target.value)}
            className="bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#2563EB] font-mono"
          >
            <option value="ALL">Scanner: All</option>
            <option value="SEMGREP">Semgrep SAST</option>
            <option value="TRIVY">Trivy SCA</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#2563EB] font-mono"
          >
            <option value="ALL">Status: All</option>
            <option value="NEW">New</option>
            <option value="ANALYZING">Analyzing</option>
            <option value="VALIDATION_RUNNING">Validation Running</option>
            <option value="VALIDATION_FAILED">Validation Failed</option>
            <option value="VALIDATED">Validated</option>
            <option value="PR_CREATED">PR Created</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#2563EB] font-mono"
          >
            <option value="severity">Highest Severity</option>
            <option value="date">Most Recent</option>
          </select>
        </div>
      </div>

      {/* Findings Table */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 dark:bg-[#0E1522] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-3">Finding & Identifier</th>
                <th className="py-3 px-3">Scanner</th>
                <th className="py-3 px-3">Repository & File</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">First Detected</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-sans">
              {filteredFindings.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => navigate(`/findings/${f.id}`)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                >
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <SeverityBadge severity={f.severity} size="sm" />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                      {f.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      <strong className="text-slate-700 dark:text-slate-300">{f.findingKey}</strong> • {f.cwe || f.cve || f.ruleId}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <ScannerBadge scanner={f.scanner} />
                  </td>
                  <td className="py-3.5 px-3 font-mono text-xs">
                    <div className="text-slate-800 dark:text-slate-300 truncate max-w-[220px]">{f.file}:{f.line}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{f.repository}</div>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <StatusBadge status={f.status} size="sm" />
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap font-mono text-slate-500 dark:text-slate-400 text-[11px]">
                    {new Date(f.detectedAt).toLocaleDateString()} {new Date(f.detectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {f.remediationJobId ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/remediations/${f.remediationJobId}`);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-100 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800/80 font-mono text-[11px] font-semibold transition-colors shadow-2xs"
                      >
                        View Remediation →
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleStartRemediation(e, f.id)}
                        className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-mono text-[11px] font-semibold flex items-center gap-1.5 ml-auto transition-colors shadow-2xs"
                      >
                        <Wrench className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
                        <span>Remediate</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}

              {filteredFindings.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 dark:text-slate-400">
                    <div className="max-w-md mx-auto space-y-2">
                      <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
                      <div className="font-semibold text-slate-800 dark:text-slate-200">No findings matched criteria</div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Try modifying search keywords or clearing active scanner/severity filters.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

};
