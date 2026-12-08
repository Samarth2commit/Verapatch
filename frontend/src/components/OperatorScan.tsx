import { useEffect, useState, type FormEvent } from 'react';

type Config = { url: string; key: string };
type Props = { onCompleted: () => void };

export function OperatorScan({ onCompleted }: Props) {
  const [config, setConfig] = useState<Config | null>(null);
  const [email, setEmail] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [token, setToken] = useState(() => typeof window === 'undefined' ? '' : sessionStorage.getItem('verapatch_operator') || '');
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const access = hash.get('access_token');
    if (access) {
      sessionStorage.setItem('verapatch_operator', access);
      setToken(access);
      window.history.replaceState(null, '', window.location.pathname);
    }
    void fetch('/api/public/auth-config').then(r => r.ok ? r.json() : null).then(setConfig).catch(() => setConfig(null));
  }, []);

  useEffect(() => {
    if (!token) { setApproved(false); return; }
    void fetch('/api/operator/session', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(result => { setApproved(result.approved && result.runs_enabled); if (!result.runs_enabled) setMessage('Online scanning is not configured yet.'); })
      .catch(() => { setApproved(false); setMessage('This account is not approved or the session has expired.'); });
  }, [token]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (!config) return;
    setBusy(true); setMessage('');
    try {
      const redirect = encodeURIComponent(window.location.origin + '/');
      const response = await fetch(`${config.url}/auth/v1/otp?redirect_to=${redirect}`, {
        method: 'POST', headers: { apikey: config.key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, create_user: false }),
      });
      if (!response.ok) throw new Error();
      setMessage('Check your email and open the sign-in link on this device.');
    } catch { setMessage('Could not send the sign-in link. Check the email and try again.'); }
    finally { setBusy(false); }
  }

  async function runScan(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setMessage('Scanning the public GitHub repository with Semgrep…');
    try {
      const response = await fetch('/api/operator/runs', { method: 'POST', headers: {
        Authorization: `Bearer ${token}`, 'Idempotency-Key': crypto.randomUUID(), 'Content-Type': 'application/json',
      }, body: JSON.stringify({ repo_url: repoUrl }) });
      const result = await response.json();
      if (!response.ok || result.status !== 'COMPLETED') throw new Error(result.detail || `Scan ${result.status || 'unavailable'}.`);
      setMessage('Semgrep scan completed.'); onCompleted();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Scan unavailable.'); }
    finally { setBusy(false); }
  }

  if (!config) return null;
  return <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111a20]">
    <h2 className="font-semibold">Operator scan</h2>
    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Approved operators can scan a public GitHub repository. Results are visible to everyone using this demo.</p>
    {approved ? <form onSubmit={event => void runScan(event)} className="mt-3 flex flex-wrap gap-3"><label className="sr-only" htmlFor="github-repository">Public GitHub repository URL</label><input id="github-repository" type="url" required value={repoUrl} onChange={event => setRepoUrl(event.target.value)} placeholder="https://github.com/owner/repository" className="min-w-72 flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm" /><button disabled={busy} className="rounded-lg bg-[#18565c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Scanning…' : 'Run Semgrep'}</button><button type="button" onClick={() => { sessionStorage.removeItem('verapatch_operator'); setToken(''); setMessage('Signed out.'); }} className="text-sm underline">Sign out</button></form>
      : <form onSubmit={event => void signIn(event)} className="mt-3 flex flex-wrap gap-2"><label className="sr-only" htmlFor="operator-email">Operator email</label><input id="operator-email" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Operator email" className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm" /><button disabled={busy} className="rounded-lg bg-[#18565c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Email sign-in link</button></form>}
    {message && <p role="status" className="mt-3 text-sm">{message}</p>}
  </section>;
}
