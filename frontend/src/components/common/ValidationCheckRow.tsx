import React, { useState } from 'react';
import { ValidationCheck } from '../../types';
import { CheckCircle2, XCircle, Clock, ChevronDown, ChevronRight, Terminal, AlertTriangle } from 'lucide-react';

export const ValidationCheckRow: React.FC<{ check: ValidationCheck }> = ({ check }) => {
  const [expanded, setExpanded] = useState(check.status === 'FAILED');

  const getStatusIcon = () => {
    switch (check.status) {
      case 'PASSED':
        return <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-emerald-400" />;
      case 'FAILED':
        return <XCircle className="w-4 h-4 text-[#DC2626] dark:text-rose-400" />;
      case 'RUNNING':
        return <Clock className="w-4 h-4 text-[#2563EB] dark:text-blue-400 animate-spin" />;
      case 'SKIPPED':
      default:
        return <span className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600"></span>;
    }
  };

  const getStatusBadge = () => {
    switch (check.status) {
      case 'PASSED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/60 text-[#059669] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80">
            PASS
          </span>
        );
      case 'FAILED':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-red-50 dark:bg-rose-950/60 text-[#DC2626] dark:text-rose-400 border border-red-200 dark:border-rose-800/80">
            FAIL
          </span>
        );
      case 'RUNNING':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800/80">
            RUNNING
          </span>
        );
      case 'SKIPPED':
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            SKIPPED
          </span>
        );
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0D121F] overflow-hidden mb-2 shadow-xs">
      <div
        onClick={() => setExpanded(!expanded)}
        className="px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors select-none"
      >
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200">{check.name}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 ml-3">{check.outputSummary}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {check.durationMs > 0 && (
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {(check.durationMs / 1000).toFixed(2)}s
            </span>
          )}
          {getStatusBadge()}
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B12] p-3.5 text-xs font-mono">
          {check.errorDetail && (
            <div className="mb-3 p-3 bg-red-50 dark:bg-rose-950/20 border border-red-200 dark:border-rose-900/60 rounded-lg text-[#DC2626] dark:text-rose-300">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Failure Evidence:
              </div>
              {check.errorDetail.failedTest && (
                <div className="mb-1">
                  <span className="text-slate-500">Target Test: </span>
                  <strong className="text-slate-900 dark:text-rose-200">{check.errorDetail.failedTest}</strong>
                </div>
              )}
              {check.errorDetail.expected && (
                <div className="mb-1">
                  <span className="text-[#059669]">Expected: </span>
                  <span>{check.errorDetail.expected}</span>
                </div>
              )}
              {check.errorDetail.received && (
                <div className="mb-1">
                  <span className="text-[#DC2626]">Received: </span>
                  <span>{check.errorDetail.received}</span>
                </div>
              )}
              {check.errorDetail.rawTrace && (
                <div className="mt-2 p-2.5 bg-slate-900 text-slate-200 rounded text-[11px] whitespace-pre-wrap border border-slate-800">
                  {check.errorDetail.rawTrace}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold mb-1.5">
            <Terminal className="w-3.5 h-3.5 text-[#2563EB]" />
            Sandbox Execution Logs:
          </div>
          <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-slate-300 space-y-1 max-h-48 overflow-y-auto font-mono">
            {check.logs.length > 0 ? (
              check.logs.map((log, lIdx) => (
                <div key={lIdx} className="leading-tight text-[11px]">
                  {log}
                </div>
              ))
            ) : (
              <div className="text-slate-500 italic">No output logs recorded for this stage.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
