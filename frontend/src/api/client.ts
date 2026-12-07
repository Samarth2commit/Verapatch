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
