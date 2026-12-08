/** Read-only, same-origin contract for the public sample view. */
export type PublicStatus =
  | 'PENDING' | 'RUNNING' | 'PASS' | 'PASSED' | 'FAIL' | 'FAILED'
  | 'UNAVAILABLE' | 'STALE' | 'REPLAYED' | 'INTERRUPTED' | 'BLOCKED'
  | 'INCONCLUSIVE' | 'SKIPPED';

type Origin = 'live' | 'replay';

export type PublicFinding = {
  title: string;
  scanner: 'semgrep' | 'trivy';
  severity: string;
  location: string | null;
  origin: Origin;
  coverage: string;
  base_revision: string;
  tool_version: string | null;
  rules_or_db_version: string | null;
};

export type PublicSnapshot = {
  sample: { name: string; base_revision: string };
  coverage?: string | null;
  scanned_at?: string | null;
  worker_snapshot?: string | null;
  findings: PublicFinding[];
  proposal: { status: PublicStatus; origin: 'model' | 'replay' | null; candidate_revision: string | null } | null;
  checks: { kind: 'build' | 'tests' | 'semgrep' | 'trivy'; status: PublicStatus; origin: Origin | null; candidate_revision: string | null }[];
};

const statuses = new Set<PublicStatus>([
  'PENDING', 'RUNNING', 'PASS', 'PASSED', 'FAIL', 'FAILED', 'UNAVAILABLE',
  'STALE', 'REPLAYED', 'INTERRUPTED', 'BLOCKED', 'INCONCLUSIVE', 'SKIPPED',
]);
const checkKinds = new Set(['build', 'tests', 'semgrep', 'trivy']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 300;
}

function isOptionalText(value: unknown): value is string | null {
  return value === null || isText(value);
}

function isStatus(value: unknown): value is PublicStatus {
  return typeof value === 'string' && statuses.has(value as PublicStatus);
}

function isOrigin(value: unknown): value is Origin {
  return value === 'live' || value === 'replay';
}

/** Copy only public fields; malformed or incomplete evidence is not a clean result. */
export function parsePublicSnapshot(value: unknown): PublicSnapshot {
  if (!isRecord(value) || !isRecord(value.sample) || !isText(value.sample.name) ||
      !isText(value.sample.base_revision) || !Array.isArray(value.findings) || value.findings.length > 100 ||
      !Array.isArray(value.checks) || value.checks.length > 20) {
    throw new Error('The public demo returned incomplete evidence.');
  }

  const findings = value.findings.map((item: unknown): PublicFinding => {
    if (!isRecord(item) || !isText(item.title) || (item.scanner !== 'semgrep' && item.scanner !== 'trivy') ||
        !isText(item.severity) || !isOptionalText(item.location) || !isOrigin(item.origin) ||
        !isText(item.coverage) || !isText(item.base_revision) || !isOptionalText(item.tool_version) ||
        !isOptionalText(item.rules_or_db_version)) {
      throw new Error('The public demo returned an invalid finding.');
    }
    return {
      title: item.title, scanner: item.scanner, severity: item.severity, location: item.location,
      origin: item.origin, coverage: item.coverage, base_revision: item.base_revision,
      tool_version: item.tool_version, rules_or_db_version: item.rules_or_db_version,
    };
  });

  let proposal: PublicSnapshot['proposal'] = null;
  if (value.proposal !== null) {
    const item = value.proposal;
    if (!isRecord(item) || !isStatus(item.status) ||
        (item.origin !== null && item.origin !== 'model' && item.origin !== 'replay') ||
        !isOptionalText(item.candidate_revision)) {
      throw new Error('The public demo returned an invalid proposal.');
    }
    proposal = { status: item.status, origin: item.origin, candidate_revision: item.candidate_revision };
  }

  const checks = value.checks.map((item: unknown): PublicSnapshot['checks'][number] => {
    if (!isRecord(item) || typeof item.kind !== 'string' || !checkKinds.has(item.kind) ||
        !isStatus(item.status) || (item.origin !== null && !isOrigin(item.origin)) ||
        !isOptionalText(item.candidate_revision)) {
      throw new Error('The public demo returned an invalid check.');
    }
    if ((item.status === 'PASS' || item.status === 'PASSED') &&
        (item.origin !== 'live' || !item.candidate_revision ||
         !proposal?.candidate_revision || item.candidate_revision !== proposal.candidate_revision)) {
      throw new Error('A passing check did not match live candidate evidence.');
    }
    return {
      kind: item.kind as PublicSnapshot['checks'][number]['kind'], status: item.status,
      origin: item.origin, candidate_revision: item.candidate_revision,
    };
  });

  return {
    sample: { name: value.sample.name, base_revision: value.sample.base_revision },
    coverage: isOptionalText(value.coverage) ? value.coverage : null,
    scanned_at: isOptionalText(value.scanned_at) ? value.scanned_at : null,
    worker_snapshot: isOptionalText(value.worker_snapshot) ? value.worker_snapshot : null,
    findings, proposal, checks,
  };
}

export async function getPublicSnapshot(signal?: AbortSignal): Promise<PublicSnapshot> {
  const response = await fetch('/api/public/demo', { method: 'GET', signal, credentials: 'omit' });
  if (!response.ok) throw new Error('Public results are temporarily unavailable.');
  return parsePublicSnapshot(await response.json());
}
