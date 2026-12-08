# Verification and operating notes

## Evidence available at handoff

- Fresh focused controller tests: **5 passed**, command
  `.\.venv\Scripts\python.exe -m unittest demo.tests.test_simulate -v`.
- Fresh frontend build: **passed**, `npm.cmd run build`, 1,901 modules.
- Toolchain observed: Python 3.13.16, Node v26.13.1, npm 11.20.0, Vite 8.3.1.
- Read-only HTTP checks: `/demo` on port 5173 and `/api/overview` on port 8000
  returned HTTP 200 during handoff preparation. Recheck after restarting.
- Existing CLI replay record: `.demo/full-simulation.json`, completed
  **8 December 2026 at 16:51:01 IST**, run
  `6cea3553-6e65-4a45-b7e6-d057647bfcde`. The record was inspected, not regenerated
  for this documentation task. A small copy is in `evidence/simulation-summary.json`.

The run contains a real local candidate commit and real API check records.
All four validation checks are **UNAVAILABLE**. Saved reports, stubbed unit
tests, a successful frontend build and a completed request do not prove live
scanner/model/validation success.

Earlier `state.md` entries describe broader test runs and earlier browser
checks. Those are historical reports, not fresh results from this handoff.

## Browser verification blocker

The latest automation attempt could not open an in-app tab because the browser
access host was unavailable. Native Chrome was found on the VeraPatch page,
but its window was minimized. Attempting to restore/inspect it ended with:

> Computer Use has been stopped for this turn because it could not verify
> whether the current browser URL is allowed.

The tool required stopping, even after user authorization. This is a browser
automation restriction; it is not evidence of an app error. No complete button
click or browser console/network audit was established in that attempt. Do not
bypass browser/security checks or claim those UI steps passed. Use a supported
browser connection when available, or the manual checklist below.

## Start the existing environment

First check whether the two URLs respond. Avoid launching duplicate servers or
letting Vite silently choose another port; allowed browser origins use 5173.
Run these in separate PowerShell windows only if their service is stopped:

```powershell
Set-Location 'D:\VERAPATCH\Verapatch\.worktrees\samarth-validation'
& '.\.venv\Scripts\python.exe' -m backend
```

```powershell
Set-Location 'D:\VERAPATCH\Verapatch\.worktrees\samarth-validation\frontend'
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

- Demo: http://127.0.0.1:5173/demo
- Connected findings workspace: http://127.0.0.1:5173/findings
- Overview API: http://127.0.0.1:8000/api/overview
- API documentation: http://127.0.0.1:8000/docs
- Correct ASGI import: `backend.app.main:app`.

For a new checkout, use `backend/requirements-dev.txt` for the connected backend
and `npm.cmd ci` with the existing frontend lockfile. Create a venv if missing.
Read `backend/README.md` before setup. `python -m demo.setup_sample` creates or
resets the owned sample and changes runtime identity: do not casually rerun it
over an existing rehearsal. Inspect `.demo/sample.json` and sample status first.
No dependency install, sample reset or environment provisioning was done while
creating this pack. Local paths/commit IDs may differ on another machine.

## Manual UI checklist

1. Open `/demo` and click **Run full simulation**.
2. Expect **Simulation complete - local preview ready** (UI uses a middle dot).
3. Inspect Repository: sample path and real base commit.
4. Inspect Scanning: expand both saved reports; retain synthetic labels.
5. Inspect Findings: SQL example and fictional no-fix dependency example.
6. Inspect Patch: diff, explanation, context and diff digest.
7. Inspect Candidate: actual disposable candidate commit.
8. Inspect Validation: all four UNAVAILABLE results and their reasons.
9. Inspect PR preview: preview ID, diff and human review pending.
10. Click **Run simulation again**; proposal/candidate should be reused.

Expected reasons: build/tests say `Restricted runner image is not configured.`;
Semgrep/Trivy say `Pinned offline scanner assets are not configured.` These are
honest prerequisite failures, not a broken replay orchestration.

For an unexpected error, open F12 -> Network -> Fetch/XHR, rerun, and retain
the first failed request's method/URL/status/Response plus relevant Console
error. Redact CSRF tokens, authentication headers and other secrets. Capture
the selected stage, action, application revision and exact reproduction steps.

## API and CLI debugging

Local mutations need an allowed Origin, `X-CSRF-Token` from GET `/api/session`,
and an `Idempotency-Key`. The frontend handles these. A restarted backend
changes the session token. Do not remove the guard to work around HTTP 403.

The existing CLI rehearsal uses the same local API:

```powershell
Set-Location 'D:\VERAPATCH\Verapatch\.worktrees\samarth-validation'
& '.\.venv\Scripts\python.exe' -m demo.simulate
```

It mutates local replay/job/validation/preview records and replaces the runtime
report; it is not a substitute for browser verification. No candidate runs on
the host. `.demo/` and generated browser evidence are local artifacts, not
source-controlled acceptance evidence.

## Live environment prerequisites

Docker was not found by the command lookup used during this handoff. Recheck
installation, daemon availability and image IDs rather than assuming the
environment is unchanged. Follow `demo/docker/README.md` to build and inspect
the three images. Record actual versions, rule hash/provenance, DB identity/age,
image IDs and execution outcomes. Set image environment variables in the shell
that starts the backend, then restart that backend. Image build success alone
does not qualify the execution boundary or prove live acceptance.
