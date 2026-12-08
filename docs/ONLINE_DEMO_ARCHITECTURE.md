# Online demo architecture

**Status:** D19 implementation; no service account, secret, paid resource, or
deployment has been created. This document records the bounded design to make
the next implementation slices reviewable. It does not claim that a hosted run
has succeeded.

## Decision

Use one same-origin web application for the public interface and API, with
durable state and identity supplied by Supabase. Keep execution and model
access server-controlled. The intended components are:

| Boundary | Planned owner | Responsibility | Never receives |
| --- | --- | --- | --- |
| Public viewer | React UI served by the web app | Sanitized, read-only sample history | Operator controls, prompts, secrets, private logs |
| API and coordinator | FastAPI on Render | Authorization, job state, evidence, rate limits, API-to-provider calls | Arbitrary repositories or shell commands |
| Identity and durable state | Supabase Auth + Postgres | Operator identity, allowlist, job/evidence persistence | Client-side service-role credentials |
| Validation controller | Trusted worker code | Starts and collects one sample validation | AI-generated candidate execution privileges |
| Candidate sandbox | Modal Sandbox | Runs the pinned candidate, trusted checks and scanners | Network, secrets, Docker socket, host access |
| Patch provider | Gemini API | Returns a proposed diff for bounded public sample context | Repository write, runner, review or provider-PR capability |

Render is the default web host because it can serve the existing Python API and
the built frontend from one HTTPS origin. That keeps D20/D21 smaller than
splitting a static host and API only to reintroduce CORS. Vercel remains a
reasonable static-view alternative, but it is not the validation worker.

The web service is not the source of durable state: Render Free instances can
sleep after 15 minutes and have an ephemeral filesystem, while its free
Postgres expires after 30 days. Supabase owns persistent jobs and evidence.
Free Supabase projects can pause after one week of inactivity, so the public
view must explain cold-start/unavailable errors instead of treating it as an
uptime guarantee.

## Public and operator contracts

### Public data

`GET /api/public/demo` will return only an allowlisted projection of the
controlled sample's latest publishable evidence:

- sample identity and recorded base/candidate revisions;
- finding title, scanner, severity, location, origin, tool/rule/DB versions
  and coverage status;
- proposal and validation statuses, including `REPLAYED`, `UNAVAILABLE`,
  `INTERRUPTED`, `STALE` and `BLOCKED` exactly as stored;
- the explicit `Preview — no PR opened` label and local-review distinction.

It will not return raw logs, source excerpts beyond the already-public sample,
full model prompts/responses, credentials, operator identities, private audit
events or an action/job token. A missing or stale public projection is an
honest unavailable state, not an empty clean result.

### Operator mutations

The initial sign-in flow is **Supabase email OTP** for allowlisted email
addresses. It avoids adding an OAuth provider before the demo needs one. Its
redirect/callback allowlist contains only the final Render HTTPS origin and
local development origin; no wildcard or preview origin is accepted for
operator sign-in.

The authentication contract is Supabase access-token authentication:

1. The frontend obtains an access token using Supabase Auth. Its publishable
   configuration is public; no service-role key is shipped to the browser.
2. Every mutation sends `Authorization: Bearer <token>` to the same-origin
   API. The API verifies issuer, audience, expiry and signature, then checks
   the stable subject against a server-side `operator_allowlist` record.
3. The API rejects missing, expired, forged and unapproved identities before
   looking up a job. It also enforces an allowlisted Origin and an idempotency
   key. If cookie authentication is introduced later, add CSRF validation then;
   it is not a substitute for authorization.
4. Only approved operators may create a sample scan, request a proposal,
   prepare/validate a candidate or submit a local review. The client hiding a
   button is never a security control.

The future API names may change, but their roles must remain separate:
`POST /api/operator/runs`, `POST /api/operator/jobs/{id}/proposal`,
`POST /api/operator/jobs/{id}/validate`, and
`POST /api/operator/jobs/{id}/reviews` all require the above check. Provider
PR routes remain hard-disabled.

`validate` additionally requires the current `expected_version`, `attempt_id`,
`patch_id`, `diff_digest`, `candidate_sha` and an explicit confirmation from
the operator. The coordinator atomically compares every value with the stored
current proposal/candidate before scheduling work; a mismatch returns a stale
conflict and starts no worker. This preserves the local candidate-admission
binding rather than trusting a browser's current screen.

## Durable state and lifecycle

Supabase Postgres will own the existing project, finding, job, proposal,
candidate, check, preview and review records. Add `operator_subject`,
`started_at`, `lease_expires_at`, `worker_image_digest`, scanner/rule/DB
identifiers and sanitized evidence references as the hosted migration requires.
The public projection is derived from those records rather than a second,
hand-maintained data store.

All application tables use row-level security. `anon` and ordinary
`authenticated` roles receive no direct policy for jobs, evidence, reviews,
audit events or the operator allowlist; the browser uses Supabase only for
Auth. The FastAPI service accesses data with a server-only database/service
credential. A dedicated sanitized public projection is read through the API,
not by granting broad table access.

