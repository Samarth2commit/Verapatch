# VeraPatch demo — session state

**Read this first.** Keep this file concise and update it at each handoff.

## Hosted Semgrep work — 8 December 2026

- The owner approved the production promotion; Vercel deployment `ec1c44d`
  is live at `https://verapatch-three.vercel.app`. The public page currently
  shows results unavailable, and online scan actions are not connected.
- The owner approved migration 003. It was applied directly through Supabase's
  SQL editor; RLS is on, anon/authenticated cannot read, and the service role
  can read/write. No public evidence row has been inserted.
- Vercel production has the origin, Supabase URL, publishable key and the
  owner-supplied server secret configured. The current live deployment predates
  the database configuration; it needs redeployment before connection checks.
- `demo/semgrep.yml` is a demo-specific rule. Semgrep 1.188.0 found the SQL
  interpolation twice in real network-disabled Vercel Sandboxes using snapshot
  `snap_97QEH27HETul246Yt5twNelL0cua` (prepared 8 December, expires in seven
  days). The snapshot ID is configured on Vercel production. Migration 004 is
  applied, and the owner-approved operator is on the allowlist. Operator email
  invitation was sent. The API/UI integration remains local and has not yet
  been deployed or verified end to end; tests use stubbed provider calls.
- Two Vercel fixes were committed directly to `origin/demo-branch` as `b7d5c8c`
  and `ec1c44d`. The local checkout remains at `b29258c` with corresponding
  files modified; preserve its existing changes when reconciling. Genesis edits
  predate this work and are not claimed as reviewed or completed.

## Local scanner evidence — 8 December 2026

- The owner requested work in `Durvankur4/Verapatch`; pushed `d25ea17` to
  `fork/demo-branch` by fast-forward. Vercel's `verapatch-six.vercel.app`
  production project currently builds `main/frontend` at `b797a9c`, not that
  branch. Its root shows the older mock dashboard; direct `/dashboard` returned
  404. No production settings were changed.
- Docker Desktop is running. The official Semgrep 1.188.0 non-root image
  (`sha256:04b2b602cba39cfa1fefc2b860cab08cbed0037ac665cbdeaad4b2da9e0c1368`)
  scanned `demo/sample_source/search.py` without network and found one SQL
  interpolation issue at line 5. This used one temporary demo-specific rule
  (SHA-256 `61b73e4b10e93cf0ade6cff52253d3b375f0eddbe6cc0ff02b2e11e50ca3bb27`),
  not a reviewed general-purpose ruleset.
- Trivy 0.77.0 (`sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36`)
  scanned the controlled `requests==2.19.1` manifest without network and
  reported five advisories. Its database was downloaded on 8 December, last
  updated 7 December; it remains in a temporary local directory.
- These were direct local scanner executions, not hosted runs, candidate
  rescans through the application, or durable public evidence. The images have
  not been adapted and qualified for the existing runner; hosted execution,
  authenticated controls, AI and evidence publishing remain unfinished.

## Public evidence integration — 8 December 2026

- Added server-only Supabase public snapshot reader and migration 003. The
  hosted API validates the existing public projection and fails closed if no
  real evidence is available. 55 backend tests pass using stub services.
- Migration 003 has not been applied; no real snapshot, real Supabase API
  read, online deployment, hosted worker, AI generation or live scans verified.
- Added Vercel's FastAPI entrypoint and a versioned public-build configuration.
  All 55 backend tests, six public-view tests and the public production build
  passed locally; no Vercel build or deployment has run.
- The Vercel CLI is currently logged out. An earlier repository import returned
  access denied; sign in and grant the Vercel app access to this repository, or
  authorize a direct CLI deployment. Configure the exact production origin and
  server-only Supabase variables before deployment.

## Deployment preparation — 8 December 2026

- Added a hosted container build that compiles the public-only frontend and
  serves it on the hosted API origin. Static mount is tested separately and
  leaves the local API and runner unmounted. 54 backend tests pass.
- Vercel requires sign-in. Render remains the documented same-origin host;
  no service, public deployment or image build has been verified. Docker
  daemon access remains denied. Real scanner, AI, worker and durable evidence
  integrations are unfinished; hosted actions remain explicitly unavailable.
- Next: sign in to the project hosting account, provision the hosted API,
  configure exact public origin and Supabase server keys, then connect real
  durable evidence, operator login and a separately isolated worker.

