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
  scanner: 'semgrep' | 'trivy';
  origin: 'replay';
  severity: string;
  rule_id: string;
  description: string;
  base_sha: string;
  location: { path: string; start_line: number | null };
  dependency: { package: string; installed_version: string; fixed_version: string | null } | null;
};

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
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
  const session = await fetch(`${API_URL}/session`);
  if (!session.ok) throw new Error('Could not start a local session.');
  const body: unknown = await session.json();
  if (!record(body) || typeof body.csrf_token !== 'string') {
    throw new Error('The local API returned an invalid session.');
  }
  const response = await fetch(`${API_URL}/project/refresh`, {
    method: 'POST',
    headers: { 'X-CSRF-Token': body.csrf_token },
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
      item.origin !== 'replay' || typeof item.severity !== 'string' ||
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
      id: item.id, scanner: item.scanner, origin: item.origin, severity: item.severity,
      rule_id: item.rule_id, description: item.description, base_sha: item.base_sha,
      location: { path: item.location.path, start_line: item.location.start_line }, dependency,
    };
  });
}

export async function replayExamples(): Promise<void> {
  const session = await fetch(`${API_URL}/session`);
  if (!session.ok) throw new Error('Could not start a local session.');
  const body: unknown = await session.json();
  if (!record(body) || typeof body.csrf_token !== 'string') throw new Error('The local session was invalid.');
  const response = await fetch(`${API_URL}/projects/controlled-sample/scans`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json', 'X-CSRF-Token': body.csrf_token,
      'Idempotency-Key': crypto.randomUUID(),
    },
    body: JSON.stringify({ mode: 'replay', scanners: ['semgrep', 'trivy'] }),
  });
  if (!response.ok) {
    const error: unknown = await response.json().catch(() => null);
    throw new Error(record(error) && typeof error.detail === 'string' ? error.detail : 'Could not load synthetic examples.');
  }
}
