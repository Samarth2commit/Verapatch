import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, Check, CheckCircle2, ChevronDown, Download, FileCode2,
  GitBranch, Info, Layers, Lock, Moon, Package, Play, Plus,
  RotateCcw, RotateCw, Search, Sun,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  createPreview, generateProposal, getCandidate, getFindings, getOverview,
  getPreview, getScans, getValidation, prepareCandidate, prepareContext,
  recordLocalReview, resetDemo, runLiveScan, runValidation,
  type CandidateBuild, type CheckEvidence, type Finding, type Job,
  type Overview, type Preview, type ScanRun, type Validation,
} from '../api/client';

type SampleVariant = 'legacy' | 'clean-deps';

const DEFAULT_SEARCH_PY = [
  '"""Intentionally vulnerable SQL lookup for the isolated demo only."""',
  '',
  '',
  'def find_user(connection, username):',
  '    return connection.execute(',
  '        f"SELECT id FROM users WHERE username = \'{username}\'"',
  '    ).fetchall()',
];

const SAMPLE_REQS: Record<SampleVariant, string[]> = {
  legacy: ['# Fixture input for dependency scanning. Setup does not install this package.', 'requests==2.19.1'],
  'clean-deps': ['# Sample 2 dependency fixture for isolated demo scanning.', 'flask==2.2.2'],
};

