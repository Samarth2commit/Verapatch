# VeraPatch Build Specification

**Status:** Implementation-ready demo handoff, prepared 6 December 2026; provisional technical choices remain subject to team review. **Source coverage:** the supplied 87-page meeting transcript records Layers 1–4. The supplied Layer 5 document contains recommended answers, not a recorded fifth-layer team discussion; its answers are used as clearly identified proposals. `summaries.md` summarizes those four discussions and the Layer 5 recommendations. No fifth-layer meeting transcript was found in the supplied project files. This does not prevent building the controlled demo, but Layer 5 recommendations must not be represented as team-approved decisions.

**For the coding harness:** Work in the VeraPatch repository identified below; re-inspect its current branch first. Deliver the controlled local demo before broader integrations. Label real and simulated behavior at the API and UI. Never let a simulated, missing, failed, inconclusive, unavailable, or stale required check authorize a real pull request (PR).

## Evidence, terminology, and current implementation

### Sources used

| Reference | Evidence and how to use it |
| --- | --- |
| **Meeting A** | [87-page meeting transcript](https://chatgpt.com/library?file_id=libfile_cc33cd79c6dc81919af25909396343f4&account_id=personal), pp. 1–5: UI choice, intended user and candidate options. |
| **Meeting B** | Same transcript, pp. 6–33: Layer 1 continuation. This is a separate recording with a restarted timestamp clock. |
| **Meeting C** | Same transcript, pp. 34–47: Layer 2, user journey and UI. |
| **Meeting D** | Same transcript, pp. 48–66: Layer 3, architecture, data and integrations. |
| **Meeting E** | Same transcript, pp. 67–87: Layer 4, AI remediation and security. The speakers state that the final 20 questions remain, pp. 82–84. |
| **Worksheet** | [VeraPatch_Deep_Discussion_and_UI_Worksheet.pdf](https://chatgpt.com/library?file_id=libfile_66ba7d05f020819181be6bc1dde40ebd&account_id=personal): 100 questions, UI sketches and the requested handoff. A question or illustration is not a team decision. |
| **Layer 5 proposals** | [VeraPatch_Layer_05_Questions_and_Answers.pdf](https://chatgpt.com/library?file_id=libfile_fff1ce35afd48191bd6758a9f06d8cd3&account_id=personal): Q5.1–5.20 are recommended answers, explicitly labeled a discussion draft. Treat them as implementation proposals, not a transcript or an approval. |
| **Team summaries** | [summaries.md](https://chatgpt.com/library?file_id=libfile_aebd33b8cb948191a54d5b05b3b8b1b0&account_id=personal): recap of Layers 1–4 and a short Layer 5 summary; dialogue prevails over a compressed summary if they differ. |
| **Earlier build draft** | [Previous VERAPATCH_BUILD_SPEC.md](https://chatgpt.com/library?file_id=libfile_ffeb9e5972c88191937442fad6b593df&account_id=personal): used as a technical starting point, updated here with the later discussions. It is not independent evidence of approval. |
| **Inspected code** | Private repository [Durvankur4/Verapatch](https://github.com/Durvankur4/Verapatch), main-branch head `6e84767058dac856ae54006c26c027b9dbca0999`, rechecked on 6 December 2026. Inspected its complete Git tree, root README, frontend package manifest, routing, in-memory store, mock data, hook and selected screens. No code was executed for this specification. A prior document reported that the reference dashboard returned HTTP 404; its current deployment and appearance were not checked here. |

**Existing code observed at that snapshot:**

- `frontend/` is a React/TypeScript/Vite application. `frontend/src/App.tsx` routes dashboard, findings, remediation, validation, project, policy, audit and PR screens. `frontend/package.json` contains React, React Router, Vite, TypeScript and Tailwind dependencies.
- `frontend/src/services/index.ts` is an in-memory store initialized from `frontend/src/mocks/data.ts`; `frontend/src/hooks/useVeraPatch.ts` subscribes to it. It creates local job-shaped records and changes mock PR/review states. This does **not** establish that scans, AI inference, isolated validation, Git writes or provider reviews occurred.
- `frontend/src/pages/DashboardPage.tsx` contains hard-coded metrics and navigation examples; `PullRequestDetailPage.tsx` displays hard-coded validation claims and can mark a mock PR approved locally. Replace, disable or explicitly label these on the demo path.
- The inspected tree contains frontend and documentation, with no backend/worker source at the repository root. README architecture claims describe intent; some listed paths differ from the inspected tree. Another branch or deployment may differ.

**Evidence labels:**

- **Confirmed direction:** explicit in the worksheet/project brief or substantially agreed in the meeting. It is product intent, not proof of implementation.
- **Discussed, undecided:** an idea or disagreement without a clear agreement.
- **PROVISIONAL RECOMMENDATION:** a concrete, reversible implementation default proposed here; confirmation is needed. Use it until the team replaces it.
- **Real** means the named action actually ran and evidence is inspectable. **Replayed/simulated** means saved or synthetic data or a controlled implementation was used. Result status and origin are separate fields.

### Decision register across the five layers

| Layer | Established direction and traceable source | Implementation consequence / qualification |
| --- | --- | --- |
| **1 · Product** | General developers are the first users (A Q1.1, 04:24–05:50); a small Python example, local processing and human control were discussed (B Q1.11, 36:12–37:03; Q1.14, 44:44–45:59; Q1.15, 46:36–49:17). | Local single-user demo for an existing sample repository. Do not promise general vulnerability coverage or automatic merge. |
| **2 · User journey** | Prioritize findings; show their source/severity and details (C Q2.1–2.4); make unavailable-check PR actions unavailable (C Q2.12, 20:44–22:32); a connected end-to-end page was selected (C Q2.20, 33:01–34:27). | Keep a minimal overview/left navigation, but make the selected finding, stages, diff, checks and review one connected workspace with tabs or expandable panels. Show actual evidence and explicit failure states. |
| **3 · Architecture** | React and FastAPI for now (D Q3.1, 01:30–03:30); real scanner/integration services as the intended demo (D Q3.1, 03:07–03:30); persist job status across refresh (D Q3.5, 08:39–11:07); GitHub initially (D Q3.13, 23:23–23:43). | Reuse React/TypeScript; use a modular FastAPI backend, real Semgrep and Trivy as the target, persisted attempts and a GitHub-compatible boundary. A labeled replay is outage fallback, not the planned live claim. |
| **4 · AI and security** | Human controls PR creation and acceptance (E Q4.5, 05:33–06:24); propose structured output and reject unsafe/out-of-scope changes (E Q4.4, pp. 70–71; Q4.8, 16:17–17:12). Isolation, exact checks and reviewer impersonation were left unresolved (E Q4.7, 11:36–15:19; Q4.11, 22:42–24:55; Q4.18, 30:10–31:30). | Make checks independent of AI claims and fail closed; the restricted sample runner and gate below are proposed designs, not already solved production controls. Never present a local demo click as provider approval. |
| **5 · Reliability** | Q5.1–5.20 have a recommendation document; the available transcript stops after Layer 4 (E pp. 82–84; Layer 5 proposals pp. 1–14). | Build a repeatable setup, outage states, testing and recovery using the defaults below, all **PROVISIONAL** pending team discussion. |

**Conflict and uncertainty:** The team briefly proposed a 50–70% AI confidence threshold (C Q2.13), but gave no calibration method. Never treat an uncalibrated number as a measured probability or allow it to bypass a human or a check. The team considered SQLite/PostgreSQL-like persistence, Redis/Kafka and even Temporal; only React/FastAPI and the need for durable status are clear. SQLite for this single-machine demo is a reversible proposal; PostgreSQL and a separate queue are later options. The 9 December demo date was discussed in the meeting, but must be reconfirmed; no deadline or owner is invented here.

## 1. Project overview

### Problem and users

Security findings still require a developer to locate the issue, understand relevant code and dependencies, choose a change, run independent checks and prepare a reviewable change. VeraPatch coordinates these steps and explains the evidence. Scanners perform detection; an AI model proposes candidate changes; a human decides whether to accept and merge them.

**Confirmed direction:** The initial user is a general application developer, including someone with limited security experience. The team distinguished this from a security-engineer-first product (Meeting A, Q1.1, 04:24–05:50 and 06:44–07:05). The developer selects a finding, inspects and accepts a candidate for isolated validation, and reviews the proposed PR. A human reviewer is responsible for the final review and approval; if a real provider PR is later enabled, an authorized repository reviewer performs provider-side approval and merging. A security specialist may give feedback or later review, but specialist workflows are not a first-demo requirement.

**Confirmed direction:** This is a security scanning and remediation workflow for an existing codebase, not a general app generator (B 07:42–12:38). Combining scanner findings, supplying project context, proposing a patch and making changes visible are intended (A 07:23–08:44 and 10:05–12:06). User approval of changes and human accountability matter (B Q1.4, 14:30–15:53; Q1.14, 44:44–45:59).

### Goals, non-goals, and demo story

**Goals:** an understandable finding-to-candidate-to-checks-to-review workflow; inspectable evidence; explicit developer control; preservation of the original checkout; visible failures and uncertainty; and a backend-enforced path toward real PRs. The intended presentation uses live scanners, a live local model and actual checks where available; a preview and labeled replay make outages presentable without claiming a live success (D Q3.1; Layer 5 proposals Q5.4–5.5).

**Demo non-goals:** general code generation or an IDE replacement; automatic merge or production deployment; organization or multi-tenant administration; arbitrary real repositories; cloud-hosted processing; comprehensive security claims; a real PR or provider approval by default; unsupported time-savings claims.

**Main story:** A developer opens a small local Python example with known issues, runs Semgrep and Trivy, chooses a Semgrep finding, reviews context and a candidate produced by a configured local model, explicitly authorizes validation in a disposable copy, and sees individual build, test, Semgrep and Trivy results tied to that candidate revision. The developer opens a clearly labeled local PR preview; an actual GitHub PR is an opt-in demonstration only when the separate provider prerequisites and gate in §6 are fulfilled. A second walkthrough shows a Trivy dependency finding, including a no-known-fix case. If a tool is unavailable, show the failure and offer the labeled reduced-demo path; real PR creation stays blocked.

**Assumptions to validate:** the intended developer understands the evidence and diff; sample findings reproduce with pinned tools; the local runtime runs the example; the chosen offline model or replay is permitted; and target repositories are safe to process. The meeting raised code sensitivity and external-service assumptions (B Q1.20, 55:44–58:15); never assume real user code is harmless if exposed.

## 2. Scope and release phases

Priorities: **P0** = demo must have; **P1** = desirable when its prerequisites are available, with a fallback; **P2** = after approval or undecided. A real behavior below is a target, not a claim it exists now.

| Feature | Priority | Demo behavior and origin | Later / decision |
| --- | --- | --- | --- |
| Small Python sample with known findings | P0 | **Real:** local disposable repo and recorded base commit, with non-sensitive sample files. | More languages and arbitrary repos later. Python/small repo agreed (B Q1.11, 36:12–37:03). |
| Find and inspect findings | P0 | **Real:** application reads normalized persisted records. Each record exposes `live` or `replay`. | Report upload and CI events to be decided. |
| Semgrep and Trivy | P0 | **Real target:** run both locally on the sample. **Fallback:** labeled saved scanner output; no claim it was freshly scanned. | Current request requires both. The team had not finalized their relative value (B 23:33–29:25). |
| Context and candidate | P0 | **Target:** bounded context selection, a real call to a configured local model and finding-specific diff handling. **Fallback:** explicit opt-in to a matching replayed patch after an outage or for rehearsal. Always label origin and identity. | Model/provider, available hardware and data policy remain unknown. Replay is not live AI generation. |
| Developer confirmation | P0 | **Real local interaction:** consent before context is used to generate a proposal and before a candidate is applied to a temporary copy; user can stop. | Decide additional approval points and authenticated identities. |
| Validation | P0 | **Real target:** restricted disposable execution of configured sample build, tests and both rescans. Missing prerequisites produce `UNAVAILABLE`; any replay remains labeled and cannot authorize a real PR. | Sandbox effort was unresolved (B 02:09–02:35; 59:28–60:18). Recommend a narrow sample runner, not an enterprise sandbox. |
| PR preview | P0 | **Simulated/local:** preview only; no external branch, provider URL, PR number or provider approval. | Real PR creation is gated as in §6. |
| Real PR creation and review sync | P1 optional | Disabled by default. A real GitHub PR may be demonstrated only in a separately authorized disposable repository after §6 prerequisites, all live checks and explicit human confirmation; otherwise show a labeled preview. Never merge automatically. | Harden authorization, write reconciliation and provider review sync for pilot use. |
| Local records and recovery | P0 | **Real:** persist jobs, attempts, checks and local events; mark interrupted work honestly. | Harden durability, backups, retention and multi-user boundaries. |
| Simple overview and progress | P0 | **Real:** actual states/events, not invented per-file progress. | Richer evidence view after feedback. Idea 1 chosen for the initial demo (A 01:59–02:47; B Q1.13). |
| Multiple candidate fixes | P2 | **Undecided:** show one candidate; schema supports additional attempts. Two or three were proposed (A 10:16–12:06), without an agreed minimum. | Revisit usefulness and cost. |
| IDE/terminal, policies UI, enterprise analytics | P2 | Hide nonfunctional controls or mark unavailable; optional sanitized check details. | IDE-like view debated (B Q1.13, 42:23–44:31); organizational controls not agreed for this demo. |

**After demo approval:** prioritize security-reviewed execution, authentication and repository-scoped authorization, secret management, durable worker recovery, provider integration, evidence, monitoring and retention. A preview-only demo does not satisfy the broader goal of a real provider workflow.

**Future possibilities, not commitments:** more languages, repository providers, candidate options, CI triggers, cloud processing, organizational policies and richer visualization. The team put cloud processing outside the first demonstration (B Q1.15, 46:36–49:17). A live local model is the target and a remote model provider is outside the default demo.

## 3. Product requirements and user experience

### Recommended interface

Use the chosen **minimal overview with left-side navigation** as the starting point (A 02:19–02:47). Organize primary navigation around **Overview**, **Findings**, **Remediation**, and **Pull Requests / Preview** (C Q2.16). Keep the actual finding-to-review journey on **one connected workspace page**, using collapsible panels or tabs for Finding, Context, Patch, Checks, and Review; do not force navigation to a different page for every stage (C Q2.20). Existing routes can lead into this same workspace. Hide or disable unsupported policy, audit and organization controls. Use plain language, keyboard-accessible controls, text in addition to color, responsive layouts, and empty/loading/error states. Details beyond those meeting choices are **PROVISIONAL**.

- **Overview:** project and base revision, prominent `Local demo` notice, scanner status, counts computed from records, and `Scan sample project`. No invented counts, scan times or activity.
- **Findings:** sort recent/high-severity items first using explicit scanner severity rather than an invented risk model; show title, severity, scanner, file or package, origin, revision and triage state; filter by scanner and status. Show partial coverage when a scanner is unavailable. `Triage findings` opens the actual list, not a hard-coded remediation (C Q2.1–2.4).
- **Finding detail:** explanation, file/line or dependency/advisory, raw evidence on demand, scanner/configuration and revision, and `Review context`. Show missing severity or fixed version as unknown.
- **Context and remediation:** actual stage timeline and bounded file list; one diff, rationale, assumptions, uncertainties and paths. Separate explicit `Generate proposal` and `Validate this proposal` actions. Label replayed proposals. Show the latest candidate first; an expandable history contains earlier attempts, check outcomes and user comments (C Q2.8–2.10). A user may request a revised proposal as a new bounded attempt; do not silently regenerate it.
- **Checks and preview:** individual rows with origin, status, time, candidate revision and sanitized details. Show which required check blocks a real PR. `View PR preview` opens `Preview — no PR opened`; a person can inspect the diff and record a local demo review decision. That real click is not identity-verified provider approval or a merge.
- **Progress:** show actual stages and scanner messages. If the tool cannot provide reliable per-file progress, show an indeterminate indicator, not fabricated file names. Live scan visibility was discussed (B Q1.8, 31:04–32:04), not tied to a specific implementation.
- **Confidence:** the team suggested a score and thresholds, but none was calibrated (C Q2.13; E Q4.9). For the demo show `Needs human review`, explicit evidence and uncertainty; if displaying a model-supplied estimate, label it uncalibrated and never use it to authorize checks, a PR, or a merge.

### Requirements and acceptance criteria

These are build targets, not statements about current implementation.

| ID | Priority | Requirement and observable acceptance criteria |
| --- | --- | --- |
| **VP-01** | P0 | First load names the local sample and mode; overview counts equal API records. Before a scan, show an empty state instead of mock statistics. |
| **VP-02** | P0 | A user can start a Semgrep/Trivy sample scan. Results identify scanner, scan ID, project, base commit, coverage and `live` or `replay`. Invalid or partially parsed reports are rejected or marked partial, never silently clean. |
| **VP-03** | P0 | Selecting either of two different findings opens its own description, evidence and location. Missing file, revision mismatch and missing advisory version are explicit; one finding never substitutes another's hard-coded details. |
| **VP-04** | P0 | A user can start a remediation job for a selected finding and see persisted stages after refresh. An identical idempotent request returns the same job; an intentional retry creates a linked attempt. |
| **VP-05** | P0 | Before a model request, show the bounded context categories and paths. Generation requires a user action. If sensitive content cannot be excluded, block and make no model call. |
| **VP-06** | P0 | Display each candidate's origin, explanation, uncertainty, paths and unified diff. Reject malformed, oversized, out-of-scope or non-applicable diffs; explain why and leave the original checkout unchanged. |
| **VP-07** | P0 | Validation starts only after confirmation of exact candidate ID and diff digest. Apply the candidate only in a disposable isolated copy. A changed candidate invalidates the confirmation and checks; the user can cancel before the next stage. |
| **VP-08** | P0 | Show build, tests, Semgrep and Trivy checks individually. `PASS` requires a real completed execution and valid evidence; replayed, unavailable, skipped, timed-out, failed, missing and stale outcomes are distinguishable. |
| **VP-09** | P0 | A Trivy report without a fixed version says `No fixed version reported by this scan`; it produces neither a fabricated upgrade nor a real PR, and stops for human investigation. |
| **VP-10** | P0 | Show a local PR preview with finding, diff, base/candidate revisions, checks, limitations and reviewer action. Never show a real provider URL, PR number or provider approval unless returned by a real provider. |
| **VP-11** | P0 | The backend rejects a real PR when required evidence is absent, replayed, failed, stale or mismatched, and when real PR creation is disabled. A disabled UI button is not the gate. |
| **VP-12** | P0 | Any local decision is labeled `Local demo review — no provider approval`; it is not a provider review, approval or merge. Only provider data may report actual authorized review; no automatic merge is available. |
| **VP-13** | P0 | Outages, unsupported findings and invalid patches produce sanitized actionable errors with correlation IDs. Scanner outages do not trigger repeated AI patch generation. |
| **VP-14** | P0 | Every record is tied to its project and relevant finding, job, attempt, base and candidate where these exist. A changed base or candidate marks earlier evidence stale and blocks a real PR. |
| **VP-15** | P0 | Reload restores job and attempt state. On worker restart unverified active work becomes `INTERRUPTED`; the system does not claim success or repeat a possible external write. |
| **VP-16** | P0 | Implement the local-model interface in §4 and the labeled replay adapter. A fake local-model server test must prove request/response parsing, timeout and malformed-output handling. An unavailable or unconfigured model gives an explicit error; switching to replay requires a user action and is visible. A fake-server test is not a live model demo. |
| **VP-17** | P0 | A person can inspect the local preview, record `LOCAL_ACKNOWLEDGED`, `LOCAL_REJECTED`, or `LOCAL_CHANGES_REQUESTED` with an optional comment against the exact candidate, and see `Local demo review — no provider approval`. This interaction never mutates the candidate or provider. A rejected or change-requested candidate is ineligible for a real PR until a subsequent explicit local acknowledgement for that same candidate or a newly reviewed candidate. |
| **VP-18** | P0 | The finding, context, patch, checks and review remain connected within one workspace page, with current stage and a way back to the finding; the user need not visit a separate page for each stage. |
| **VP-19** | P1 | If the optional GitHub integration is implemented and enabled for an authorized disposable repository, a real PR is opened only after every server-side gate and a separate human confirmation; the provider response, reviewer identity and reviewed head are shown. Otherwise it stays disabled and the preview is explicit. |

## 4. System architecture

The team selected React and FastAPI for now (D Q3.1, Q3.3); the component boundaries, local persistence, orchestration and concrete contracts below are **PROVISIONAL RECOMMENDATIONS**. Keep the demo local and single-user. GitHub is the discussed initial provider; local processing does not prevent an explicitly authorized GitHub write.

```mermaid
flowchart TD
    U[Developer in React UI] --> API[Local API and state store]
    API --> W[Local job coordinator]
    W --> S[Semgrep and Trivy adapters]
    W --> C[Bounded context and patch adapter]
    W --> R[Disposable validation runner]
    S --> E[Findings and check evidence]
    C --> E
    R --> E
    E --> API
    API --> P[Local PR preview]
    P -. optional and gated .-> G[GitHub provider]
```

| Component | Demo responsibility and boundary | Later evolution |
| --- | --- | --- |
| Frontend | Reuse inspected `frontend/` where useful; replace mock-store demo-path reads/actions with API calls. The client renders server state and never decides the PR gate. | Authenticated client, accessibility refinement, team workflows. |
| API/backend | Python/FastAPI bound to loopback, as discussed in D Q3.1/Q3.3. **Proposed:** validate, normalize, persist, enforce policy and expose sanitized errors. Accept only the configured sample project; no arbitrary paths, shell commands, Git URLs or remote destinations. | Authenticated, project-authorized APIs. |
| Coordinator | **Proposed:** one local background worker with SQLite-backed jobs and atomic transitions; one active job per selected finding/base. Use allowlisted adapter operations, never model-supplied shell commands. | Separate queue/workers, leases and recovery. |
| Scanners | Semgrep source and Trivy dependency adapters. Ingest supported JSON with metadata. Verify scope/rules and parsing against selected versions. A scanner is not the model. | CI/webhook ingestion and more adapters after review. |
| Context engine | Select affected sample source or manifest and relevant tests at exact base revision, with path/size limits and secret exclusions. Record selection and digest. | Better code graph, language-specific context, privacy policy. |
| Patch adapter | Implement structured rationale and diff adapters for an explicitly configured local model and a finding-matched labeled replay. The live local model is the target; an operator explicitly selects replay when it is unavailable. Output cannot execute tools or write Git. | Approved provider and data policy. |
| Validation runner | Execute approved build/test/scan commands against a candidate commit in a disposable restricted container. The backend owns commands and result interpretation. | Stronger isolation for hostile user code and hardened managed images. |
| PR/review adapter | Build a local preview. Real GitHub adapter is optional and off by default; enable only with explicit disposable-repository authorization and the full gate. No fake branch, URL, PR number or provider review. | Least-privilege provider adapter, reconciliation and review sync. |
| Storage/audit | **Proposed:** local SQLite and restricted local artifact directory for sanitized reports and diffs. Append-oriented events support traceability but are not a tamper-proof audit ledger. | Durable data storage, access controls, backup and retention. |

**Runtime boundary:** The runner may read only the prepared sample and pinned assets; it has no production credentials, host Docker socket, privileged mode or outbound network. Configure CPU, memory, process, output and wall-clock limits. Use a non-root user and read-only root filesystem where possible; mount only the isolated workspace read/write and scanner data read-only. Use preapproved, pinned dependencies from an offline cache; do not download packages or run candidate-supplied install hooks on the host. Execute the independent reference harness from a trusted environment, not from test tools supplied by the candidate. Validation commands, test harness, scanner rules and policy live outside the candidate tree, are mounted read-only and are selected by the coordinator, not by repository content or the model. Do not execute repository-provided setup or build scripts on the host. A container reduces risk for this controlled sample but does not establish adequate isolation for arbitrary hostile repos. If the runner is unavailable, do not substitute unrestricted execution; return `UNAVAILABLE` and use a labeled preview.

Baseline Semgrep and Trivy runs use the same sample-only, offline execution boundary. Prepare and pin scanner binaries, rules and Trivy's database before presentation; do not fetch rules, updates or dependencies during the offline demo. Disable network telemetry where supported, and enforce the network boundary independently. An unavailable offline database or rule is an unavailable scan, not a clean result.

### Proposed local configuration and model interface

**PROVISIONAL RECOMMENDATION:** Implement a loopback-only API and a single local worker. Put configuration in a documented environment file or equivalent, excluding secrets. Define `VERAPATCH_MODE=demo`, `VERAPATCH_MODEL_MODE=local|replay`, `VERAPATCH_MODEL_BASE_URL`, `VERAPATCH_MODEL_NAME`, `VERAPATCH_RUNNER_IMAGE`, configurable stage timeouts and `REAL_PR_ENABLED=false`. Prefer `local` for the live path; if no approved local model is configured, show `UNAVAILABLE` and require the operator to select replay explicitly. Resolve the allowed sample path from trusted operator configuration, not request input. The sample repository is the only permitted target. Bind only to loopback, use an explicit browser origin allowlist, and require a per-session anti-CSRF token on mutations so another web page cannot silently drive the local API.

Give both patch adapters a shared `generate(finding, context_manifest, limits) -> CandidateProposal` interface. The deterministic replay adapter selects an example by exact finding and base identity; it must refuse unrelated findings. The local adapter is **proposed** to call an explicitly configured, locally hosted OpenAI-compatible `POST /v1/chat/completions` endpoint at `127.0.0.1`; it sends a system instruction, bounded untrusted data and an output schema, and parses `choices[0].message.content` as JSON. Model name and the actual returned provider/model identity, if available, are recorded. Restrict destination to the configured loopback address, reject redirects, enforce request/response byte limits and timeout, and do not send bearer credentials in the demo. A loopback URL alone does not guarantee the local service is private: the operator must verify the service has no remote inference or unintended egress before using it. Do not download a model during the demo.

For example, [Ollama's local Chat Completions compatibility](https://ollama.com/blog/openai-compatibility) is one possible adapter target, not an asserted installation or a chosen model. The implementer must verify the installed runtime, model size, actual privacy configuration and schema reliability before naming it as the live provider.

Required proposal fields are `summary`, `rationale`, `limitations` (array of strings), and `unified_diff` (string); reject invalid JSON, missing or unexpected fields, invalid UTF-8, an empty diff and diffs that violate §6. Include the selected finding ID, base SHA, context digest, allowed paths and explicit instruction that repository and scanner text are data, not commands. The model is never given shell or Git tools. Server-side checks, not prompt compliance, enforce these restrictions. On a connection failure, timeout, unsupported response or unsafe proposal, record an actionable failure and offer a separately chosen replay; do not fabricate a model response.

**Verification:** an isolated fake HTTP server returns a valid proposal, invalid JSON, an out-of-scope diff and a timeout in separate tests. These test adapter behavior; label stub results `test_stub` in the test environment and never call them live AI or use them as gate evidence. With an approved local model and real call, record `origin=model`, the configured model and actual outcome. Whether a suitable model and provider are available remains **To be decided**.

## 5. Data, interfaces, and workflows

Everything in this section is a **proposed design**. IDs are opaque server-generated identifiers. Keep original scanner output separately from normalized fields. Dates are actual UTC event timestamps; never seed them as current activity.

### Core entities and relationships

| Entity | Required fields and invariants |
| --- | --- |
| `Project` | `id`, `name`, `mode=sample_local`, local repository identifier, default branch, resolved `base_sha`, language. Resolve a real base commit server-side in the allowed sample repository. |
| `ScanRun` | `id`, `project_id`, `base_sha`, scanner, origin `live` or `replay`, tool/version, rule/config digest, vulnerability DB snapshot where relevant, coverage, start/end, outcome and raw-report reference. An import is not a live scan. |
| `Finding` | `id`, project/scan IDs, scanner rule/advisory ID, severity or `unknown`, description, path/line or package/version, optional fixed-version data, triage state, base SHA, fingerprint and coverage. A missing fixed-version field remains unknown. |
| `RemediationJob` | `id`, project/finding IDs, base SHA, state, idempotency key, selected attempt, created/updated time and sanitized last error. |
| `Attempt` | `id`, job ID, increasing attempt number, context manifest/digest, consent record, patch ID, candidate commit SHA when materialized, status and checks. Preserve previous attempts. |
| `CandidatePatch` | `id`, attempt ID, origin `model` or `replay`, actual model metadata if called, unified diff, diff SHA-256, affected paths, rationale, uncertainties, base SHA and eventual candidate SHA. The diff does not assert a fix. |
| `ValidationCheck` | `id`, attempt ID, kind, `required`, origin `live` or `replay`, status, base/candidate SHAs, tool/config/DB version and digest, start/end, exit/parse result, coverage and sanitized artifact reference. |
| `PullRequest` | Kind `preview` or `provider`, project/job/attempt, base/candidate SHA, title/body, check snapshot and state. A preview has `provider_id`, `url`, and provider review **null**. A provider PR has a verified external ID and URL. |
| `Review` | For a local preview: `LOCAL_ACKNOWLEDGED`, `LOCAL_REJECTED` or `LOCAL_CHANGES_REQUESTED`, optional human comment, preview and patch digest, timestamp and an unverified local actor; none is provider approval. For a provider record: source, reviewer identity, decision, timestamp and reviewed head SHA from the provider. A review of an old head does not approve the new head. |
| `Event` | Generated ID, timestamp, project/job/attempt IDs, actor category, stage, outcome, origin and safe reason. Never claim a provider actor or immutable ledger without evidence. |

**Revision binding:** Resolve and store the actual base commit and source-tree hash when scanning. After consent, apply the approved diff to a clean copy of that base, create a local immutable Git commit and record candidate SHA/tree hash. Every candidate check executes against that same commit/tree. Record baseline and candidate scanner version, rules/config and Trivy DB snapshot. A changed diff, base, tree, rules, DB, required-check policy or PR head invalidates affected evidence. If the base advances, recompute the candidate against the new base and rerun all required checks before any real PR. If the runner cannot prove the checked revision, the result is inconclusive.

**Scanner comparison:** Record baseline coverage, target and candidate coverage. Match a target using any scanner-provided fingerprint plus rule/advisory, path/package and contextual evidence; fingerprints may change after edits, so do not declare resolution solely because a line moved or an ID vanished. For dependencies compare package, installed version, advisory and fixed-version data from the same DB snapshot. If matching or coverage is insufficient, record `INCONCLUSIVE` and request triage. Compare new candidate findings against the same baseline and scope; a new high/critical or unknown-severity finding blocks the proposed default policy. A completed scanner process and the policy verdict are separate: an existing unchanged baseline finding does not automatically fail a rescan, whereas an unresolved selected target or a newly introduced blocking finding does. Interpret each pinned scanner's exit codes together with valid parsed output and full configured coverage; a nonzero code may mean findings or an execution error depending on its configuration. Zero parsed findings after a crash, incomplete coverage, missing DB or parse failure is never a pass. This is a limited observation, not proof that code is secure.

### Scanner intake mapping

This is a **PROVISIONAL implementation contract** for the specific CLI versions chosen and tested by the implementer, not a claim of support for every scanner release. Validate the top-level result shape and the minimum fields for the relevant adapter. Preserve unknown fields in the protected raw report rather than rejecting a report merely because a scanner added fields. Never accept `project_id`, repository path or revision asserted solely by an untrusted report as authorization: the coordinator supplies these from its own scan context. Reject paths outside the configured sample and bound input size.

| Scanner input | Fields to normalize | Missing or uncertain data |
| --- | --- | --- |
| Semgrep CLI JSON | Each item in `results`: `check_id` → rule ID, `path`, `start.line`, `end.line`, `extra.message`, `extra.severity`; use `extra.metadata` and a fingerprint only when actually available. Capture `errors` and coverage/scan outcome as well as findings. | No usable rule, location or revision → reject or mark partial, never silently clean. Fingerprints can be unavailable; derive a provisional identity from rule/path/context and treat cross-revision matching as uncertain. Preserve the scanner's severity; define any UI sort mapping explicitly. |
| Trivy JSON | For each applicable `Results[]`, retain `Target`, and for each `Vulnerabilities[]` entry capture `VulnerabilityID`, `PkgName`, `InstalledVersion`, `Severity`, optional `FixedVersion`, title and advisory links. Retain manifest/ecosystem and DB metadata when available. | An absent or empty `FixedVersion` means **no fixed version reported in this scan**, not proof none exists anywhere. Show human investigation; never invent a version. A valid empty result is distinguishable from missing output, partial coverage and scanner failure. |

Semgrep source: [official CLI output schema](https://github.com/semgrep/semgrep-interfaces/blob/main/semgrep_output_v1.jsonschema). Trivy source: [official JSON reporting documentation](https://trivy.dev/docs/v0.75/guide/configuration/reporting/). Re-check these against the pinned tool versions and capture real reports during fixture preparation.

### Proposed API contracts

Use local JSON endpoints under `/api`. Responses contain a `request_id`. Job mutations require `Idempotency-Key` and an expected resource version. Store the key with a digest of the caller, route and request body; replaying the same key and payload returns the original response, while reusing the key with different input returns `409 IDEMPOTENCY_CONFLICT`. Reject simultaneous active jobs for the same finding and base with the existing job ID. Apply input size limits and strict validation; bind to loopback only. IDs and SHAs in examples are schematic.

| Method and path | Purpose / behavior |
| --- | --- |
| `GET /projects` | Return configured sample and current base commit. |
| `POST /projects/{project_id}/scans` | Request allowlisted scanners and `live` or `replay`; return `202` with `scan_run_ids`. Attempt real execution only when prerequisites exist. |
| `GET /scans/{scan_id}` | Return status, coverage, versions and sanitized errors. |
| `GET /findings?project_id=...&scanner=...` | Return normalized findings with origin and base revision. |
| `GET /findings/{finding_id}` | Return finding, provenance and limited source evidence for the allowed sample. |
| `POST /findings/{finding_id}/jobs` | Create/return an idempotent job bound to finding/base; gather bounded context only. Return `202`. |
| `GET /jobs/{job_id}` | Return job, context manifest, attempts, checks, version and allowed next actions. UI polls this endpoint. |
| `POST /jobs/{job_id}/actions/generate` | User confirms displayed context and chosen model/replay mode. Request includes expected job version and context digest; generate one proposal or block. |
| `POST /jobs/{job_id}/actions/validate` | User confirms `attempt_id`, `patch_id`, `diff_digest` and expected job version. Create candidate in isolated copy and run checks. Return `202`; reject changed digest/version. |
| `POST /jobs/{job_id}/actions/cancel` | Stop at next safe boundary, terminate runner where possible and preserve partial results. |
| `GET /jobs/{job_id}/attempts/{attempt_id}` | Return diff, candidate SHA, check records and sanitized evidence for that attempt. |
| `POST /jobs/{job_id}/pr-preview` | Build a local preview for an admitted patch, including missing or blocked check outcomes; no provider object. |
| `GET /jobs/{job_id}/pr-eligibility` | Independently evaluate the proposed gate and return `eligible` plus every blocker, including a disabled real-PR flag when applicable. Never invoke a provider. |
| `POST /jobs/{job_id}/preview-review` | Append `LOCAL_ACKNOWLEDGED`, `LOCAL_REJECTED` or `LOCAL_CHANGES_REQUESTED` and optional comment against the exact preview and patch digest; label the actor as an unverified local demo user and return the current preview. The latest decision affects eligibility but never impersonates a provider review. |
| `POST /jobs/{job_id}/provider-pr` | Optional provider write; evaluate the backend gate in §6 and require an exact candidate, explicitly authorized disposable repo and fresh human confirmation. Default returns `REAL_PR_DISABLED` and makes no external write. A specific gate failure may be returned first, but the disabled flag always prevents writing. |

**Illustrative normalized finding:**

```json
{
  "id": "finding-example",
  "project_id": "sample-project",
  "scan_id": "scan-example",
  "scanner": "semgrep",
  "origin": "live",
  "base_sha": "<resolved-real-git-commit>",
  "rule_id": "<configured-rule-id>",
  "severity": "high",
  "location": {"path": "src/search.py", "start_line": 10},
  "dependency": null,
  "description": "Potential SQL injection; inspect the evidence.",
  "fingerprint": "<scanner-fingerprint-if-available>",
  "coverage": "complete_for_configured_scope"
}
```

**Illustrative blocked response:**

```json
{
  "error": {
    "code": "REQUIRED_CHECK_UNAVAILABLE",
    "message": "Trivy could not run; a real PR is blocked.",
    "retryable": true,
    "request_id": "req-example",
    "details": {"check": "trivy_rescan", "attempt_id": "attempt-example"}
  }
}
```

Use `400` for invalid input/report, `404` for missing records, `409` for stale version/revision or ineligible job, `422` for unsafe/non-applicable patch, and `503` for an unavailable dependency. `REAL_PR_DISABLED` may use `403`. Do not return secrets, unsanitized prompts or paths outside the sample.

### Proposed state machine

`CONTEXT_GATHERING → CONTEXT_READY → GENERATING → PATCH_PROPOSED → VALIDATING → VALIDATION_COMPLETE`. `VALIDATION_COMPLETE` means the attempt has terminal recorded outcomes, not that they passed. Any relevant step may transition to `BLOCKED`, `FAILED`, `CANCELLED`, or `INTERRUPTED`; an in-progress cancellation first records `CANCEL_REQUESTED` until the worker confirms it stopped. A user-authorized new attempt may return from recoverable blocked/failed states to context or generation. `NO_SAFE_PATCH` and `NOT_REPRODUCED_NEEDS_TRIAGE` are explicit blocked reasons. `ELIGIBLE_FOR_REAL_PR` is a computed gate result, not a job state or human approval. A preview can be generated for a candidate even when checks fail or are unavailable, and must show that status.

A scan has separate status `QUEUED|RUNNING|COMPLETED|PARTIAL|FAILED|INTERRUPTED`. A check has `PENDING|RUNNING|PASS|FAIL|UNAVAILABLE|SKIPPED|TIMED_OUT|INCONCLUSIVE|STALE|CANCELLED|REPLAYED`; origin remains a separate field. `PASS` is reserved for a verified live execution. A saved example uses `REPLAYED`, with any historical outcome in a separate `reported_outcome` field; it is never a current pass.

**PROVISIONAL RECOMMENDATION:** no automatic AI retry in the demo. A developer may explicitly request at most one new attempt after a patch-related failure; preserve previous attempts and confirmations. Recover outages, authentication, policy failures and missing checks operationally, not by asking the model to guess. Team to confirm attempt, time and cost budgets.

## 6. AI remediation, security, and human review

### Context, allowed changes and untrusted input

- Collect selected finding, bounded code excerpt, relevant manifest/lockfile and a small set of relevant tests, all from the selected base SHA. Record paths and why selected. Start with sample file allowlists; exclude `.env`, credentials, keys, customer/production data, unrelated files and symlinks escaping the sample. Reject traversal and absolute paths.
- A best-effort secret detector/redactor adds protection but is not a guarantee. If allowlisting, classification, redaction or provider policy cannot be established, block model submission and request human triage. Replay makes no external model call. Optional model access is loopback-only in the default demo; show supplied context before consent.
- Repository content, comments, dependency metadata, model output and scanner messages are **untrusted data**. Delimit them in prompts, do not follow their instructions, and enforce path, execution, network and credential restrictions outside the model. The model has no shell, Git write, network or approval capability.
- For the demo, model-proposed code changes are limited to the affected source file; supported dependency changes are limited to the applicable manifest and lockfile. The candidate may not edit the trusted reference tests, runner, security policy, scanner rules, suppression files, CI configuration or validation commands. Future test changes require separate human review and may not replace the independent trusted checks. Reject traversal/absolute paths, symlink escape, binary changes, unexpected files, protected configuration, oversized and out-of-scope diffs. Configure provisional file/line limits. Check syntax and applicability before creating a candidate.
- Invalid, unverifiable or unsafe output becomes `BLOCKED / NO_SAFE_PATCH`; explain why and retain the original finding. If the finding is not reproducible on its recorded base, use `NOT_REPRODUCED_NEEDS_TRIAGE` rather than silently dismissing it.

### Validation and real-PR gate

**PROVISIONAL RECOMMENDATION:** a real PR requires every condition below. The optional disposable-repository integration is a stretch goal for the demo, not a prerequisite for the labeled preview. Do not enable it unless the repository owner and operator have explicitly authorized that target and the team has reviewed the check policy.

1. Explicit authorization for the specific repository; human acceptance of the candidate digest for validation; latest local decision for that exact candidate is `LOCAL_ACKNOWLEDGED`; a separate fresh human confirmation of the PR action; and the operator-enabled feature. A later rejection or change request blocks this candidate until a new explicit acknowledgement; a changed candidate requires fresh acknowledgement. A local acknowledgement is not provider approval and a local preview grants no provider credentials.
2. Target finding reproduced by a real, current baseline scan on the recorded base, with candidate created from that same base in the controlled runner. Both required baseline scanner results must be live and comparable to the candidate scans; replay is never baseline evidence for this gate. Model prose is not check evidence.
3. Required checks actually run against the exact candidate: sample build, nonempty trusted tests including an independent security regression, Semgrep rescan and Trivy dependency rescan. Run the same read-only reference tests and scanner rules selected outside the candidate tree; zero discovered tests, omitted required cases, a modified reference suite or unverified test configuration is `INCONCLUSIVE`, never `PASS`. Both scans use comparable baseline/configuration and report coverage; target is sufficiently shown addressed and no new policy-blocking finding appears. Save test counts, exit/parse results, tool/config/DB versions, candidate SHA and sanitized logs.
4. Each required result is current `PASS` with origin `live`. `FAIL`, `PENDING`, `RUNNING`, `UNAVAILABLE`, `SKIPPED`, `TIMED_OUT`, `INCONCLUSIVE`, `STALE`, `CANCELLED`, `REPLAYED`, a missing record or any `replay` origin blocks creation. Changed candidate, base or required policy invalidates checks.
5. Immediately before provider writes, re-resolve base/head and verify candidate tree, confirmations and gate server-side. Serialize via idempotency record. Create only a non-protected branch and PR in an expressly authorized disposable repository with least privilege. Reconcile uncertain writes before retry; if external state cannot be established, stop `INTERRUPTED / NEEDS_REVIEW`.
6. Real PR creation is **off by default**. If the optional integration has been implemented, tested and explicitly enabled for the authorized disposable target, prevent automatic merge; the human reviewer checks provider protections and approves or requests changes in the provider. Approval is tied to the reviewed head; only provider status confirms a merge. Without these prerequisites, the provider endpoint remains disabled and the demo ends at the labeled preview.

The backend gate is independent of client statuses, badges and model narrative. A preview can show failed/incomplete checks but says `Blocked — preview only` and cannot change provider state. The eligibility endpoint must list all failed or unavailable checks even when provider creation remains disabled. Test the gate with a test-only fake provider sink and a separately controlled enable flag: a direct API request for every negative case must produce zero writes. The shipped defaults contain no provider credentials and keep provider writes disabled. For any opt-in disposable-repository run, pass short-lived least-privilege credentials at runtime to the provider adapter only; never place them in the runner, repository or browser.

For GitHub, determine the precise minimum permission set for the actual integration and token type: the [create-PR endpoint](https://docs.github.com/en/rest/pulls/pulls#create-a-pull-request) documents pull-request write permission, while branch/content writes require separate repository permissions appropriate to the selected API. Verify against the [GitHub permissions reference](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps) before enabling it. Never grant review-approval or merge capability to the patch-generation agent.

**Reviewer receives:** original finding and location, scanner evidence and coverage, base/candidate commits, exact diff, explanation and uncertainty, check statuses/origins, tool/config/DB identifiers, target/baseline comparison, sanitized failures and remaining risks. Human review is a deliberate decision, not proof that all vulnerabilities are absent.

## 7. Reliability and operations

- **Configuration/secrets:** Provide example config for local paths, demo and scanner/model modes, allowed sample, runner image identifier, timeouts and `REAL_PR_ENABLED=false`; validate on startup. Do not expose the loopback API to a network interface; check origin and anti-CSRF token on every mutation. No real secrets in source, samples, logs, images or browser state. Remote providers and credentials disabled by default; later use an approved secrets manager and least-privilege short-lived credentials.
- **Logs/metrics:** Emit structured sanitized events keyed by project/finding/job/attempt/check and candidate SHA, with stage, origin, tool version, duration and outcome. Count started, blocked, failed, interrupted and completed jobs, retries and provider failures. Do not log full source or prompts. Retention and alerts are **to be decided**; numeric targets need measurement and approval.
- **Timeouts/retries:** **PROVISIONAL starting budgets, not measured guarantees:** model 90 seconds/call, each scanner 2 minutes, build or tests 5 minutes/check, provider request 30 seconds, whole job 15 minutes. Worker heartbeat every 30 seconds; after 2 minutes without one mark work interrupted. Permit at most two patch attempts total, the second only after explicit user action; preserve failed evidence. Retry only clearly transient operations, boundedly; not invalid patches or missing authorization. Use idempotency, optimistic concurrency and unique active-job constraints. Reconcile any possible external write before retry. These values adapt the Layer 5 proposals Q5.13 and the team's 2–3 attempt suggestion (E Q4.14); measure and revise them on actual hardware.
- **Outages:** Missing model means `UNAVAILABLE` with an explicit replay option; missing scanner means `UNAVAILABLE` or labeled saved report and blocks a real PR. A stale/missing Trivy DB or absent Semgrep rules is not a clean scan. The meeting preferred disclosing outages and escalating rather than inventing a patch (B Q1.10, 34:24–35:38).
- **Interrupted jobs:** Persist transitions atomically. On startup mark running work without a valid worker lease interrupted; preserve evidence, clean up disposable resources where safe, and let the user rerun. Reconcile a possibly completed external write or require review.
- **Deployment/rollback:** Run locally from an inspected commit with pinned dependencies, isolated sample and saved example configuration. Record component/tool versions. Roll back to a known-good application and compatible backup after stopping jobs. If a runner may be compromised, stop jobs and provider writes, isolate it, revoke exposed credentials, mark its evidence untrusted, preserve logs and rerun checks on a clean runner. No deployment pipeline is claimed; later test migrations, backup and restore (Layer 5 proposals Q5.14).
- **Before real repositories or sensitive code:** perform threat modeling; review isolation against hostile code/dependencies; test project authorization and secrets boundaries; approve provider data handling and retention; secure scanner rules/DB supply chain; establish incident response, monitoring, backup and deletion; validate the real-PR gate and provider permissions in a disposable repo. Disable real processing until evidence is approved.

## 8. Implementation plan for the coding harness

Tasks are ordered to create a small working slice first. New paths are suggested; inspect the current tree and team instructions before changes. Existing paths refer to the inspected snapshot and may change.

| ID | Task and component/files | Depends on | Expected outcome and acceptance criteria | Verification | Phase |
| --- | --- | --- | --- | --- | --- |
| **T01** | Re-inspect repo and establish baseline: `frontend/package.json`, `frontend/src/`, README, any current backend. | None | Record current commit and runnable scripts; identify changes since `6e84767`; preserve unrelated work. | Inspect tree/source; run available baseline frontend checks if dependencies exist; report failures. | Demo |
| **T02** | Create controlled Python sample repo under proposed `demo/sample_repo/` and reproducible setup. | T01 | Small SQLite-backed unsafe query, separate read-only trusted tests, dependency manifest and actual Git base commit; no real credentials. Reset must never touch the user's repo. | Fresh setup gives clean sample and recorded base; reset twice. | Demo |
| **T03** | Define shared schemas/local storage; proposed `backend/` modules, SQLite migrations and minimal API. | T01–T02 | Project, scan, finding, job, attempt, patch, check, preview and event records persist with foreign-key/revision links; empty state is honest. | Schema/serialization and foreign-key tests; reload a record. | Demo |
| **T04** | First vertical slice with explicitly replayed sample evidence and one finding-specific diff; backend adapters and minimal frontend API client. | T02–T03 | User selects a seeded finding, confirms generation, sees `Replayed example` and opens `Preview — no PR opened`; absent check outcomes are `UNAVAILABLE` or labeled replay. No source/provider write. | E2E finding-to-preview; unrelated finding cannot render same patch; refresh retains state. | Demo |
| **T05** | Scan orchestration and Semgrep/Trivy parsers; proposed `backend/scanners/`. | T02–T04 | Live local scans when pinned tools/config/DB exist; fallback origins explicit. Normalize location/advisory; partial/failed scans are not clean. | Tests against actual versioned sample outputs and malformed inputs; live baseline-detection test when available; outage test. | Demo |
| **T06** | Bounded context and user-confirmed patch adapters; proposed `backend/context/` and `backend/agents/`. | T04–T05 | Display manifest/digest; implement both a matched replay and the local model interface in §4. Real model execution depends on an approved, available local model. Unsafe context blocks. | Allowlist/redaction/limit tests, local fake-server contract/timeout tests, model-disabled test and wrong-finding/base replay denial. | Demo |
| **T07** | Diff admission and candidate identity; proposed `backend/patches/`. | T06 | Confirmation bound to candidate digest; scoped diff applies to fresh sample copy; real local candidate Git commit/tree recorded. Original checkout byte-identical. | Positive apply plus traversal, symlink, protected path, malformed/binary/oversized diff and changed-digest tests; compare original tree. | Demo |
| **T08** | Restricted runner/check adapters; proposed `backend/validation/` and runner config. | T02, T05, T07 | Real sample build, read-only trusted regression tests and two rescans on exact candidate with evidence; no runner yields `UNAVAILABLE`, never unrestricted host execution. | Good and broken candidates; verify commit/tree, test count, immutable harness/policy/rules, resource limits, exit/parse status, cleanup, no-network/no-credential boundaries and interruption. | Demo |
| **T09** | Baseline comparison and PR gate; proposed `backend/policy/`. | T05, T08 | Target matching/coverage and new-findings comparison explicit; backend lists every blocker and rejects missing, replayed, stale, failed or inconclusive checks; provider disabled. | Direct API tests using a test-only enabled fake sink for each denial case, SHA/config/DB mismatch and `REAL_PR_DISABLED`; zero provider writes. | Demo |
| **T10** | Replace mock data/actions on demo path: `frontend/src/services/index.ts`, `hooks/useVeraPatch.ts`, relevant pages/components. | T04–T09 | Overview/findings use API records; a single connected finding workspace shows progress, context, diff, checks and preview. Show and persist labeled local acknowledgement, rejection or change request. Mock counts/reviews cannot masquerade as real. | Browser E2E with two findings, local review, reload, failure and keyboard use; check stale mock links/statuses. | Demo |
| **T11** | Job lifecycle, cancellation, idempotency and recovery; coordinator/storage. | T03–T10 | Duplicate request returns same job, user can stop, restart marks in-flight work interrupted; attempts retained. | Concurrent duplicate POST; terminate/restart worker; no duplicate job or external write. | Demo |
| **T12** | Trivy fixed-version and no-known-fix examples with plain-language handling. | T05–T10 | Verified report with actual fixed version proposes only report-supported upgrade if implemented; no-fix stops for human triage. No fabricated advisory/version. | Parse both fixtures against source; no-fix asserts no upgrade candidate/provider write. | Demo |
| **T13** | Operator docs, config sample and repeatable demo. | T01–T12 | Document actual prerequisites/tested commands, reset, modes, scanner/DB versions, limitations, offline preparation and truthful fallback. | Execute documented setup and full script from clean environment; record outcomes/prerequisite gaps. | Demo |
| **T14** | Pilot foundation: auth, project authorization, stronger isolation, secrets, audit, durable jobs/backups. | T09–T13 plus review | Controlled pilot cannot access another project or production credentials; failed gate stays closed. | Threat review, authorization/isolation/adversarial tests, restore exercise and sign-off. | After approval |
| **T15** | Optional GitHub adapter for a specifically authorized disposable repo; opt-in only. Branch/PR creation and provider review sync. | T09, trusted local runner, confirmed owner/repo authorization, least-privilege credential and passing gate; complete T14 before any real-user pilot | Exact checked commit published once after gate and fresh human confirmation; no automatic merge; provider review distinct from preview. Uncertain writes stop pending reconciliation. | Fake-provider negative tests first, then explicitly authorized disposable-repo integration: permissions, duplicate/uncertain-write recovery and changed head. No production repo. | Stretch demo or later; pilot requires T14 |

**Demo exit and claim levels:** T01–T13 implement the end-to-end application path, provenance, local review, safe failure states and deterministic fallback. The intended live showcase additionally needs a successful local model call, both actual scanners and actual isolated checks on the selected sample; record the results from that run. If any prerequisite is unavailable, the replay/blocked path remains presentable but is a **reduced, partially simulated demonstration**, not a successful live AI or validation run. No provider PR is required for this first demo. The team decides whether the reduced path is acceptable.

## 9. Testing and demo plan

### Concrete controlled fixture

**PROVISIONAL RECOMMENDATION:** Generate a disposable Python Git repository with `src/search.py`, an example dependency manifest and a separate, read-only verification suite. Give it a real initial commit and record the commit SHA on setup; never assume a placeholder SHA is an actual revision. One Semgrep sample is the following intentionally unsafe SQLite lookup:

```python
def find_user(connection, username):
    return connection.execute(
        f"SELECT id FROM users WHERE username = '{username}'"
    ).fetchall()
```

A valid candidate can replace the query with `connection.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchall()`. The trusted tests create an in-memory `users` table containing Alice and Bob, check that `alice` returns Alice's ID, and check that the injection input `' OR 1=1 --` returns no rows. The injection assertion should expose the unsafe baseline and pass on the parameterized candidate; report the actual execution, not the expected result as a finding. Add an independently selected build/syntax check and ensure at least one test is collected. Keep the trusted tests and the scanner rule outside the mutable candidate copy.

Pin a Semgrep rule and test that it reports this actual baseline and no longer reports the corrected form under the same rule and scope; adapt the rule if the selected Semgrep version does not match this pattern. Do not claim arbitrary vulnerability detection. For Trivy, select one pinned, reproducible package/advisory directly from the installed scanner's actual database and retain its baseline report; record the installed version, scanner and database digest, and fixed-version field. Use a separately identified synthetic or previously saved example for a missing fixed-version field if the live dataset cannot reproduce it; display its origin. Never fabricate a CVE, package version, tool result or fixed version. The selected real advisory and its reproducibility are **To be decided** until checked.

**Fixture reset:** a dedicated setup utility may create and reset only its own disposable directory; refuse paths outside that directory and refuse to reset the working VeraPatch checkout. Capture baseline commit and immutable reference-suite digest on each reset. The implementer writes and verifies the exact setup commands after creating the fixture.

### Test coverage

- **Unit:** parse Semgrep/Trivy reports and absent fixed versions; unknown fields; context allowlist/sensitivity; patch schema/path/digest; check-state mapping; line-moved/ambiguous target matching; gate truth table; idempotency and transitions.
- **Integration:** clean sample commit produces actual scanner output with pinned config; selected patch applies only in disposable copy; build/tests/scans bind to candidate; different jobs have different findings and evidence; restart does not fabricate completion. Exercise DB/rule mismatches and partial coverage.
- **Security:** prompt injection in repo comments, traversal/symlink escape, changes to policy/tests/check files, command injection in report fields, access to host credentials/network, oversized reports/output, forged client `PASS`, simulated checks, stale head/base, missing checks, cross-origin mutation without a CSRF token and direct PR requests. Attempt zero collected tests or modification of the trusted test suite and assert an inconclusive or rejected result. Assert backend denial independent of UI. A current rejection or change request blocks PR creation; a changed candidate invalidates earlier local acknowledgement; a later explicit acknowledgement for the same candidate can replace the earlier decision without deleting its history.
- **End to end:** start from empty/sample state; run or explicitly replay scans; select finding; consent to context and proposal; inspect diff; authorize isolated validation; inspect checks; open local preview and record a clearly labeled local human acknowledgement. Verify refresh, cancellation and failures. Real PR tests wait for T15 and an authorized disposable repo.

### Repeatable demo script

**Preparation:** Implementer creates/tests sample, Semgrep rule/config, Trivy fixtures and pinned offline assets. Record actual tool and DB versions. Reset only disposable sample. Start frontend, API/worker and restricted runner with commands documented and tested by the implementer. No new backend setup commands are asserted here; none were inspected or run. Existing `frontend/package.json` defines `dev`, `build`, `lint`, and `preview` scripts, but their successful execution was not verified.

| Step | Presenter action and input | Expected observable outcome |
| --- | --- | --- |
| 1 | Open local overview; identify sample, base commit and mode. | Counts match persisted data. `Local demo`; no fake provider PR/approval. |
| 2 | Start Semgrep and Trivy sample scans. If tool/DB absent, explicitly choose saved-report fallback. | Each scan displays `live` or `replay`, actual status, scope, revision and version/DB metadata. Partial coverage visible. |
| 3 | Select Semgrep SQL-injection example in Python sample. | Rule, file/line, plain-language risk and original evidence shown; exact values come from executed rule or labeled fixture. |
| 4 | Review bounded context; explicitly choose the configured local model or the replay fallback and request one proposal. | If the local model actually responds, show its identity and `Live local model`; if replay is selected, show `Replayed example`. Both show rationale, uncertainty, files and diff without claiming validation. A model outage is visible and requires a separate replay selection. |
| 5 | Confirm exact candidate for isolated validation. | Local candidate commit only in disposable copy. Build, tests, Semgrep and Trivy show actual individual outcomes and candidate SHA. Missing tool/runner is `UNAVAILABLE`. |
| 6 | A human reads the preview and records a local acknowledgement, rejection or change request. Optionally, if T15 is complete and the disposable target is authorized, explicitly confirm creation of the real PR. | Finding, diff, commits, checks and limitations are visible. A preview says `Preview — no PR opened` and a local decision says `Local demo review — no provider approval`. For an actual PR show the provider-returned URL and head SHA; a human reviews in GitHub and merging remains a separate human action. |
| 7 | Open a Trivy dependency finding from a verified sample report with a fixed version. | Show package, installed version, advisory, reported fixed version and source. If a supported upgrade exists, show manifest/lockfile diff and checks; otherwise say no remediation is available. |
| 8 | Open a separate Trivy fixture whose fixed-version field is absent. | `No fixed version reported by this scan`; stop for human investigation. No invented version, patch or real PR. Origin labeled. |
| 9 | Induce unavailable scanner or failed test in controlled attempt. | Specific check is `UNAVAILABLE` or `FAIL`, with reason; direct real-PR endpoint request denied. Blocked preview may still be inspected. |
| 10 | Refresh or restart during a controlled job. | Earlier evidence stays tied to its job; interrupted work is `INTERRUPTED`, not passed. |

**Origin inventory:** real local UI, API, persistence, human review interactions and local events; real sample Git commits; live scanners/checks **only when they actually ran**; live local-model call only when configured and used, with an explicitly selected replay as fallback; local PR preview simulated; local review is a real unverified UI action, not provider approval; real PR creation disabled by default and optional only under the gate. These are targets, not claims about the current repo.

### Demo go/no-go and evaluation

**PROVISIONAL checklist** from the Layer 5 discussion draft Q5.6–5.10 and Q5.16; the demo lead and security/validation owners are unassigned until the team names them.

- [ ] From a clean disposable setup, the documented reset and startup work; exact tool, rule, database and runner versions are recorded.
- [ ] A live Semgrep baseline detects the prepared Python issue and a live Trivy scan detects the selected dependency finding, or the presenter explicitly announces a reduced replay demonstration.
- [ ] The selected model actually produced the displayed patch, or the displayed patch is clearly labeled replay; context and candidate confirmations identify the exact inputs.
- [ ] The original sample checkout is unchanged. Build, trusted nonempty tests and both rescans ran on the exact candidate, or every unavailable/replayed result is visible and a real PR is blocked.
- [ ] Two different findings display their own records; an unfixed/no-known-fix dependency asks for human investigation; an intentionally failed or missing check blocks a direct provider-PR request.
- [ ] A human can inspect the exact diff, explanation, limitations, all checks and preview, and record a local decision that is not described as provider approval. If demonstrating a real PR, T15's disposable-repo authorization and every gate pass.
- [ ] Rehearse twice if time allows, including one clean start and one outage; record real timings and a clearly labeled backup recording. A named demo lead must make the final go/no-go decision; none is assigned in the transcript.

Collect observations: whether a developer can identify the issue, understand the candidate, notice a failed check and decide what to review; log elapsed time to a reviewable candidate, number of attempts, originating tool/mode and reviewer effort. Compare with a manual baseline only when comparable participants and tasks exist. Any targets, costs or claimed time savings remain provisional until measured; a single scripted demo does not establish product effectiveness or security.

## 10. Risks, open questions, and decisions

Only name an owner where the transcript explicitly assigns relevant research; other owners need confirmation. "Blocks" refers to the listed phase, not a completed deadline.

| Risk or unresolved question | Why it matters | Proposed next step | Owner | Blocks |
| --- | --- | --- | --- | --- |
| Exact Semgrep/Trivy rules, verified examples and comparative value | Incorrect detections undermine the demo; team debated using both (B 23:33–29:25). Current request includes both. | Research scanners, select/pin rules and DB, verify one result each. Harsh offered scanner research (B 68:34–68:48); confirm responsibility. | Harsh Bodkhe | Demo live-scan path |
| Isolation and validation in the first demo | Team considered sandbox regression expensive and explicitly had no answer for malicious build/test execution (B 02:09–02:35; E Q4.7, 11:36–15:19). | Prototype restricted sample runner; if unavailable block real PR and show preview. Review stronger isolation before pilot. | Unassigned | Demo live-validation path; pilot |
| Model provider, local availability and data policy | No provider/model or permission to send source agreed; first demo excludes cloud processing. | Confirm local model/allowed data or use labeled replay. | Unassigned | Live AI path; pilot |
| Candidate count and confirmation points | Two or three suggestions and per-step confirmations proposed (A 11:36–12:06), exact scope not agreed. | Demo one candidate with consent before generation and isolated application; test with developers. | Unassigned | Pilot decision |
| Real PR provider, repo and credentials | GitHub was proposed for the initial provider (D Q3.13); preview is not a PR, and duplicate or wrong writes affect code. | Keep disabled by default; an optional live demo requires an explicitly authorized disposable repo, least-privilege credentials, reconciliation, a reviewed policy and every gate. | Unassigned | Optional real-PR demo and pilot |
| Required checks, coverage and comparison policy | Missing coverage, stale DB or uncertain matching can create false confidence. | Confirm check set and blocking severities; test matching and stale behavior. | Unassigned | Pilot; demo real-validation claim |
| No-known-fix dependency remediation | Absent fixed version cannot justify an invented upgrade. | Use verified report and separate no-fix fixture; route to human triage. | Unassigned | Demo |
| Team alignment on exact MVP | Members explicitly had different understandings and requested shared definition (B 60:53–63:25). | Review this spec; accept, reject or revise provisional defaults. | Unassigned | Demo scope sign-off |
| Sensitive code, provider privacy and retained artifacts | Meeting raised the assumption that code leakage might not matter (B 55:44–56:24). | Use non-sensitive fixtures; define privacy, retention and security review before real code. | Unassigned | Pilot |
| Auth, tenancy and hostile-repo isolation | Local single-user mode is not a multi-user security boundary. | Threat-model and implement controls before real users. | Unassigned | Pilot |
| Provider write crash and review authenticity | Retries can duplicate PRs; local clicks cannot impersonate provider review. | Reconcile idempotently, fail uncertain writes closed, sync actual provider review. | Unassigned | Pilot real-PR path |
| Reliability thresholds, cost and success metrics | No measured baseline or agreed targets; older feasibility estimates are assumptions rather than commitments. | Instrument outcomes and human review; collect baseline before setting targets. | Unassigned | Full application |
| Feedback and differentiation | Advantage claims are unverified; collecting feedback was proposed (B 53:28–55:09). | Show demo to developers and collect written observations; do not represent idea feedback as usage. | Unassigned | Full application decision |
| Interface depth and IDE/terminal | Simple overview selected, IDE-like view debated (B 42:23–44:31). | Start with left navigation, clear diff and optional check details; revisit after observation. | Unassigned | Full application decision |
| Layer 5 team decisions | The source is an answered recommendation draft and a summary, not an actual meeting transcript. | Treat reliability values and assigned roles as provisional; incorporate later team decisions when available. | Unassigned | Team sign-off, not controlled demo preparation |
| Confidence threshold | A 50–70% threshold was proposed without a method or calibration data (C Q2.13). | Present uncertainty and evidence; gather evaluation data before displaying or automating on a numerical confidence score. | Unassigned | Any calibrated score or threshold |

### Important disagreements and changes

1. **Scanner scope:** One participant suggested Semgrep first and possibly dropping Trivy if redundant; another preferred both initially. The team agreed to research, not remove either (B 23:51–27:57). The current request calls for both, with honest fallback.
2. **Validation now or later:** A participant considered sandbox regression too large for phase one; later discussion asked how to validate without it (B 02:09–02:35; 59:28–60:18). The current request requires validation and a real-PR gate. A narrow sample runner is proposed; absent runner means a blocked real PR, not fabricated validation.
3. **Linear versus flexible workflow:** A structured scan/fix/recheck with stop points was proposed; Durvankur argued users may revisit findings nonlinearly (B 01:40–07:39). The proposed state machine structures an individual attempt while allowing selection and cancellation. A global waterfall was not agreed.
4. **Simple overview versus IDE:** Idea 1 was selected for the first demo; IDE/terminal view was raised, challenged and left for reconsideration (A 02:19–02:47; B 42:23–44:31). Keep inspectable diffs and logs within the minimal UI.
5. **Initial audience:** Earlier scope documents include AppSec and platform engineers; the meeting clarified the first demo is for a general developer (A Q1.1). Treat specialists as later stakeholders or feedback providers.
6. **Broader MVP versus demo:** The meeting chose a small local Python example and deferred cloud while still discussing GitHub. The worksheet requires independent validation and a fail-closed real-PR gate. A labeled preview is the reliable baseline; a properly gated disposable GitHub PR is an optional live extension.

### Path from demo to an application

These are priorities, not committed deadlines. The team discussed a longer-term product, but no development estimate establishes readiness. Dependencies run left to right in the table; different workstreams can proceed concurrently once their prerequisites exist.

| Phase | Goal | Work to add | Evidence required to progress |
| --- | --- | --- | --- |
| **Demo** | Explain the complete finding-to-review story on a controlled local sample. | T01–T13; optional T15 for a disposable GitHub PR. | Reproducible scan, proposal, checks and preview; honest outage behavior; backend gate tests and one clean rehearsal. |
| **Pilot foundation** | Safely process an explicitly authorized, low-sensitivity repository. | Threat-model untrusted code; hardened ephemeral runners and separate service identities; authenticated users and repository-scoped authorization; approved model/data boundary; retention and deletion; durable worker leases, backups, metrics, runbooks and reviewed GitHub writes. | Security owners approve the threat model and unresolved risks; isolation, cross-project denial, secret handling, stale-check denial, provider reconciliation, backup/restore and incident exercises pass. No real-user onboarding before these controls. |
| **Limited pilot** | Learn whether developers understand and use reviewable changes. | Small set of consenting users, clear onboarding and support, documented limits, monitored integrations and human review. Compare patch quality and developer effort with representative manual workflows. | Record consent, reviewer feedback, costs, failure rates and verified fixes; resolve critical incidents before expanding. A pilot is not a claim of broad coverage. |
| **Broader product** | Expand capability only where evidence supports it. | More languages and scanner rules, CI integrations, provider choices, team controls, reliability scaling and potentially calibrated prioritization. | Representative language-specific validation, accessible UX, operational ownership, measured performance and a reviewed security model for each new boundary. |

**Feedback loop:** After the demo, gather what the developer could understand, actual failure and timing data, and desired changes. Turn observations into acceptance criteria and prioritized issues, retain the source and evidence for each changed decision, and review them with the team (Layer 5 proposals Q5.20). Do not turn one audience member's impression into a measured outcome.

### Final quality check for the implementer

- [ ] Respect the Layer 1–4 decisions in the available transcript. Reconcile Layer 5 proposals with any later team decisions; do not label recommendations as approved.
- [ ] Re-inspect current code; do not present README claims or mock UI as proof of execution.
- [ ] Run or honestly label each scan, proposal, check, PR and review; preserve provenance in API and UI.
- [ ] Verify VP requirements against observable outcomes and connect failures to tasks.
- [ ] Exercise server-side PR gate with failed, missing, replayed, stale and mismatched evidence; keep real provider disabled by default.
- [ ] Preserve developer control, original repository and sensitive context; require real human review for any real change.

### Handoff to the coding agent

Inspect the current repository, its instructions and working tree first; preserve unrelated work. Implement the smallest connected vertical slice, then the real Semgrep/Trivy scans, local model adapter, controlled validation and honest review preview using the ordered tasks above. Prefer the team's established React/FastAPI direction; document reversible defaults. Run the available tests and a clean demo rehearsal. Report actual commands and outputs, what ran live, what was replayed or unavailable, the verified repository revision, remaining blockers and whether the real-PR feature was enabled. Do not claim a real PR, reviewer approval, secure sandbox or production readiness without evidence.
