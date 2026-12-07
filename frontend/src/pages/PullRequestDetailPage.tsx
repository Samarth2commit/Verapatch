import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useVeraPatch } from '../hooks/useVeraPatch';
import { PageHeader } from '../components/common/PageHeader';
import { SeverityBadge } from '../components/common/SeverityBadge';
import { CodeDiffViewer } from '../components/common/CodeDiffViewer';
import {
  GitPullRequest,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  ShieldCheck,
  ExternalLink,
  MessageSquare,
  FileCode,
  Check,
  X,
  History,
  Terminal,
} from 'lucide-react';

export const PullRequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getPullRequestById, approvePullRequest, requestChangesPullRequest } = useVeraPatch();
  const navigate = useNavigate();

  const pr = getPullRequestById(id || 'pr-142');
  const [activeTab, setActiveTab] = useState<'overview' | 'changes' | 'validation' | 'audit'>('overview');
  const [requestChangeModalOpen, setRequestChangeModalOpen] = useState(false);
  const [changeReason, setChangeReason] = useState('');
  const [justApproved, setJustApproved] = useState(false);

  if (!pr) {
    return (
      <div className="text-center py-16 space-y-4">
        <GitPullRequest className="w-12 h-12 text-[#2563EB] mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Pull Request Not Found</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">PR identifier "{id}" was not found.</p>
        <button
          onClick={() => navigate('/pull-requests')}
          className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded text-xs font-mono"
        >
          Back to Pull Requests
        </button>
      </div>
    );
  }

  const handleApprove = () => {
    approvePullRequest(pr.id, 'AppSec Engineer (You)');
    setJustApproved(true);
    setTimeout(() => setJustApproved(false), 3000);
  };

  const handleRequestChangesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (changeReason.trim()) {
      requestChangesPullRequest(pr.id, changeReason.trim());
      setRequestChangeModalOpen(false);
      setChangeReason('');
    }
  };

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto font-sans">
      {/* Header */}
      <PageHeader
        title={`PR #${pr.number}: ${pr.title}`}
        subtitle={`Target: ${pr.repository} (${pr.branch} → ${pr.baseBranch}) • Author: ${pr.author}`}
        breadcrumbs={[
          { label: 'Pull Requests', href: '/pull-requests' },
          { label: `#${pr.number}` },
        ]}
        badge={<SeverityBadge severity={pr.severity} />}
        actions={
          <div className="flex items-center gap-2">
            {pr.status === 'APPROVED' ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-[#059669] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-mono font-bold">
                <UserCheck className="w-4 h-4 text-[#059669]" />
                <span>Human Approved by {pr.reviewer}</span>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setRequestChangeModalOpen(true)}
                  className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-[#DC2626] dark:text-rose-400 border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold transition-colors shadow-2xs"
                >
                  Request Changes
                </button>
                <button
                  onClick={handleApprove}
                  className="px-4 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-mono font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve Pull Request</span>
                </button>
              </>
            )}

            <a
              href={pr.url}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-2xs"
              title="Open in GitHub"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        }
      />

      {/* Success approval notification banner */}
      {justApproved && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 rounded-xl text-[#059669] dark:text-emerald-300 text-xs font-mono flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#059669]" />
          <span>PR #{pr.number} successfully approved! Audit log updated.</span>
        </div>
      )}

      {/* Human Gate Alert Banner */}
      <div className="bg-white dark:bg-[#111827] border border-blue-200 dark:border-blue-900/60 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs font-mono shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-700 flex items-center justify-center text-[#2563EB] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white text-sm">Human Approval Gate Enforced</div>
            <div className="text-slate-500 dark:text-slate-400">
              Candidate patch has passed 100% of isolated sandbox checks. Human security engineer review is required before merging.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
          <span>Sandbox:</span>
          <strong className="text-[#059669] dark:text-emerald-400">5/5 CHECKS PASSED</strong>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 text-xs font-mono">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'overview'
              ? 'bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          PR Overview & Report
        </button>
        <button
          onClick={() => setActiveTab('changes')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'changes'
              ? 'bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Files Changed ({pr.diffStats.filesChanged})
        </button>
        <button
          onClick={() => setActiveTab('validation')}
          className={`px-3 py-1.5 rounded-lg transition-colors ${
            activeTab === 'validation'
              ? 'bg-blue-50 dark:bg-blue-950/70 text-[#2563EB] dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Validation Evidence (5/5)
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column (8 cols): Description and Comments */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-xs shadow-xs">
              <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider font-mono mb-3">
                Automated Pull Request Summary
              </h3>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-sans mb-4">
                This Pull Request remediates <strong>{pr.findingTitle}</strong> ({pr.findingKey}) detected by automated security scanning. The remediation agent refactored raw query formatting to use strictly parameterized bindings with parameter dictionaries.
              </p>

              <div className="bg-slate-50 dark:bg-[#090D14] p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 font-mono space-y-2 mb-4">
                <div className="font-semibold text-[#2563EB] dark:text-blue-400">Sandbox Verification Results:</div>
                <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300 text-[11px]">
                  <li>Build & AST Syntax check: <span className="text-[#059669] dark:text-emerald-400 font-bold">PASS</span></li>
                  <li>Unit test suite (pytest): <span className="text-[#059669] dark:text-emerald-400 font-bold">14/14 PASSED</span></li>
                  <li>Semgrep rescan: <span className="text-[#059669] dark:text-emerald-400 font-bold">0 findings (CLEAN)</span></li>
                  <li>Trivy dependency scan: <span className="text-[#059669] dark:text-emerald-400 font-bold">0 CVEs (PASS)</span></li>
                  <li>Integration regression suite: <span className="text-[#059669] dark:text-emerald-400 font-bold">100% PASSED</span></li>
                </ul>
              </div>

              {/* Bot Comments / Audit trail */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                <h4 className="font-bold text-slate-800 dark:text-slate-200 font-mono text-xs flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-[#2563EB]" />
                  Review Activity & Comments
                </h4>
                {pr.comments.map((comm) => (
                  <div key={comm.id} className="p-3 bg-slate-50 dark:bg-[#090D14] rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-[11px]">
                    <div className="flex justify-between items-center text-slate-500 mb-1">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{comm.author} ({comm.role})</span>
                      <span>{new Date(comm.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans text-xs mt-1 leading-relaxed">
                      {comm.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Diff stats and metadata */}
          <div className="lg:col-span-4 space-y-4 font-mono text-xs">
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs">
              <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
                PR Metadata
              </h3>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Files Changed:</span>
                <span className="text-slate-800 dark:text-slate-200 font-semibold">{pr.diffStats.filesChanged} file</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Additions / Deletions:</span>
                <span className="text-slate-800 dark:text-slate-200 font-bold">
                  <span className="text-[#059669]">+{pr.diffStats.additions}</span> /{' '}
                  <span className="text-[#DC2626]">-{pr.diffStats.deletions}</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Linked Finding:</span>
                <button
                  onClick={() => navigate(`/findings/${pr.findingId}`)}
                  className="text-[#2563EB] dark:text-blue-400 hover:underline font-bold"
                >
                  {pr.findingKey}
                </button>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Review Status:</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold">{pr.reviewerStatus}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'changes' && (
        <div className="space-y-4">
          <CodeDiffViewer />
        </div>
      )}

      {activeTab === 'validation' && (
        <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3 shadow-xs">
          <h3 className="font-bold text-slate-900 dark:text-white font-mono text-sm uppercase tracking-wider flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#2563EB]" />
            Sandbox Validation Run Evidence (#VP-VAL-00241)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            Candidate patch was tested against containerized PostgreSQL testcontainer and full test harness.
          </p>

          <div className="p-3.5 bg-slate-50 dark:bg-[#090D14] rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-mono space-y-2">
            <div className="flex justify-between text-[#059669] dark:text-emerald-400 font-medium">
              <span>✔ Build & Compilation Check</span>
              <span>PASS (14.2s)</span>
            </div>
            <div className="flex justify-between text-[#059669] dark:text-emerald-400 font-medium">
              <span>✔ Unit Tests (test_query.py)</span>
              <span>14 PASSED (2.8s)</span>
            </div>
            <div className="flex justify-between text-[#059669] dark:text-emerald-400 font-medium">
              <span>✔ Semgrep AST Rescan</span>
              <span>CLEAN (3.4s)</span>
            </div>
            <div className="flex justify-between text-[#059669] dark:text-emerald-400 font-medium">
              <span>✔ Trivy Dependency Scan</span>
              <span>PASS (8.1s)</span>
            </div>
            <div className="flex justify-between text-[#059669] dark:text-emerald-400 font-medium">
              <span>✔ Regression Suite (API)</span>
              <span>PASS (19.7s)</span>
            </div>
          </div>
        </div>
      )}

      {/* Request Changes Modal */}
      {requestChangeModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Request Changes on PR #{pr.number}
              </h3>
              <button onClick={() => setRequestChangeModalOpen(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestChangesSubmit} className="space-y-3 font-mono text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">Feedback / Requested Modifications:</label>
                <textarea
                  rows={4}
                  required
                  placeholder="e.g. Please ensure query comments adhere to team docstring standard..."
                  value={changeReason}
                  onChange={(e) => setChangeReason(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#2563EB] font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestChangeModalOpen(false)}
                  className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-lg font-semibold"
                >
                  Submit Review Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
