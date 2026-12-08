const API_URL = 'http://127.0.0.1:8000/api';

type Project = {
  id: string;
  name: string;
  mode: string;
  base_sha: string;
};

export type Overview = {
  mode: string;
  project: Project | null;
  counts: { open_findings: number } | null;
  message: string;
};

export type Finding = {
  id: string;
  scan_id?: string;
  scanner: 'semgrep' | 'trivy';
  origin: 'live' | 'replay';
  severity: string;
  rule_id: string;
  description: string;
  base_sha: string;
  location: { path: string; start_line: number | null };
  dependency: { package: string; installed_version: string; fixed_version: string | null } | null;
};

export type ScanRun = {
  id: string;
  scanner: 'semgrep' | 'trivy';
  origin: 'live' | 'replay';
  status: string;
  coverage: string;
  report: unknown;
};

export type Job = {
  id: string;
  finding_id: string;
  state: string;
  version: number;
  base_sha: string;
  context: { digest: string; files: { path: string; content: string; sha256: string }[] };
  candidate: { id: string; origin: string; summary: string; rationale: string; limitations: string[]; unified_diff: string; diff_sha256: string; actual_model?: string | null } | null;
  attemptCount: number;
};

export type Preview = {
  id: string;
  label: string;
  notice: string;
  candidate_sha: string | null;
  diff_sha256: string;
  checks: CheckEvidence[];
  reviews: { id: string; decision: string; comment: string; created_at: string }[];
};

export type CandidateBuild = { candidate_sha: string; base_sha: string; notice: string };

export type CheckEvidence = {
  kind: string;
  status: string;
  reason: string;
  origin: string | null;
  candidate_sha?: string;
  image?: string;
  test_count?: number | null;
  output?: string;
};

export type Validation = {
  id: string;
  job_id: string;
  diff_digest: string;
  candidate_sha: string;
  status: string;
  started_at: string;
  ended_at: string | null;
  checks: CheckEvidence[];
};

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

async function sessionToken(): Promise<string> {
  const response = await fetch(`${API_URL}/session`);
  if (!response.ok) throw new Error('Could not start a local session.');
  const body: unknown = await response.json();
  if (!record(body) || typeof body.csrf_token !== 'string') throw new Error('The local session was invalid.');
  return body.csrf_token;
}

async function action(path: string, key: string, body?: object): Promise<unknown> {
  const token = await sessionToken();
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': token, 'Idempotency-Key': key },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(record(result) && typeof result.detail === 'string' ? result.detail : 'The local action failed.');
  }
  return result;
}

function parseJob(value: unknown): Job {
  if (!record(value) || !record(value.context) || !Array.isArray(value.context.files) ||
    typeof value.id !== 'string' || typeof value.finding_id !== 'string' ||
    typeof value.state !== 'string' || typeof value.version !== 'number' ||
    typeof value.base_sha !== 'string' || typeof value.context.digest !== 'string') {
    throw new Error('The job response was invalid.');
  }
  const files = value.context.files.map((file: unknown) => {
    if (!record(file) || typeof file.path !== 'string' || typeof file.content !== 'string' || typeof file.sha256 !== 'string') {
      throw new Error('The context response was invalid.');
    }
    return { path: file.path, content: file.content, sha256: file.sha256 };
  });
  let candidate: Job['candidate'] = null;
  if (value.candidate !== null) {
    const item = value.candidate;
    if (!record(item) || typeof item.id !== 'string' || typeof item.origin !== 'string' || typeof item.summary !== 'string' ||
      typeof item.rationale !== 'string' || typeof item.unified_diff !== 'string' ||
      typeof item.diff_sha256 !== 'string' || !Array.isArray(item.limitations) ||
      !item.limitations.every((entry: unknown) => typeof entry === 'string')) {
      throw new Error('The proposal response was invalid.');
    }
    candidate = {
      id: item.id, origin: item.origin, summary: item.summary, rationale: item.rationale,
      unified_diff: item.unified_diff, diff_sha256: item.diff_sha256, limitations: item.limitations,
      actual_model: typeof item.actual_model === 'string' ? item.actual_model : null,
    };
  }
  return {
    id: value.id, finding_id: value.finding_id, state: value.state, version: value.version,
    base_sha: value.base_sha, context: { digest: value.context.digest, files }, candidate,
    attemptCount: Math.max(Array.isArray(value.history) ? value.history.length : 0, candidate ? 1 : 0),
  };
}

