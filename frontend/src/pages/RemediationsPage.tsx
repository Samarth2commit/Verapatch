import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { Wrench, ArrowRight, ShieldCheck, Clock, RefreshCw } from 'lucide-react';

export const RemediationsPage: React.FC = () => {
  const { remediations } = useVeraPatch();
  const navigate = useNavigate();

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Remediation Workspaces"
        subtitle="Orchestrated remediation jobs, multi-attempt retry loops, and candidate patch generation."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Remediations' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {remediations.length} active jobs
          </span>
        }
      />

      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 dark:bg-[#0E1522] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Finding & Key</th>
                <th className="py-3 px-3">Severity</th>
                <th className="py-3 px-3">Repository</th>
                <th className="py-3 px-3">Current Stage</th>
                <th className="py-3 px-3">Attempt Budget</th>
                <th className="py-3 px-3">Sandbox Status</th>
                <th className="py-3 px-3">Last Updated</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-sans">
              {remediations.map((job) => (
                <tr
                  key={job.id}
                  onClick={() => navigate(`/remediations/${job.id}`)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                      {job.findingTitle}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {job.findingKey} • Job ID: {job.id}
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <SeverityBadge severity={job.severity} size="sm" />
                  </td>
                  <td className="py-3.5 px-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {job.repository}
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-[#2563EB] dark:text-blue-300 border border-slate-200 dark:border-slate-700 font-bold">
                      {job.currentStage}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-700 dark:text-slate-300 text-xs">
                    Attempt {job.currentAttempt} of {job.maxAttempts}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={job.status} size="sm" />
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-500 dark:text-slate-400 text-[11px]">
                    {new Date(job.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/80 hover:bg-blue-100 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800/80 font-mono text-[11px] font-semibold transition-colors">
                      Open Workspace →
                    </button>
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
