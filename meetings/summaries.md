UI idea 1 (minimal overview with left-side tabs) chosen for the initial Verra Patch demo before 9th December; target user is a general, less experienced developer, not a security engineer.



UI Selection

UI idea 2 (change proposed plus evidence) is more visual and detailed but could overwhelm users.

UI idea 1 gives a simple overview, with further detail available via tabs on the left; current frontend already resembles it.

Feedback on the demo could later justify moving toward UI idea 2.



Purpose of the Session

Answering the architecture questionnaire (about 100 questions, aim to finish at least 20) to support the research paper and the demo due before 9th December.

Discussion kept in English so the transcript is easier to review later.



Target User

Verra Patch targets a general or newbie developer who builds with AI prompts, not a security engineer.

Serving security engineers would require different features and components, which are not being built.

HARSH BODKHE framed the user as a developer checking whether their code has errors that could cause security issues.



Developer Pain Points

Semgrep and Trivy detect issues but give no patch; Verra Patch combines their findings in one platform and uses an LLM to generate patches.

Biggest pain after a scan: understanding the core error and the codebase, then applying a fitting remedy, which takes time and causes confusion.



Differentiation vs Scanners and AI Assistants

Verra Patch supplies codebase context to the fix, which a generic AI assistant lacks, and makes the workflow seamless.

Free tools like Codex give one pattern-based fix and change files on their own.

Verra Patch would offer two or three fix options and ask for developer confirmation at each step, showing what changes.



Decisions Made

UI idea 1 (illustrative wireframe, minimal overview) will be used for the initial demo.



First demo will target Python on a small repo with known vulnerabilities, user approval for every fix, and no cloud. Team will research Semgrep and Trivy before deciding scanner scope.



Product Scope and Workflow

Product is a code scanning and remediation tool, not a code generator: it scans an existing codebase, generates a patch, and opens a PR.

HARSH BODKHE proposed a structured flow (scan, fix, recheck) with the developer able to stop at any step.

Durvankur Chavan argued waterfall does not fit, since scanning and fixing happen non-linearly

Initial pass should follow a fixed procedure: scan, extract context, apply company coding standards, then patch

Sandbox regression testing of patches is part of the vision but too heavy for phase one.

Durvankur Chavan and Divyansh Srivastava stressed scanning quality as critical, over 50% of the project; scanning should stand on its own if patch generation falls short.



Accountability and Trust

The user approves every fix and is accountable; the tool makes no changes until the user accepts them.

AI patches cannot be fully trusted (AI may claim tests passed when they did not); the PR shows exact error location and changes so developers can verify.

Positioned as user-first for developers and learning, not organization-first or deployment-ready.



Scanners: Semgrep and Trivy

Semgrep finds code issues like exposed credentials not in .gitignore or missing login rate limits; it is customizable and needs well-written rules.

Trivy reportedly focuses on dependencies, container images and even Kubernetes clusters.

Divyansh Srivastava suggested dropping Trivy if it duplicates Semgrep, to reduce complexity and attack surface; Samarth Bhosale preferred keeping both for now. Scanner choice depends on research.



Demo Story

Demo is for the 9th of December presentation to judges.

Demo finding ideas: HTTP instead of HTTPS, credentials committed instead of gitignored.

During scanning, show which folders and dependencies are being scanned live (like Malwarebytes), instead of a loading screen.

If the AI provider or source control is down, show what would be sent, report the outage honestly, and escalate to a human rather than generate a risky patch.

Start from a demo repository with known vulnerabilities; onboarding (login, repo connection) can be pre-recorded as a video fallback.

Demo automation: scan repo, get Semgrep/Trivy report, generate patch with tests; human only approves and merges the PR.



UI Direction

Durvankur Chavan leans toward UI idea one; Divyansh Srivastava suggested an IDE-like view with highlighted lines and a terminal for Semgrep output.

Durvankur Chavan and Samarth Bhosale felt an IDE would just be another VS Code wrapper since diffs already show changes

Question to be revisited once the project is better understood



Validation and Feedback

Time/effort comparison with and without the tool needs real data; seen as marketing material for later.

Divyansh Srivastava proposed collecting written feedback via a Google form shared on LinkedIn with developers, students and security engineers.

Assumptions to validate: code is not business-critical if leaked, and errors lie in user code rather than external services or network health.



Open Concerns and Process

Divyansh Srivastava is unsure how patches will be validated without slow sandbox testing, and wants the team to agree on MVP features first.

