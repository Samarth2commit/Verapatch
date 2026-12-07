import React from 'react';
import { ScannerType } from '../../types';

export const ScannerBadge: React.FC<{ scanner: ScannerType }> = ({ scanner }) => {
  switch (scanner) {
    case 'SEMGREP':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-emerald-50 text-[#059669] border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/80 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#059669] dark:bg-emerald-400"></span>
          Semgrep SAST
        </span>
      );
    case 'TRIVY':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-sky-50 text-[#0284C7] border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/80 shadow-2xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] dark:bg-sky-400"></span>
          Trivy SCA
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 shadow-2xs">
          {scanner}
        </span>
      );
  }
};
