import assert from 'node:assert/strict';
import test from 'node:test';
import { getPublicSnapshot, parsePublicSnapshot } from '../src/api/publicDemo.ts';

function snapshot() {
  return {
    sample: { name: 'Controlled sample', base_revision: 'base123', private_path: '/private' },
    findings: [{
      title: 'SQL injection', scanner: 'semgrep', severity: 'HIGH', location: 'src/search.py:8',
      origin: 'live', coverage: 'complete', base_revision: 'base123', tool_version: '1.0',
      rules_or_db_version: 'rules1', raw_log: 'secret log',
    }],
    proposal: { status: 'PENDING', origin: 'model', candidate_revision: 'candidate123', prompt: 'private prompt' },
    checks: [{ kind: 'tests', status: 'PASS', origin: 'live', candidate_revision: 'candidate123', log: 'private log' }],
    operator_email: 'operator@example.test',
  };
}

test('public projection retains evidence fields and drops private extras', () => {
  const result = parsePublicSnapshot(snapshot());
  assert.equal(result.findings[0].origin, 'live');
  assert.equal(result.checks[0].status, 'PASS');
  assert.equal(result.proposal?.candidate_revision, 'candidate123');
  assert.doesNotMatch(JSON.stringify(result), /secret log|private log|private prompt|operator@example|\/private/);
});

test('a replayed or mismatched check cannot be represented as a live pass', () => {
  const replay = snapshot();
  replay.checks[0].origin = 'replay';
  assert.throws(() => parsePublicSnapshot(replay), /passing check/i);
  const stale = snapshot();
  stale.checks[0].candidate_revision = 'different-candidate';
  assert.throws(() => parsePublicSnapshot(stale), /passing check/i);
  const unknown = snapshot();
  unknown.checks[0].origin = null as unknown as string;
  assert.throws(() => parsePublicSnapshot(unknown), /passing check/i);
});

test('incomplete and malformed responses fail instead of appearing clean', () => {
  const missing = snapshot();
  delete (missing.findings[0] as Partial<typeof missing.findings[0]>).coverage;
  assert.throws(() => parsePublicSnapshot(missing), /invalid finding/i);
  const invalid = snapshot();
  invalid.checks[0].status = 'SUCCESS';
  assert.throws(() => parsePublicSnapshot(invalid), /invalid check/i);
  assert.throws(() => parsePublicSnapshot({ sample: null, findings: [], checks: [] }), /incomplete/i);
});

test('public data is requested with a same-origin anonymous GET only', async () => {
  const originalFetch = globalThis.fetch;
  const requests: { input: string; init: RequestInit | undefined }[] = [];
  globalThis.fetch = async (input, init) => {
    requests.push({ input: String(input), init });
    return new Response(JSON.stringify(snapshot()), { status: 200 });
  };
  try {
    const result = await getPublicSnapshot();
    assert.equal(result.sample.name, 'Controlled sample');
    assert.equal(requests.length, 1);
    assert.equal(requests[0].input, '/api/public/demo');
    assert.equal(requests[0].init?.method, 'GET');
    assert.equal(requests[0].init?.credentials, 'omit');
    assert.equal(requests[0].init?.body, undefined);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('an unavailable public endpoint is reported as unavailable', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('private error detail', { status: 503 });
  try {
    await assert.rejects(getPublicSnapshot(), /temporarily unavailable/i);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
