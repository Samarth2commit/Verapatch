import React from 'react';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { Sliders, CheckCircle2, ShieldCheck, Lock, AlertTriangle } from 'lucide-react';

export const PoliciesPage: React.FC = () => {
  const { policies, togglePolicy } = useVeraPatch();

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Security & Remediation Policies"
        subtitle="Enforce strict organizational rules, human approval gates, retry budgets, and protected path locks."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Policies' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {policies.filter((p) => p.enabled).length} enforced
          </span>
        }
      />

      <div className="space-y-3.5">
        {policies.map((policy) => (
          <div
            key={policy.id}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all shadow-xs"
          >
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs text-[#2563EB] dark:text-blue-400 font-bold">{policy.id}</span>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">{policy.name}</h3>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    policy.enabled
                      ? 'bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {policy.enabled ? 'ENFORCED' : 'DISABLED'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">{policy.description}</p>

              <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {Object.entries(policy.config).map(([k, v]) => (
                  <span key={k} className="bg-slate-50 dark:bg-[#090D14] px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400">{k}: </span>
                    <span className="text-[#0284C7] dark:text-sky-400 font-medium">{Array.isArray(v) ? v.join(', ') : String(v)}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <button
                onClick={() => togglePolicy(policy.id)}
                className={`px-4 py-2 rounded-lg text-xs font-mono font-semibold transition-all shadow-2xs ${
                  policy.enabled
                    ? 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-xs'
                }`}
              >
                {policy.enabled ? 'Disable Rule' : 'Enable & Enforce'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
