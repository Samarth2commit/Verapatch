import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { ValidationCheckRow } from '../components/common/ValidationCheckRow';
import { Terminal, CheckSquare, Wrench, Shield, ArrowRight } from 'lucide-react';

export const ValidationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getValidationRunById } = useVeraPatch();
  const navigate = useNavigate();

  const run = getValidationRunById(id || 'val-run-00241');

  if (!run) {
    return (
      <div className="text-center py-16 space-y-4 font-sans">
        <CheckSquare className="w-12 h-12 text-[#2563EB] dark:text-blue-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Validation Run Not Found</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">The run identifier "{id}" was not found.</p>
        <button
          onClick={() => navigate('/validation')}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-mono"
        >
          Back to Validation Runs
        </button>
      </div>
    );
  }

  const passedCount = run.checks.filter((c) => c.status === 'PASSED').length;

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title={`Validation Run: ${run.validationKey}`}
        subtitle={`Evaluated in Sandbox Container: ${run.sandboxId} • Environment: ${run.environment}`}
        breadcrumbs={[
          { label: 'Validation', href: '/validation' },
          { label: run.validationKey },
        ]}
        badge={
          <span
            className={`px-3 py-1 rounded font-mono font-bold text-xs ${
              run.overallStatus === 'PASS'
                ? 'bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-red-50 dark:bg-rose-950 text-[#DC2626] dark:text-rose-300 border border-red-200 dark:border-rose-800'
            }`}
          >
            OVERALL: {run.overallStatus} ({passedCount}/{run.checks.length} checks passed)
          </span>
        }
        actions={
          <button
            onClick={() => navigate(`/findings/${run.findingId}`)}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-mono font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Shield className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
            <span>View Finding {run.findingKey}</span>
          </button>
        }
      />

      {/* Overview Card */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 font-mono text-xs shadow-xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-700 dark:text-slate-300">
          <div>
            <span className="text-slate-400 block text-[11px]">Started At:</span>
            <span className="font-semibold">{new Date(run.startedAt).toLocaleTimeString()}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Execution Time:</span>
            <span className="font-semibold">{(run.durationMs / 1000).toFixed(2)} seconds</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Attempt Number:</span>
            <span className="font-semibold">Attempt {run.attemptNumber}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Sandbox Container:</span>
            <span className="text-[#2563EB] dark:text-blue-400 font-bold">{run.sandboxId}</span>
          </div>
        </div>
      </div>

      {/* Vertical List of Checks with Expandable Logs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
            Sandbox Validation Verification Steps
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            Click any row to view live terminal execution logs
          </span>
        </div>

        {run.checks.map((check) => (
          <ValidationCheckRow key={check.id} check={check} />
        ))}
      </div>
    </div>
  );
};

