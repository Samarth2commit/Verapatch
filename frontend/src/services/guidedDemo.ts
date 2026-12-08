import {
  createPreview, generateProposal, getCandidate, getFindings, getOverview,
  getPreview, getScans, getValidation, prepareCandidate, prepareContext,
  replayExamples, runValidation,
  type CandidateBuild, type Finding, type Job, type Overview, type Preview,
  type ScanRun, type Validation,
} from '../api/client';

export const demoStages = [
  { title: 'Repository', description: 'Select the bundled local sample.' },
  { title: 'Scanning', description: 'Load saved Semgrep and Trivy reports.' },
  { title: 'Findings', description: 'Inspect the source and dependency examples.' },
  { title: 'Patch', description: 'Review bounded context and a saved SQL fix.' },
  { title: 'Candidate', description: 'Prepare the exact diff in a disposable copy.' },
  { title: 'Validation', description: 'Request build, trusted tests and both rescans.' },
  { title: 'PR preview', description: 'Open the local preview for human review.' },
] as const;

export type DemoStageState = 'pending' | 'running' | 'done' | 'blocked' | 'error';
export type DemoSnapshot = {
  stages: DemoStageState[];
  active: number;
  overview: Overview | null;
  findings: Finding[];
  scans: ScanRun[];
  job: Job | null;
  build: CandidateBuild | null;
  validation: Validation | null;
  preview: Preview | null;
  validationError: string;
  error: string;
  completed: boolean;
};

export function emptyDemo(): DemoSnapshot {
  return {
    stages: demoStages.map(() => 'pending'), active: 0, overview: null,
    findings: [], scans: [], job: null, build: null, validation: null,
    preview: null, validationError: '', error: '', completed: false,
  };
}

/** Explicit replay rehearsal. Results always come from the local API. */
export async function runGuidedDemo(publish: (snapshot: DemoSnapshot) => void): Promise<void> {
  let snapshot = emptyDemo();
  const update = (values: Partial<DemoSnapshot>) => {
    snapshot = { ...snapshot, ...values };
    publish(snapshot);
  };
  const stage = (index: number, state: DemoStageState) => {
    const stages = [...snapshot.stages];
    stages[index] = state;
    update({ stages, active: index });
  };

  try {
    stage(0, 'running');
    const overview = await getOverview();
    if (!overview.project || overview.project.id !== 'controlled-sample') {
      throw new Error(overview.message || 'Prepare the controlled sample before running this walkthrough.');
    }
    update({ overview });
    stage(0, 'done');

    stage(1, 'running');
    await replayExamples();
    const [storedScans, storedFindings] = await Promise.all([getScans(), getFindings()]);
    const findings = storedFindings.filter(finding => finding.origin === 'replay');
    const currentReportIds = new Set(findings.map(finding => finding.scan_id));
    const scans = storedScans.filter(scan => scan.origin === 'replay' && currentReportIds.has(scan.id));
    update({ scans });
    stage(1, 'done');

    stage(2, 'running');
    const selected = findings.find(finding => finding.scanner === 'semgrep'
      && finding.rule_id === 'demo.synthetic.python.sql-injection');
    if (!selected) throw new Error('The saved SQL injection finding is missing. Inspect the replay reports in Findings.');
    update({ findings });
    stage(2, 'done');

    stage(3, 'running');
    let job = await prepareContext(selected);
    if (!job.candidate || job.candidate.origin !== 'replay') {
      job = await generateProposal(job, 'replay');
    }
    if (!job.candidate || job.candidate.origin !== 'replay') {
      throw new Error('This walkthrough requires a labeled replay proposal. Inspect the remediation job in Findings.');
    }
    update({ job });
    stage(3, 'done');

    stage(4, 'running');
    const build = await getCandidate(job) ?? await prepareCandidate(job);
    update({ build });
    stage(4, 'done');

    stage(5, 'running');
    // A missing execution boundary is an observable result, not a reason to
    // substitute a passing check or prevent inspection of the local preview.
    try {
      const requested = await runValidation(job, build);
      const validation = await getValidation(job) ?? requested;
      if (validation.id !== requested.id || validation.candidate_sha !== build.candidate_sha
          || validation.diff_digest !== job.candidate.diff_sha256) {
        throw new Error('Validation evidence does not match the current candidate.');
      }
      update({ validation });
      const allLivePassed = validation.status === 'COMPLETED'
        && ['build', 'tests', 'semgrep', 'trivy'].every(kind => validation.checks.some(check =>
          check.kind === kind && check.status === 'PASS' && check.origin === 'live'));
      stage(5, allLivePassed ? 'done' : 'blocked');
    } catch (error) {
      update({ validationError: error instanceof Error ? error.message : 'Validation evidence is unavailable.' });
      stage(5, 'blocked');
    }

    stage(6, 'running');
    const existing = await getPreview(job);
    const created = existing ?? await createPreview(job);
    // Re-read: an idempotent create response may predate the latest checks.
    const preview = await getPreview(job) ?? created;
    if (preview.diff_sha256 !== job.candidate.diff_sha256 || preview.candidate_sha !== build.candidate_sha) {
      throw new Error('The proposal or preview changed during this walkthrough. Run again to inspect the current candidate.');
    }
    update({ preview, completed: true });
    stage(6, 'done');
  } catch (error) {
    stage(snapshot.active, 'error');
    update({ error: error instanceof Error ? error.message : 'The simulation could not finish.' });
  }
}
