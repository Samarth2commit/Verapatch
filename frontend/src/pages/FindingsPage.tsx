import { Link } from 'react-router-dom';

export const FindingsPage = () => (
  <div className="mx-auto max-w-5xl">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">Security workspace</p>
    <h1 className="mt-2 text-2xl font-bold tracking-tight">Findings</h1>
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111a20]">
      <h2 className="font-semibold">Finding details are being connected</h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
        Scan results will appear here once the scanner integration is available. No example findings are shown as real results.
      </p>
      <Link to="/dashboard" className="mt-5 inline-block text-sm font-semibold text-teal-700 underline underline-offset-4 dark:text-teal-300">
        Back to overview
      </Link>
    </div>
  </div>
);
