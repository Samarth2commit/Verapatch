VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
TEAM WORKING DOCUMENT
VeraPatch
Layer 05: Reliability, Delivery, and Growth
20 answered questions | Team discussion draft | 06 Dec 2026
A practical set of recommended answers for building a repeatable security-remediation demo
and deciding what must change before a real pilot.
MEETING ALIGNMENT
The meeting discussed a general-developer audience, a simple connected interface, React with a
FastAPI backend, a small Python example, real scanner integrations, visible progress and human
control over changes. These answers build on that direction.
HOW TO USE THIS DOCUMENT
These are recommendations for review, not evidence that the demo, tests or controls already exist.
Timings, targets, roles and milestones are provisional. The team should confirm any unresolved
decision.
PROPOSED DEMO FLOW
Scan → understand finding → gather approved context → propose candidate → human confirms →
validate → reviewable preview or gated PR → human review
REQUIRED CONTROL
A real PR is allowed only after required real checks pass for the exact candidate and an authorized
person requests it. A human separately reviews any real PR before merge. Replayed data and
unavailable checks never satisfy the gate.
OPEN DECISION
The team favors a local demo yet also discussed GitHub integration. Local preview is the safe default;
a real GitHub PR requires a team-approved disposable repository and credentials.
RELIABILITY, DELIVERY, AND GROWTH 01
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
SECTION A / Q5.1–Q5.5
Demo implementation
Q5.1
What ordered tasks will turn the current mock-backed interface into an end-to-
end demo, and what does done mean for each task?
RECOMMENDED ANSWER
Build one complete path first. Each step below has an observable completion condition:
• 1. Confirm scope and inspect the code: Reuse the React interface and agreed single-page journey;
connect it to a modular FastAPI backend. Done: the team can identify every mock on the demo path and
the API contract for replacing it.
• 2. Prepare the sample and baseline: Create a small disposable Python Git repository with a known SQL-
injection example, a pinned Semgrep rule and dependency fixtures. Done: reset creates the same
baseline, records its real commit and produces the expected baseline finding.
• 3. Connect both scanners: Run and parse Semgrep and Trivy, preserving raw reports, scope, versions
and origin. Done: each finding has its own ID and relevant file or dependency, and partial or failed scans
do not appear clean.
• 4. Generate and inspect a candidate: Collect only approved, relevant context and use a configured
local model. Validate its structured response and show the explanation and diff. Done: a human can
select the finding, see the exact proposal and explicitly approve moving it into an isolated candidate
copy.
• 5. Validate the exact candidate: Apply the candidate only in a disposable restricted runner; run build or
syntax checks, trusted tests and both relevant rescans. Done: every required result, test count and
coverage is tied to the candidate commit and visible with its evidence.
• 6. Connect the interface and review handoff: Replace hard-coded finding, progress, diff and check
data with job-specific API records; retain checkpoints across refresh. Done: two different findings show
their own histories, and a human can inspect a clearly labeled PR preview.
• 7. Enforce the PR gate: Keep the real provider integration disabled unless explicitly configured for an
authorized disposable repository. Done: server-side tests block failed, missing, simulated, stale or
inconclusive required checks; a real PR requires an explicit human request and later human review.
• 8. Document and rehearse: Write tested setup, reset and fallback instructions, pin the required tools
and prepare a backup recording. Done: a teammate repeats the full intended path from a clean
environment and records what actually worked.
Note: These are implementation goals, not a claim that the components or checks already exist.
RELIABILITY, DELIVERY, AND GROWTH 02
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.2
Which sample repository, Semgrep input, Trivy input, and test fixtures must be
available to repeat the demo?
RECOMMENDED ANSWER
Use a deliberately vulnerable, non-sensitive Python repository created for this demo. The following are
recommended fixtures; verify them before presenting.
• Repository: A tiny SQLite search function using string-interpolated SQL, with a safe parameterized
candidate. Record the actual initial Git commit, dependency lock or pinned manifest, reset procedure
and allowed patch paths.
• Semgrep: A versioned local YAML rule that detects the chosen baseline, plus its actual JSON baseline
report and rule configuration. Confirm the same rule and scope no longer report the target after the fix.
• Trivy: A pinned, reproducible dependency and advisory with a reported fixed version, verified against
the selected Trivy database; save the report and database metadata. Add a separately labeled report
with a missing or empty fixed-version field. Do not hide unfixed results with an ignore-unfixed filter.
• Independent tests: Keep a trusted test suite outside the candidate's writable area. Include a normal
lookup, an injection input that exposes the vulnerable baseline, a known-bad candidate, at least one
collected test, and a syntax or build check.
• Other fixtures: Keep two distinct findings and job histories, malformed scanner input, a failed or
unavailable check, a changed revision and a replay candidate bound to its matching finding and
baseline. Include pinned offline assets where feasible.
Note: The exact package, advisory, rule and tool versions remain to be selected and verified; do not invent a
CVE or a fixed version.
Q5.3
How should someone start the demo in a clean environment, including any
required accounts or credentials?
RECOMMENDED ANSWER
The implementation team should provide a tested README and configuration example with the exact
commands used. Do not present proposed commands as already working.
• Prepare: Install the documented versions of Git, Node.js, Python, Semgrep, Trivy, the runner and any
selected local model. Prepare the Trivy database and model in advance if the presentation may be
offline.
• Initialize: Clone the application, install its pinned dependencies, generate or reset only the disposable
sample, record its baseline commit, and start the local database, FastAPI worker, restricted runner and
React UI as documented. Confirm their status before scanning.
• Accounts: The local preview path should require no GitHub account or hosted-model key. A live local-
model path requires the chosen model to be installed and running; any external model requires a
separate team decision and explicit data permission.
• Optional real PR: Only if the team enables it, use an authorized disposable GitHub repository and a
narrowly scoped, short-lived credential or GitHub App. Store credentials outside source control and
outside the runner; never print them in logs.
• Verify: Run the setup and sample checks on another clean machine or environment, note any network
requirement, and keep a tested reset and offline fallback with the demo.
Note: The transcript favors local processing but also discusses GitHub integration; confirm whether the first
presentation permits that external provider.
RELIABILITY, DELIVERY, AND GROWTH 03
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.4
What should the presenter do if a real model call, scan, or PR integration is
unavailable during the demo?
RECOMMENDED ANSWER
Show the error and state what did and did not run. Switch to a prepared fallback only after telling the
audience.
• Model unavailable: Show the failed or unavailable live call, then optionally select the prerecorded
candidate matched to this finding and baseline. Label it 'Replayed example'; continue with real checks
only if they actually run.
• Scanner unavailable: Show the failed scanner and, if useful, load a clearly labeled saved report for
illustration. Mark the required current scan unavailable; do not call it a pass or open a real PR.
• Runner unavailable: Show the proposal or blocked preview without running untrusted tests on the
presenter's host. Explain that required validation did not run.
• GitHub unavailable: Show the local PR preview with title, diff and evidence, labeled 'Preview - no PR
opened'. An uncertain write must be checked at the provider before any retry.
• Wider outage: Use a dated backup recording or screenshots, identify them as recorded, and state
which steps are live. The demo lead decides whether a reduced demonstration is acceptable.
Note: A fallback is useful for explaining the workflow, but it is not evidence of a successful live model, scan,
validation or PR.
Q5.5
How will the demonstration clearly show what actually ran, what was simulated,
and what a person still needs to approve?
RECOMMENDED ANSWER
Add a visible demo-mode indicator and a source label beside every important result, not only on the main
dashboard.
• Real: For a live scan, model call, test or provider action show 'Live' with the actual service, time, revision
and link to evidence where available.
• Saved or simulated: Use distinct labels such as 'Saved scan report', 'Replayed example', 'Recorded
video' and 'PR preview - no PR opened'. Show the date and source when known.
• Uncertain or missing: Display Failed, Unavailable, Skipped, Inconclusive or Stale as separate states;
never turn missing evidence into green success. Explain the next action.
• Human decisions: Mark selection of a finding, consent to create or validate a candidate, permission to
open a real PR, and the later source-control review as human actions. A local acknowledgement is not a
GitHub approval.
• Traceability: Show the selected finding, base and candidate commit, individual checks and current
blockers together. A model explanation or confidence score never substitutes for a real check.
RELIABILITY, DELIVERY, AND GROWTH 04
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
SECTION B / Q5.6–Q5.10
Testing and evaluation
Q5.6
What end-to-end test proves the intended path from a Semgrep finding to a
reviewable PR or labeled preview?
RECOMMENDED ANSWER
Run this test from a fresh sample and record the actual evidence:
• 1. Detect: Reset the controlled Python repository, record the base commit, run the pinned Semgrep rule
and verify the target SQL-injection finding appears.
• 2. Propose: Select that finding, inspect the bounded context, request a model proposal and confirm the
selected candidate. If replay is used, report it as a separate reduced-path test.
• 3. Validate: Apply the diff in a disposable candidate, record its commit, run real syntax or build checks
and an independent test suite with a nonzero test count, then rescan with Semgrep and Trivy under the
required policy.
• 4. Verify evidence: Confirm the normal lookup and injection test pass, the target Semgrep result is
absent under the same rule and scope, and no newly blocking findings appear. Link every result to the
candidate and scanner configuration.
• 5. Review: Verify the preview displays the actual diff, finding, revisions, results and limitations. For a real
PR path, explicitly request it only after the gate passes, confirm the provider head is the checked
commit and obtain a separate authorized human review.
• Negative control: Repeat with a deliberately broken candidate or unavailable check; assert that a
preview may be viewed but no real PR is created.
Note: A clean scan and passing tests increase evidence; neither proves that the code is secure.
Q5.7
What test proves a Trivy report with no known fixed version is handled without
inventing a patch?
RECOMMENDED ANSWER
Use a versioned Trivy-shaped fixture with an absent, null or empty fixed-version field, explicitly labeled as
synthetic or saved.
• Act: Ingest the report, select its dependency finding and request remediation under the normal
workflow.
• Assert: The UI displays 'No fixed version reported by this scan' and 'Needs human investigation'; it
retains the affected package, installed version, advisory and report origin where available.
• Protect: Assert that no invented fixed version, unsupported automatic dependency upgrade, resolved
status, retry loop or real PR is produced for that finding. Any manual mitigation remains a human
decision and is labeled separately.
• Repeat: Test all three missing-value forms and a separate verified finding that does have a fixed version,
so a parser bug cannot silently classify every case as unknown.
Note: No fixed version in one report means the scan did not report one; it does not prove that a fix can never
exist.
RELIABILITY, DELIVERY, AND GROWTH 05
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.8
Which tests prove that failed, missing, or stale required checks block a real PR?
RECOMMENDED ANSWER
Test the gate on the server directly as well as through the interface, using a fake provider that records
calls.
• Failure and absence: Individually fail the build, trusted tests, Semgrep and Trivy; then omit each
required result. Also test running, skipped, unavailable, simulated and inconclusive results. Every case
denies the real-PR request and makes zero provider writes.
• Stale or mismatched evidence: Change the candidate head, relevant base revision, patch, required
policy, scanner rule, tool or database identity after validation. A mismatched or outdated required result
must block until the relevant checks are rerun.
• Coverage and integrity: Block zero collected tests, partial scan coverage, unreadable reports, altered
trusted tests or unverifiable candidate identity. Check that a successful process exit alone does not
hide remaining target or new blocking findings.
• Positive control: With every required check genuinely passing for the same candidate and current
policy, enable the authorized disposable provider, obtain explicit human consent and confirm exactly
one PR request. Provider-side review remains separate.
• Bypass attempt: Call the API directly with a forged 'passed' flag or a simulated result; the backend
independently rejects it and explains the blocker.
Note: Define the exact required checks and blocking severity policy before implementation; the defaults
above are proposed safeguards.
Q5.9
How will the team test that different findings and remediation jobs display their
own data rather than the same hard-coded example?
RECOMMENDED ANSWER
Create at least two deliberately different findings with different IDs, titles, locations, candidate diffs and
check histories.
• Navigate: Open each finding and start separate jobs. Assert the selected finding ID, path or package,
explanation, diff, status and check output match that job only.
• Switch and reload: Move repeatedly between jobs, refresh and reopen the app; confirm each job retains
its own latest state and previous attempts.
• Change outcomes: Make one candidate pass and the other fail or stop. Confirm status, counts and
evidence remain different and dashboard totals are derived from stored records.
• Guard references: Try an invalid or mismatched job-to-finding ID; the API must reject it or return a clear
not-found state instead of displaying another example. Add project-level authorization tests before a
multi-user pilot.
Note: A screenshot alone is insufficient; automated assertions should inspect the API records and the visible
UI.
RELIABILITY, DELIVERY, AND GROWTH 06
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.10
How will people judge patch usefulness, regressions, review effort, and time to a
reviewable change? Mark target values provisional.
RECOMMENDED ANSWER
Evaluate on a small, varied set of known findings. Include failed, abandoned and no-patch cases; compare
assisted and manual workflows on matched cases and record sample size.
• Usefulness - proposed target: At least 70% of all eligible assigned findings result in a candidate an
independent reviewer rates useful or accepts with reasonable edits. Count no-candidate and failed jobs
in the denominator; record reasons.
• Regressions - proposed target: Zero confirmed regressions in the controlled evaluation set, based on
trusted tests and human review. Record test coverage and limitations; zero observed is not a guarantee
for other projects.
• Review effort - establish baseline: Record reviewer minutes, substantive comments, changed lines and
whether major rework was required. Compare the median with the matched manual process; set a
target only after a baseline exists.
• Time and completion - proposed targets: Aim for at least 80% of eligible cases reaching a reviewable
change and a median of 10 minutes or less for completed cases, measured from selection to evidence-
ready preview. Report incomplete jobs and review time separately.
• Cost and honesty: Record model or compute cost, retry count, actual tool origins and scanner
coverage. Report live and replayed results separately; do not claim time saved or production readiness
from a single demo.
Note: All numerical targets are provisional, not results. Use enough examples and more than one reviewer
before drawing conclusions.
RELIABILITY, DELIVERY, AND GROWTH 07
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
SECTION C / Q5.11–Q5.15
Operations and incident response
Q5.11
What logs should connect the finding, job, model call, validation results, and PR
without exposing source secrets?
RECOMMENDED ANSWER
Use structured events with a shared trace ID and separate project, finding, job and attempt IDs. Record
only what is needed to reconstruct the workflow.
• Lifecycle: Timestamp, actor type, event, status and reason; project or repository alias, job and attempt
IDs, base and candidate commit identifiers, plus retry and cancellation events.
• Model: Provider or local model identifier, request ID, duration, token counts or measured cost, outcome
and context-manifest digest. Exclude raw prompts, source snippets, model responses and credentials
by default.
• Validation: Check name, real or replay origin, runner identity, start and end times, status, exit outcome,
test count, scan scope, tool and rule or database version, candidate commit and protected evidence
reference.
• Review: Human consent or decision, applicable candidate, PR identifier and link if real, provider-write
outcome, and whether approval came from the actual provider or was only a local acknowledgement.
• Protect: Redact secrets before any optional diagnostic output, restrict and audit log access, encrypt
stored evidence and apply retention. Secret filtering can miss data, so avoid collecting unnecessary
content in the first place.
Note: Do not store API keys, environment-variable values, access tokens or full repository contents in
general-purpose logs.
Q5.12
Which basic metrics or alerts would reveal stuck jobs, scanner outages, excessive
retries, or unexpected cost?
RECOMMENDED ANSWER
Start with a small operational dashboard and alerts. The thresholds below are initial proposals, not
measured service commitments.
• Jobs: Track queued, running, completed, failed, interrupted and blocked jobs, plus queue time, job
duration and worker heartbeat. Alert when a worker has no heartbeat for 2 minutes or a job exceeds its
15-minute budget.
• Scanners: Track scan success, failure, timeout, partial coverage and last successful run for each tool.
Alert after 3 consecutive failures in 10 minutes or when a required scanner becomes unavailable during
a demo.
• Retries: Count attempts per job and repeated failures by stage; alert when a job reaches the configured
retry cap or failures cluster. Prevent loops rather than relying only on an alert.
• Cost: Track measured model spend and calls per job and day when the provider is metered. For an initial
pilot, propose a configurable $2 per-job ceiling and a team-set daily ceiling; stop further calls at the
limit.
• Gate and evidence: Count blocked PR requests and their reasons, stale checks, validation failures and
unknown provider-write outcomes. Investigate sudden changes, especially a spike in blocked or
inconclusive checks.
Note: Review thresholds after the first real observations; avoid collecting secrets or per-customer code in
metrics labels.
RELIABILITY, DELIVERY, AND GROWTH 08
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.13
What timeouts and recovery actions should apply when an AI service, scanner,
worker, or repository provider stops responding?
RECOMMENDED ANSWER
Use explicit, configurable budgets. These starting values are provisional and should be tested on the
team's actual hardware.
• Model: 90 seconds per call: Allow at most one automatic retry for a transient, safe-to-repeat call, with
backoff and jitter; apply the job cost cap. Then mark it unavailable and offer a separately selected
replay or human investigation.
• Scanner: 2 minutes per run: Stop and record a timeout or partial result; never mark it clean. Allow a
bounded safe retry when available. A saved report can explain the demo but cannot satisfy the current
required scan.
• Validation: 5 minutes per check: Terminate the isolated process at its budget, collect safe metadata,
clean up the runner and mark the check timed out or inconclusive. Adapt limits for real workloads later.
• Worker: heartbeat every 30 seconds: After 2 minutes without a heartbeat, mark the attempt
interrupted, release or expire its lease and resume only from a durable, verified checkpoint. Use
idempotent job keys to prevent duplicates.
• Provider: 30 seconds per request: If a write times out, its result is unknown. Search for the branch or
PR using the stored operation marker and candidate before any retry; do not blindly create a duplicate.
Escalate if reconciliation is uncertain.
• Whole job: 15 minutes: Stop work at the overall deadline, preserve evidence and provide a clear human
next step. A timeout never turns into a passed check.
Note: Do not auto-retry non-idempotent provider writes until their previous outcome has been reconciled.
Q5.14
How should the team diagnose and recover from a bad deployment or
compromised validation runner?
RECOMMENDED ANSWER
Treat these as different incidents with a shared first action: stop new risky work and preserve reliable
evidence.
• Bad deployment: Pause new jobs and provider writes; identify the failing release and affected jobs from
deployment and trace IDs. Revert to the last known-good release or disable the affected feature,
checking database compatibility before rollback.
• Suspected runner compromise: Immediately isolate the runner, stop its jobs and network access,
revoke or rotate any credentials it could access, and preserve relevant logs and snapshots outside that
runner. Treat its recent check results as untrusted.
• Assess impact: Identify affected candidate commits, repositories and any PRs; tell the responsible
owners, quarantine affected previews or PRs, and prevent merge until independent checks are rerun. Do
not assume an automatic rollback can safely undo a merged change.
• Recover: Rebuild runners from trusted images, update the vulnerable configuration, verify access and
network restrictions, and rerun required checks on clean infrastructure. Restore service only after an
owner signs off.
• Learn: Document the timeline, cause, impact, remediation and follow-up owner; test backups and the
recovery procedure. Escalate to the appropriate security contact when actual data or credentials may
be exposed.
Note: Maintain the incident runbook before processing real repositories; a local demo does not establish pilot
incident readiness.
RELIABILITY, DELIVERY, AND GROWTH 09
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.15
How will configuration, credentials, access controls, and retention differ between
the demo and a real pilot?
RECOMMENDED ANSWER
Use these as proposed defaults and review them with the people responsible for the pilot.
• Configuration: Demo: documented local-only defaults, disposable fixtures and provider writes off. Pilot:
separate environments, reviewed settings, allowlisted repositories, encrypted transport and storage,
and versioned policy changes.
• Credentials: Demo: none for preview; optional short-lived credential only for a permitted throwaway PR.
Pilot: a secret manager, least-privilege service identity, rotation and revocation; never mount provider
credentials into an untrusted validation runner.
• Access: Demo: a single local operator on a trusted machine. Pilot: authenticated users, repository-level
authorization, least privilege, separate reviewer identity and audit trails. A project ID alone is not access
control.
• Source and provider: Demo: sample data and a local model by default. Pilot: process only explicitly
authorized repositories and approved model destinations; document data use and keep untrusted code
isolated.
• Retention - provisional: Demo: delete disposable workspaces and temporary data after the session.
Pilot: delete source workspaces promptly after jobs; propose 30 days for operational logs and 90 days
for security audit events, subject to contracts, legal needs and owner approval. Define deletion and
backup expiry too.
Note: Local processing does not remove the need to protect secrets or isolate untrusted code.
RELIABILITY, DELIVERY, AND GROWTH 10
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
SECTION D / Q5.16–Q5.20
Milestones and the full application
Q5.16
What must be working before the demo is presented, and who makes the go/no-go
decision?
RECOMMENDED ANSWER
Recommend a named demo lead as the final go/no-go decision maker, with the scanner owner and
validation/security owner reporting their results. Names and authority must be agreed by the team.
• Full live-demo bar: A clean reset and startup work; both scanners detect the prepared cases; the
selected local model produces a candidate; an independent runner performs the required build, tests
and rescans; and the UI connects finding, diff, evidence and labeled preview.
• Trust and control: Two findings display different records; failed or missing checks visibly block real PR
creation; no unintended repository writes occur; and the human actions are clear. If a real PR is
enabled, verify the authorized disposable repo, exact candidate and separate human review.
• Rehearsal: Complete at least two rehearsals, including one clean setup and one deliberate outage.
Record actual runtime, tool versions, blockers and the fallback recording.
• Reduced demo: If a live component fails, the lead may present a visibly labeled replay, saved report or
video as a reduced demonstration. The team must not describe it as a successful live integration or a
passed real-PR gate.
• Timing: The meeting mentioned a 9 December presentation; reconfirm the current deadline and the
rehearsal time with the team.
Note: A validation or security owner can recommend disabling the real-PR path even if the presentation
proceeds with a preview.
Q5.17
Which improvements should be prioritized after approval: stronger isolation, real
integrations, access control, persistence, monitoring, or something else?
RECOMMENDED ANSWER
Prioritize the controls that make real repository use safe and repeatable, then expand integrations and
usability.
• 1. Isolation and independent validation: Harden disposable runners, network and credential
boundaries, trusted tests, patch-path restrictions and the server-side fail-closed gate.
• 2. Identity and data protection: Add authentication, repository authorization, approved model and data
flows, secrets management, retention and audit controls before onboarding external code.
• 3. Durable execution: Persist jobs and attempts, implement checkpoints, cancellation, recovery and
idempotency, and verify backups and restore. A small local store may suit the demo; PostgreSQL was
discussed for the larger application.
• 4. Real integrations: Harden Semgrep and Trivy coverage and provenance; then add an opt-in GitHub
integration for authorized repositories, safe provider-write reconciliation and genuine reviewer status.
• 5. Monitoring and user learning: Add alerts, runbooks, cost controls and evaluation, then improve
onboarding and explanations based on observed developer feedback. Scale across more languages or
organizations only after the core is reliable.
Note: These are overlapping workstreams: pilot security, access control and monitoring are entry
requirements, not features to add after accepting sensitive code.
RELIABILITY, DELIVERY, AND GROWTH 11
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.18
What technical or security evidence is required before real user repositories or
sensitive code can be processed?
RECOMMENDED ANSWER
Require an explicit pilot-readiness review and a repository owner's permission before connecting real
code.
• Threat model and data agreement: Document what code is processed, where it runs, which model or
provider receives which data, retention and deletion, and the risks accepted by the repository owner.
• Isolation evidence: Show tests for malicious repositories, command injection, network and credential
access, symlink or path escape, resource exhaustion and attempts to alter the trusted tests or scanner
policy. Record results and unresolved limitations.
• Access evidence: Demonstrate authenticated repository-specific authorization, least-privilege
credentials, separate human review, secret storage and rotation, and denial of cross-project access.
• Validation evidence: Demonstrate independent checks on the exact candidate, stale and missing-check
denial, provider-write reconciliation, traceable logs and no agent impersonation of a reviewer.
• Operational evidence: Exercise incident containment, rollback, clean-runner rebuild, backups and
restore; assign an incident owner, monitor failures and cap costs. Have the technical and security
owners sign off on open risks.
• Safe rollout: Start with a small, explicitly authorized, low-sensitivity repository and expand only after
reviewing results. Privacy requirements for sensitive code must be agreed before any transfer to an
external model.
Note: Filtering prompts or secrets is useful but cannot by itself guarantee prompt-injection prevention or
complete secret removal [R1].
RELIABILITY, DELIVERY, AND GROWTH 12
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
Q5.19
What are the main unresolved decisions, risks, owners, and milestones for moving
from demo to pilot?
RECOMMENDED ANSWER
Assign actual people at the next meeting. The roles below are proposed; TBD means no confirmed owner.
• Scanner reliability - scanner owner TBD: Select and verify the Semgrep rule, Trivy advisory, database
and coverage. Harsh offered to research the scanners in an earlier discussion; confirm whether he owns
this deliverable. Milestone: verified fixtures before demo.
• Model and data boundary - AI owner TBD: Choose a local model, candidate schema, available hardware
and permitted data flow; decide whether any external service is allowed. Milestone: working live path or
an explicitly labeled fallback before demo.
• Runner and real-PR gate - security/validation owner TBD: Resolve the sandbox design, independently
controlled checks, stale evidence, permissions and safe PR behavior. Milestone: demo gate tests before
presentation; hardened evidence before pilot.
• Product and integration - demo lead / frontend / backend owners TBD: Confirm the scope, one-page
workflow, GitHub-vs-preview choice, persistence and job recovery. Milestone: two distinct findings and
two rehearsals before demo.
• Pilot security and operations - pilot lead TBD: Resolve identity, repository consent, retention, incident
response, budget and monitoring. Milestone: a documented readiness review and approval before real
or sensitive code.
• Feedback and evaluation - product owner TBD: Choose a representative evaluation set, reviewers and
provisional targets. Milestone: conduct a demo debrief, prioritize findings, then run a limited approved
pilot.
• Planning horizon: Treat the first 1-2 weeks after demo approval as a proposed period to close critical
demo gaps and design controls; schedule a pilot only after evidence and team capacity are reviewed.
Do not treat a date as a security sign-off.
Note: Record each risk with likelihood, impact, owner, due date and blocking milestone; update it after every
review.
Q5.20
How will feedback from the demo update the product requirements, architecture,
reliability plan, and next implementation tasks?
RECOMMENDED ANSWER
Within a proposed 48 hours of the demo, hold a short debrief and capture observations rather than only
opinions.
• Collect: Ask developers what confused them, whether the finding and diff were understandable, which
evidence they trusted, what they would change and whether the workflow helped. Record failures,
timings and source labels from the demo.
• Update requirements: Turn repeated user problems into specific user stories and acceptance criteria.
Mark decisions as accepted, rejected or still open; do not present one viewer's preference as proven
demand.
• Update architecture: Record choices or revisions for context handling, job checkpoints, runner
boundaries, data storage, scanner scope and GitHub integration, with the reason and alternatives.
• Update reliability and security: Add observed failure modes, proposed service objectives, alerts,
runbook changes and unresolved risks. Keep targets provisional until the team has measured a
baseline.
• Create work: Turn approved changes into prioritized tasks with an owner, dependency, acceptance test
and milestone. Re-test affected flows and bring unresolved trade-offs to the next decision meeting.
• Close the loop: Share a short decision log with the team and arrange a follow-up with selected testers;
compare results against the original questions and revise the roadmap.
RELIABILITY, DELIVERY, AND GROWTH 13
VERAPATCH / ENGINEERING WORKBOOK LAYER 05 / DISCUSSION DRAFT
SECTION E / CONTEXT
Sources and notes
The transcript and earlier draft establish project context. External guidance informed the proposed
safeguards; it does not certify VeraPatch or replace the team's review.
Meeting transcript
VERAPATCH MEETING TRANSCRIBE (1).pdf, pp. 1-6, 34-35, 48-49 and 67-69. The attached 87-page transcript
covers the team's earlier Layers 1-4.
Earlier implementation draft
VERAPATCH
BUILD
_
_SPEC.md, 6 Dec 2026. It is a working draft based on an earlier Layer 1 transcript; later
team discussions in the attached transcript take precedence where they differ.
R1 - OWASP
LLM Prompt Injection Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/
LLM
_Prompt_Injection_
Prevention
Cheat
Sheet.html
_
_
R2 - Trivy
Vulnerability filtering and unfixed statuses: https://trivy.dev/docs/latest/configuration/filtering/
R3 - GitHub
Choosing minimum permissions for a GitHub App: https://docs.github.com/en/apps/creating-github-apps/
registering-a-github-app/choosing-permissions-for-a-github-app
R4 - NIST
Incident Response Recommendations, SP 800-61 Rev. 3: https://csrc.nist.gov/pubs/sp/800/61/r3/final
RELIABILITY, DELIVERY, AND GROWTH 14