Examiners will likely ask how the product differs from other AI code tools; expected to be answered in later layers.

Remaining layers: user journey and UI, architecture and internals; Divyansh Srivastava proposed future meetings of 50 minutes plus 10 minutes of summary.



Next Steps

(Durvankur Chavan) Generate an artifact from today's discussion defining what the product is, for team review

(Durvankur Chavan) Share the meeting transcript and minutes with the team

(Durvankur Chavan) Add project documents and daily minutes to a personal Git branch in the repo with commit messages

(Durvankur Chavan) Add requested extra questions to the PDF if teammates suggest any

(HARSH BODKHE) Research how Semgrep and Trivy work, today

(Everyone) Review layer 2 to 5 questions and research doubts before the next meeting

(Everyone) Research Trivy's role and decide whether to keep it alongside Semgrep



Decisions Made

First demo uses Python applications and small repositories; more complexity comes later

Cloud is excluded from the first demo and kept as future scope

No time/effort comparison table for the first prototype


---------


Layer 2 (user journey and UI) answers for Verra patch converged on priority-labeled findings, a guided parent/child fix workflow, staged fix progress, confidence-based human review, and one connected page for the end-to-end flow.



Dashboard and Triage (Block A)

Dashboard after onboarding should help developers instantly see the most critical findings: priority labels, severity, and visual cues that flag what needs immediate action.

Durvankur Chavan initially framed it as repo access then vulnerability discovery; Samarth Bhosale refocused it on prioritization

For demos, recent findings deserve the most attention, then priority-based findings and remediation progress; metrics also help.

Each Semgrep or Trivy finding should show its own entry with the details below.

Vulnerability name, severity, scanner source (Semgrep or Trivy)

Affected files and dependencies, risk description and risk factor

Suggested remediation and appropriate actions

Samarth Bhosale proposed a guided workflow linking parent and child errors, so developers fix in the right order (bottom-up or top-down) depending on the vulnerability.

Triage (reviewing static analysis alerts and assigning resolution status) should sort findings by priority, show affected repositories, and show a patch example not hardcoded to the sample; HARSH BODKHE added user filtering and selection.

Durvankur Chavan considered marking sample data in the UI mostly unnecessary since it is rare; suggested a demo/sandbox mode with an indicator, e.g. in the left corner.



Finding Details and Remediation (Block B)

An LLM-generated description should explain each vulnerability (severity, why it matters, what it can lead to, risk factors), with links to raw scanner output for deeper review.

Repo branch/revision, affected code, scanner, severity and uncertainties are all needed; Durvankur Chavan suggested splitting them into tabs, details left for design.

After 'propose fix', Durvankur Chavan proposed a staged progress bar, then a code diff, then a PR button once changes are accepted.

Stages: collecting context, generating patch, testing, code diffing, making the PR

Samarth Bhosale: show explanatory text instead of a plain loader; avoid exposing 'calling ChatGPT' and handle service failures gently

HARSH BODKHE suggested a rescan option after each fix or batch of 3 to 4 fixes; Samarth Bhosale suggested letting developers comment on a patch so the LLM regenerates it before a PR.

Remediation screen should show the newest candidate first, with earlier failed attempts as short summaries in a history tab.

Example: attempt 1 build failed, attempt 2 tests passed but security scan failed, attempt 3 all checks passed

Diff view should show root cause, why changes were made, any codebase metric improvements, and a validating explanation; Samarth Bhosale floated developer-level personalized explanations as a later feature.



Validation, Failure and Review (Block C)

Build, test, Semgrep and Trivy check results should be color-coded, e.g. green for passed, red for failed.

Retry option suggested by HARSH BODKHE was set aside: Durvankur Chavan argued an unavailable service is likely down for a long time.

For false positives or unsafe patches, the AI should show a confidence level and request human review below a threshold (Samarth Bhosale suggested 50% to 70%).

PR preview should include description, diff, risk factor, proposed changes and trust level, shown as a short summary with tabs or nav buttons instead of everything at once.

Review uses approve, reject and request changes buttons with a comment box, tied to the specific patch so the agent does not repeat work on approved patches.



Usability and Design (Block D)

Primary nav: findings, remediation, PR; policies and audits could move to a secondary menu. Samarth Bhosale noted the full component list still needs understanding.

Durvankur Chavan proposed a top-right status label on patches (e.g. unapproved patch) that changes to approved PR after preparing the PR, usable in demo mode.

