import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, FileSearch, Play, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPreview, generateProposal, getCandidate, getFindings, getPreview, getScans, getValidation, prepareCandidate, prepareContext, recordLocalReview, replayExamples, resetDemo, runLiveScan, runValidation, type CandidateBuild, type CheckEvidence, type Finding, type Job, type Preview, type ScanRun, type Validation } from '../api/client';

type ViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; findings: Finding[] };

const panel = 'rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111a20]';
const checkNames: Record<string, string> = { build: 'Build / syntax', tests: 'Trusted behavior tests', semgrep: 'Semgrep source scan', trivy: 'Trivy dependency scan' };

function checkColor(check: CheckEvidence) {
  if (check.status === 'PASS' && check.origin === 'live') return 'text-emerald-800 dark:text-emerald-200';
  if (check.status === 'FAIL') return 'text-red-800 dark:text-red-200';
  return 'text-amber-800 dark:text-amber-200';
}

function CheckList({ checks }: { checks: CheckEvidence[] }) {
  return (
    <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
      {checks.map(check => (
        <li key={check.kind} className="py-3">
          <div className="flex justify-between gap-3">
            <span className="font-medium">{checkNames[check.kind] ?? check.kind}</span>
            <span className={`text-xs font-semibold ${checkColor(check)}`}>{check.status}</span>
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{check.reason}</p>
          <p className="mt-1 text-xs text-slate-500">Evidence origin: {check.origin ?? 'No execution evidence'}{check.test_count != null ? ` · ${check.test_count} tests executed` : ''}</p>
          {(check.output || check.image || check.candidate_sha) && (
            <details className="mt-2 text-xs">
              <summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">View {check.kind} evidence</summary>
              {check.candidate_sha && <p className="mt-2 break-all">Candidate: <code>{check.candidate_sha}</code></p>}
              {check.image && <p className="mt-2 break-all">Runner image: <code>{check.image}</code></p>}
              {check.output && <pre className="mt-2 max-h-52 overflow-auto rounded bg-slate-950 p-3 leading-5 text-slate-100"><code>{check.output}</code></pre>}
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

export const FindingsPage = () => {
  const [view, setView] = useState<ViewState>({ status: 'loading' });
  const [selected, setSelected] = useState<string | null>(null);
  const [scanner, setScanner] = useState<'all' | 'semgrep' | 'trivy'>('all');
  const [replaying, setReplaying] = useState(false);
  const [scanningLive, setScanningLive] = useState(false);
  const [scans, setScans] = useState<ScanRun[]>([]);
  const [actionError, setActionError] = useState('');
  const [job, setJob] = useState<Job | null>(null);
  const [jobBusy, setJobBusy] = useState(false);
  const [generatingMode, setGeneratingMode] = useState<'local' | 'replay' | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [candidateBuild, setCandidateBuild] = useState<CandidateBuild | null>(null);
  const [validation, setValidation] = useState<Validation | null>(null);
  const [validationBusy, setValidationBusy] = useState(false);
  const [comment, setComment] = useState('');
  const [sampleVariant, setSampleVariant] = useState<'legacy' | 'clean-deps'>('legacy');
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoStep, setAutoStep] = useState('');
  const [resetting, setResetting] = useState(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    setView({ status: 'loading' });
    try {
      const [findings, scanRuns] = await Promise.all([getFindings(signal), getScans(signal)]);
      if (!signal?.aborted) {
        setScans(scanRuns);
        setView({ status: 'ready', findings });
      }
    } catch (error) {
      if (!signal?.aborted) setView({
        status: 'error',
        message: error instanceof Error ? error.message : 'Could not load findings.',
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function loadExamples() {
    setReplaying(true);
    setActionError('');
    try {
      await replayExamples();
      await load();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not load examples.');
    } finally {
      setReplaying(false);
    }
  }

  async function triggerLiveScan() {
    setScanningLive(true);
    setActionError('');
    try {
      await runLiveScan();
      await load();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not run live scan.');
    } finally {
      setScanningLive(false);
    }
  }

  async function handleResetDemo(nextVariant: 'legacy' | 'clean-deps' = sampleVariant) {
    setResetting(true);
    setActionError('');
    setAutoStep('');
    try {
      await resetDemo(nextVariant);
      setSelected(null);
      setJob(null);
      setPreview(null);
      setCandidateBuild(null);
      setValidation(null);
      setComment('');
      await load();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not reset the demo.');
    } finally {
      setResetting(false);
    }
  }

  async function runAutoLiveDemo() {
    setAutoRunning(true);
    setActionError('');
    try {
      setAutoStep('Step 1/6: Running live Semgrep & Trivy scans in Docker…');
      await runLiveScan();
      const [freshFindings, freshScans] = await Promise.all([getFindings(), getScans()]);
      setScans(freshScans);
      setView({ status: 'ready', findings: freshFindings });
      const liveSemgrep = freshFindings.find(item => item.origin === 'live' && item.scanner === 'semgrep');
      if (!liveSemgrep) throw new Error('Live Semgrep scan completed, but no SQL injection finding was found.');
      setSelected(liveSemgrep.id);

      setAutoStep('Step 2/6: Preparing bounded source context…');
      let currentJob = await prepareContext(liveSemgrep);
      setJob(currentJob);

      if (!currentJob.candidate) {
        setAutoStep('Step 3/6: Generating AI patch with local model…');
        currentJob = await generateProposal(currentJob, 'local');
        setJob(currentJob);
      }

      setAutoStep('Step 4/6: Preparing disposable Git candidate commit…');
      const build = (await getCandidate(currentJob)) ?? (await prepareCandidate(currentJob));
      setCandidateBuild(build);

      setAutoStep('Step 5/6: Running isolated Docker build, tests & rescans…');
      const val = await runValidation(currentJob, build);
      setValidation(val);

      setAutoStep('Step 6/6: Creating local PR preview…');
      const prev = (await getPreview(currentJob)) ?? (await createPreview(currentJob));
      setPreview(prev);
      setAutoStep('Demo complete: inspect validation results and record local review below.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Automated live demo failed.');
    } finally {
      setAutoRunning(false);
    }
  }

  async function reviewContext(finding: Finding) {
    setJobBusy(true);
    setActionError('');
    try {
      const current = await prepareContext(finding);
      setJob(current);
      if (current.candidate) {
        const [savedPreview, savedCandidate, savedValidation] = await Promise.all([getPreview(current), getCandidate(current), getValidation(current)]);
        setPreview(savedPreview);
        setCandidateBuild(savedCandidate);
        setValidation(savedValidation);
      } else {
        setPreview(null);
        setCandidateBuild(null);
        setValidation(null);
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not prepare context.');
    } finally {
      setJobBusy(false);
    }
  }

  async function requestProposal(mode: 'local' | 'replay') {
    if (!job) return;
    setJobBusy(true);
    setGeneratingMode(mode);
    setActionError('');
    try {
      setJob(await generateProposal(job, mode));
      setPreview(null);
      setCandidateBuild(null);
      setValidation(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not generate the replay proposal.');
    } finally {
      setJobBusy(false);
      setGeneratingMode(null);
    }
  }

  async function prepareCopy() {
    if (!job) return;
    setJobBusy(true);
    setActionError('');
    try {
      setCandidateBuild(await prepareCandidate(job));
      const [savedPreview, savedValidation] = await Promise.all([getPreview(job), getValidation(job)]);
      setPreview(savedPreview);
      setValidation(savedValidation);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not prepare the candidate.');
    } finally {
      setJobBusy(false);
    }
  }

  async function refreshCheckEvidence() {
    if (!job) return;
    setJobBusy(true);
    setValidationBusy(true);
    setActionError('');
    try {
      const [currentValidation, currentPreview] = await Promise.all([getValidation(job), getPreview(job)]);
      setValidation(currentValidation);
      setPreview(currentPreview);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not refresh validation evidence.');
    } finally {
      setValidationBusy(false);
      setJobBusy(false);
    }
  }

  async function requestValidation() {
    if (!job || !candidateBuild) return;
    setJobBusy(true);
    setValidationBusy(true);
    setActionError('');
    try {
      setValidation(await runValidation(job, candidateBuild));
      const [currentValidation, currentPreview] = await Promise.all([getValidation(job), getPreview(job)]);
      setValidation(currentValidation);
      setPreview(currentPreview);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not request validation.');
    } finally {
      setValidationBusy(false);
      setJobBusy(false);
    }
  }

  async function openPreview() {
    if (!job) return;
    setJobBusy(true);
    setActionError('');
    try {
      setPreview(await createPreview(job));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not create the local preview.');
    } finally {
      setJobBusy(false);
    }
  }

  async function review(decision: string) {
    if (!job || !preview) return;
    setJobBusy(true);
    setActionError('');
    try {
      setPreview(await recordLocalReview(job, preview, decision, comment));
      setComment('');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not save the local review.');
    } finally {
      setJobBusy(false);
    }
  }

  const findings = view.status === 'ready' ? view.findings : [];
  const visible = scanner === 'all' ? findings : findings.filter(item => item.scanner === scanner);
  const detail = findings.find(item => item.id === selected);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">Security workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Findings</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Inspect evidence for the controlled sample.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs text-slate-600 dark:text-slate-300">
            <span className="sr-only">Sample repository</span>
            <select
              value={sampleVariant}
              disabled={autoRunning || resetting || scanningLive || replaying || jobBusy}
              onChange={e => {
                const next = e.target.value as 'legacy' | 'clean-deps';
                setSampleVariant(next);
                void handleResetDemo(next);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="legacy">Sample 1: Legacy SQLi (requests 2.19.1)</option>
              <option value="clean-deps">Sample 2: SQLi + Flask (flask 2.2.2)</option>
            </select>
          </label>
          <button type="button" onClick={() => void runAutoLiveDemo()} disabled={autoRunning || resetting || scanningLive || replaying || jobBusy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18565c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12464b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50">
            <Play className="h-4 w-4" aria-hidden="true" />
            {autoRunning ? 'Running demo…' : 'Run live demo'}
          </button>
          <button type="button" onClick={() => void handleResetDemo()} disabled={autoRunning || resetting || scanningLive || replaying || jobBusy} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {resetting ? 'Resetting…' : 'Reset demo'}
          </button>
          <button type="button" onClick={() => void triggerLiveScan()} disabled={autoRunning || resetting || scanningLive || replaying || jobBusy} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {scanningLive ? 'Scanning…' : 'Scan only'}
          </button>
          <button type="button" onClick={() => void loadExamples()} disabled={autoRunning || resetting || scanningLive || replaying || jobBusy} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            {replaying ? 'Loading…' : 'Replay examples'}
          </button>
        </div>
      </div>

      {autoStep && (
        <div role="status" className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-950 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-100">
          {autoStep}
        </div>
      )}

      {findings.some(item => item.origin === 'live') ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100">
          <strong>Live scan evidence present.</strong> Findings labeled &ldquo;Live scan&rdquo; came from offline Semgrep/Trivy containers; &ldquo;Synthetic replay&rdquo; items are static examples.
        </div>
      ) : (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
          <strong>No live scan run yet.</strong> Run a live scan (requires Docker + pinned offline images) or load synthetic examples to explore the workflow.
        </div>
      )}
      {actionError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{actionError}</p>}

      {view.status === 'loading' && <div role="status" className={`${panel} p-6 text-sm text-slate-600 dark:text-slate-300`}>Loading findings…</div>}
      {view.status === 'error' && (
        <div role="alert" className={`${panel} p-6`}>
          <h2 className="font-semibold">Findings unavailable</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{view.message}</p>
          <button type="button" onClick={() => void load()} className="mt-4 text-sm font-semibold text-teal-700 underline underline-offset-4 dark:text-teal-300">Try again</button>
        </div>
      )}
      {view.status === 'ready' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <section className={`${panel} overflow-hidden lg:col-span-7`} aria-label="Finding list">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800">
              <div><h2 className="font-semibold">Finding list</h2><p className="mt-1 text-xs text-slate-500">{findings.length} stored finding(s)</p></div>
              <label className="text-xs text-slate-600 dark:text-slate-300">
                <span className="sr-only">Filter by scanner</span>
                <select value={scanner} onChange={e => setScanner(e.target.value as typeof scanner)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
                  <option value="all">All scanners</option><option value="semgrep">Semgrep</option><option value="trivy">Trivy</option>
                </select>
              </label>
            </div>
            {visible.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                <FileSearch className="mx-auto mb-3 h-6 w-6 text-slate-400" aria-hidden="true" />
                {findings.length ? 'No findings match this filter.' : 'No findings yet. Load the synthetic examples to explore the workflow.'}
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {visible.map(item => (
                  <li key={item.id}>
                    <button type="button" disabled={jobBusy} onClick={() => { setSelected(item.id); setJob(null); setPreview(null); setCandidateBuild(null); setValidation(null); setComment(''); setActionError(''); }} aria-pressed={item.id === selected} className={`flex w-full items-center justify-between gap-4 px-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-teal-700 ${item.id === selected ? 'bg-teal-50 dark:bg-teal-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'}`}>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">{item.description}</span>
                        <span className="mt-1 block truncate text-xs text-slate-500">{item.location.path} · {item.rule_id}</span>
                        <span className={`mt-2 inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${item.origin === 'live' ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100'}`}>
                          {item.origin === 'live' ? 'Live scan' : 'Synthetic replay'}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <span className="block uppercase">{item.scanner}</span><span className="mt-1 block font-normal">Severity: {item.severity === 'ERROR' ? 'HIGH (ERROR)' : item.severity}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={`${panel} p-5 lg:col-span-5`} aria-label="Finding details">
            {detail ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded px-2 py-1 text-[11px] font-semibold ${detail.origin === 'live' ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100' : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100'}`}>
                    {detail.origin === 'live' ? 'Live scan' : 'Synthetic replay'}
                  </span>
                  <span className="text-xs font-semibold uppercase text-slate-500">{detail.scanner} · Severity: {detail.severity === 'ERROR' ? 'HIGH (ERROR)' : detail.severity}</span>
                </div>
                <h2 className="mt-4 text-lg font-semibold leading-7">{detail.description}</h2>
                <dl className="mt-5 space-y-4 text-sm">
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Rule or advisory</dt><dd className="mt-1 break-words font-mono text-xs">{detail.rule_id}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Location</dt><dd className="mt-1 break-words font-mono text-xs">{detail.location.path}{detail.location.start_line !== null ? `:${detail.location.start_line}` : ''}</dd></div>
                  <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Base revision</dt><dd className="mt-1 break-all font-mono text-xs">{detail.base_sha}</dd></div>
                  {detail.dependency && (
                    <>
                      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Package</dt><dd className="mt-1">{detail.dependency.package} · {detail.dependency.installed_version}</dd></div>
                      <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Fixed version</dt><dd className="mt-1">{detail.dependency.fixed_version ?? 'No fixed version reported by this scan. Human investigation is needed.'}</dd></div>
                    </>
                  )}
                </dl>
                <p className="mt-6 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500 dark:border-slate-800">
                  {detail.origin === 'live'
                    ? 'Produced by an isolated offline scanner container against the controlled sample.'
                    : 'This is a synthetic example, not a scanner result or a verified vulnerability.'}
                </p>
                {(() => {
                  const matchedScan = scans.find(s => s.id === detail.scan_id);
                  if (!matchedScan) return null;
                  return (
                    <details className="mt-3 text-xs">
                      <summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">
                        View {matchedScan.scanner} scan report ({matchedScan.status})
                      </summary>
                      <pre className="mt-2 max-h-60 overflow-auto rounded bg-slate-950 p-3 leading-5 text-slate-100">
                        <code>{JSON.stringify(matchedScan.report, null, 2)}</code>
                      </pre>
                    </details>
                  );
                })()}
                {detail.scanner === 'semgrep' && (
                  <div className="mt-5 space-y-4">
                    {!job && (
                      <button type="button" disabled={jobBusy} onClick={() => void reviewContext(detail)} className="rounded-lg bg-[#18565c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12464b] disabled:opacity-50">
                        {jobBusy ? 'Preparing…' : 'Review context'}
                      </button>
                    )}
                    {job && (
                      <>
                        <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">1 · Context</p>
                          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Review the selected sample file before requesting a proposal.</p>
                          {job.context.files.map(file => (
                            <div key={file.path} className="mt-3">
                              <p className="break-all font-mono text-xs font-semibold">{file.path}</p>
                              <pre className="mt-2 max-h-52 overflow-auto rounded bg-slate-50 p-3 text-xs leading-5 text-slate-700 dark:bg-slate-900 dark:text-slate-300"><code>{file.content}</code></pre>
                            </div>
                          ))}
                        </div>
                        {job.attemptCount < 2 && (
                          <div>
                            <div className="flex flex-wrap gap-2">
                              <button type="button" disabled={jobBusy} onClick={() => void requestProposal('local')} className="rounded-lg bg-[#18565c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12464b] disabled:opacity-50">
                                {generatingMode === 'local' ? 'Waiting for local model…' : job.candidate ? 'Try local model' : 'Generate with local model'}
                              </button>
                              <button type="button" disabled={jobBusy} onClick={() => void requestProposal('replay')} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
                                {generatingMode === 'replay' ? 'Preparing replay…' : job.candidate ? 'Try replay again' : 'Generate replay proposal'}
                              </button>
                            </div>
                            <p className="mt-2 text-xs leading-5 text-slate-500">The local model receives only the displayed sample context. Replay uses a saved example. Up to two explicit attempts are allowed.</p>
                          </div>
                        )}
                        {job.candidate && (
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">2 · Proposed change</p>
                              <span className="rounded bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-100">{job.candidate.origin === 'model' ? 'Local model' : 'Replayed'} · {validation ? 'inspect check evidence' : 'not validated'}</span>
                            </div>
                            <h3 className="mt-3 font-semibold">{job.candidate.summary}</h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{job.candidate.rationale}</p>
                            {job.candidate.actual_model && <p className="mt-2 text-xs text-slate-500">Model: {job.candidate.actual_model}</p>}
                            <pre className="mt-3 max-h-72 overflow-auto rounded bg-slate-950 p-3 text-xs leading-5 text-slate-100"><code>{job.candidate.unified_diff}</code></pre>
                            {job.candidate.limitations.map(note => <p key={note} className="mt-3 text-xs leading-5 text-slate-500">{note}</p>)}
                            {!candidateBuild ? (
                              <div className="mt-4">
                                <button type="button" disabled={jobBusy} onClick={() => void prepareCopy()} className="rounded-lg bg-[#18565c] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">Confirm and prepare candidate copy</button>
                                <p className="mt-2 text-xs leading-5 text-slate-500">This creates a disposable commit for this exact diff. It does not run validation.</p>
                              </div>
                            ) : <p className="mt-4 text-xs leading-5 text-teal-700 dark:text-teal-300">Candidate commit prepared: <code>{candidateBuild.candidate_sha.slice(0, 12)}</code>. {validation ? 'See the individual check results below.' : 'Validation has not been requested.'}</p>}
                            {!preview && <button type="button" disabled={jobBusy} onClick={() => void openPreview()} className="mt-4 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">View blocked PR preview</button>}
                          </div>
                        )}
                        {candidateBuild && job.candidate && (
                          <section aria-label="Validation checks" aria-busy={validationBusy} className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">3 · Validation checks</h3>
                            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Request checks for this exact prepared copy. A missing runner or scanner produces UNAVAILABLE, never a passing result.</p>
                            <dl className="mt-3 space-y-2 text-xs text-slate-500">
                              <div><dt className="font-semibold">Candidate commit</dt><dd className="mt-1 break-all font-mono">{candidateBuild.candidate_sha}</dd></div>
                              <div><dt className="font-semibold">Diff digest</dt><dd className="mt-1 break-all font-mono">{job.candidate.diff_sha256}</dd></div>
                            </dl>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button type="button" disabled={jobBusy || validation?.status === 'RUNNING'} onClick={() => void requestValidation()} className="rounded-lg bg-[#18565c] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{validationBusy ? 'Loading check evidence…' : validation ? 'Run validation again' : 'Run validation'}</button>
                              <button type="button" disabled={jobBusy} onClick={() => void refreshCheckEvidence()} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-slate-700">Refresh check evidence</button>
                            </div>
                            {validationBusy && <p role="status" className="mt-3 text-xs text-slate-500">Waiting for the API's actual check evidence. This does not indicate a passing check.</p>}
                            {!validation && !validationBusy && <p className="mt-3 text-xs text-slate-500">No validation record yet. Preparing a candidate does not execute checks.</p>}
                            {validation && (
                              <div aria-live="polite">
                                <p className="mt-4 text-sm font-semibold">Validation request: {validation.status}</p>
                                <p className="mt-1 text-xs leading-5 text-slate-500">COMPLETED means the request ended. Only individual live PASS results mean a check passed.</p>
                                {validation.checks.length ? <CheckList checks={validation.checks} /> : <p className="mt-3 text-sm text-amber-800 dark:text-amber-200">No completed check evidence is available. Refresh to inspect the saved request.</p>}
                                <details className="mt-3 text-xs text-slate-500">
                                  <summary className="cursor-pointer font-semibold">View validation identity</summary>
                                  <p className="mt-2 break-all">Run: <code>{validation.id}</code></p>
                                  <p className="mt-2 break-all">Recorded candidate: <code>{validation.candidate_sha}</code></p>
                                  <p className="mt-2 break-all">Recorded diff: <code>{validation.diff_digest}</code></p>
                                  <p className="mt-2">Started: {validation.started_at}</p>
                                  <p className="mt-2">Ended: {validation.ended_at ?? 'Not recorded'}</p>
                                </details>
                              </div>
                            )}
                          </section>
                        )}
                        {preview && (
                          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">4 · Preview and review</p>
                            <h3 className="mt-3 font-semibold">{preview.label}</h3>
                            <p className="mt-2 text-sm leading-6 text-amber-800 dark:text-amber-200">{preview.notice}</p>
                            <CheckList checks={preview.checks} />
                            <p className="mt-3 text-xs leading-5 text-slate-500">{preview.candidate_sha ? `Candidate commit ${preview.candidate_sha.slice(0, 12)} is prepared. ` : 'No candidate commit exists. '}No real PR exists. {validation ? 'Check results are shown above; the preview does not grant approval.' : 'Validation has not been requested.'}</p>
                            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                              <h4 className="text-sm font-semibold">Local demo review — no provider approval</h4>
                              <label htmlFor="review-comment" className="mt-3 block text-xs font-medium text-slate-600 dark:text-slate-300">Comment (optional)</label>
                              <textarea id="review-comment" value={comment} maxLength={1000} onChange={event => setComment(event.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm dark:border-slate-700 dark:bg-slate-900" />
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button type="button" disabled={jobBusy} onClick={() => void review('LOCAL_ACKNOWLEDGED')} className="rounded-lg bg-[#18565c] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Acknowledge locally</button>
                                <button type="button" disabled={jobBusy} onClick={() => void review('LOCAL_CHANGES_REQUESTED')} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50 dark:border-slate-700">Request changes</button>
                                <button type="button" disabled={jobBusy} onClick={() => void review('LOCAL_REJECTED')} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50 dark:border-slate-700">Reject locally</button>
                              </div>
                              {preview.reviews.length > 0 && <ul className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">{preview.reviews.map(entry => <li key={entry.id} className="rounded bg-slate-50 p-2 dark:bg-slate-900"><strong>{entry.decision.replaceAll('_', ' ')}</strong>{entry.comment && <span> · {entry.comment}</span>}</li>)}</ul>}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="py-10 text-center text-sm text-slate-500">
                <ArrowRight className="mx-auto mb-3 h-5 w-5 text-slate-400" aria-hidden="true" />
                Select a finding to inspect its evidence.
              </div>
            )}
          </section>
        </div>
      )}
      <Link to="/dashboard" className="inline-block text-sm font-semibold text-teal-700 underline underline-offset-4 dark:text-teal-300">Back to overview</Link>
    </div>
  );
};
