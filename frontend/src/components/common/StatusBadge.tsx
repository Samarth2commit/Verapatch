import React from 'react';
import { FindingStatus } from '../../types';
import {
  CheckCircle2,
  XCircle,
  Clock,
  GitPullRequest,
  RefreshCw,
  Search,
  Check,
  ShieldCheck,
  Ban,
  FileCode,
} from 'lucide-react';

interface StatusBadgeProps {
  status: FindingStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const isSm = size === 'sm';
  const sizeClasses = isSm ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  const baseClasses = `inline-flex items-center gap-1.5 font-mono font-bold rounded-md border shadow-2xs ${sizeClasses}`;

  switch (status) {
    case 'PR_CREATED':
      return (
        <span className={`${baseClasses} bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800`}>
          <GitPullRequest className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          PR Created
        </span>
      );
    case 'VALIDATED':
      return (
        <span className={`${baseClasses} bg-emerald-50 text-[#059669] border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800`}>
          <ShieldCheck className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Validated
        </span>
      );
    case 'APPROVED':
      return (
        <span className={`${baseClasses} bg-emerald-50 text-[#059669] border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-700`}>
          <Check className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Approved
        </span>
      );
    case 'RESOLVED':
      return (
        <span className={`${baseClasses} bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700`}>
          <CheckCircle2 className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Resolved
        </span>
      );
    case 'VALIDATION_FAILED':
      return (
        <span className={`${baseClasses} bg-red-50 text-[#DC2626] border-red-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-900`}>
          <XCircle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Validation Failed
        </span>
      );
    case 'VALIDATION_RUNNING':
      return (
        <span className={`${baseClasses} bg-sky-50 text-[#0284C7] border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800 animate-pulse`}>
          <RefreshCw className={`${isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} animate-spin`} />
          Validation Running
        </span>
      );
    case 'ANALYZING':
    case 'CONTEXT_READY':
      return (
        <span className={`${baseClasses} bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800`}>
          <Search className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          {status === 'CONTEXT_READY' ? 'Context Ready' : 'Analyzing'}
        </span>
      );
    case 'FIX_GENERATED':
      return (
        <span className={`${baseClasses} bg-blue-50 text-[#2563EB] border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800`}>
          <FileCode className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Fix Generated
        </span>
      );
    case 'RETRYING':
      return (
        <span className={`${baseClasses} bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800`}>
          <RefreshCw className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Retrying
        </span>
      );
    case 'IN_REVIEW':
      return (
        <span className={`${baseClasses} bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800`}>
          <Clock className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          In Review
        </span>
      );
    case 'BLOCKED':
    case 'REJECTED':
      return (
        <span className={`${baseClasses} bg-red-50 text-[#DC2626] border-red-200 dark:bg-red-950/70 dark:text-red-300 dark:border-red-900`}>
          <Ban className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          {status === 'BLOCKED' ? 'Blocked' : 'Rejected'}
        </span>
      );
    case 'QUEUED':
      return (
        <span className={`${baseClasses} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 font-medium`}>
          <Clock className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
          Queued
        </span>
      );
    case 'NEW':
    default:
      return (
        <span className={`${baseClasses} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 font-medium`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] dark:bg-cyan-400"></span>
          New
        </span>
      );
  }
};