## Current integration — 8 December 2026

- User selected origin/Main2; local main2-integration starts at 9af1bb5.
  The teammate validation package is now present. Push target is Main2.
- Added candidate-bound offline Semgrep/Trivy runner adapters with immutable
  image configuration, coverage checks, bounded reports and fail-closed errors.
  Interrupted scanner containers are included in cleanup. No live scanner
  execution is claimed: Docker socket access is denied and images are absent.
- Fixed owned-tree cleanup for macOS ancestor aliases and canonicalized two
  test roots so mocked symlink checks target the actual paths.
- Verification: 40 backend tests and 10 sample/fixture tests passed using
  .venv/bin/python. Independent review and real isolated runs remain pending.
- Next: qualify offline scanner images, execute baseline/good/bad validation,
  connect initial scan ingestion, then integrate hosted auth/model/persistence.
  Hosted foundation from Docs 0a35922 has been integrated into Main2, keeping
  Main2 validation UI and runner. 53 backend and 6 public-view tests passed;
  frontend build passed. Hosted actions remain unavailable, actual Supabase
  connection, live worker and online deployment remain unverified.

## Current Samarth integration - 7 December 2026 (India time)

- User identified himself as Samarth and requested all branch updates, a
  documentation review and work following his team playbook. Reviewed the
  supplied 24-page `VeraPatch_Team_Build_Playbook.pdf`; S1-S4 cover trusted
  tests, restricted validation, integration and rehearsal. See
  `docs/source-review.md`, `docs/team-plan.md` and `docs/samarth-runbook.md`.
- Fetched all upstream branches: `main` at `0eaf031`, `Samarth` at `1ed3630`,
  `Docs` at `9658f69`. Combined both implementations in isolated branch
  `samarth-validation`, merge commit `82effa8`. The original Samarth
  checkout and its two staged Netlify files are preserved. Do not push this
  work to the historical fork/demo-branch named below.
- Preserve the legacy `app/` API/tests; use `python -m backend` for the newer
  connected demo. Full Docs frontend restored. Windows source/diff bytes use
  LF; Git patch input uses bytes to prevent CRLF translation. Legacy setup
  now declares SQLAlchemy. An isolated `.venv` contains documented dependencies.
- S1 prepared: three independent cases and digest-bound good/bad `test_stub`
  patches. Static consistency/applicability checks pass; behavior in Docker is
  still unverified. The runner requires all three cases before reporting PASS.
- S2 advanced: portable bounded pipe reader, safe owned-tree cleanup for
  Windows read-only Git objects, exact candidate admission retained. No
  candidate code ran on the host. Docker/Semgrep/Trivy/Genesis are absent from
  PATH; no pinned runner image, live scanner output or accepted live model
  proposal was demonstrated in this session.
- `/docs` is enabled locally. Swagger exposes X-CSRF-Token authorization;
  API-origin requests remain protected by loopback Host, Origin and token
  checks. Provider PR writes remain disabled.
- Owned sample reset twice produced real base commit
  `545b7a098e51f602f0f194a3c4de6aacf1fab0da` with reference digest
  `9fbe6817339130be78e2eb7a868be4a3731007a3fc14d39ae3b95e43d834bff3`.
- Verification and limits are recorded in `docs/samarth-acceptance.md`.
  Genesis is unavailable here; its canonical task/review states are unchanged.
  No teammate receipt, human review, S3 live acceptance, S4 rehearsal, public
  deployment or provider approval is claimed.

## Resume Samarth's work

1. Enter `.worktrees/samarth-validation` from the original checkout and inspect
   Git status. Read the team register and runbook.
2. Review the local implementation, then prepare a reviewed Docker image and
   Harsh's pinned scanner assets. Run baseline/good/bad inside that boundary.
3. Have TU confirm the candidate/check handoff and integrate actual scanner/
   model evidence. Complete S3 failures, second-operator startup and S4
   rehearsals; record actual outcomes and receipts.

The remaining sections below are the imported Docs session's historical
handoff. Its machine, branch, tool and permissions claims are not current
Samarth-session observations.

## Goal and scope

