# Online demo: next-round scope and handoff

The user approved this online-demo direction on 7 December 2026 and asked for it
to be built in a future chat in this project. This addendum supersedes older
local-only scope where the two conflict. `VERAPATCH_BUILD_SPEC.md` remains the
foundation for the sample, evidence, review and safety requirements.

## Required outcome

Deliver a working, deployed web demo at a shareable HTTPS URL on Vercel or
another suitable host. It must run independently of a developer's laptop:

1. Anyone can view the public interface and sanitized sample results. Only
   approved users may start scans, request model output, validate a candidate
   or submit a local demo review; the backend enforces this authorization.
2. On a controlled sample project, run real Semgrep and Trivy scans; inspect
   actual findings; use a real AI service to propose a finding-specific patch;
   and explicitly validate the chosen candidate with build, trusted tests and
   scanner rescans in an isolated worker. Display actual statuses, origins,
   coverage, tool/data versions and relevant revision identities.
3. Present a clearly labeled PR preview and local review. A preview is not a
   provider PR, and a local review is not a GitHub approval. A failed, missing,
   replayed, stale, partial or unavailable check must not be shown as a pass.
4. Persist jobs, findings, proposals and check evidence across reloads and
   service restarts. Report meaningful errors and interrupted work honestly.

Use the project's existing fork, preserve its visibility and the user's work.
The user has authorized implementation and deployment of this demo in the next
round. Do not merge into upstream, automatically merge anything, enable real
provider PR writes, accept arbitrary repositories, or claim production
readiness; those remain outside the approved scope.

## Accounts, default services and costs

- The user will sign in to each service as it becomes necessary, using a
  common email for the project. Request the relevant sign-in or account access
  at that point; continue independent implementation while waiting. Do not ask
  for passwords, API keys or other secrets to be pasted into chat.
- Configure one project-controlled set of service accounts and credentials on
  the server. These integrations are the defaults for all demo users; visitors
  must not need their own hosting, scanner, database or AI-provider accounts
  or API keys. Service-account ownership is separate from authenticating
  people who are allowed to run the demo.
- Prefer free tiers where feasible. Add reasonable execution, concurrency and
  request limits and provider spend controls where available. Do not enable
  paid resources or incur a new charge without the user's agreement; free
  allowances, card requirements and pricing must be checked at setup time.
- The proposed stack is Render for the React/FastAPI application, Supabase for
  durable PostgreSQL and operator authentication, Modal for isolated sample
  execution, and a Gemini API model for live proposals. These are working
  defaults, not a requirement to add a service that proves unavailable or
  unnecessarily complex. Vercel is also acceptable for deployment if it fits
  the overall architecture. Do not assume a frontend host can run the
  untrusted validation workload safely.
- Send only bounded, non-sensitive sample context to the model. Explain the
  selected provider's relevant data-handling and free-tier limitations when
  connecting it. Keep credentials in provider-side secrets, not client code,
  the repository, screenshots, logs or chat.

## Downloadable option

The user would also like a downloadable version if feasible without material
engineering overhead. First consider a lightweight installable web app, such
as a PWA, only if it is straightforward for the chosen deployment and works
with the authentication model. Be explicit that an installed web app still
requires the hosted services and an internet connection; it is not a native
offline desktop application. Do not add Electron, native installers, complex
packaging or an offline execution system solely for this request. If a useful
downloadable or installable option would add substantial work, document the
tradeoff and finish the online demo instead.

## Isolation and evidence boundaries

- The sample and its trusted regression tests are controlled by the project;
  do not permit uploaded repositories, arbitrary user commands or unrestricted
  execution. AI-generated patches are untrusted input.
- Execute candidate code only in a disposable, resource-limited sandbox with
  outbound networking blocked and no credentials or host Docker socket. Keep
  trusted tests separate from candidate-writable files. A current local Docker
  runner is partial work and is not evidence of a secure cloud runner.
- Pin and record scanner rules, the Trivy database and worker image; prepare or
  refresh required data outside the network-blocked run. Record coverage and
  tie validation evidence to the exact source and candidate. If assets are
  missing or outdated beyond the chosen policy, report the limitation.
- Separate public sample data from private operator logs and credentials. Do
  not expose the present loopback-only API, an Ollama port, local Docker
  socket or a developer's workstation directly to the public internet.
- Saved/replayed findings and patches are allowed only as an explicitly labeled
  fallback; they do not count toward the live end-to-end acceptance criteria.

## Next session: start here

1. Read `state.md`, `AGENTS.md`, this addendum and the relevant implementation
   plan/spec sections. Check `git status` and recent commits; another session
   may have ongoing changes. Preserve them and coordinate before editing shared
   files. Update the Genesis plan to reflect the online scope without claiming
   stale tests, a pending independent review or incomplete tasks are complete.
2. Translate this scope into bounded frontend, backend, integration and
   deployment work with explicit contracts and verification. Begin with work
   that does not require a service account; ask the user to sign in only when
   that account is actually needed.
3. Connect the chosen accounts using the project-owned email; configure the
   public-read/approved-operator boundary and keep secrets server-side.
4. Complete and verify a real end-to-end run on the deployed URL, including
   Semgrep, Trivy, a live model-generated proposal, isolated checks, persistence
   and the labeled preview. Check denied access and representative failures.
   Report anything unavailable as a blocker, not a successful demonstration.
5. Provide the deployment link, short usage/setup instructions, actual test
   results, known free-tier limitations and the installable option if included.

## Provider references

- [Render free web services](https://render.com/docs/free): idle spin-down and
  ephemeral files affect availability and local SQLite persistence.
- [Supabase free-project pausing](https://supabase.com/docs/guides/platform/free-project-pausing).
- [Modal sandbox isolation](https://modal.com/docs/guide/sandbox-security-and-isolation),
  [network controls](https://modal.com/docs/guide/sandbox-networking) and
  [pricing](https://modal.com/pricing).
- [Gemini API pricing and data-use information](https://ai.google.dev/gemini-api/docs/pricing).
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby): confirm suitability
  for the project's intended use and current plan terms before choosing it.
