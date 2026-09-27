import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { FolderGit2, ShieldAlert, CheckCircle2, Clock, Terminal, ArrowRight, Settings } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const { projects } = useVeraPatch();
  const navigate = useNavigate();

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title="Connected Repositories & Projects"
        subtitle="Registered codebases, scanner integrations, and isolated sandbox runtime definitions."
        breadcrumbs={[{ label: 'Control Plane' }, { label: 'Projects' }]}
        badge={
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {projects.length} repositories
          </span>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {projects.map((p) => (
          <div
            key={p.id}
            onClick={() => navigate(`/projects/${p.id}`)}
            className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer flex flex-col justify-between group shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors shadow-2xs">
                  <FolderGit2 className="w-4 h-4" />
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    p.pipelineStatus === 'HEALTHY'
                      ? 'bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {p.pipelineStatus}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-[#2563EB] transition-colors">
                {p.name}
              </h3>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mb-3">{p.repository}</div>

              <div className="space-y-1.5 text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#090D14] p-3 rounded-lg border border-slate-200 dark:border-slate-800 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-400">Stack:</span>
                  <span className="font-semibold">{p.language} ({p.framework})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Default Branch:</span>
                  <span className="text-[#2563EB] dark:text-blue-400 font-bold">{p.defaultBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Last Scan:</span>
                  <span>{new Date(p.lastScanAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-1.5 text-[#DC2626] font-bold">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{p.openFindingsCount.critical + p.openFindingsCount.high} High/Crit Findings</span>
              </div>
              <span className="text-[#2563EB] dark:text-blue-400 text-xs font-mono group-hover:underline font-bold">
                Manage →
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
