import React from 'react';
import { Severity } from '../../types';
import { AlertCircle, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

interface SeverityBadgeProps {
  severity: Severity;
  size?: 'sm' | 'md';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity, size = 'md' }) => {
  const isSm = size === 'sm';
  const sizeClasses = isSm ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  switch (severity) {
    case 'CRITICAL':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-mono font-bold rounded-md border shadow-2xs ${sizeClasses} bg-red-50 text-[#DC2626] border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-900/80`}
        >
          <ShieldAlert className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          CRITICAL
        </span>
      );
    case 'HIGH':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-mono font-bold rounded-md border shadow-2xs ${sizeClasses} bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/80`}
        >
          <AlertCircle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          HIGH
        </span>
      );
    case 'MEDIUM':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-mono font-semibold rounded-md border shadow-2xs ${sizeClasses} bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60`}
        >
          <AlertTriangle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          MEDIUM
        </span>
      );
    case 'LOW':
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-mono font-semibold rounded-md border shadow-2xs ${sizeClasses} bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60`}
        >
          <Info className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          LOW
        </span>
      );
    case 'INFO':
    default:
      return (
        <span
          className={`inline-flex items-center gap-1.5 font-mono font-medium rounded-md border shadow-2xs ${sizeClasses} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700`}
        >
          <Info className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          INFO
        </span>
      );
  }
};