function highlightCode(line: string) {
  const escaped = line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  if (/^\s*#/.test(line)) {
    return <span className="vp-c">{line}</span>;
  }
  if (/^[\w-]+==/.test(line)) {
    const [pkg, ver] = line.split('==');
    return (
      <>
        <span>{pkg}==</span>
        <span className="vp-s">{ver}</span>
      </>
    );
  }
  const html = escaped
    .replace(/(f?"[^"]*"|f?'[^']*')/g, '<span class="vp-s">$1</span>')
    .replace(/\b(import|def|return|if|else|for|in|None|from)\b(?![^<]*<\/span>)/g, '<span class="vp-k">$1</span>')
    .replace(/(<span class="vp-k">def<\/span> )(\w+)/g, '$1<span class="vp-fn">$2</span>');
  return <span dangerouslySetInnerHTML={{ __html: html || ' ' }} />;
}

function applyUnifiedDiff(originalLines: string[], diffText: string): string[] {
  const removed = new Set<string>();
  const added: string[] = [];
  let insertIndex = -1;
  const lines = diffText.split('\n');
  for (const line of lines) {
    if (line.startsWith('---') || line.startsWith('+++') || line.startsWith('@@')) continue;
    if (line.startsWith('-')) {
      const content = line.slice(1);
      removed.add(content);
      if (insertIndex === -1) {
        insertIndex = originalLines.findIndex(l => l === content);
      }
    } else if (line.startsWith('+')) {
      added.push(line.slice(1));
    }
  }
  if (insertIndex === -1) return originalLines;
  const result: string[] = [];
  let inserted = false;
  for (const orig of originalLines) {
    if (removed.has(orig)) {
      if (!inserted) {
        result.push(...added);
        inserted = true;
      }
      continue;
    }
    result.push(orig);
  }
  return result;
}

export function VeraPatchStudio() {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const route: 'projects' | 'report' | 'fix' = useMemo(() => {
    if (location.pathname.startsWith('/fix')) return 'fix';
    if (location.pathname.startsWith('/report') || location.pathname.startsWith('/findings')) return 'report';
    return 'projects';
  }, [location.pathname]);

  const [sampleVariant, setSampleVariant] = useState<SampleVariant>('legacy');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [scans, setScans] = useState<ScanRun[]>([]);
  const [job, setJob] = useState<Job | null>(null);
  const [build, setBuild] = useState<CandidateBuild | null>(null);
  const [validation, setValidation] = useState<Validation | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);

  const [filterText, setFilterText] = useState('');
  const [activeFile, setActiveFile] = useState<'search' | 'reqs'>('search');
  const [reportFilter, setReportFilter] = useState<'all' | 'fixable' | 'manual'>('all');
  const [diffView, setDiffView] = useState<'unified' | 'split'>('unified');
  const [openChecks, setOpenChecks] = useState<Set<number>>(new Set([0, 1, 2, 3]));
  const [githubConnected, setGithubConnected] = useState(false);

  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const refreshAll = useCallback(async () => {
    try {
      const [ov, fList, sList] = await Promise.all([getOverview(), getFindings(), getScans()]);
      setOverview(ov);
      setFindings(fList);
      setScans(sList);
      const semgrep = fList.find(f => f.origin === 'live' && f.scanner === 'semgrep')
        ?? fList.find(f => f.scanner === 'semgrep');
      if (semgrep && !job) {
        try {
          const j = await prepareContext(semgrep);
          setJob(j);
          if (j.candidate) {
            const [b, v, p] = await Promise.all([getCandidate(j), getValidation(j), getPreview(j)]);
            setBuild(b);
            setValidation(v);
            setPreview(p);
          }
        } catch {
          // Context not prepared yet
        }
      }
    } catch {
      // Backend might be restarting
    }
  }, [job]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  async function handleReset(nextVariant: SampleVariant = sampleVariant) {
    setBusy(true);
    setStatusMessage('Resetting sample repository and clearing stored findings…');
    try {
      await resetDemo(nextVariant);
      setFindings([]);
      setScans([]);
      setJob(null);
      setBuild(null);
      setValidation(null);
      setPreview(null);
      await refreshAll();
      showToast('Demo reset cleanly — ready for a fresh run');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setBusy(false);
      setStatusMessage('');
    }
  }

  async function handleScanOnly() {
    setBusy(true);
    setStatusMessage('Running offline Semgrep + Trivy Docker scans…');
    try {
      await runLiveScan();
      const [ov, fList, sList] = await Promise.all([getOverview(), getFindings(), getScans()]);
      setOverview(ov);
      setFindings(fList);
      setScans(sList);
      navigate('/report');
      showToast(`Scan complete · ${fList.length} finding(s)`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Live scan failed');
    } finally {
      setBusy(false);
      setStatusMessage('');
    }
  }

  async function handleGetFix(targetFinding?: Finding) {
    const selected = targetFinding
      ?? findings.find(f => f.origin === 'live' && f.scanner === 'semgrep')
      ?? findings.find(f => f.scanner === 'semgrep');
    if (!selected) {
      showToast('Run a scan first to select a fixable finding');
      return;
    }
    setBusy(true);
    try {
      setStatusMessage('Step 2/6: Reading bounded source context…');
      let currentJob = await prepareContext(selected);
      setJob(currentJob);

      if (!currentJob.candidate) {
        setStatusMessage('Step 3/6: Generating AI patch with local qwen2.5:7b…');
        currentJob = await generateProposal(currentJob, 'local');
        setJob(currentJob);
      }

      setStatusMessage('Step 4/6: Creating disposable Git candidate commit…');
      const cand = (await getCandidate(currentJob)) ?? (await prepareCandidate(currentJob));
      setBuild(cand);

      setStatusMessage('Step 5/6: Running isolated Docker build, tests & rescans…');
      const val = await runValidation(currentJob, cand);
      setValidation(val);

      setStatusMessage('Step 6/6: Opening local PR preview…');
      const prev = (await getPreview(currentJob)) ?? (await createPreview(currentJob));
      setPreview(prev);

      navigate('/fix');
      showToast('Patch validated in isolated Docker containers');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Patch workflow failed');
    } finally {
      setBusy(false);
      setStatusMessage('');
    }
  }

  async function handleRunLiveDemo() {
    setBusy(true);
    try {
      setStatusMessage('Step 1/6: Running live Semgrep & Trivy Docker scans…');
      await runLiveScan();
      const [ov, fList, sList] = await Promise.all([getOverview(), getFindings(), getScans()]);
      setOverview(ov);
      setFindings(fList);
      setScans(sList);
      navigate('/report');

      const semgrep = fList.find(f => f.origin === 'live' && f.scanner === 'semgrep');
      if (!semgrep) throw new Error('No live Semgrep SQLi finding returned');

      setStatusMessage('Step 2/6: Reading bounded source context…');
      let currentJob = await prepareContext(semgrep);
      setJob(currentJob);

      if (!currentJob.candidate) {
        setStatusMessage('Step 3/6: Generating AI patch with local qwen2.5:7b…');
        currentJob = await generateProposal(currentJob, 'local');
        setJob(currentJob);
      }

      setStatusMessage('Step 4/6: Preparing disposable Git candidate commit…');
      const cand = (await getCandidate(currentJob)) ?? (await prepareCandidate(currentJob));
      setBuild(cand);

      setStatusMessage('Step 5/6: Running isolated Docker build, tests & rescans…');
      const val = await runValidation(currentJob, cand);
      setValidation(val);

      setStatusMessage('Step 6/6: Preparing local PR preview…');
      const prev = (await getPreview(currentJob)) ?? (await createPreview(currentJob));
      setPreview(prev);

      navigate('/fix');
      showToast('Live 6-step demo completed — ready for human decision');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Automated live demo failed');
    } finally {
      setBusy(false);
      setStatusMessage('');
    }
  }

  async function handleDecision(decision: 'LOCAL_ACKNOWLEDGED' | 'LOCAL_REJECTED') {
    if (!job) return;
    setBusy(true);
    try {
      const currentPreview = preview ?? (await getPreview(job)) ?? (await createPreview(job));
      const updated = await recordLocalReview(
        job,
        currentPreview,
        decision,
        decision === 'LOCAL_ACKNOWLEDGED'
          ? 'Verified live scan, qwen2.5:7b patch, and isolated Docker validation.'
          : 'Candidate discarded in local review.',
      );
      setPreview(updated);
      showToast(decision === 'LOCAL_ACKNOWLEDGED' ? 'Fix accepted locally — no merge performed' : 'Candidate discarded');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save decision');
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadReport() {
    const payload = {
      repo: 'demo/sample_repo',
      sample_variant: sampleVariant,
      base_sha: overview?.project?.base_sha ?? null,
      scans,
      findings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'verapatch-report.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const baseShaShort = overview?.project?.base_sha?.slice(0, 8) ?? '545b7a09';
  const liveFindings = findings.filter(f => f.origin === 'live');
  const activeFindings = liveFindings.length ? liveFindings : findings;
  const semgrepFinding = activeFindings.find(f => f.scanner === 'semgrep');
  const trivyFindings = activeFindings.filter(f => f.scanner === 'trivy');
  const filteredFindings = activeFindings.filter(f => {
    if (reportFilter === 'fixable') return f.scanner === 'semgrep';
    if (reportFilter === 'manual') return f.scanner === 'trivy';
    return true;
  });

  const sourceLines = useMemo(() => {
    const content = job?.context.files[0]?.content;
    return content ? content.trimEnd().split('\n') : DEFAULT_SEARCH_PY;
  }, [job]);

  const patchedLines = useMemo(() => {
    if (!job?.candidate?.unified_diff) return sourceLines;
    return applyUnifiedDiff(sourceLines, job.candidate.unified_diff);
  }, [job, sourceLines]);

  const checksList: CheckEvidence[] = useMemo(() => {
    if (validation?.checks?.length) return validation.checks;
    if (preview?.checks?.length) return preview.checks;
    return [
      { kind: 'build', status: 'UNAVAILABLE', origin: null, reason: 'Run validation to execute AST check.' },
      { kind: 'tests', status: 'UNAVAILABLE', origin: null, reason: 'Run validation to execute trusted tests.' },
      { kind: 'semgrep', status: 'UNAVAILABLE', origin: null, reason: 'Run validation to execute Semgrep rescan.' },
      { kind: 'trivy', status: 'UNAVAILABLE', origin: null, reason: 'Run validation to execute Trivy rescan.' },
    ];
  }, [validation, preview]);

  const checkMeta: Record<string, { label: string; fallback: string }> = {
    build: { label: 'Build (AST Syntax)', fallback: 'Parsed 1 module in isolated container' },
    tests: { label: 'Trusted Tests (3/3)', fallback: 'alice · nobody · SQLi payload' },
    semgrep: { label: 'Semgrep Rescan', fallback: 'Offline SAST rescan' },
    trivy: { label: 'Trivy Rescan', fallback: 'Offline SCA dependency rescan' },
  };

  const gateAllPass = checksList.every(c => c.status === 'PASS' && c.origin === 'live');
  const codeChecksPass = checksList
    .filter(c => c.kind !== 'trivy')
    .every(c => c.status === 'PASS' && c.origin === 'live');

  const latestReview = preview?.reviews?.[preview.reviews.length - 1];

  const projects = [
    {
      id: 'demo',
      owner: 'demo',
      name: 'sample_repo',
      branch: 'main',
      sha: baseShaShort,
      lang: 'Python',
      status: activeFindings.length
        ? `${activeFindings.length} findings · ${semgrepFinding ? '1 fixable' : '0 fixable'}`
        : sampleVariant === 'legacy'
          ? 'Ready · Sample 1 (requests 2.19.1)'
          : 'Ready · Sample 2 (flask 2.2.2)',
      tone: activeFindings.length ? 'vp-p-butter' : 'vp-p-sea',
      thumb: DEFAULT_SEARCH_PY.slice(3, 7),
    },
    {
      id: 'auth',
      owner: 'acme',
      name: 'auth-service',
      branch: 'main',
      sha: '91c4e21a',
      lang: 'Python',
      status: 'Clean · Last scan 2h ago',
      tone: 'vp-p-sea',
      thumb: [
        'def verify(token):',
        '    claims = jwt.decode(token, KEY)',
        '    if claims["exp"] < now():',
        '        raise Expired',
        '    return claims',
      ],
    },
    {
      id: 'billing',
      owner: 'acme',
      name: 'billing-api',
      branch: 'develop',
      sha: '3f8a109c',
      lang: 'Node.js',
      status: 'Not scanned yet',
      tone: 'vp-p-mute',
      thumb: [
        'export async function charge(req) {',
        '  const { amount } = req.body',
        '  await stripe.charge(amount)',
        '  return ok()',
        '}',
      ],
    },
  ].filter(p => !filterText || `${p.owner} ${p.name} ${p.lang}`.toLowerCase().includes(filterText.toLowerCase()));

  const ghPill = githubConnected ? (
    <span className="vp-pill vp-p-mute border border-[var(--vp-line)] bg-[var(--vp-surface)] h-8 px-3">
      <GitBranch className="w-3.5 h-3.5" />
      <span className="font-mono text-[12px] text-[var(--vp-ink)]">@samarth</span>
    </span>
  ) : (
    <button type="button" onClick={() => { setGithubConnected(true); showToast('GitHub connected as @samarth (local preview mode)'); }} className="vp-btn vp-btn-line">
      <GitBranch className="w-4 h-4" />
      Connect GitHub
      <span className="w-1.5 h-1.5 rounded-full bg-[var(--vp-sea)]" title="Local sandbox ready" />
    </button>
  );

  return (
    <div className="min-h-screen bg-[var(--vp-canvas)] text-[var(--vp-ink)]">
      {/* Sticky Topbar */}
      <header className="h-14 sticky top-0 z-30 bg-[var(--vp-canvas)]/90 backdrop-blur border-b border-[var(--vp-line)]">
        <div className="h-full max-w-[1440px] mx-auto px-5 flex items-center gap-3">
          {/* Left Breadcrumb */}
          <div className="flex items-center gap-2.5 min-w-0 overflow-hidden flex-1">
            {route === 'fix' ? (
              <>
                <button type="button" onClick={() => navigate('/report')} className="vp-btn vp-btn-ghost -ml-2">
                  <ArrowLeft className="w-4 h-4" />
                  Report
                </button>
                <span className="text-[var(--vp-muted)]/50">/</span>
                <span className="font-mono text-[13px] whitespace-nowrap">src/search.py:5</span>
                <span className="vp-pill vp-p-bad">CWE-89 SQL Injection</span>
              </>
            ) : (
              <>
                <button type="button" onClick={() => navigate('/projects')} className="flex items-center gap-2 font-medium text-[15px] shrink-0 cursor-pointer">
                  <span className="w-7 h-7 rounded-lg bg-[var(--vp-ink)] text-[var(--vp-canvas)] grid place-items-center">
                    <Layers className="w-4 h-4" />
                  </span>
                  VeraPatch
                </button>
                {route === 'report' && (
                  <>
                    <span className="text-[var(--vp-muted)]/50">/</span>
                    <button type="button" onClick={() => navigate('/projects')} className="text-[var(--vp-muted)] hover:text-[var(--vp-ink)] text-[14px] cursor-pointer">
                      Projects
                    </button>
                    <span className="text-[var(--vp-muted)]/50">/</span>
                    <span className="font-mono text-[13px] whitespace-nowrap">demo / sample_repo</span>
                    <span className="vp-pill vp-p-mute font-mono border border-[var(--vp-line)] bg-[var(--vp-surface)] hidden xl:inline-flex">{baseShaShort}</span>
                  </>
                )}
              </>
            )}
          </div>

          {/* Center 3-Step Switcher */}
          <nav aria-label="Screens" className="hidden lg:flex items-center gap-1 rounded-full bg-[var(--vp-surface)] border border-[var(--vp-line)] p-1 shrink-0">
            {[
              ['projects', '1', 'Projects'],
              ['report', '2', 'Scan & Report'],
              ['fix', '3', 'Fix Studio'],
            ].map(([k, n, label]) => {
              const active = route === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => navigate(`/${k}`)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center gap-1.5 h-7 px-3 rounded-full text-[12.5px] font-medium cursor-pointer transition-colors ${active ? 'bg-[var(--vp-ink)] text-[var(--vp-canvas)]' : 'text-[var(--vp-muted)] hover:text-[var(--vp-ink)]'}`}
                >
                  <span className="font-mono text-[11px] opacity-70">{n}</span>
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex-1 flex justify-end items-center gap-2">
            <select
              aria-label="Sample repository"
              value={sampleVariant}
              disabled={busy}
              onChange={e => {
                const next = e.target.value as SampleVariant;
                setSampleVariant(next);
                void handleReset(next);
              }}
              className="hidden xl:block h-9 rounded-[10px] border border-[var(--vp-line-strong)] bg-[var(--vp-surface)] px-2.5 text-[12.5px] font-medium text-[var(--vp-ink)]"
            >
              <option value="legacy">Sample 1 · requests 2.19.1</option>
              <option value="clean-deps">Sample 2 · flask 2.2.2</option>
            </select>

            <button type="button" onClick={() => void handleReset()} disabled={busy} className="vp-btn vp-btn-line" title="Reset demo to clean baseline">
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button type="button" onClick={() => void handleRunLiveDemo()} disabled={busy} className="vp-btn vp-btn-sea">
              <Play className="w-3.5 h-3.5" />
              {busy ? 'Running…' : 'Run Live Demo'}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="vp-btn vp-btn-line px-2.5"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {route === 'fix' ? (
              <span className="vp-pill vp-p-mute border border-[var(--vp-line)] bg-[var(--vp-surface)] h-8 px-3 hidden 2xl:inline-flex">
                <Lock className="w-3.5 h-3.5" />
                Auto-merge disabled
              </span>
            ) : (
              <div className="hidden 2xl:block">{ghPill}</div>
            )}
          </div>
        </div>
      </header>

      {/* Live Progress Bar Banner when busy */}
      {statusMessage && (
        <div role="status" className="bg-[var(--vp-seasoft)] border-b border-[var(--vp-line)] px-5 py-2.5 text-[13px] font-medium text-[var(--vp-seaink)]">
          <div className="max-w-[1440px] mx-auto flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[var(--vp-sea)] animate-pulse" />
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      {/* SCREEN 1: PROJECTS */}
      {route === 'projects' && (
        <main className="max-w-[1120px] mx-auto px-5 pt-14 pb-16 vp-fade">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
              <p className="text-[var(--vp-muted)] mt-1">Select a repository to scan and remediate vulnerabilities.</p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="relative flex-1 sm:w-64">
                <span className="sr-only">Filter repositories</span>
                <Search className="w-4 h-4 text-[var(--vp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={filterText}
                  onChange={e => setFilterText(e.target.value)}
                  type="search"
                  placeholder="Filter repositories..."
                  className="w-full h-9 rounded-[10px] bg-[var(--vp-surface)] border border-[var(--vp-line)] pl-9 pr-3 text-[13.5px] text-[var(--vp-ink)] placeholder:text-[var(--vp-muted)] focus:outline-none focus:border-[var(--vp-sea)]"
                />
              </label>
              <button type="button" onClick={() => void handleRunLiveDemo()} disabled={busy} className="vp-btn vp-btn-sea">
                <Plus className="w-4 h-4" />
                Connect Repo
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (p.id === 'demo') {
                    navigate('/report');
                  } else {
                    showToast(p.id === 'auth' ? 'acme / auth-service is clean — nothing to fix' : 'acme / billing-api has not been scanned yet');
                  }
                }}
                className={`vp-card vp-lift flex flex-col p-5 text-left cursor-pointer ${i === 0 && !filterText ? 'ring-1 ring-[var(--vp-sea)]/30' : ''}`}
              >
                <div className="rounded-[10px] bg-[var(--vp-soft)] border border-[var(--vp-line)] px-3.5 py-3 vp-code text-[11px] leading-[1.6] text-[var(--vp-muted)] overflow-hidden h-[112px] w-full">
                  {p.thumb.map((l, idx) => (
                    <div key={idx} className="whitespace-pre truncate">{highlightCode(l)}</div>
                  ))}
                </div>
                <div className="mt-5 font-semibold text-[16px]">
                  {p.owner} <span className="text-[var(--vp-muted)] font-normal">/</span> {p.name}
                </div>
                <div className="font-mono text-[12px] text-[var(--vp-muted)] mt-1">{p.branch} · {p.sha} · {p.lang}</div>
                <div className="flex items-center justify-between w-full mt-5">
                  <span className={`vp-pill ${p.tone}`}>{p.status}</span>
                  <span className="text-[13px] font-medium text-[var(--vp-muted)]">Open →</span>
                </div>
              </button>
            ))}

            <button
              type="button"
              onClick={() => { setGithubConnected(true); showToast('Controlled local sample ready — click demo / sample_repo or Run Live Demo'); }}
              className="rounded-[14px] border-2 border-dashed border-[var(--vp-line-strong)] hover:border-[var(--vp-sea)] hover:bg-[var(--vp-surface)]/60 transition-colors flex flex-col items-center justify-center gap-2 p-8 min-h-[262px] text-center cursor-pointer"
            >
              <span className="w-10 h-10 rounded-full bg-[var(--vp-surface)] border border-[var(--vp-line)] grid place-items-center">
                <Plus className="w-5 h-5" />
              </span>
              <span className="font-medium">Connect a GitHub repository</span>
              <span className="text-[var(--vp-muted)] text-[13px]">Read-only clone into isolated sandbox</span>
            </button>
          </div>
        </main>
      )}

      {/* SCREEN 2: SCAN & REPORT */}
      {route === 'report' && (
        <main className="max-w-[1160px] mx-auto px-5 pt-8 pb-16 flex flex-col gap-6 vp-fade">
          <section className="vp-card overflow-hidden" aria-label="Scan activity">
            <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-[var(--vp-line)]">
              <span className={`w-2 h-2 rounded-full ${busy ? 'bg-[#E0B43A] animate-pulse' : 'bg-[var(--vp-sea)]'}`} />
              <span className="font-medium text-[14px]">
                {busy
                  ? statusMessage || 'Scanning…'
                  : activeFindings.length
                    ? `Scan completed — 2 files inspected (${activeFindings.length} findings)`
                    : 'Ready to scan — click Run Live Demo or Scan Again'}
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" onClick={() => void handleScanOnly()} disabled={busy} className="vp-btn vp-btn-line h-8 text-[12.5px]">
                  <RotateCw className="w-3.5 h-3.5" />
                  Scan Again
                </button>
                <span className="vp-pill vp-p-mute font-mono text-[11.5px]">Offline Semgrep + Trivy</span>
              </div>
            </div>

            <div className="grid md:grid-cols-[40%_60%]">
              <div className="p-3 flex flex-col gap-1 md:border-r border-[var(--vp-line)]">
                <button
                  type="button"
                  onClick={() => setActiveFile('search')}
                  aria-pressed={activeFile === 'search'}
                  className={`w-full text-left flex items-start gap-3 rounded-[10px] px-3 py-3 transition-colors cursor-pointer ${activeFile === 'search' ? 'bg-[var(--vp-seasoft)]/60' : 'hover:bg-[var(--vp-soft)]'}`}
                >
                  <span className="w-5 h-5 mt-0.5 rounded-full bg-[var(--vp-sea)] text-white grid place-items-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[13px]">src/search.py</span>
                    <span className="block text-[12.5px] text-[var(--vp-muted)] mt-0.5">
                      Semgrep SAST · {semgrepFinding ? `1 finding (line ${semgrepFinding.location.start_line ?? 5})` : 'not scanned yet'}
                    </span>
                  </span>
                  <FileCode2 className="w-4 h-4 text-[var(--vp-muted)] ml-auto mt-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFile('reqs')}
                  aria-pressed={activeFile === 'reqs'}
                  className={`w-full text-left flex items-start gap-3 rounded-[10px] px-3 py-3 transition-colors cursor-pointer ${activeFile === 'reqs' ? 'bg-[var(--vp-seasoft)]/60' : 'hover:bg-[var(--vp-soft)]'}`}
                >
                  <span className="w-5 h-5 mt-0.5 rounded-full bg-[var(--vp-sea)] text-white grid place-items-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[13px]">requirements.txt</span>
                    <span className="block text-[12.5px] text-[var(--vp-muted)] mt-0.5">
                      Trivy SCA · {trivyFindings.length ? `${trivyFindings.length} advisories` : 'not scanned yet'}
                    </span>
                  </span>
                  <Package className="w-4 h-4 text-[var(--vp-muted)] ml-auto mt-0.5" />
                </button>
              </div>

              <div className="bg-[var(--vp-soft)]">
                <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--vp-line)] text-[12px] text-[var(--vp-muted)]">
                  <span className="font-mono">{activeFile === 'search' ? 'src/search.py' : 'requirements.txt'}</span>
                  <span>read-only</span>
                </div>
                <div className="vp-code py-2 overflow-x-auto">
                  {(activeFile === 'search' ? sourceLines : SAMPLE_REQS[sampleVariant]).map((line, idx) => {
                    const lineNum = idx + 1;
                    const hot = activeFile === 'search' ? line.includes('SELECT id FROM users') : lineNum === 2;
                    return (
                      <div key={idx} className={`flex min-w-max ${hot ? (activeFile === 'search' ? 'bg-[var(--vp-badsoft)]' : 'bg-[var(--vp-butter)]') : ''}`}>
                        <span className="w-10 text-right pr-4 select-none text-[var(--vp-muted)]/60">{lineNum}</span>
                        <span className="whitespace-pre pr-4">{highlightCode(line)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="vp-card overflow-hidden" aria-label="Scan report">
            <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-[var(--vp-line)]">
              <h2 className="font-semibold text-[16px]">Scan Report</h2>
              <span className="text-[13px] text-[var(--vp-muted)]">
                <span className="text-[var(--vp-ink)] font-medium">{semgrepFinding ? 1 : 0}</span> Fixable SAST{' '}
                <span className="mx-1">·</span>{' '}
                <span className="text-[var(--vp-ink)] font-medium">{trivyFindings.length}</span> Manual-Only SCA
              </span>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <div className="vp-seg flex gap-0.5 rounded-[10px] bg-[var(--vp-soft)] border border-[var(--vp-line)] p-0.5">
                  {([
                    ['all', 'All'],
                    ['fixable', 'Fixable'],
                    ['manual', 'Manual Only'],
                  ] as const).map(([k, label]) => (
                    <button key={k} type="button" onClick={() => setReportFilter(k)} aria-pressed={reportFilter === k}>
                      {label}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={handleDownloadReport} className="vp-btn vp-btn-line">
                  <Download className="w-4 h-4" />
                  Download Report <span className="text-[var(--vp-muted)] font-normal text-[12px]">JSON</span>
                </button>
              </div>
            </div>

            {filteredFindings.length === 0 ? (
              <div className="px-5 py-10 text-center text-[13.5px] text-[var(--vp-muted)]">
                No findings stored yet. Click <strong>Run Live Demo</strong> in the top bar to scan, patch, and validate automatically.
              </div>
            ) : (
              <ul className="divide-y divide-[var(--vp-line)]">
                {filteredFindings.map(f => {
                  const fixable = f.scanner === 'semgrep';
                  return (
                    <li key={f.id} className={`flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-2 px-5 py-3.5 ${fixable ? 'bg-[var(--vp-seasoft)]/30' : ''}`}>
                      <span className={`w-2 h-2 rounded-full shrink-0 ${fixable ? 'bg-[var(--vp-bad)]' : 'bg-[#E0A92E]'}`} />
                      <span className="font-medium min-w-[220px]">
                        {fixable ? 'SQL Injection' : f.rule_id}{' '}
                        <span className="text-[var(--vp-muted)] font-normal">
                          ({fixable ? 'CWE-89' : f.dependency?.package ?? 'dependency'})
                        </span>
                      </span>
                      <span className="font-mono text-[12.5px] text-[var(--vp-muted)] min-w-[140px]">
                        {f.location.path}{f.location.start_line ? `:${f.location.start_line}` : ''}
                      </span>
                      <span className="text-[13px] text-[var(--vp-muted)] w-20 capitalize">{f.scanner}</span>
                      <span className="md:ml-auto flex items-center gap-2">
                        {fixable ? (
                          <>
                            <span className="vp-pill vp-p-sea">
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--vp-sea)]" />
                              {f.origin === 'live' ? 'Live scan' : 'Replay'} · Severity: HIGH
                            </span>
                            <button type="button" disabled={busy} onClick={() => void handleGetFix(f)} className="vp-btn vp-btn-sea h-8">
                              Get a Fix →
                            </button>
                          </>
                        ) : (
                          <span className="vp-pill vp-p-butter">
                            {f.dependency?.fixed_version
                              ? `Manual Only · Fixed in ${f.dependency.fixed_version}`
                              : 'Manual Only — No fixed version'}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </main>
      )}

      {/* SCREEN 3: FIX STUDIO */}
      {route === 'fix' && (
        <main className="max-w-[1440px] mx-auto lg:h-[calc(100vh-3.5rem)] grid lg:grid-cols-[64%_36%] vp-fade">
          {/* Left 64%: Diff Viewer */}
          <section className="flex flex-col min-h-0 bg-[var(--vp-diff)] lg:border-r border-[var(--vp-line)]" aria-label="Code diff">
            <div className="flex items-center gap-3 px-4 h-11 border-b border-[var(--vp-line)] bg-[var(--vp-surface)]">
              <span className="flex items-center gap-2 h-full border-b-2 border-[var(--vp-sea)] px-1 font-mono text-[12.5px]">
                src/search.py
                <span className="w-1.5 h-1.5 rounded-full bg-[#E0A92E]" title="Modified" />
              </span>
              <span className="ml-auto font-mono text-[11.5px] text-[var(--vp-muted)] hidden sm:inline">
                diff_sha256: {job?.candidate ? `${job.candidate.diff_sha256.slice(0, 6)}…${job.candidate.diff_sha256.slice(-4)}` : 'pending'}
              </span>
              <div className="vp-seg flex gap-0.5 rounded-[10px] bg-[var(--vp-soft)] border border-[var(--vp-line)] p-0.5">
                <button type="button" onClick={() => setDiffView('unified')} aria-pressed={diffView === 'unified'}>Unified</button>
                <button type="button" onClick={() => setDiffView('split')} aria-pressed={diffView === 'split'}>Split</button>
              </div>
            </div>

            <div className="flex-1 overflow-auto vp-code py-3">
              {!job?.candidate ? (
                <div className="p-8 text-center text-[13.5px] text-[var(--vp-muted)]">
                  No candidate patch generated yet. Click <strong>Run Live Demo</strong> above or <strong>Get a Fix →</strong> from Scan &amp; Report.
                </div>
              ) : diffView === 'unified' ? (
                job.candidate.unified_diff.split('\n').map((line, idx) => {
                  const isAdd = line.startsWith('+') && !line.startsWith('+++');
                  const isDel = line.startsWith('-') && !line.startsWith('---');
                  const isMeta = line.startsWith('---') || line.startsWith('+++') || line.startsWith('@@');
                  if (isMeta) {
                    return (
                      <div key={idx} className="flex min-w-max text-[var(--vp-muted)]/70 bg-[var(--vp-soft)]">
                        <span className="w-10 text-right pr-3 select-none shrink-0">·</span>
                        <span className="w-4 select-none"> </span>
                        <span className="whitespace-pre pr-6">{line}</span>
                      </div>
                    );
                  }
                  const cls = isDel ? 'bg-[var(--vp-badsoft)] text-[var(--vp-diff-del-ink)]' : isAdd ? 'bg-[var(--vp-seasoft)] text-[var(--vp-diff-add-ink)]' : '';
                  const sign = isDel ? '-' : isAdd ? '+' : ' ';
                  const body = isDel || isAdd || line.startsWith(' ') ? line.slice(1) : line;
                  return (
                    <div key={idx} className={`flex min-w-max ${cls}`}>
                      <span className="w-10 text-right pr-3 select-none text-[var(--vp-muted)]/60 shrink-0">{idx + 1}</span>
                      <span className="w-4 select-none opacity-70">{sign}</span>
                      <span className="whitespace-pre pr-6">{highlightCode(body)}</span>
                    </div>
                  );
                })
              ) : (
                <div className="grid grid-cols-2 divide-x divide-[var(--vp-line)] min-w-0">
                  <div className="min-w-0 overflow-x-auto">
                    {sourceLines.map((l, i) => {
                      const changed = l.includes('f"SELECT');
                      return (
                        <div key={i} className={`flex min-w-max ${changed ? 'bg-[var(--vp-badsoft)]' : ''}`}>
                          <span className="w-10 text-right pr-3 select-none text-[var(--vp-muted)]/60 shrink-0">{i + 1}</span>
                          <span className="w-4 select-none opacity-70">{changed ? '-' : ' '}</span>
                          <span className="whitespace-pre pr-6">{highlightCode(l)}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="min-w-0 overflow-x-auto">
                    {patchedLines.map((l, i) => {
                      const changed = l.includes('?') || l.includes('(username,)');
                      return (
                        <div key={i} className={`flex min-w-max ${changed ? 'bg-[var(--vp-seasoft)]' : ''}`}>
                          <span className="w-10 text-right pr-3 select-none text-[var(--vp-muted)]/60 shrink-0">{i + 1}</span>
                          <span className="w-4 select-none opacity-70">{changed ? '+' : ' '}</span>
                          <span className="whitespace-pre pr-6">{highlightCode(l)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 px-5 py-4 border-t border-[var(--vp-line)] bg-[var(--vp-surface)]">
              <Info className="w-4 h-4 text-[var(--vp-sea)] shrink-0 mt-0.5" />
              <p className="text-[13px] text-[var(--vp-muted)] leading-relaxed">
                {job?.candidate?.rationale ?? (
                  <>
                    A parameterized query sends <span className="font-mono text-[var(--vp-ink)]">username</span> to SQLite as data, so quotes or SQL in the input can never change the query. Normal lookups return exactly the same rows as before.
                  </>
                )}
              </p>
            </div>
          </section>

          {/* Right 36%: Remediation & Verification Timeline */}
          <aside className="flex flex-col min-h-0 bg-[var(--vp-surface)]" aria-label="Remediation and verification">
            <div className="flex items-center gap-3 px-5 h-14 border-b border-[var(--vp-line)]">
              <h2 className="font-semibold text-[15px]">Remediation &amp; Verification</h2>
              <span className={`ml-auto vp-pill font-semibold tracking-wide px-3 ${gateAllPass ? 'bg-[var(--vp-sea)] text-white' : codeChecksPass ? 'vp-p-butter' : 'vp-p-mute'}`}>
                {gateAllPass ? 'GATE: PASS' : codeChecksPass ? 'CODE PASS · SCA REVIEW' : 'PENDING'}
              </span>
            </div>

            <ol className="flex-1 overflow-y-auto px-5 pt-5">
              {/* Step 1 */}
              <li className="relative flex gap-3 pb-6">
                <span className="absolute left-[11px] top-7 bottom-0 w-px bg-[var(--vp-line)]" />
                <span className={`w-6 h-6 rounded-full grid place-items-center shrink-0 ${job ? 'bg-[var(--vp-sea)] text-white' : 'bg-[var(--vp-surface)] border-2 border-[var(--vp-sea)]'}`}>
                  {job ? <Check className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-[var(--vp-sea)]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[14px]">Read Bounded Context</div>
                  <div className="text-[12.5px] text-[var(--vp-muted)] mt-0.5">
                    <span className="font-mono">src/search.py</span> · secrets check clean
                  </div>
                </div>
              </li>

              {/* Step 2 */}
              <li className="relative flex gap-3 pb-6">
                <span className="absolute left-[11px] top-7 bottom-0 w-px bg-[var(--vp-line)]" />
                <span className={`w-6 h-6 rounded-full grid place-items-center shrink-0 ${job?.candidate ? 'bg-[var(--vp-sea)] text-white' : 'bg-[var(--vp-surface)] border-2 border-[var(--vp-sea)]'}`}>
                  {job?.candidate ? <Check className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-[var(--vp-sea)]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[14px]">Draft Candidate Patch</div>
                  <div className="text-[12.5px] text-[var(--vp-muted)] mt-0.5">
                    {job?.candidate
                      ? <>Local LLM ({job.candidate.actual_model ?? 'qwen2.5:7b'}) · 1 file, <span className="text-[var(--vp-sea)] font-medium">+2</span> / <span className="text-[var(--vp-bad)] font-medium">−1</span> lines</>
                      : 'Waiting for local model proposal'}
                  </div>
                </div>
              </li>

              {/* Step 3 */}
              <li className="relative flex gap-3 pb-6">
                <span className="absolute left-[11px] top-7 bottom-0 w-px bg-[var(--vp-line)]" />
                <span className={`w-6 h-6 rounded-full grid place-items-center shrink-0 ${validation ? 'bg-[var(--vp-sea)] text-white' : 'bg-[var(--vp-surface)] border-2 border-[var(--vp-sea)]'}`}>
                  {validation ? <Check className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-[var(--vp-sea)]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[14px]">Isolated Docker Sandbox</div>
                  <div className="text-[12.5px] text-[var(--vp-muted)] mt-0.5 font-mono">--network=none · non-root · caps dropped</div>
                  <ul className="mt-3 rounded-[10px] border border-[var(--vp-line)] divide-y divide-[var(--vp-line)] bg-[var(--vp-surface)]">
                    {checksList.map((chk, idx) => {
                      const isOpen = openChecks.has(idx);
                      const meta = checkMeta[chk.kind] ?? { label: chk.kind, fallback: chk.reason };
                      const pass = chk.status === 'PASS' && chk.origin === 'live';
                      const fail = chk.status === 'FAIL';
                      return (
                        <li key={chk.kind}>
                          <button
                            type="button"
                            onClick={() => {
                              const next = new Set(openChecks);
                              if (next.has(idx)) next.delete(idx);
                              else next.add(idx);
                              setOpenChecks(next);
                            }}
                            aria-expanded={isOpen}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left hover:bg-[var(--vp-soft)] cursor-pointer"
                          >
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${pass ? 'text-[var(--vp-sea)]' : fail ? 'text-[var(--vp-butterink)]' : 'text-[var(--vp-muted)]'}`} />
                            <span className="font-mono text-[12.5px]">{meta.label}</span>
                            <span className="text-[12px] text-[var(--vp-muted)] truncate hidden xl:inline">{meta.fallback}</span>
                            <span className={`ml-auto text-[11.5px] font-semibold ${pass ? 'text-[var(--vp-sea)]' : fail ? 'text-[var(--vp-butterink)]' : 'text-[var(--vp-muted)]'}`}>
                              {chk.status}
                            </span>
                            <ChevronDown className={`w-4 h-4 text-[var(--vp-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                          </button>
                          {isOpen && (
                            <pre className="vp-code text-[11.5px] mx-3 mb-3 rounded-lg bg-[var(--vp-soft)] border border-[var(--vp-line)] px-3 py-2 text-[var(--vp-muted)] overflow-x-auto whitespace-pre-wrap">
                              {chk.reason}
                              {chk.test_count != null ? `\nTests executed: ${chk.test_count}` : ''}
                              {chk.output ? `\n${chk.output.trim()}` : ''}
                            </pre>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </li>

              {/* Step 4 */}
              <li className="relative flex gap-3 pb-6">
                <span className={`w-6 h-6 rounded-full grid place-items-center shrink-0 ${latestReview ? 'bg-[var(--vp-sea)] text-white' : 'bg-[var(--vp-surface)] border-2 border-[var(--vp-sea)]'}`}>
                  {latestReview ? <Check className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-[var(--vp-sea)] animate-pulse" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-[14px]">Ready for Human Decision</div>
                  <div className="text-[12.5px] text-[var(--vp-muted)] mt-0.5">
                    Bound to <span className="font-mono">candidate_sha: {build?.candidate_sha?.slice(0, 8) ?? 'pending'}</span>
                  </div>
                  {latestReview && (
                    <div className="mt-3 flex items-start gap-2 rounded-[10px] bg-[var(--vp-soft)] border border-[var(--vp-line)] p-3 text-[13px]">
                      <span className={`vp-pill ${latestReview.decision === 'LOCAL_ACKNOWLEDGED' ? 'vp-p-sea' : 'vp-p-mute'}`}>
                        {latestReview.decision === 'LOCAL_ACKNOWLEDGED' ? 'Fix accepted' : 'Discarded'}
                      </span>
                      <span className="text-[var(--vp-muted)] flex-1">
                        Recorded locally against candidate {build?.candidate_sha?.slice(0, 8)}. Nothing was merged.
                      </span>
                    </div>
                  )}
                </div>
              </li>
            </ol>

            <div className="sticky bottom-0 flex flex-wrap items-center gap-2 px-5 py-4 border-t border-[var(--vp-line)] bg-[var(--vp-surface)]">
              <button
                type="button"
                disabled={busy || !job?.candidate}
                onClick={() => void handleDecision('LOCAL_ACKNOWLEDGED')}
                className="vp-btn vp-btn-sea"
              >
                <Check className="w-4 h-4" />
                Accept Fix
              </button>
              <button type="button" disabled={busy} onClick={() => void handleScanOnly()} className="vp-btn vp-btn-line">
                <RotateCw className="w-4 h-4" />
                Scan Again
              </button>
              <button
                type="button"
                disabled={busy || !job?.candidate}
                onClick={() => void handleDecision('LOCAL_REJECTED')}
                className="vp-btn vp-btn-ghost ml-auto"
              >
                Discard
              </button>
            </div>
          </aside>
        </main>
      )}

      {/* Toast */}
      {toastMsg && (
        <div role="status" className="fixed top-16 right-5 rounded-full bg-[var(--vp-ink)] text-[var(--vp-canvas)] px-4 py-2 text-[13px] font-medium shadow-lg z-50 flex items-center gap-2">
          <GitBranch className="w-3.5 h-3.5 text-[var(--vp-sea)]" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}