async function getJob(id: string): Promise<Job> {
  const response = await fetch(`${API_URL}/jobs/${encodeURIComponent(id)}`);
  if (!response.ok) throw new Error('Could not load the remediation job.');
  return parseJob(await response.json());
}

export async function prepareContext(finding: Finding): Promise<Job> {
  const result = await action(`/findings/${encodeURIComponent(finding.id)}/jobs`, `job-${finding.id}`);
  if (!record(result) || typeof result.job_id !== 'string') throw new Error('The job response was invalid.');
  return getJob(result.job_id);
}

export async function generateProposal(job: Job, mode: 'local' | 'replay'): Promise<Job> {
  return parseJob(await action(`/jobs/${encodeURIComponent(job.id)}/actions/generate`, `proposal-${job.id}-${job.version}-${mode}`, {
    mode, expected_version: job.version, context_digest: job.context.digest,
  }));
}

function parseCheck(item: unknown): CheckEvidence {
  if (!record(item) || typeof item.kind !== 'string' || typeof item.status !== 'string' ||
    typeof item.reason !== 'string' || (item.origin !== null && typeof item.origin !== 'string') ||
    (item.candidate_sha !== undefined && typeof item.candidate_sha !== 'string') ||
    (item.image !== undefined && typeof item.image !== 'string') ||
    (item.output !== undefined && typeof item.output !== 'string') ||
    (item.test_count !== undefined && item.test_count !== null &&
      (typeof item.test_count !== 'number' || !Number.isSafeInteger(item.test_count) || item.test_count < 0))) {
    throw new Error('The check evidence was invalid.');
  }
  return {
    kind: item.kind, status: item.status, reason: item.reason, origin: item.origin,
    candidate_sha: item.candidate_sha, image: item.image, test_count: item.test_count, output: item.output,
  };
}

function parseValidation(value: unknown): Validation {
  if (!record(value) || typeof value.id !== 'string' || typeof value.job_id !== 'string' ||
    typeof value.diff_digest !== 'string' || typeof value.candidate_sha !== 'string' ||
    typeof value.status !== 'string' || typeof value.started_at !== 'string' ||
    (value.ended_at !== null && typeof value.ended_at !== 'string') || !Array.isArray(value.checks)) {
    throw new Error('The validation response was invalid.');
  }
  return {
    id: value.id, job_id: value.job_id, diff_digest: value.diff_digest,
    candidate_sha: value.candidate_sha, status: value.status,
    started_at: value.started_at, ended_at: value.ended_at,
    checks: value.checks.map(parseCheck),
  };
}

function parsePreview(value: unknown): Preview {
  if (!record(value) || typeof value.id !== 'string' || typeof value.label !== 'string' ||
    typeof value.notice !== 'string' || (value.candidate_sha !== null && typeof value.candidate_sha !== 'string') ||
    typeof value.diff_sha256 !== 'string' ||
    !Array.isArray(value.checks) || !Array.isArray(value.reviews)) {
    throw new Error('The preview response was invalid.');
  }
  const checks = value.checks.map(parseCheck);
  const reviews = value.reviews.map((item: unknown) => {
    if (!record(item) || typeof item.id !== 'string' || typeof item.decision !== 'string' ||
      typeof item.comment !== 'string' || typeof item.created_at !== 'string') {
      throw new Error('The local review response was invalid.');
    }
    return { id: item.id, decision: item.decision, comment: item.comment, created_at: item.created_at };
  });
  return { id: value.id, label: value.label, notice: value.notice, candidate_sha: value.candidate_sha, diff_sha256: value.diff_sha256, checks, reviews };
}

