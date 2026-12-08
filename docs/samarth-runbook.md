# Samarth's local demo runbook

Use this for S1-S4 integration work. It describes the existing replay path and
blocked checks. It is not a record of a live scan, model result, container run,
human review or completed rehearsal. See [team receipts](team-plan.md) and
[trusted validation behavior](validation-behavior.md).

## Prepare and start on Windows

Use PowerShell from the isolated integration worktree. Create its environment
only if it does not exist; installation is required after dependency changes.

```powershell
Set-Location D:\VERAPATCH\Verapatch\.worktrees\samarth-validation
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt -r requirements.txt
.\.venv\Scripts\python.exe -m unittest discover -s demo/tests -v
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
.\.venv\Scripts\python.exe -m demo.setup_sample
.\.venv\Scripts\python.exe -m backend
```

The launcher binds to `127.0.0.1:8000`; open
`http://127.0.0.1:8000/docs`. The ASGI module is `backend.app.main:app`, not the
playbook's proposed `backend.main:app`. The older `app/` API is preserved but
is not this connected demo. Do not switch either backend to a public bind.

Sample setup resets only the marked owned `.demo/sample_repo`, records its
actual base SHA and trusted-suite digest in `.demo/sample.json`, and never
executes the sample. Use a stopped service for setup/reset; restart afterward.
Never reset the application checkout or put personal files in `.demo/`.

For the existing frontend, use a second PowerShell terminal:

```powershell
Set-Location D:\VERAPATCH\Verapatch\.worktrees\samarth-validation\frontend
npm.cmd ci
npm.cmd run build
npm.cmd run dev
```

Using `npm.cmd` avoids a PowerShell script execution-policy block. Open the
printed Vite URL on port 5173. `/docs` remains the integration panel when the
frontend operator is unavailable; no frontend rewrite is needed.

## Walk through the current API

For the complete guided replay, open `http://127.0.0.1:5173/demo` and choose
**Run full simulation**, or navigate to `/demo?run=1` to start immediately.
The screen uses the existing API to select the local sample, load both
synthetic reports, inspect findings, prepare the replayed SQL fix in a real
disposable candidate, request checks and open the local PR preview. Select
any of its seven stages to inspect the stored evidence. A missing runner or
scanner remains `UNAVAILABLE`; the preview remains inspectable. The no-fix
dependency advisory is fictional and is not a claim about `requests`.

For a terminal rehearsal against the already running API, from this worktree:

```powershell
.\.venv\Scripts\python.exe -m demo.simulate
```

The command saves its current run, stage records and actual statuses to
`.demo/full-simulation.json`. It reuses the current replay proposal/candidate
on reruns, verifies validation and preview identities, and records failures
without leaving a previous success as the current result. Neither the screen
nor this command creates a provider PR or records a human review.

In Swagger, use **Try it out** on `GET /api/session`, copy `csrf_token`, then
use **Authorize** to enter it for `X-CSRF-Token`. Fetch a fresh token after a
backend restart. Browser mutations must originate from the allowed local page
on port 8000 or 5173. A 403 is a guard failure to investigate, not permission
to remove the guard.

Swagger's default assets require internet access. For an API-only check
without the Swagger assets, use a second PowerShell terminal after starting
the backend:

```powershell
$demoApi = 'http://127.0.0.1:8000'
$demoSession = Invoke-RestMethod "$demoApi/api/session"
$demoHeaders = @{ Origin = $demoApi; 'X-CSRF-Token' = $demoSession.csrf_token }
Invoke-RestMethod "$demoApi/api/overview"
# Explicitly load synthetic replay examples; this does not invoke scanners.
$demoHeaders['Idempotency-Key'] = 'samarth-replay-1'
Invoke-RestMethod "$demoApi/api/projects/controlled-sample/scans" -Method Post -Headers $demoHeaders -ContentType 'application/json' -Body '{"mode":"replay","scanners":["semgrep","trivy"]}'
Invoke-RestMethod "$demoApi/api/findings"
```

Continue with the endpoint table below, using `Invoke-RestMethod -Method
Post -Headers $demoHeaders -ContentType 'application/json' -Body ...` and a
new key for each new operation. Inspect the diff before candidate confirmation.

Supply a different `Idempotency-Key` for each new logical mutation, for
example `samarth-20261207-scan-1` and `samarth-20261207-job-1`. Reuse the same
key only when repeating the exact same request after an uncertain response.
Never change its body and silently reuse the key.