Build a controlled demo: sample project → real Semgrep and Trivy findings →
bounded context → a human-requested AI proposal → isolated checks → labeled PR
preview and human review. The user additionally requested an online demo that
anyone can view, with execution restricted to approved users and free tiers
where possible. `docs/ONLINE_DEMO_ADDENDUM.md` records this newer direction;
`VERAPATCH_BUILD_SPEC.md` remains the detailed foundation where not superseded.
Arbitrary repositories, real PR creation, automatic merge and production use
are outside the demo. Live actions and replayed evidence must be distinct.

## Current status

- Branch: `docs-integration`, tracking the owner's `origin/Docs`. The user
  explicitly selected `Docs` as the destination for subsequent commits/pushes.
- On 8 December 2026 both forks and upstream branches were fetched. The
  reported Windows validation package was not found on those branches; its
  actual repository/branch or PR is still needed. Docker access was denied in
  this environment, so live isolated runs remain unverified.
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
  tests passed. A user-started backend returned the correct sample and empty
  findings count in a browser; startup instructions are in `backend/README.md`.
- D03 implementation: the frontend overview uses the local API and hides the
  old mock routes; its build and browser navigation passed using user-started
  servers. The session itself cannot bind a server port.
- D04 implementation: the backend can explicitly replay two clearly synthetic
  Semgrep/Trivy-shaped examples, persist distinct findings and deduplicate
  requests. The Trivy example has no reported fixed version. Eight backend
  tests pass; this is not a live scanner execution. D04 remains queued in
  Genesis and requires its review/gates. Restart the backend to load this code.
- D05 implementation: the findings screen explicitly loads the synthetic
  examples, filters by scanner, and shows finding-specific details and the
  no-fixed-version message. A browser test exposed a CORS preflight issue; the
  idempotency header was added to the API's allowlist. Replay and both distinct
  finding details now work in the browser after restarting the backend.
- D06 implementation: an explicitly requested, finding-matched replay proposal
  displays bounded context and a diff without changing the sample. A no-fix
  dependency cannot receive the SQL patch; local-model generation remains
  unavailable. Twelve backend tests pass. D05/D06 remain queued in Genesis.
- D07 implementation: browser users can select the SQL example, inspect its
  bounded context, explicitly request the replay diff and restore it after a
  reload. It is labeled unvalidated; checks and PR preview are not connected.
- D08 implementation: a loopback-only local-model adapter targets the already
  installed `gemma4:12b` by default, with strict output/path checks and a
  two-attempt limit. Sixteen backend tests pass, including stubbed HTTP success,
  timeout, redirect and unsafe-diff cases. A live call returned an invalid
  response; a revised call produced a diff that did not apply cleanly. Both
  were rejected, so no live model proposal has been accepted. The existing
  replay remains available, and the UI offers an explicit local-model choice.
- D12 partial implementation: the backend can create a local, blocked PR
  preview and record local review decisions against the proposal digest. All
  checks are `UNAVAILABLE`; the provider-PR endpoint is hard-disabled. No
  live container checks or provider PR have been demonstrated.
- D13 partial implementation: the same workspace displays the blocked preview,
  all four unavailable checks, and local-review controls. The preview was
  verified in the browser. Review persistence was tested in an isolated test
  database; no human or provider review is claimed for the live demo session.
- D09 implementation: an explicit confirmation of proposal ID, version and
  diff digest prepares a real Git commit in an owned disposable copy. The
  original sample is unchanged; no candidate code is executed on the host.
  Twenty backend tests pass. The frontend control was verified in the browser;
  the current sample candidate begins `efd9a4371126`. This is not validation.
- D10 partial implementation: build and trusted regression checks have a
  restricted, no-network container runner requiring an explicitly configured
  local image digest. Without it, all four checks report `UNAVAILABLE`.
  Twenty-four backend and four fixture tests pass, including stubbed runner and
  interruption cases. No actual container check has run; Semgrep and Trivy
  execution are not implemented. Docker availability is awaiting user input.
- D11 implementation: the UI can explicitly request checks for the confirmed
  candidate and display each persisted result. The browser test correctly
  showed all four checks unavailable because no runner image is configured.
  This was not a live container or scanner execution.
- Online demo requested: public read-only viewing, access-controlled execution,
  real scans/model/checks on the sample, free tiers where feasible. A proposed
  hosting, authentication and model architecture is recorded in
  `docs/ONLINE_DEMO_ARCHITECTURE.md` but has not been connected. The current
  loopback-only API is not ready to be publicly exposed.
