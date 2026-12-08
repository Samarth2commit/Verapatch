import { useCallback, useEffect, useState } from 'react';
import { CircleHelp, Layers, Moon, RefreshCw, ShieldCheck, Sun } from 'lucide-react';
import { getPublicSnapshot, type PublicSnapshot, type PublicStatus } from '../api/publicDemo';
import { useTheme } from '../context/ThemeContext';
import { OperatorScan } from '../components/OperatorScan';

type View =
  | { state: 'loading' }
  | { state: 'unavailable' }
  | { state: 'ready'; snapshot: PublicSnapshot };

const card = 'rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111a20]';

function statusClass(status: PublicStatus): string {
  if (status === 'PASS' || status === 'PASSED') return 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200';
  if (status === 'FAIL' || status === 'FAILED') return 'bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200';
  return 'bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200';
}

function Status({ value }: { value: PublicStatus }) {
  return <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${statusClass(value)}`}>{value.replaceAll('_', ' ')}</span>;
}

function Revision({ value }: { value: string }) {
  return <code title={value} className="break-all text-xs">{value.slice(0, 12)}</code>;
}

export function PublicDemoPage() {
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = useState<View>({ state: 'loading' });
  const [retry, setRetry] = useState(0);

  const load = useCallback(async (signal: AbortSignal) => {
    setView({ state: 'loading' });
    try {
      const snapshot = await getPublicSnapshot(signal);
      if (!signal.aborted) setView({ state: 'ready', snapshot });
    } catch {
      if (!signal.aborted) setView({ state: 'unavailable' });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, retry]);

  return (
    <div className="min-h-screen bg-[#f1f5f5] text-slate-900 dark:bg-[#0b1116] dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111a20]">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#18565c] text-white"><Layers className="h-4 w-4" aria-hidden="true" /></span>
            <span>VeraPatch</span>
            <span className="hidden font-normal text-slate-400 sm:inline">/ Security workspace</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-200">Public · View only</span>
            <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">Public repository scanning</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Security demo overview</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">Review the latest Semgrep results. Only approved operators can start a run on a public GitHub repository.</p>
        </div>

        <section aria-label="Demo workflow" className={`${card} p-5 sm:p-6`}>
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
            <div><h2 className="font-semibold">From finding to review</h2><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">Semgrep checks supported source files for a limited set of security patterns. Findings are published to this shared demo for review.</p></div>
          </div>
        </section>

        <OperatorScan onCompleted={() => setRetry(value => value + 1)} />

        {view.state === 'loading' && <div role="status" className={`${card} p-6 text-sm text-slate-600 dark:text-slate-300`}>Loading public sample results…</div>}
        {view.state === 'unavailable' && (
          <section role="alert" className={`${card} p-6`}>
            <div className="flex items-start gap-3">
              <CircleHelp className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <div><h2 className="font-semibold">Public results are unavailable</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">The sample service may be starting or no publishable results are available. No scan or check outcome can be confirmed right now.</p>
                <button type="button" onClick={() => setRetry(value => value + 1)} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 dark:text-teal-300"><RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again</button>
              </div>
            </div>
          </section>
        )}

        {view.state === 'ready' && (
          <>
            <section className={`${card} p-5 sm:p-6`}>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Scanned project</p>
              <h2 className="mt-1 text-lg font-semibold">{view.snapshot.sample.name}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Base revision <Revision value={view.snapshot.sample.base_revision} /></p>
              {view.snapshot.coverage && <p className="mt-1 text-sm text-slate-500">Coverage: {view.snapshot.coverage}</p>}
              {view.snapshot.scanned_at && <p className="mt-1 text-xs text-slate-500">Scanned {new Date(view.snapshot.scanned_at).toLocaleString()} · Worker {view.snapshot.worker_snapshot ?? 'unknown'}</p>}
            </section>

            <section aria-labelledby="public-findings" className={`${card} overflow-hidden`}>
              <div className="border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6"><h2 id="public-findings" className="font-semibold">Recorded findings</h2><p className="mt-1 text-xs text-slate-500">Origin, coverage and versions are shown when available.</p></div>
              {view.snapshot.findings.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-600 dark:text-slate-400 sm:px-6">No public findings are recorded yet. This does not confirm that a scan is clean.</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {view.snapshot.findings.map((finding, index) => (
                    <li key={`${finding.scanner}-${finding.base_revision}-${index}`} className="px-5 py-4 sm:px-6">
                      <div className="flex flex-wrap items-center gap-2"><span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">{finding.severity}</span><h3 className="font-semibold">{finding.title}</h3><span className="rounded bg-teal-50 px-2 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-200">{finding.origin === 'live' ? 'Live scan' : 'Replayed example'}</span></div>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400"><span className="capitalize">{finding.scanner}</span>{finding.location && <> · {finding.location}</>} · Coverage: {finding.coverage}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">Base <Revision value={finding.base_revision} /> · Tool {finding.tool_version ?? 'unknown'} · Rules / database {finding.rules_or_db_version ?? 'unknown'}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="grid gap-5 lg:grid-cols-2">
              <section className={`${card} p-5 sm:p-6`}>
                <h2 className="font-semibold">Proposed change</h2>
                {view.snapshot.proposal ? (
                  <div className="mt-4 space-y-2 text-sm"><Status value={view.snapshot.proposal.status} /><p className="text-slate-600 dark:text-slate-400">Origin: {view.snapshot.proposal.origin === 'model' ? 'AI model' : view.snapshot.proposal.origin === 'replay' ? 'Replayed example' : 'Unknown'}</p><p className="text-slate-600 dark:text-slate-400">Candidate: {view.snapshot.proposal.candidate_revision ? <Revision value={view.snapshot.proposal.candidate_revision} /> : 'Not prepared'}</p></div>
                ) : <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">No proposal has been published for this sample.</p>}
              </section>
              <section className={`${card} p-5 sm:p-6`}>
                <h2 className="font-semibold">Validation evidence</h2>
                {view.snapshot.checks.length === 0 ? <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">No public check results are available yet.</p> : (
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">{view.snapshot.checks.map((check, index) => <li key={`${check.kind}-${index}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><span className="font-medium capitalize">{check.kind}</span><span className="ml-2 text-xs text-slate-500">{check.origin === 'live' ? 'Live' : check.origin === 'replay' ? 'Replayed' : 'Origin unavailable'}</span></div><Status value={check.status} /></li>)}</ul>
                )}
              </section>
            </div>
          </>
        )}

        <p className="text-xs leading-5 text-slate-500">PR preview only — no pull request opened. A local demo review is not a GitHub approval.</p>
      </main>
    </div>
  );
}
