import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { GitPullRequest, CheckCircle2, Clock, ExternalLink, ShieldCheck, UserCheck } from 'lucide-react';

export const PullRequestsPage: React.FC = () => {
  const { pullRequests } = useVeraPatch();
  const navigate = useNavigate();

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Pull Requests"
        subtitle="Automated candidate fix Pull Requests awaiting human security review and sign-off."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Pull Requests' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {pullRequests.length} active PRs
          </span>
        }
      />

      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 dark:bg-[#0E1522] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">PR # & Title</th>
                <th className="py-3 px-3">Linked Finding</th>
                <th className="py-3 px-3">Repository</th>
                <th className="py-3 px-3">Sandbox Validation</th>
                <th className="py-3 px-3">Human Reviewer</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-sans">
              {pullRequests.map((pr) => (
                <tr
                  key={pr.id}
                  onClick={() => navigate(`/pull-requests/${pr.id}`)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                >
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                      <GitPullRequest className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                      <span>PR #{pr.number}: {pr.title}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      Branch: <code className="text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1 py-0.2 rounded">{pr.branch}</code>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-mono">
                    <div className="text-slate-800 dark:text-slate-200 font-medium mb-1">{pr.findingKey}</div>
                    <SeverityBadge severity={pr.severity} size="sm" />
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                    {pr.repository}
                  </td>
                  <td className="py-3.5 px-3 font-mono">
                    <span className="inline-flex items-center gap-1 text-[#059669] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/80 text-[11px] font-bold">
                      <CheckCircle2 className="w-3 h-3 text-[#059669]" />
                      {pr.validationSummary.passedChecks}/{pr.validationSummary.totalChecks} passed
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-700 dark:text-slate-300 text-[11px]">
                    {pr.reviewer || 'Pending Assignment'}
                  </td>
                  <td className="py-3.5 px-3">
                    {pr.status === 'APPROVED' ? (
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1 w-fit">
                        <UserCheck className="w-3 h-3" />
                        Approved
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1 w-fit">
                        <Clock className="w-3 h-3" />
                        Pending Review
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#2563EB] dark:text-blue-400 text-xs font-bold">
                    <span className="hover:underline">Review Evidence →</span>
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
