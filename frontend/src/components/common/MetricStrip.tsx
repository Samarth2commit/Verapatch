import React from 'react';

interface MetricItem {
  label: string;
  value: number | string;
  sub?: string;
  status?: 'critical' | 'warning' | 'success' | 'info' | 'neutral';
}

interface MetricStripProps {
  metrics: MetricItem[];
}

export const MetricStrip: React.FC<MetricStripProps> = ({ metrics }) => {
  const getStatusBorder = (status?: string) => {
    switch (status) {
      case 'critical':
        return 'border-l-4 border-l-[#DC2626]';
      case 'warning':
        return 'border-l-4 border-l-amber-500';
      case 'success':
        return 'border-l-4 border-l-[#059669]';
      case 'info':
        return 'border-l-4 border-l-[#2563EB]';
      default:
        return 'border-l-4 border-l-slate-400';
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {metrics.map((m, idx) => (
        <div
          key={idx}
          className={`bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 ${getStatusBorder(
            m.status
          )} flex flex-col justify-between shadow-xs`}
        >
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
            {m.label}
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">{m.value}</span>
            {m.sub && <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{m.sub}</span>}
          </div>
        </div>
      ))}
    </div>
  );
};
