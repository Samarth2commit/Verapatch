import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { FolderGit2, Terminal, Shield, Wrench, GitPullRequest, ArrowRight, ShieldAlert } from 'lucide-react';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getProjectById, findings } = useVeraPatch();
  const navigate = useNavigate();

  const project = getProjectById(id || 'proj-1');

  if (!project) {
    return (
      <div className="text-center py-16 space-y-4 font-sans">
        <FolderGit2 className="w-12 h-12 text-[#2563EB] dark:text-blue-400 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Project Not Found</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">The project "{id}" does not exist.</p>
        <button
          onClick={() => navigate('/projects')}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-mono"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const projectFindings = findings.filter((f) => f.repository === project.repository);

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      <PageHeader
        title={project.name}
        subtitle={`Repository: ${project.repository} • Default Branch: ${project.defaultBranch}`}
        breadcrumbs={[{ label: 'Projects', href: '/projects' }, { label: project.name }]}
        badge={
          <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {project.pipelineStatus}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 cols): Configuration & Environment */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 font-mono text-xs space-y-4 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
              Stack & Validation Sandbox Specs
            </h3>

            <div className="grid grid-cols-2 gap-3 text-slate-700 dark:text-slate-300">
              <div>
                <span className="text-slate-400 block text-[11px]">Primary Language:</span>
                <strong className="text-slate-900 dark:text-white">{project.language}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Framework:</span>
                <strong className="text-slate-900 dark:text-white">{project.framework}</strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Target Runtime:</span>
                <span>{project.runtime}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Last Full Scan:</span>
                <span>{new Date(project.lastScanAt).toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-slate-400 block text-[11px] mb-1">
                Isolated Sandbox Docker Container:
              </span>
              <code className="text-[#2563EB] dark:text-blue-400 bg-slate-50 dark:bg-[#090D14] p-2 rounded block border border-slate-200 dark:border-slate-800 font-bold">
                {project.sandboxConfig.isolatedContainer}
              </code>
            </div>

            <div>
              <span className="text-slate-400 block text-[11px] mb-1">
                Sandbox Test Execution Command:
              </span>
              <code className="text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#090D14] p-2 rounded block border border-slate-200 dark:border-slate-800">
                {project.sandboxConfig.testCommand}
              </code>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Finding Summary */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-xs">
            <h3 className="font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center justify-between">
              <span>Security Scanners</span>
              <span className="text-[#059669] dark:text-emerald-400 font-bold">ACTIVE</span>
            </h3>

            <div className="space-y-2">
              <div className="flex justify-between items-center p-2 rounded bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800">
                <span>Semgrep SAST Integration:</span>
                <span className={project.scannerConfig.semgrep ? 'text-[#059669] dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                  {project.scannerConfig.semgrep ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800">
                <span>Trivy SCA & CVE Scanner:</span>
                <span className={project.scannerConfig.trivy ? 'text-[#059669] dark:text-emerald-400 font-bold' : 'text-slate-400'}>
                  {project.scannerConfig.trivy ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
              <div className="flex justify-between items-center p-2 rounded bg-slate-50 dark:bg-[#090D14] border border-slate-200 dark:border-slate-800">
                <span>Ingestion Trigger:</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{project.scannerConfig.schedule}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Linked Findings Table */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-4 py-3 bg-slate-50 dark:bg-[#0E1522] border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono">
            Vulnerabilities in this Repository ({projectFindings.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-sans">
              {projectFindings.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => navigate(`/findings/${f.id}`)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <SeverityBadge severity={f.severity} size="sm" />
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-200">{f.title}</div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{f.file}:{f.line}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-[#2563EB] dark:text-blue-400 font-bold hover:underline">
                    <span>Inspect →</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

