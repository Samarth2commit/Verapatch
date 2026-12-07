# Samarth validation handoff - 7 December 2026

This is local engineering verification, not human acceptance or release
approval. Work is on `codex/samarth-validation` in
`D:\VERAPATCH\Verapatch\.worktrees\samarth-validation`, based on integration
merge `82effa8` of Samarth (`1ed3630`) and updated Docs (`9658f69`). Main
(`0eaf031`) is already an ancestor. No upstream branch or deployment changed.

## Implemented and checked

- Restored the complete current Docs frontend and documentation alongside the
  original Samarth `app/` API. Preserved the original checkout's two staged
  Netlify files. The demo's entry point is `python -m backend`.
- Completed S1 preparation: normal, absent-name and injection cases; prepared
  good/bad `test_stub` diffs with source, reference, diff and result digests.
  Static tests apply patches only in temporary owned copies; no candidate
  behavior executes on the host.
- Advanced S2: replaced Windows-incompatible pipe selectors with a bounded
  reader; enforced deadline/output limits and named-container cleanup; fixed
  LF source identity and binary Git patch input. Read-only Git object cleanup
  is bounded to an owned direct child, including rollback after DB failure.
- Required all three regression cases before tests can pass. Zero/incomplete
  or historical two-case output remains inconclusive. Missing Docker/image/
  scanner assets remains unavailable.
- Enabled local `/docs` with a visible CSRF header authorization mechanism
  and API-origin requests, retaining loopback Host, allowed Origin and token
  enforcement. Real provider PR creation remains hard-disabled.
- Added the missing legacy SQLAlchemy dependency and Windows operator and
  team handoff documents. The imported Genesis task/review state is unchanged;
  Genesis is not installed on this machine.

## Actual verification

Tests ran on Windows with Python **3.13.16** in a new worktree `.venv`, installed
using `pip install -r backend/requirements-dev.txt -r requirements.txt`.
Resolved versions include FastAPI 0.137.2, Uvicorn 0.49.0, httpx 0.28.1,
Starlette 1.10.0, Pydantic 2.14.4 and SQLAlchemy 2.1.10. `pip check` reported
no broken requirements. Node was 26.13.1 and npm 11.20.0.

| Command, from the worktree root | Observed result |
| --- | --- |
| `.venv\Scripts\python.exe -B -m unittest discover -s backend/tests -q` | 36 tests, 35 passed, 1 skipped; 32.370 seconds |
| `.venv\Scripts\python.exe -B -m unittest discover -s demo/tests -q` | 10 tests, 8 passed, 2 skipped; 2.815 seconds |
| `.venv\Scripts\python.exe -B -m pytest tests -q -p no:cacheprovider` | 14 passed; 0.18 seconds |
| `npm.cmd ci --ignore-scripts --no-audit --no-fund --fetch-retries=0`, inside `frontend` | Installed 99 locked packages |
| `npm.cmd run build`, inside `frontend` | TypeScript and Vite production build passed; 1,897 modules transformed |
| `git diff --check` | No whitespace errors in the new changes |

Total: **57 passed, 3 skipped**. The three skipped tests require native
symlink privileges unavailable to this Windows account (WinError 1314).
Mocked symlink refusal tests still ran. The HTTP client emits an existing
Starlette/httpx deprecation warning. Eight process-reader tests use fixed
harmless Python children; stubbed container/HTTP responses test controller
behavior and are not evidence of live Docker/model/scanner execution.

Owned sample setup/reset ran twice and recorded the same real base SHA:

```text
545b7a098e51f602f0f194a3c4de6aacf1fab0da
```

Trusted-reference digest after adding the third case:

```text
9fbe6817339130be78e2eb7a868be4a3731007a3fc14d39ae3b95e43d834bff3
```

## Remaining proof and handoffs

Docker, Semgrep, Trivy and Genesis were not found on PATH. There is no
reviewed local runner image or pinned offline scanner assets. No live scanner,
accepted live model proposal, candidate behavior test or human review ran.
The baseline/good/bad outcome table remains expected behavior pending isolated
execution. Frontend verification is a build check; the new Swagger route and
guard were exercised by HTTP tests, not a browser rehearsal. Swagger's default
CDN assets need internet access; the runbook includes a PowerShell alternative.

S1's behavior proof, S2's real image/runner/scanner checks, S3's live integrated
journey and S4's second-operator/timed rehearsals remain open. The planned
8 December freeze and 9 December presentation are not verified releases.
Use the handoff register for actual receiver confirmations. No human receipt,
approval, recording, public hosting, purchase or provider PR was fabricated.

Start with [the operator runbook](samarth-runbook.md) and
[the team register](team-plan.md). Review the current code before publishing
the integration branch; the original `Samarth` working tree remains intact.
