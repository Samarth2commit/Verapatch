# VeraPatch demo implementation plan

**Start:** `state.md` → `AGENTS.md` → the assigned ticket. Genesis tracks task
state and evidence; this file provides the handoff contract. The baseline is
`0eaf031` on the upstream repository. Make small commits on `demo-branch` in
the user's fork; do not merge or change upstream without authorization.

The target is the controlled demo in `VERAPATCH_BUILD_SPEC.md`, sections 1–9.
Stop at a local PR preview. A working replay path is **not** evidence that a
live model, scanner, isolated validation, provider review or PR ran. Features
for arbitrary repositories, multi-user auth, cloud providers, automatic merge,
production deployment and provider writes are outside this demo.

Tickets below are small observable slices rather than generic infrastructure
tasks. Their interface can be exercised independently; backend and frontend
are separate tickets. Avoid working on overlapping files concurrently. Every
frontend ticket additionally reads `docs/design/DEMO_UI.md` and worksheet
pages 2–3. Section references below refer to the build spec.

## D00 — Repository handoff and plan (project setup)

- Blockers: none. Read the supplied spec and inspect the current Git tree.
- Scope: `state.md`, agent instructions, Genesis state, design sources and plan.
- Accept: the requested demo scope, starting revision, risks and a dependency-
  ordered ticket contract are in the repository; new agents read `state.md`
  first and know how to resume without depending on this chat.
- Verify: the plan and state files exist, Genesis reports its tracked tasks,
  and `git diff --check` passes.

## D01 — Controlled sample project (sample/backend)

- Blockers: D00 repository discovery and plan. Read spec §§2, 6 and 9.
- Scope: `demo/`; create a reproducible disposable Python Git sample with a
  SQL injection, dependency manifest, separately trusted regression tests,
  recorded real base commit and a narrowly constrained reset mechanism.
- Accept: setup twice creates only the owned sample and records the real SHA;
  the trusted regression covers normal input and SQL injection; no host build,
  test or scanner executes sample code and no original checkout is modified.
- Verify: automated setup/reset/path-safety tests and inspect recorded SHA.

## D02 — Local project and persisted empty state (backend)

- Blockers: D01. Read spec §§4–5, 7 and VP-01/14/15.
- Scope: `backend/` and tests. Provide a loopback FastAPI service and SQLite
  storage, sample project and real revision; expose an initially empty summary.
  Enforce a browser origin allowlist and a session CSRF token for mutations.
- Accept: restart preserves records, responses reflect the actual DB, arbitrary
  paths and cross-origin or unauthenticated mutations are rejected.
- Verify: API persistence, revision, origin and CSRF tests; documented startup.

## D03 — Honest overview (frontend)

- Blockers: D02. Read spec §3, VP-01 and the design references.
- Scope: overview route and narrow API client. Replace mock metrics and action
  with the sample identity, mode, actual counts and a real empty/loading/error
  state. Unsupported navigation must not imply that functionality works.
- Accept: counts match D02; triage opens the list; refresh and failure are clear.
- Verify: frontend build and browser check at desktop and narrow widths.

## D04 — Replay scanner reports and normalized findings (backend)

- Blockers: D01–D02. Read spec §§5 and 9, VP-02/03/09.
- Scope: scanner intake and fixtures. Explicitly selected saved Semgrep/Trivy
  reports normalize scanner, location/advisory, base revision and provenance;
  reject malformed, oversized, escaped-path and partial reports honestly.
- Accept: two distinct findings are independently retrievable; missing Trivy
  fixed version remains unknown; replay never reports a current live pass.
- Verify: parser, no-fix, malformed, path and persistence tests.

## D05 — Finding triage (frontend)

- Blockers: D03–D04. Read spec §3 and VP-02/03/09 plus design references.
- Scope: findings list/detail or connected workspace. Show scanner, severity,
  evidence, origin and revision; provide filters and a visible no-fix state.
- Accept: each selected finding shows its own evidence; unavailable/partial
  coverage is explicit and the UI never invents an upgrade.
- Verify: browser tests for two findings, no-fix, empty and error states.

## D06 — Context and explicit replay proposal (backend)

- Blockers: D04. Read spec §§4–6 and VP-04/05/06/16.
- Scope: bounded sample-only context, persistent attempt and matching replay
  adapter. Require a separate generate action; reject unknown finding/base,
  unsafe paths, sensitive context and out-of-scope or malformed diffs.
- Accept: the context manifest/digest and proposal identity persist; replay
  is labeled and an unrelated finding cannot obtain the same patch.
- Verify: context limits, replay matching, diff and consent tests.

## D07 — Proposal workspace (frontend)

- Blockers: D05–D06. Read spec §3, VP-05/06/18 and design references.
- Scope: finding workspace panels for context, consent, proposal, rationale,
  uncertainty and diff; no automatic generation or implied check success.
- Accept: the same page retains selected finding and clearly labels replay;
  generation requires an explicit action and errors are actionable.
- Verify: browser interaction and accessibility checks, frontend build.

## D08 — Configurable local model adapter (backend)

- Blockers: D06. Read spec §4 local model interface and VP-16.
- Scope: loopback-only OpenAI-compatible adapter with limits, redirect denial,
  timeout and strict proposal schema; no secrets or external provider calls.
- Accept: available local model response records actual identity; unavailable
  or invalid response fails explicitly; replay requires separate selection.
- Verify: fake-server valid/invalid/timeout/redirect tests; a stub is never
  represented as live model evidence.