- D20 partial implementation: `VITE_VERAPATCH_VIEW=public` builds a read-only
  public sample view using the same-origin `GET /api/public/demo` contract;
  the existing local workspace remains the default. The public endpoint and
  online authorization are not implemented yet. The public and local builds,
  five data-boundary tests and one server-rendered view test passed. Passing
  checks require live origin and the current candidate revision. Browser
  review and independent review remain pending: local server binding and
  browser `file:` navigation were denied in this environment. This frontend
  switch is not a backend authorization or a deployment.
- D21 partial implementation: a separate hosted FastAPI boundary uses an
  explicit public projection, exact-host/origin checks, server-side approved
  subject allowlisting, a per-operator quota and Supabase Auth token
  verification. The existing local API is not mounted. All online write
  actions deliberately return unavailable after authorization; persistent job
  idempotency, hosted login, live database integration and security review are
  still pending. Auth and database-adapter tests use stub providers. Local
  PostgreSQL setup was blocked by the environment's shared-memory restriction;
  the SQL scripts were subsequently applied and partially checked in Supabase.
  No real Supabase token or backend-to-database access has been tested.
- Supabase: the user created `Verapatchdb` in the project account; it is
  healthy on the free organization in Mumbai. The two SQL migration scripts
  were applied through its SQL editor (not recorded in Supabase's migration
  history). Database checks confirmed RLS on both tables, no anon/authenticated
  reads of the allowlist, service-role allowlist read and quota-function execute,
  and no anon/authenticated quota-function execute. An unapproved UUID was
  rejected; a rollback-only test verified five approved requests pass and the
  sixth is blocked. The test fixture was rolled back, leaving no app users,
  approved operators or quota rows. No real token, API key or backend service
  connection has been configured; do not claim full hosted authentication or
  a deployment.
- Genesis still lists D01 active with independent review pending and D02/D03
  queued; work continued at the owner's instruction without claiming these
  tickets complete. New source changes make earlier source-bound proof stale;
  rerun the relevant gates before review rather than relying on old receipts.

## Resume

1. Run `git status --short --branch` and read `AGENTS.md`.
2. Run `genesis status .` and `genesis brief .` if the Genesis CLI is available;
   `.genesis/project.json` is the authoritative tracker, not this summary.
3. Continue D21: connect the project-owned Supabase account, apply and verify
   the proposed migrations only after inspection, and verify real identity and
   permissions. Then resume D20's public endpoint/browser review and proceed
   through the online tickets in `docs/IMPLEMENTATION_PLAN.md`. Also review
   the pending local sample/isolation assumptions and earlier source evidence.
   Review is not a claimed
   approval; a queued Genesis task needs its own proof before completion.
4. Record actual test outcomes and limitations here; checkpoint and commit.
   Push without force to `origin/Docs` when changes are ready.

## Important decisions

- Demo uses the provided spec's React + FastAPI direction and local persistence.
- Use the provided worksheet sketches as design references, not final UX truth.
- Local preview is not a provider PR; local acknowledgement is not approval.
- A missing, replayed, failed, stale, or inconclusive required check never
  authorizes a provider write. The demo ships with provider writes disabled.
- A user must explicitly choose replay after an unavailable live integration.

## Public GitHub Semgrep scan (8 December 2026)

The online demo accepts a public GitHub repository URL from an approved operator. The backend retrieves a bounded archive at an immutable GitHub commit and sends supported source files to an offline Vercel Sandbox; repository code is never executed. A small, project-owned rule set covers selected Python, JavaScript and TypeScript patterns. Results and source coverage are shared publicly; this is not a comprehensive security audit. One scan at a time is enforced by the existing database coordinator.

A direct isolated-worker test against `appsecco/dvna` scanned 12 of 14 supported source files and identified a request-to-raw-SQL finding at `core/appHandler.js:11`. The full deployed app flow still requires verification after this change is deployed.

On 8 December, the operator's `ai-native-engineering` scan exposed rejection of folder names containing spaces. Path validation now accepts printable names while still rejecting traversal, absolute paths, backslashes and control characters. The isolated worker scanned 16 of 17 supported files in that public repository and returned zero findings under the limited rules; this is not a security clearance.
