import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, Database, RefreshCw, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getOverview, refreshSample, type Overview } from '../api/client';

type ViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: Overview };

const card = 'rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111a20]';

export const DashboardPage = () => {
  const [view, setView] = useState<ViewState>({ status: 'loading' });
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState('');

  const load = useCallback(async (signal?: AbortSignal) => {
    setView({ status: 'loading' });
    try {
      const data = await getOverview(signal);
      if (!signal?.aborted) setView({ status: 'ready', data });
    } catch {
      if (!signal?.aborted) setView({
        status: 'error',
        message: 'Could not reach the local API. Start the backend and try again.',
      });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshError('');
    try {
      await refreshSample();
      await load();
    } catch (error) {
      setRefreshError(error instanceof Error ? error.message : 'Could not refresh the sample.');
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">Security workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Overview</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Review the controlled sample and its findings.</p>
        </div>
        <Link to="/findings" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#18565c] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12464b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">
          Triage findings <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {view.status === 'loading' && (
        <div role="status" className={`${card} p-6 text-sm text-slate-600 dark:text-slate-300`}>Loading the local project…</div>
      )}
      {view.status === 'error' && (
        <div role="alert" className={`${card} p-6`}>
          <h2 className="font-semibold">Local API unavailable</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{view.message}</p>
          <button type="button" onClick={() => void load()} className="mt-4 text-sm font-semibold text-teal-700 underline underline-offset-4 dark:text-teal-300">Try again</button>
        </div>
      )}
      {view.status === 'ready' && (
        <>
          <section className={`${card} flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center`}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sample project</p>
              <h2 className="mt-1 font-semibold">{view.data.project?.name ?? 'Sample not ready'}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {view.data.project ? <>Base revision <code className="text-xs">{view.data.project.base_sha.slice(0, 12)}</code></> : view.data.message}
              </p>
            </div>
            {!view.data.project && (
              <button type="button" onClick={() => void handleRefresh()} disabled={refreshing} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800">
                <RefreshCw className="h-4 w-4" aria-hidden="true" /> {refreshing ? 'Refreshing…' : 'Refresh sample'}
              </button>
            )}
          </section>
          {refreshError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{refreshError}</p>}

          <section aria-label="Project summary" className="grid gap-3 sm:grid-cols-3">
            <div className={`${card} p-5`}>
              <p className="text-sm font-medium text-slate-500">Open findings</p>
              <p className="mt-3 text-3xl font-semibold">{view.data.counts?.open_findings ?? '—'}</p>
              <p className="mt-2 text-xs text-slate-500">From local records</p>
            </div>
            <div className={`${card} p-5`}>
              <p className="text-sm font-medium text-slate-500">In progress</p>
              <p className="mt-3 text-3xl font-semibold">—</p>
              <p className="mt-2 text-xs text-slate-500">Not available yet</p>
            </div>
            <div className={`${card} p-5`}>
              <p className="text-sm font-medium text-slate-500">Awaiting review</p>
              <p className="mt-3 text-3xl font-semibold">—</p>
              <p className="mt-2 text-xs text-slate-500">Not available yet</p>
            </div>
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></span>
                <div><h2 className="font-semibold">Findings needing attention</h2><p className="mt-1 text-xs text-slate-500">Results from the local sample</p></div>
              </div>
              <Link to="/findings" className="text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">View all</Link>
            </div>
            <div className="mt-5 rounded-lg border border-dashed border-slate-200 px-4 py-7 text-center dark:border-slate-700">
              <Database className="mx-auto h-5 w-5 text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium">{view.data.counts?.open_findings ? `${view.data.counts.open_findings} finding(s) ready to review` : 'No scan results yet'}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{view.data.message}</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
