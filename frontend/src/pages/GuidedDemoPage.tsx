import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight, Check, Circle, FileCode2, GitBranch, GitPullRequest,
  LoaderCircle, Play, RotateCcw, ShieldAlert, TriangleAlert,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { getOverview, type CheckEvidence, type Overview } from '../api/client';
import { demoStages, emptyDemo, runGuidedDemo, type DemoStageState } from '../services/guidedDemo';

const panel = 'rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111a20]';
const primary = 'inline-flex items-center justify-center gap-2 rounded-lg bg-[#18565c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12464b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-50';
const checkNames: Record<string, string> = {
  build: 'Build / syntax', tests: 'Trusted behavior tests',
  semgrep: 'Semgrep source rescan', trivy: 'Trivy dependency rescan',
};

function StageIcon({ state }: { state: DemoStageState }) {
  if (state === 'running') return <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />;
  if (state === 'done') return <Check className="h-4 w-4" aria-hidden="true" />;
  if (state === 'blocked' || state === 'error') return <TriangleAlert className="h-4 w-4" aria-hidden="true" />;
  return <Circle className="h-4 w-4" aria-hidden="true" />;
}

function Revision({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</dt><dd className="mt-1 break-all font-mono text-xs leading-5">{value}</dd></div>;
}

function CheckResults({ checks }: { checks: CheckEvidence[] }) {
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {checks.map(check => (
        <li key={check.kind} className="py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold">{checkNames[check.kind] ?? check.kind}</span>
            <span className={`rounded px-2 py-1 text-xs font-semibold ${check.status === 'PASS' && check.origin === 'live'
              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
              : 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200'}`}>{check.status}</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{check.reason}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Evidence: {check.origin ?? 'no execution evidence'}{check.test_count != null ? ` · ${check.test_count} tests executed` : ''}</p>
          {(check.output || check.candidate_sha || check.image) && <details className="mt-3 text-xs">
            <summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">Inspect check evidence</summary>
            {check.candidate_sha && <p className="mt-2 break-all font-mono">Candidate: {check.candidate_sha}</p>}
            {check.image && <p className="mt-2 break-all font-mono">Image: {check.image}</p>}
            {check.output && <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-slate-950 p-4 leading-5 text-slate-100"><code>{check.output}</code></pre>}
          </details>}
        </li>
      ))}
    </ul>
  );
}

export function GuidedDemoPage() {
  const [snapshot, setSnapshot] = useState(emptyDemo);
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false);
  const [initialOverview, setInitialOverview] = useState<Overview | null>(null);
  const [initialError, setInitialError] = useState('');
  const [params] = useSearchParams();
  const autoRun = params.get('run') === '1';
  const started = useRef(false);
  const running = useRef(false);
  const mounted = useRef(true);

  async function run() {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setInitialError('');
    try {
      await runGuidedDemo(next => {
        if (mounted.current) {
          setSnapshot(next);
          setSelected(next.active);
        }
      });
    } finally {
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    if (autoRun && !started.current) {
      started.current = true;
      void run();
    } else if (!autoRun) {
      void getOverview(controller.signal).then(value => {
        if (!controller.signal.aborted) setInitialOverview(value);
      }).catch(error => {
        if (!controller.signal.aborted) setInitialError(error instanceof Error ? error.message : 'The local API is unavailable.');
      });
    }
    return () => { mounted.current = false; controller.abort(); };
  }, [autoRun]);

  const overview = snapshot.overview ?? initialOverview;
  const candidate = snapshot.job?.candidate;
  const sqlFinding = snapshot.findings.find(finding => finding.scanner === 'semgrep');
  const validationChecks = snapshot.validation?.checks ?? [];
  const blockedChecks = validationChecks.filter(check => check.status !== 'PASS' || check.origin !== 'live');
  const hasRun = snapshot.stages.some(state => state !== 'pending');
  const stateLabels: Record<DemoStageState, string> = {
    pending: 'Waiting', running: 'In progress', done: 'Ready', blocked: 'Checks blocked', error: 'Needs attention',
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">Guided demo</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">From repository to review</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">Follow one SQL injection finding through the complete VeraPatch workflow.</p>
        </div>
        <button type="button" onClick={() => void run()} disabled={busy} className={`${primary} shrink-0`}>
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : hasRun ? <RotateCcw className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {busy ? 'Running simulation…' : hasRun ? 'Run simulation again' : 'Run full simulation'}
        </button>
      </div>

      <div className="rounded-xl border border-teal-200 bg-teal-50 px-5 py-4 text-sm leading-6 text-teal-950 dark:border-teal-900 dark:bg-teal-950/50 dark:text-teal-100">
        <span className="mr-2 rounded bg-teal-100 px-2 py-1 text-xs font-semibold dark:bg-teal-900">Simulation</span>
        Saved scanner reports and a saved patch; actual local candidate and check records. This action prepares a disposable copy, requests validation and creates a local PR preview. Human approval stays pending.
      </div>

      {(snapshot.error || initialError) && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
        <p className="font-semibold">The walkthrough needs attention</p>
        <p className="mt-1">{snapshot.error || initialError}</p>
        <p className="mt-2">Check the local API and sample, then run again. Existing proposals and candidate commits are reused.</p>
      </div>}

      {snapshot.completed && <section aria-label="Simulation outcome" className={`${panel} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
        <div>
          <p role="status" className="font-semibold">Simulation complete · local preview ready</p>
          <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{blockedChecks.length ? `${blockedChecks.length} required check(s) need execution evidence. ` : snapshot.validationError ? 'Validation evidence is unavailable. ' : ''}Review the patch and evidence below. A real GitHub PR remains disabled.</p>
        </div>
        <button type="button" onClick={() => setSelected(6)} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-teal-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-teal-300">Inspect preview <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
      </section>}

      <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Simulation stages" className={`${panel} p-2`}>
          <ol className="space-y-1">
            {demoStages.map((stage, index) => <li key={stage.title}>
              <button type="button" onClick={() => setSelected(index)} aria-current={selected === index ? 'step' : undefined} className={`flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${selected === index ? 'bg-teal-50 text-teal-950 dark:bg-teal-950 dark:text-teal-100' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
                <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${snapshot.stages[index] === 'blocked' || snapshot.stages[index] === 'error' ? 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200' : 'bg-slate-100 dark:bg-slate-800'}`}><StageIcon state={snapshot.stages[index]} /></span>
                <span><span className="block text-sm font-semibold">{index + 1}. {stage.title}</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{stateLabels[snapshot.stages[index]]}</span></span>
              </button>
            </li>)}
          </ol>
          <p className="px-3 pb-3 pt-4 text-xs leading-5 text-slate-500 dark:text-slate-400">Select any stage to inspect its evidence. “Ready” means that stage produced a record; individual check results appear under Validation.</p>
        </nav>

        <section aria-label={`${demoStages[selected].title} details`} className={`${panel} min-w-0 p-5 sm:p-6`}>
          <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">Stage {selected + 1} of {demoStages.length}</p><h2 className="mt-2 text-xl font-semibold">{demoStages[selected].title}</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{demoStages[selected].description}</p></div>
            <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">{stateLabels[snapshot.stages[selected]]}</span>
          </div>

          {selected === 0 && <div className="space-y-5">
            <div className="flex items-start gap-3"><GitBranch className="mt-1 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden="true" /><div><h3 className="font-semibold">{overview?.project?.name ?? 'VeraPatch controlled sample'}</h3><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">Bundled Python fixture selected locally. GitHub repository import is a future integration.</p></div></div>
            <dl className="space-y-4"><Revision label="Local repository" value=".demo/sample_repo" />{overview?.project && <Revision label="Actual base commit" value={overview.project.base_sha} />}</dl>
            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900"><p className="font-mono text-xs leading-6">src/search.py<br />requirements.txt</p><p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">The user lookup interpolates input into a SQL query. The dependency fixture pins requests==2.19.1; it is scanner input, with live dependency findings still to be established.</p></div>
          </div>}

          {selected === 1 && <div className="space-y-5">
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Semgrep examines source patterns; Trivy examines dependency advisories. This rehearsal loads their explicitly synthetic report fixtures.</p>
            {snapshot.scans.length ? snapshot.scans.map(scan => <div key={scan.id} className="border-b border-slate-100 pb-4 last:border-0 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold">{scan.scanner === 'semgrep' ? 'Semgrep · source analysis' : 'Trivy · dependency analysis'}</h3><span className="text-xs font-semibold text-amber-800 dark:text-amber-200">Synthetic replay</span></div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Status: {scan.status} · Coverage: {scan.coverage}</p>
              <details className="mt-3 text-xs"><summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">View report</summary><pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 leading-5 text-slate-100"><code>{JSON.stringify(scan.report, null, 2)}</code></pre></details>
            </div>) : <p className="text-sm text-slate-500 dark:text-slate-400">Run the simulation to load the saved reports.</p>}
            <p className="text-sm leading-6 text-amber-900 dark:text-amber-200">Live scanning requires Docker and the configured offline Semgrep and Trivy images.</p>
          </div>}

          {selected === 2 && <div className="space-y-5">
            {snapshot.findings.length ? snapshot.findings.map(finding => <article key={finding.id} className="border-b border-slate-100 pb-5 last:border-0 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">{finding.scanner} · {finding.severity}</span><span className="text-xs font-semibold text-amber-800 dark:text-amber-200">Synthetic example</span></div>
              <h3 className="mt-3 font-semibold leading-6">{finding.description}</h3>
              <p className="mt-2 break-all font-mono text-xs leading-5">{finding.location.path}{finding.location.start_line !== null ? `:${finding.location.start_line}` : ''}</p>
              <p className="mt-2 break-all text-xs leading-5 text-slate-500 dark:text-slate-400">{finding.rule_id}</p>
              {finding.dependency ? <p className="mt-3 text-sm leading-6 text-amber-900 dark:text-amber-200">{finding.dependency.package} · {finding.dependency.installed_version}. {finding.dependency.fixed_version ? `Reported fixed version: ${finding.dependency.fixed_version}.` : 'No fixed version reported by this scan. Human investigation is needed.'} This fictional advisory illustrates the no-fix branch; it does not identify a requests vulnerability.</p> : <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">Selected for the patch workflow. User input can change the meaning of the interpolated SQL query.</p>}
            </article>) : <p className="text-sm text-slate-500 dark:text-slate-400">Run the simulation to inspect the stored example findings.</p>}
          </div>}

          {selected === 3 && <div className="space-y-5">
            {candidate && snapshot.job ? <>
              <div><span className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-200">Replayed patch</span><h3 className="mt-2 font-semibold">{candidate.summary}</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{candidate.rationale}</p></div>
              <pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100"><code>{candidate.unified_diff}</code></pre>
              <details className="text-xs"><summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">Inspect bounded source context</summary>{snapshot.job.context.files.map(file => <div key={file.path} className="mt-4"><p className="font-mono">{file.path}</p><pre className="mt-2 max-h-72 overflow-auto rounded-lg bg-slate-50 p-4 leading-6 dark:bg-slate-900"><code>{file.content}</code></pre></div>)}</details>
              <dl><Revision label="Exact diff digest" value={candidate.diff_sha256} /></dl>
              {candidate.limitations.map(note => <p key={note} className="text-xs leading-6 text-slate-500 dark:text-slate-400">{note}</p>)}
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">The remediation engine would send this bounded context to a configured model. This run uses the saved parameterized SQL patch; no model call is made.</p>
            </> : <div className="flex items-start gap-3 text-sm leading-6 text-slate-500 dark:text-slate-400"><FileCode2 className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" /><p>The SQL finding, bounded source context and saved candidate diff appear here after the simulation runs.</p></div>}
          </div>}

          {selected === 4 && <div className="space-y-5">
            {snapshot.build ? <><p className="text-sm leading-6 text-slate-600 dark:text-slate-300">The exact patch has been applied to an owned disposable repository and committed locally. Validation uses this candidate identity.</p><dl className="space-y-4"><Revision label="Candidate commit" value={snapshot.build.candidate_sha} /><Revision label="Base commit" value={snapshot.build.base_sha} />{candidate && <Revision label="Diff digest" value={candidate.diff_sha256} />}</dl><p className="text-sm leading-6 text-amber-900 dark:text-amber-200">Preparing a commit is not a passing validation result.</p><p className="text-xs leading-6 text-slate-500 dark:text-slate-400">{snapshot.build.notice}</p></> : <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">Run the simulation to prepare the saved SQL patch in a disposable copy.</p>}
          </div>}

          {selected === 5 && <div className="space-y-5">
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Each result below comes from the validation API. Build, trusted behavior tests and both security rescans must have current live evidence before they can support a real PR.</p>
            {snapshot.validationError && <p role="alert" className="text-sm leading-6 text-amber-900 dark:text-amber-200">{snapshot.validationError} The local preview remains inspectable.</p>}
            {snapshot.validation ? <><p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Validation request: {snapshot.validation.status}. COMPLETED means the request ended; inspect each check.</p><CheckResults checks={validationChecks} /><details className="text-xs"><summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">View validation identity</summary><dl className="mt-3 space-y-3"><Revision label="Validation run" value={snapshot.validation.id} /><Revision label="Candidate commit" value={snapshot.validation.candidate_sha} /><Revision label="Diff digest" value={snapshot.validation.diff_digest} /></dl></details></> : !snapshot.validationError && <p className="text-sm text-slate-500 dark:text-slate-400">No check request in this walkthrough yet.</p>}
            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900"><h3 className="text-sm font-semibold">What the trusted tests cover</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600 dark:text-slate-300"><li>A normal user lookup still returns the expected user.</li><li>A missing user returns an empty result.</li><li>SQL injection input cannot retrieve other users.</li></ul></div>
          </div>}

          {selected === 6 && <div className="space-y-5">
            {snapshot.preview ? <>
              <div className="flex items-start gap-3"><GitPullRequest className="mt-1 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-300" aria-hidden="true" /><div><h3 className="font-semibold">{snapshot.preview.label}</h3><p className="mt-2 text-sm leading-6 text-amber-900 dark:text-amber-200">{snapshot.preview.notice}</p></div></div>
              <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900"><p className="text-sm font-semibold">Human review pending</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Inspect the finding, diff and check evidence. This simulation records no acknowledgement or approval.</p></div>
              <dl className="space-y-4"><Revision label="Local preview ID" value={snapshot.preview.id} />{snapshot.preview.candidate_sha && <Revision label="Candidate commit" value={snapshot.preview.candidate_sha} />}{sqlFinding && <Revision label="Finding" value={`${sqlFinding.rule_id} · ${sqlFinding.location.path}:${sqlFinding.location.start_line}`} />}</dl>
              <div className="flex items-start gap-3 border-t border-slate-100 pt-5 dark:border-slate-800"><ShieldAlert className="mt-1 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" /><div><h3 className="text-sm font-semibold">Real PR creation is blocked</h3><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">The demo stops at a local preview. Live baseline evidence, current passing checks and an enabled provider integration are required for a real GitHub PR.</p></div></div>
              {candidate && <details className="text-xs"><summary className="cursor-pointer font-semibold text-teal-700 dark:text-teal-300">Review patch in this preview</summary><pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-950 p-4 leading-6 text-slate-100"><code>{candidate.unified_diff}</code></pre></details>}
              <Link to="/findings" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">Open the connected findings workspace <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </> : <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">The simulation opens a clearly labeled local preview after candidate preparation and the validation request.</p>}
          </div>}
        </section>
      </div>
    </div>
  );
}
