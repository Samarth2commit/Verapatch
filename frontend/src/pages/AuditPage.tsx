import React, { useState, useMemo } from 'react';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { History, Search, CheckCircle2, XCircle, ShieldCheck, UserCheck, Terminal } from 'lucide-react';

export const AuditPage: React.FC = () => {
  const { auditEvents } = useVeraPatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [componentFilter, setComponentFilter] = useState('ALL');
  const [resultFilter, setResultFilter] = useState('ALL');

  const filteredEvents = useMemo(() => {
    return auditEvents.filter((ev) => {
      if (componentFilter !== 'ALL' && ev.component !== componentFilter) return false;
      if (resultFilter !== 'ALL' && ev.result !== resultFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchAction = ev.action.toLowerCase().includes(q);
        const matchActor = ev.actor.toLowerCase().includes(q);
        const matchRef = ev.reference.toLowerCase().includes(q);
        const matchKey = ev.findingKey?.toLowerCase().includes(q);
        if (!matchAction && !matchActor && !matchRef && !matchKey) return false;
      }
      return true;
    });
  }, [auditEvents, componentFilter, resultFilter, searchQuery]);

  const getResultBadge = (res: string) => {
    switch (res) {
      case 'PASS':
      case 'SUCCESS':
      case 'APPROVED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            {res}
          </span>
        );
      case 'FAIL':
      case 'BLOCKED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-50 dark:bg-rose-950 text-[#DC2626] dark:text-rose-400 border border-red-200 dark:border-rose-800">
            {res}
          </span>
        );
      case 'TRIGGERED':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-950 text-[#2563EB] dark:text-blue-400 border border-blue-200 dark:border-blue-800">
            {res}
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {res}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Audit Log & Remediation History"
        subtitle="Immutable ledger of scanner ingestion events, LLM prompt dispatches, sandbox check outputs, policy decisions, and human reviews."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Audit & History' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {filteredEvents.length} events
          </span>
        }
      />

      {/* Filters */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter audit logs by actor, action, reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-[#2563EB] font-mono"
            />
          </div>

          <select
            value={componentFilter}
            onChange={(e) => setComponentFilter(e.target.value)}
            className="bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#2563EB] font-mono"
          >
            <option value="ALL">Component: All</option>
            <option value="INGESTION">Ingestion</option>
            <option value="CONTEXT_ENGINE">Context Engine</option>
            <option value="POLICY_ENGINE">Policy Engine</option>
            <option value="REMEDIATION_AGENT">Remediation Agent</option>
            <option value="VALIDATION_SANDBOX">Validation Sandbox</option>
            <option value="RETRY_CONTROLLER">Retry Controller</option>
            <option value="GIT_INTEGRATION">Git Integration</option>
            <option value="HUMAN_GATE">Human Gate</option>
          </select>

          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-[#2563EB] font-mono"
          >
            <option value="ALL">Result: All</option>
            <option value="PASS">PASS / SUCCESS</option>
            <option value="FAIL">FAIL</option>
            <option value="APPROVED">APPROVED</option>
            <option value="TRIGGERED">TRIGGERED</option>
          </select>
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 dark:bg-[#0E1522] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-3">Actor & Component</th>
                <th className="py-3 px-3">Finding</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-3">Result</th>
                <th className="py-3 px-4">Reference & Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-sans">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap text-[11px]">
                    {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="py-3 px-3 font-mono">
                    <div className="font-bold text-slate-800 dark:text-slate-200">{ev.actor}</div>
                    <div className="text-[10px] text-[#2563EB] dark:text-blue-400 uppercase font-semibold">{ev.component}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 font-semibold">
                    {ev.findingKey || '—'}
                  </td>
                  <td className="py-3 px-3 text-slate-800 dark:text-slate-200 font-medium">
                    {ev.action}
                  </td>
                  <td className="py-3 px-3">
                    {getResultBadge(ev.result)}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="text-slate-800 dark:text-slate-200 font-medium">{ev.reference}</div>
                    {ev.details && <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-sm mt-0.5">{ev.details}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