function parseCandidate(value: unknown): CandidateBuild {
  if (!record(value) || typeof value.candidate_sha !== 'string' || typeof value.base_sha !== 'string' || typeof value.notice !== 'string') {
    throw new Error('The candidate response was invalid.');
  }
  return { candidate_sha: value.candidate_sha, base_sha: value.base_sha, notice: value.notice };
}

export async function getCandidate(job: Job): Promise<CandidateBuild | null> {
  const response = await fetch(`${API_URL}/jobs/${encodeURIComponent(job.id)}/candidate`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Could not load the prepared candidate.');
  return parseCandidate(await response.json());
}

export async function prepareCandidate(job: Job): Promise<CandidateBuild> {
  if (!job.candidate) throw new Error('A proposal is required before preparation.');
  return parseCandidate(await action(`/jobs/${encodeURIComponent(job.id)}/actions/prepare-candidate`,
    `candidate-${job.id}-${job.version}-${job.candidate.diff_sha256}`, {
    expected_version: job.version, candidate_id: job.candidate.id, diff_digest: job.candidate.diff_sha256,
  }));
}

export async function getValidation(job: Job): Promise<Validation | null> {
  const response = await fetch(`${API_URL}/jobs/${encodeURIComponent(job.id)}/validation`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Could not load validation evidence.');
  return parseValidation(await response.json());
}

export async function runValidation(job: Job, build: CandidateBuild): Promise<Validation> {
  if (!job.candidate) throw new Error('A proposal is required before validation.');
  return parseValidation(await action(`/jobs/${encodeURIComponent(job.id)}/actions/validate`, crypto.randomUUID(), {
    expected_version: job.version, diff_digest: job.candidate.diff_sha256, candidate_sha: build.candidate_sha,
  }));
}

export async function getPreview(job: Job): Promise<Preview | null> {
  const response = await fetch(`${API_URL}/jobs/${encodeURIComponent(job.id)}/pr-preview`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Could not load the local preview.');
  return parsePreview(await response.json());
}

export async function createPreview(job: Job): Promise<Preview> {
  if (!job.candidate) throw new Error('A proposal is required before preview.');
  return parsePreview(await action(`/jobs/${encodeURIComponent(job.id)}/pr-preview`,
    `preview-${job.id}-${job.version}-${job.candidate.diff_sha256}`, {
    expected_version: job.version, diff_digest: job.candidate.diff_sha256,
  }));
}

export async function recordLocalReview(job: Job, preview: Preview, decision: string, comment: string): Promise<Preview> {
  if (!job.candidate) throw new Error('A proposal is required before review.');
  return parsePreview(await action(`/jobs/${encodeURIComponent(job.id)}/preview-review`, crypto.randomUUID(), {
    expected_version: job.version, diff_digest: job.candidate.diff_sha256,
    preview_id: preview.id, decision, comment,
  }));
}

export async function getOverview(signal?: AbortSignal): Promise<Overview> {
  const response = await fetch(`${API_URL}/overview`, { signal });
  if (!response.ok) throw new Error('The local API could not load the overview.');
  const value: unknown = await response.json();
  if (!record(value) || typeof value.mode !== 'string' || typeof value.message !== 'string') {
    throw new Error('The local API returned an unexpected response.');
  }
  if (value.project === null && value.counts === null) {
    return { mode: value.mode, project: null, counts: null, message: value.message };
  }
  const project = value.project;
  const counts = value.counts;
  if (
    !record(project) || !record(counts) ||
    typeof project.id !== 'string' || typeof project.name !== 'string' ||
    typeof project.mode !== 'string' || typeof project.base_sha !== 'string' ||
    typeof counts.open_findings !== 'number' || !Number.isSafeInteger(counts.open_findings) ||
    counts.open_findings < 0
  ) {
    throw new Error('The local API returned an unexpected project or finding count.');
  }
  return {
    mode: value.mode,
    project: { id: project.id, name: project.name, mode: project.mode, base_sha: project.base_sha },
    counts: { open_findings: counts.open_findings },
    message: value.message,
  };
}

export async function refreshSample(): Promise<void> {
  const token = await sessionToken();
  const response = await fetch(`${API_URL}/project/refresh`, {
    method: 'POST',
    headers: { 'X-CSRF-Token': token },
  });
  if (!response.ok) {
    const detail: unknown = await response.json().catch(() => null);
    throw new Error(record(detail) && typeof detail.detail === 'string'
      ? detail.detail
      : 'Could not refresh the sample.');
  }
}

export async function getFindings(signal?: AbortSignal): Promise<Finding[]> {
  const response = await fetch(`${API_URL}/findings`, { signal });
  if (!response.ok) throw new Error('Could not load findings. Check that the sample and latest backend are running.');
  const body: unknown = await response.json();
  if (!record(body) || !Array.isArray(body.findings)) throw new Error('The findings response was invalid.');
  return body.findings.map((item: unknown): Finding => {
    if (
      !record(item) || !record(item.location) ||
      typeof item.id !== 'string' || (item.scanner !== 'semgrep' && item.scanner !== 'trivy') ||
      (item.origin !== 'live' && item.origin !== 'replay') || typeof item.severity !== 'string' ||
      typeof item.rule_id !== 'string' || typeof item.description !== 'string' ||
      typeof item.base_sha !== 'string' || typeof item.location.path !== 'string' ||
      (item.location.start_line !== null && typeof item.location.start_line !== 'number')
    ) throw new Error('A finding response was invalid.');
    let dependency: Finding['dependency'] = null;
    if (item.dependency !== null) {
      if (
        !record(item.dependency) || typeof item.dependency.package !== 'string' ||
        typeof item.dependency.installed_version !== 'string' ||
        (item.dependency.fixed_version !== null && typeof item.dependency.fixed_version !== 'string')
      ) throw new Error('A dependency finding response was invalid.');
      dependency = {
        package: item.dependency.package,
        installed_version: item.dependency.installed_version,
        fixed_version: item.dependency.fixed_version,
      };
    }
    return {
      id: item.id,
      scan_id: typeof item.scan_id === 'string' ? item.scan_id : undefined,
      scanner: item.scanner, origin: item.origin, severity: item.severity,
      rule_id: item.rule_id, description: item.description, base_sha: item.base_sha,
      location: { path: item.location.path, start_line: item.location.start_line }, dependency,
    };
  });
}

export async function getScans(signal?: AbortSignal): Promise<ScanRun[]> {
  const response = await fetch(`${API_URL}/scans`, { signal });
  if (!response.ok) throw new Error('Could not load scan reports.');
  const body: unknown = await response.json();
  if (!record(body) || !Array.isArray(body.scans)) throw new Error('The scan reports response was invalid.');
  return body.scans.map((item: unknown): ScanRun => {
    if (
      !record(item) || typeof item.id !== 'string' ||
      (item.scanner !== 'semgrep' && item.scanner !== 'trivy') ||
      (item.origin !== 'live' && item.origin !== 'replay') ||
      typeof item.status !== 'string' || typeof item.coverage !== 'string'
    ) throw new Error('A scan report response was invalid.');
    return { id: item.id, scanner: item.scanner, origin: item.origin, status: item.status, coverage: item.coverage, report: item.report };
  });
}

export async function replayExamples(): Promise<void> {
  await action('/projects/controlled-sample/scans', crypto.randomUUID(), { mode: 'replay', scanners: ['semgrep', 'trivy'] });
}

export async function runLiveScan(): Promise<void> {
  await action('/projects/controlled-sample/scans', crypto.randomUUID(), { mode: 'live', scanners: ['semgrep', 'trivy'] });
}

export async function resetDemo(sample: 'legacy' | 'clean-deps' = 'legacy'): Promise<void> {
  await action('/demo/reset', crypto.randomUUID(), { sample });
}