Empty, loading, permission denied and error screens should briefly explain what happened and prompt the first-time user to the next stage.

Accessibility ideas: higher contrast, custom themes, and minimal on-screen text.

Progress could use a segmented circular loader or a timeline view showing each completed step, so users need not refresh.



Next Steps

(Durvankur Chavan) Start going through the Layer 3 questions, until 7:00 PM



Decisions Made

If a required scan is unavailable, Prepare PR is grayed out with a message that services are unavailable

The end-to-end demo flow runs on one connected page, not a separate page per step



Layer 3 answers drafted: React frontend with FastAPI backend, real (not mocked) scanner services, modular build, and ID-based checkpoints for retries, deduplication and refresh recovery. Semgrep/Trivy input fields need research.



Tech Stack and Components

TypeScript was picked because AI tools generate it well, but may be replaced later if it hits scalability roadblocks.

React stays because most team members know it, which helps explain the UI design.

Component responsibilities drafted:

UI: React dashboard; API: FastAPI (auth, request logic)

Job worker and AI adapter: the LLM remediation agent working under the hood

Scanner adapters: Semgrep and Trivy; validation runner: isolated sandbox

Python and SQL for backend work; patches generated in whatever language the user's project uses.

Repository docs, coding standards and deployment constraints are treated as context given to the agent; user can supply a recommended stack.



Development Approach

Monolith would be faster to build but hard to scale, so work is split into modules from the start.

Members build parts in parallel branches (e.g. scanner integration, backend) on a baseline; working branches get merged into main.



Job Recovery, Progress and Deduplication

Remediation must continue independently of the browser; frontend retrieves current status from the backend after refresh.

Durvankur Chavan proposed tracking each patch with a unique ID and per-step checkpoints, so a failed step retries with its context instead of restarting.

Same checkpoint approach covers worker crashes after branch creation and duplicate submissions or PRs.

For long jobs, status is stored in the database with a timer that rechecks and restarts looped tasks; industry standards as fallback.

Repeated scans: tag already-addressed findings; Durvankur Chavan would add a Temporal layer to track agent changes if it adds no engineering overhead.

Cross-session memory: attach compressed project metadata/checkpoints as LLM context instead of full logs, which use too much storage.

Showing checkpoints in the UI is open: Durvankur Chavan and Divyansh Srivastava want it visible to developers; Speaker 1 sees it as LLM-only context and an optional dashboard extra.



Scanner Inputs and Data Model

Semgrep output seems to include file name, line number, issue message and IDs in JSON; required agent input fields are still unclear and marked for later.

Trivy dependency finding fields (package, version, advisory, fix) also marked for deeper research.

Proposed data model: a project object (e.g. VeraPatch) holding context, referenced by all findings, attempts and PRs.

Findings, candidate diffs, check results and PRs to be linked to the source revision via a shared ID, following industry practice.



Services, Access and Storage

Scanner reports arrive through the API; malformed submissions rejected via JSON field validation or standards like OWASP Top 10, details deferred.

PostgreSQL suggested for finding status, diffs, check outputs and audit events.

GitHub is the initial repository provider; notify the user if the AI service is unavailable, with a backup demo video if services fail.

Permissions limited to the user's own repo privileges (standard GitHub read/write); kernel-level access was rejected.

Tool works on a local copy on the developer's machine and pushes patches to GitHub, not editing in the cloud; IDE plugin idea deferred.

Isolation via credential checks and project IDs per local session; Divyansh Srivastava suggested Redis or Kafka for requests, saving to the database only when needed.



Remediation Workflow and Demo

Draft job states: collect context, generate patch, apply patch, test (pass/fail branch), PR preparation, human review (approve, reject, change request).

Demo on 9 December will be staged and scripted; the question is read as what changes after the demo for real-world use.

Layer 3 considered done; two layers remain.



Next Steps

(Durvankur Chavan) Research what Semgrep output actually provides and share it in the group



Decisions Made

React frontend and FastAPI backend for now

Demo uses real scanner and integration services, not mocks


Verapatch Layer 4 questions answered at a high level, with many deferred past the 9 December demo; research paper must be ready by the 7th or 8th, and roles were split for paper, scanners and frontend.



Patch Context and Data Safety (4.1 to 4.4)

Agent needs the repository and the scan JSON; test context means regression and unit tests plus project rules, treated as standard across code bases.

API keys and environment variables must never reach an external model; a sanitizing layer between local workspace and provider was proposed.

For the demo, accuracy and availability matter most; privacy matters long term, and cost should be explained using industry standards if asked.