The coordinator owns transitions. A job is admitted only after authorization,
the selected controlled sample revision and a single active-job/concurrency
check are committed. A restart marks an expired running lease `INTERRUPTED`
and preserves the evidence already collected. An identical idempotency request
returns the original job; it never starts a second model call or sandbox.

## Isolated validation contract

The worker controller first scans the recorded base revision, then creates a
disposable candidate workspace from that exact pinned sample only. It launches
a prebuilt, digest-pinned Sandbox with:

- `block_network=True`, no inbound endpoint, no credentials and no Docker
  socket;
- fixed CPU, memory, PID and wall-clock budgets;
- candidate-writable files separate from read-only trusted tests, scanner rules
  and prepared scanner database assets;
- Semgrep and Trivy versions, rule digest, Trivy DB identity and worker image
  digest captured with each check.

The baseline Semgrep and Trivy results and the candidate rescans must use the
same worker image, scanner versions, rule digest and prepared Trivy database.
The controller stores both coverage records and rejects comparison when those
identities differ or either baseline is not live. The controller, not candidate
code, collects sandbox output and writes evidence back through its server-side
credential. Candidate code never receives a credential or callback token.
Missing or stale scanner assets, a timeout or an isolation failure produces a
non-passing status; there is no host fallback.

Modal explicitly requires a payment method and can bill usage after its free
credit. Therefore `OPERATOR_RUNS_ENABLED` stays false and no Modal workspace
or worker is created until the owner explicitly consents to that billing
boundary. Before any run, configure and record both a workspace usage budget
and a net-charge spend limit; their numeric values need explicit owner approval
because a zero spend limit can still consume free credits. The architecture is
ready for a different isolated-worker provider if that consent is declined.

## Model boundary

The API supplies Gemini only a bounded allowlisted excerpt from the controlled
sample, the selected finding and the displayed context manifest. It limits one
active proposal per operator, two attempts for a finding/candidate path and
records model identity, request duration and result origin. Unsafe, malformed,
out-of-scope or unavailable responses remain blocked; they do not silently use
the replay example.

Gemini's free tier is appropriate only for this non-sensitive sample: its
pricing documentation says free-tier content can be used to improve products.
Search grounding is not enabled. A provider key will be stored only in the web
service's server-side secret configuration after the user signs in; it is never
committed, displayed or pasted into chat.

## Cost and rollout gates

| Service | Current free-tier constraint | Required action before enabling it |
| --- | --- | --- |
| Render | Free web instances sleep after 15 minutes; local storage is ephemeral; 750 instance-hours/month; usage can suspend a service without a payment method | User sign-in; keep durable data off local disk; verify dashboard usage/spend policy |
| Supabase | 500 MB database, 50,000 MAUs and two active Free projects; pause after one inactive week | User sign-in; create only the project-controlled Auth/Postgres instance; test pause/recovery messaging |
| Modal | Starter has monthly credits but a payment method is mandatory; usage is billed by compute | Obtain explicit user consent before adding a payment method or starting any sandbox; set and record both workspace usage-budget and net-charge spend-limit values |
| Gemini | Limited free-model/rate availability; free-tier content can be used to improve products | User sign-in; verify the offered model/rates; send only the controlled sample and apply strict request limits |

1. **Read-only deployment:** deploy the public shell plus a sanitized
   projection with all operator routes disabled by configuration. This can be
   useful before a worker is authorized, but is not an end-to-end live run.
2. **Authenticated operator setup:** connect Render and Supabase, configure the
   allowlist and prove direct mutation denials before exposing run controls.
3. **Live integrations:** only after separate sign-ins and the Modal billing
   consent, configure Gemini and the isolated worker. Pin assets before the
   network-blocked validation run.
4. **Release evidence:** run the actual deployed sample path, including both
   real scanners, a live model proposal, isolated checks, restart persistence,
   a denied mutation and the labeled preview/local-review flow. Until then,
   every fallback remains explicitly replayed or unavailable.

A PWA is deliberately deferred. A manifest/service worker is small, but it
would not make the authenticated, hosted worker available offline; add it only
after the web flow is deployed and verified.

## Evidence to collect in later tickets

- D20: anonymous browser proves public data is visible while action controls
  are absent or disabled.
- D21: direct API tests prove missing, expired, forged and unapproved tokens
  are denied; an approved email-OTP identity is accepted; Supabase direct
  reads cannot expose private application tables.
- D22/D24: a real worker and model attempt record exact versions, durations,
  origins and failure states without exposing secrets; baseline/candidate
  Semgrep and Trivy identities are comparable.
- D25/D26: deployed HTTPS smoke test, denied operator action, service restart,
  actual end-to-end sample run and a review of the `Preview — no PR opened`
  boundary.

## Official references checked on 7 December 2026

- [Render Free services](https://render.com/docs/free)
- [Supabase pricing](https://supabase.com/pricing)
- [Modal pricing](https://modal.com/pricing), [billing](https://modal.com/docs/guide/billing), [sandbox networking](https://modal.com/docs/guide/sandbox-networking) and [sandbox isolation](https://modal.com/docs/guide/sandbox-security-and-isolation)
- [Gemini Developer API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
