# VeraPatch demo — session state

**Read this first.** Keep this file concise and update it at each handoff.

## Goal and scope

Build a local, single-user developer demo: sample project → Semgrep and Trivy
findings → bounded context → one human-requested proposal → isolated checks →
labeled PR preview and local human review. The detailed source of truth is
`VERAPATCH_BUILD_SPEC.md`. No arbitrary repositories, cloud inference, real PR
creation, automatic merge, or production deployment in the default demo.
Live actions and replayed evidence must always be distinguishable.

## Current status

- Branch: `demo-branch`, based on `main` at `0eaf031769722ce03b7f81f885cf4bc0626aadbb`.
- Baseline: existing React/Vite frontend uses in-memory mock data; no backend
  was present at that commit. Genesis adopted this existing repository.
- D00 foundation and plan: verified. D01 implements the controlled sample,
  records its actual base commit and provides separately stored reference
  regressions; its independent review is pending in Genesis. D02 API work has
  started while that review is pending; D02 is still queued in Genesis and is
  not claimed as complete or reviewed.
- On this machine, setup/reset ran twice with the same sample commit
  `545b7a098e51f602f0f194a3c4de6aacf1fab0da`. Four setup/path-safety tests
  passed. The intentionally vulnerable sample and its reference suite have
  not been executed on the host.
- Remote collaboration branch: `Durvankur4/Verapatch:demo-branch`, created at
  the same base commit in the user's fork. The user has no write access to the
  upstream repository. Direct Git network access is unavailable in this session;
  the connected GitHub app can write to the fork. Never force-update the branch.
- Tooling observed: Node, Python, Docker CLI, Ollama CLI and Genesis installed;
  Semgrep and Trivy not on PATH, Docker daemon inaccessible, Ollama not running.
  No live scan, model inference or isolated validation has been demonstrated.
- D02: the local API reports the actual sample revision and SQLite-backed open
  finding count, with loopback/host/origin and mutation-token guards. Five API
  tests passed using an existing Python 3.14 environment; no user project data
  was used. Frontend baseline build passed from cached npm dependencies.
- This session cannot bind to `127.0.0.1:8000` (operation not permitted). A
  user-started backend is needed to verify a real browser connection. Start-up
  and testing instructions are in `backend/README.md`.

## Resume

1. Run `git status --short --branch` and read `AGENTS.md`.
2. Run `genesis status .` and `genesis brief .` if the Genesis CLI is available;
   `.genesis/project.json` is the authoritative tracker, not this summary.
3. Review D01's sample reset and isolation assumptions. Continue D02 and then
   D03 in `docs/IMPLEMENTATION_PLAN.md`; review is not a claimed approval and
   a queued Genesis task must not be marked complete without its own proof.
4. Record actual test outcomes and limitations here; checkpoint and commit.
   Push the branch to the fork when the authorized connection is available.

## Important decisions

- Demo uses the provided spec's React + FastAPI direction and local persistence.
- Use the provided worksheet sketches as design references, not final UX truth.
- Local preview is not a provider PR; local acknowledgement is not approval.
- A missing, replayed, failed, stale, or inconclusive required check never
  authorizes a provider write. The demo ships with provider writes disabled.
- A user must explicitly choose replay after an unavailable live integration.