## D09 — Exact candidate admission (backend)

- Blockers: D06. Read spec §§5–6 and VP-06/07/14.
- Scope: validate bounded diff and digest, reject traversal, symlinks, binary
  changes and protected paths; apply only to an owned disposable sample copy.
- Accept: confirmation is bound to the diff digest and base; candidate Git
  revision is real; original project and trusted reference checks are intact.
- Verify: positive, unsafe-diff, changed-digest and original-tree tests.

## D10 — Isolated check runner (backend)

- Blockers: D01, D04 and D09. Read spec §§4, 6, 7 and VP-07/08.
- Scope: narrowly configured offline, non-root container runner with resource
  limits, read-only reference tests, no credentials or network, and build,
  regression, Semgrep and Trivy evidence bound to the candidate revision.
- Accept: missing Docker, scanner, rule or DB yields `UNAVAILABLE`; no unsafe
  host fallback; every check has origin, real status and evidence identity.
- Verify: runner/config unit tests; isolated good and broken candidate checks
  only when prerequisites exist; explicitly report unexecuted live checks.

## D11 — Check evidence on the workspace (frontend)

- Blockers: D07 and D10. Read spec §3, VP-08/18 and design references.
- Scope: validation confirmation and four individual check states with evidence.
- Accept: digest confirmation precedes validation; missing, replayed, failed,
  stale and running states are distinct; no invented success or progress.
- Verify: browser tests for unavailable, failure, replay and stale evidence.

## D12 — Preview and fail-closed provider gate (backend)

- Blockers: D04, D09 and D10. Read spec §6 and VP-10/11/12/17.
- Scope: local preview, append-only local review decisions and eligibility
  reasons. Real provider writes are disabled and no provider adapter is added.
- Accept: preview may show blocked checks; provider identifiers remain null;
  only current live passing checks could satisfy evidence policy, and local
  rejection/changes requested block eligibility until a later acknowledgement.
- Verify: direct endpoint tests for missing, replayed, stale, invalid and failed
  checks, changed candidate and review ordering; assert zero provider writes.

## D13 — Preview and local review (frontend)

- Blockers: D11–D12. Read spec §3 and VP-10/12/17/18 plus design references.
- Scope: connected review panel, exact diff/revisions/checks, limitations and
  optional local acknowledgement, rejection or change request.
- Accept: labels explicitly say `Preview — no PR opened` and `Local demo review
  — no provider approval`; no fake URL, review identity, approval or merge.
- Verify: browser interaction, persistence after refresh and blocked preview.

## D14 — Idempotency, cancellation and recovery (backend)

- Blockers: D02, D06, D10 and D12. Read spec §§5 and 7, VP-04/13/15.
- Scope: atomic persisted lifecycle, idempotent create, explicit retry/cancel
  and interrupted-work recovery; preserve attempts and associated evidence.
- Accept: duplicate request gives one job; restart marks unverified work
  interrupted; no automatic external writes or model retry after outage.
- Verify: concurrent-request, cancellation, restart and history tests.

## D15 — Recovery and failure UX (frontend)

- Blockers: D13–D14. Read spec §3 and VP-13/15/18 plus design references.
- Scope: connected stage/history view and actionable blocked/interrupted states.
- Accept: reload retains actual state; the user can safely stop or retry where
  supported; the UI never reports unfinished work as successful.
- Verify: browser reload, interruption, retry and keyboard checks.

## D16 — Live scanner adapters (backend)

- Blockers: D04 and a demonstrably restricted runner from D10. Read spec §§4–6
  and 9, VP-02/08/09; pinned scanner versions, rules and Trivy DB are required.
- Scope: execute both scanners offline only on the sample; preserve tool/rule/DB
  versions, raw evidence, coverage and parse results for baseline and candidate.
- Accept: actual findings can be inspected; no database/rule/tool means
  `UNAVAILABLE` or a separately requested replay, never an empty clean scan.
- Verify: pinned live baseline and rescan when prerequisites exist; parser,
  malformed output, unavailable and partial-coverage tests regardless.

## D17 — Scanner controls and provenance (frontend)

- Blockers: D05 and D16. Read spec §§2–3 and VP-02 plus design references.
- Scope: explicit scan/replay controls and scanner/coverage details.
- Accept: live and replay origins are unmistakable, partial coverage is shown,
  and changing to replay requires a deliberate operator action.
- Verify: browser check of live-unavailable and replay paths.

## D18 — Demo rehearsal and contributor handoff (integration/docs)

- Blockers: D01–D17; missing live prerequisites must be documented as blockers,
  not silently waived. Read spec §9 and `state.md`.
- Scope: setup/reset, documented prerequisites, reproducible runbook and small
  end-to-end tests spanning the existing interfaces; no new product features.
- Accept: a fresh contributor can follow the runbook, distinguish replay from
  live actions, resume from `state.md`, and reproduce the result; checks and
  unresolved limitations are recorded with actual tool versions.
- Verify: clean setup, demo walkthrough, automated tests, frontend build, and
  an explicit report of any live checks or reviews not performed.

## Working agreements

One developer claims a ticket in Genesis and `state.md`; coordinate before
editing shared files. Keep commits focused and descriptive. Frontend tickets
consume existing contracts rather than changing backend files, and backend
tickets expose observable API behavior rather than only generic scaffolding.
Commit source fixtures and documentation, never runtime state or credentials.
If a blocked dependency prevents a live story, continue only independent work
and record the blocker; do not fabricate a pass, approval or progress.
