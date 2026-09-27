import React from 'react';
import { PipelineStage } from '../../types';
import { Check, RotateCw, Lock } from 'lucide-react';

interface PipelineStepperProps {
  currentStage?: PipelineStage;
  validationStatus?: 'PASS' | 'FAIL' | 'RUNNING' | 'BLOCKED';
  isPrApproved?: boolean;
}

interface StepItem {
  id: number;
  title: string;
  sub: string;
  state: 'passed' | 'active' | 'pending';
}

const steps: StepItem[] = [
  { id: 1, title: '1. Finding Detected', sub: 'Semgrep SAST • 0.4s', state: 'passed' },
  { id: 2, title: '2. Context Harvested', sub: 'AST & Call Graph • 1.1s', state: 'passed' },
  { id: 3, title: '3. Policy Approved', sub: 'SEC-PROD-04 Verified', state: 'passed' },
  { id: 4, title: '4. Candidate Patch', sub: 'AST Parameterized', state: 'passed' },
  { id: 5, title: '5. Sandbox Validation', sub: 'Attempt 2 of 3 (5/5 Checks)', state: 'active' },
  { id: 6, title: '6. Human SecOps Gate', sub: 'Pending Sandbox Exit', state: 'pending' },
];

export const PipelineStepper: React.FC<PipelineStepperProps> = () => {
  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {steps.map((step) => {
          const isPassed = step.state === 'passed';
          const isActive = step.state === 'active';
          const isPending = step.state === 'pending';

          let cardClasses = 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-500';
          let titleClasses = 'text-slate-700 dark:text-slate-300';
          let iconColor = 'text-[#2563EB] dark:text-blue-400';

          if (isPassed) {
            cardClasses = 'bg-white dark:bg-[#111827] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200';
            titleClasses = 'text-[#2563EB] dark:text-blue-400 font-semibold';
            iconColor = 'text-[#2563EB] dark:text-blue-400';
          } else if (isActive) {
            cardClasses = 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700/80 text-blue-900 dark:text-blue-100 shadow-2xs';
            titleClasses = 'text-[#2563EB] dark:text-blue-300 font-bold';
            iconColor = 'text-[#2563EB] dark:text-blue-400';
          } else if (isPending) {
            cardClasses = 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500';
            titleClasses = 'text-slate-500 dark:text-slate-400 font-medium';
            iconColor = 'text-slate-400 dark:text-slate-500';
          }

          return (
            <div
              key={step.id}
              className={`p-2.5 rounded-lg border text-xs font-mono transition-all flex flex-col justify-between ${cardClasses}`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs ${titleClasses} truncate`}>{step.title}</span>
                {isPassed && <Check className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />}
                {isActive && <RotateCw className={`w-3.5 h-3.5 shrink-0 ${iconColor} animate-spin`} />}
                {isPending && <Lock className={`w-3.5 h-3.5 shrink-0 ${iconColor}`} />}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-sans">
                {step.sub}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
