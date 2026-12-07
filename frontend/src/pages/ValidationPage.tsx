import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { CheckSquare, CheckCircle2, XCircle, ArrowRight, Terminal } from 'lucide-react';
import { ValidationRun } from '../types';

export const ValidationPage: React.FC = () => {
  const { validationRuns } = useVeraPatch();
  const navigate = useNavigate();

  const getStatusIcon = (status: string) => {
    if (status === 'PASSED') return <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] dark:text-emerald-400" />;
    if (status === 'FAILED') return <XCircle className="w-3.5 h-3.5 text-[#DC2626] dark:text-rose-400" />;
    return <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600"></span>;
  };

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Validation Sandbox Runs"
        subtitle="Independent isolated test execution (Build, Unit Tests, Integration Tests, Semgrep & Trivy Rescans, Regression Checks)."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Validation' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {validationRuns.length} runs recorded
          </span>
        }
      />

      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 dark:bg-[#0E1522] text-slate-600 dark:text-slate-400 font-mono border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Run Key & Finding</th>
                <th className="py-3 px-3">Attempt</th>
                <th className="py-3 px-2 text-center">Build</th>
                <th className="py-3 px-2 text-center">Unit Tests</th>
                <th className="py-3 px-2 text-center">Integration</th>
                <th className="py-3 px-2 text-center">Semgrep</th>
                <th className="py-3 px-2 text-center">Trivy</th>
                <th className="py-3 px-2 text-center">Regression</th>
                <th className="py-3 px-3">Overall</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-sans">
              {validationRuns.map((run) => {
                const getCheck = (name: string) => run.checks.find((c) => c.name.toLowerCase().includes(name.toLowerCase()));

                return (
                  <tr
                    key={run.id}
                    onClick={() => navigate(`/validation/${run.id}`)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors">
                        {run.validationKey}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Finding: {run.findingKey}</div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-700 dark:text-slate-300">
                      Attempt {run.attemptNumber}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <div className="flex justify-center">{getStatusIcon(getCheck('Build')?.status || 'PENDING')}</div>
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <div className="flex justify-center">{getStatusIcon(getCheck('Unit Tests')?.status || 'PENDING')}</div>
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <div className="flex justify-center">{getStatusIcon(getCheck('Integration')?.status || 'PENDING')}</div>
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <div className="flex justify-center">{getStatusIcon(getCheck('Semgrep')?.status || 'PENDING')}</div>
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <div className="flex justify-center">{getStatusIcon(getCheck('Trivy')?.status || 'PENDING')}</div>
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <div className="flex justify-center">{getStatusIcon(getCheck('Regression')?.status || 'PENDING')}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                          run.overallStatus === 'PASS'
                            ? 'bg-emerald-50 dark:bg-emerald-950/80 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-red-50 dark:bg-rose-950/80 text-[#DC2626] dark:text-rose-300 border border-red-200 dark:border-rose-800'
                        }`}
                      >
                        {run.overallStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#2563EB] dark:text-blue-400 font-bold">
                      <span className="hover:underline text-[11px]">Inspect Evidence →</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