| Step | Operation | Input and observation |
| --- | --- | --- |
| 1 | `GET /api/overview` | Identify the actual project/base SHA and stored count; do not reuse an old sample revision |
| 2 | `POST /api/projects/controlled-sample/scans` | Explicit body `{"mode":"replay","scanners":["semgrep","trivy"]}`; record returned scan IDs and replay notice |
| 3 | `GET /api/findings` and `GET /api/findings/{finding_id}` | Select Semgrep for the source path; inspect Trivy separately and retain its missing fixed version |
| 4 | `POST /api/findings/{finding_id}/jobs` | Selected Semgrep ID plus new idempotency key; no body; keep returned `job_id` |
| 5 | `GET /api/jobs/{job_id}` | Read context files/digest and current `version`; proposal is not generated automatically |
| 6 | `POST /api/jobs/{job_id}/actions/generate` | Body: `mode: "replay"`, `expected_version: job.version`, `context_digest: job.context.digest`; inspect returned diff and origin |
| 7 | `POST /api/jobs/{job_id}/actions/prepare-candidate` | After inspecting the exact proposal, send its `id` as `candidate_id`, `diff_sha256` as `diff_digest` and latest job `version` as `expected_version`; record actual returned `candidate_sha` |
| 8 | `POST /api/jobs/{job_id}/actions/validate` | Send current `expected_version`, exact `diff_digest`, and prepared `candidate_sha`; absent image/Docker/scanner assets must remain `UNAVAILABLE` |
| 9 | `GET /api/jobs/{job_id}/candidate` and `/validation` | Refresh and inspect persisted preparation/check records; preparation or completed orchestration does not mean checks passed |
| 10 | `POST /api/jobs/{job_id}/pr-preview` | Send current `expected_version` and `diff_digest`; inspect blocked preview, checks and null provider fields |
| 11 | `POST /api/jobs/{job_id}/preview-review` | Only after a human actually reviews: same version/digest, preview `id` as `preview_id`, actual decision/comment; label it local review, never provider approval |
| 12 | `GET /api/jobs/{job_id}/pr-eligibility` | Must remain ineligible with `REAL_PR_DISABLED` and the applicable evidence blockers |

Review decisions are `LOCAL_ACKNOWLEDGED`, `LOCAL_REJECTED` or
`LOCAL_CHANGES_REQUESTED`. Keep the exact candidate identity. Re-read the job
after a 409 instead of guessing a version/digest. An accepted local-model
proposal is not available from this handoff: `mode: "local"` is a separate
explicit action and an outage does not authorize silent replay.

## Checks before a handoff or presentation

- Repeating an identical idempotent request must return the stored result;
  refresh/restart must not invent a successful interrupted job.
- An incorrect context/diff/candidate identity must be blocked. No tests or
  incomplete/changed evidence must not become `PASS`.
- Record baseline/good/bad behavioral results only after actual restricted
  execution. The prepared fixtures are `test_stub`, not model generation.
- Inspect the missing-fixed-version dependency separately; do not apply its
  unrelated SQL patch or invent an upgrade.
- The provider endpoint remains hard-disabled. A preview or local
  acknowledgement creates no GitHub PR, approval or merge.

Docker and a reviewed locally available image containing Python and GNU
`timeout` are prerequisites for real build/regression checks. Configure the
actual image digest through `VERAPATCH_RUNNER_IMAGE` before starting the API;
the runner never pulls an image. Use the existing non-root, no-network,
read-only, resource-limited runner. Do not execute candidate scripts or set
the isolation guard on the host. Semgrep/Trivy rescans also need pinned offline
assets, which are not implemented here. No live scan, accepted live model
proposal or container behavior proof is supplied by controller tests.

## S3/S4 evidence and human rehearsal

For each actual run, record: date/time in India, application revision plus
dirty state, sample base/candidate SHAs, diff/reference digests, scanner and
image identities, origin/status for each stage, test counts, sanitized failure
details and exact reproduction steps. Keep runtime databases/logs outside
commits. Do not record receiver confirmation or reviewer identity for someone
who has not performed that action.

Outstanding: S1 isolated baseline/good/bad proof, S2 image and runner review,
S3 live integrations and failure acceptance, and S4 a second human operator,
two timed rehearsals, dated recording and final go/no-go. The playbook's
7 December start, 8 December evening freeze and 9 December presentation are
planning targets in India time, not completed or guaranteed milestones.

Choose the presentation claim from evidence: reduced replay/unavailable path
until live stages are demonstrated; a dated recording must be called a
recording. No purchase, hosting deployment or provider PR write has been
performed for this handoff. Do not expand infrastructure during rehearsal.