Agent output should be a validated, schema-agreed JSON covering root cause, affected file, line number, fix and potential side effects.



Permissions and Prompt Injection (4.5 to 4.6)

Agent gets read access for scanning and write access only for patch generation; PR creation and acceptance stay under human control.

Repo comments or scanned text telling the agent to ignore instructions are prompt injection; a sanitization layer should filter them before the LLM.

Speaker 1 argued this layer must be built in-house, not left to external scanners



Scanner Limitations

Semgrep's default rules missed issues in a teammate's test project; custom rules in a YAML file found core vulnerabilities the baseline missed.

Free tiers of Semgrep and Trivy are limited; the team may end up using neither, and scanning is seen as the hardest, foundational part.

Scanning must work across arbitrary code bases (monolith or microservices); building a custom scanner would be a sub-project of its own.



Failure Handling and Retries (4.7 to 4.15)

Sandboxing untrusted builds and tests (4.7) is a genuine question with no answer yet; flagged for later research.

When no safe patch is possible or changes fall outside permitted paths, reject it, give the technical reason, and escalate to a human.

For Trivy findings with no fixed version or unreproducible findings, show a low confidence score and route to human review rather than looping.

Proposed retry limits: max 2 to 3 attempts, about $1 cost each, 10 to 20 minute duration, with rare cases escalated to an on-call engineer.

Pre-PR validation would rescan (e.g. Trivy) to confirm the finding is gone and no new ones appeared; specific tests still undecided.

A changed repository after validation would be treated as a new problem with a new ID, restarting the cycle.



Reviewer Evidence and Approval (4.16 to 4.20)

Reviewer should see a confidence score, a short summary of agent actions, and the diff, optionally with links to tests run.

PR states (draft, open, human-approved, merged) would be shown as labels in the UI.

Preventing the agent from impersonating a reviewer (4.18) was flagged as important but deferred to future scope.

If a reviewer finds a new security risk, a rollback window or session timer to restore previous changes was proposed.

Red-team checks need real checkpoint validation, not the agent's claim that tests passed; seen as an open industry problem for later.

Fallback if patching fails: position the product as a scanner giving vulnerability insight and confidence scores.



Project Scope and Approach

Many questions target the full product rather than the demo; they will be revisited after the MVP, roughly 2 to 3 months out.

Team sees 4 to 5 months to build a sellable product; current priority is any working patch generator for the 9 December demo.

Speaker 1 raised that demo build plan, models, providers and a proper agent harness still need research, citing a prior 'human layer' approach.



Research Paper and Team Roles

Paper must be ready before the 7th or 8th or the team cannot present; plagiarism must first be reduced to around 10.

Selected journal costs 1500 rupees and provides a format; confirmed reliable despite Patel sir suggesting a different standard.

Split: two on the research paper, one researching Semgrep and Trivy's role, one refining the basic frontend already built.

Claude access is a question for paper work; one member's subscription has lapsed, Codex may be used instead.



Next Steps

(Speaker 1) Check whether Codex is available for the research paper work

(Speaker 1) Send the file to the team

(Speaker 3) Answer the remaining 20 questions using industry-standard practices

(Speaker 3) Create the build-ready project PRD document described in the PDF

(Speaker 3) Ask a scanning specialist how teams fine-tune third-party scanners

(Speaker 3) Share the journal link and format

(Speaker 3) Finalize research paper with one teammate, reduce plagiarism to about 10, ready before the 7th or 8th

(Devansh) Fine-tune the frontend



Decisions Made

Research paper goes to the shared 1500 rupee journal, not IEEE

Humans control PR creation, acceptance and merging; the agent only generates patches


LAyer 5 

VeraPatch’s next step is to turn the current interface into a repeatable demo that takes a security finding through to a human-reviewable fix.
- Demo flow: Scan a small Python repository with Semgrep and Trivy, generate a patch, run checks, and show the diff with a PR preview.
- Human control: A real PR requires passing checks and a person’s permission. A person must also review it before merging.
- Fallbacks: If a model, scanner, or GitHub is unavailable, show a clearly labeled replay or preview. Missing checks must never appear as passed.
- Testing: Verify that each finding shows its own data, broken patches are blocked, and Trivy findings with no known fix go to human investigation.
- Before a pilot: Add stronger isolation, access control, monitoring, data protection, and incident recovery before processing real user repositories.
The PDF’s timelines, targets, and suggested owners are provisional and need team agreement.