# Source review for Samarth's validation work

Reviewed 7 December 2026, India time. This records source context and handoffs;
it does not certify a live scan, model result, container check, review or release.
The separate acceptance record must identify what actually executed.

## Repository baseline

The session fetched all configured upstream branches and tags with
`git fetch --all --prune --tags`. These were the three upstream branches
reported by the repository integration owner:

| Ref | Exact commit | Relevant contents |
| --- | --- | --- |
| `origin/main` | `0eaf031769722ce03b7f81f885cf4bc0626aadbb` | Original React frontend and deployment configuration. |
| `origin/Samarth` | `1ed36308ca3af1843743bd0ac0cbaedacf0aa532` | Legacy FastAPI `app/` and tests; earlier commit removed frontend/docs. |
| `origin/Docs` | `9658f693c8664a1ae31f5a20f6448ea06cf1fc47` | Newer controlled demo, separate `backend/`, restored frontend, planning sources and PDFs. |

The working integration branch is `codex/samarth-validation` in
`.worktrees/samarth-validation`, combining Samarth and Docs; main is an
ancestor. The local integration merge is `82effa8`; subsequent validation
changes and verification are recorded in `docs/samarth-acceptance.md`.
Do not present a parent commit as the final tested release. Preserve the
original checkout's staged Netlify changes and the legacy `app/` package.
The imported `state.md` describes an earlier `Durvankur4/Verapatch` fork session;
its branch, permissions and machine observations are historical, not evidence
about Samarth's current clone.

## Source inventory and authority

Repository guidance reviewed: `state.md`, `AGENTS.md`, `CLAUDE.md`, root,
backend, demo and frontend READMEs, `VERAPATCH_BUILD_SPEC.md`,
`docs/IMPLEMENTATION_PLAN.md`, `docs/ONLINE_DEMO_ADDENDUM.md`,
`docs/design/DEMO_UI.md`, `.genesis/KICKOFF.md` and the new
`docs/validation-behavior.md`. Meeting sources are `meetings/summaries.md`
and `meetings/transcripts/layer1.md` through `layer5.md`.

The supplied **VeraPatch Team Build Playbook** was reviewed through all 24
extracted pages (`tmp/review/team-playbook.txt` in the original checkout).
Pages 14-17 propose Samarth's S1-S4 work; pages 2, 22-24 propose integration,
handoff and release duties. Those are assignments in a planning document,
not proof that teammates accepted or received them. Older Genesis tasks have
unassigned owners and pending review gates; do not manufacture tracker approval.

All 18 available PDF/DOCX text extracts under
`tmp/review/source-extracts` were included in the source review:

| Source group | Files / interpretation |
| --- | --- |
| Early product context | `Aegis AI Project DevSecOps Workflow - Google Gemini` and `Aegis_AI_Full_Project_Context_2026`: original workflow, deployment vision and later reality check. Product, novelty, cost and vendor statements are historical proposals or dated research, not current implementation evidence. |
| Academic review answers | `Review_1_VeraPatch_Problem_Statement_QA`, `VeraPatch_Project_Review_II_Feasibility_and_Scope`, `VeraPatch_Review_IV_Questions_and_Answers (1)`: motivation, scoped MVP, estimates and modular design. COCOMO estimates and affirmative design answers are not measured delivery results. |
| Requirements | `VeraPatch_SRS_IEEE830_AnnexB_Submission`: requirement IDs, qualification criteria, evidence templates and broader MVP. Approval fields remain placeholders; Annex B alignment is not certification. |
| UI/discussion workbook | `VeraPatch_Deep_Discussion_and_UI_Worksheet` and `VeraPatch_Worksheet`: identical extracted text; 100 discussion questions and illustrative UI pages 2-3. A question/wireframe is not an accepted requirement. |
| Secondary literature synthesis | `VeraPatch_Top_6_Research_Analysis (1) (1)`: useful topic map, not six independently verified experiments. |
| Primary research | Nine files representing eight distinct papers, reviewed by topic below. The two `LLMs_Cannot_Reliably...` copies differ in download footers and represent the same study. |

The repository also contains `Aegis_AI_Research_Paper_Gap_Comparison.xlsx`;
it is a supporting workbook, not one of the 18 text extracts. This review does
not audit its formulas or certify its comparison claims. PDF extraction also
does not verify visual layout or academic citation metadata.

### Research topics and relevance

| Supplied paper | Relevance to this demo |
| --- | --- |
| `2405.15690v1 (2)` / **VRpilot** | Vulnerability repair using external validation feedback; motivates bounded attempts and retaining compiler/test failure evidence. Its C/Java evaluation is not a VeraPatch Python result. |
| `3663529.3663855` / **LLM auto-remediation of microservices** | Context-guided Ansible remediation and operator involvement. Infrastructure repair differs from this source-code security patch demonstration. |
| **An AI-powered pipeline for enabling Self-Healing in Software Systems** | Security reports, LLM proposals, CI/CD reassessment and human acceptance; closely related workflow precedent. |
| **Automated and controlled patch generation for enhanced fixing of communication software vulnerabilities** | Controlled generation and syntax screening in automated repair; supports rejecting invalid candidates early, not treating syntax success as semantic correctness. |
| `getPDF (1)` / **A Comprehensive Survey: Evaluating the Efficiency of AI and ML Techniques on Cyber Security Solutions** | Broad ML/DL/RL cybersecurity background and adversarial limitations; not a benchmark for VeraPatch's remediation success. |
| **LLM-Based Code Generation: A Systematic Literature Review With Technical and Demographic Insights** | Evaluation methods and limits of generated code; supports explicit benchmarks and careful correctness claims. |
| **LLMs Cannot Reliably Identify and Reason About Security Vulnerabilities (Yet?)** / SecLLMHolmes, two copies | Detection/reasoning robustness and evaluation limitations; supports independent scanner/test evidence and avoiding uncalibrated confidence gates. |
| **Self-Healing CI/CD Pipelines with Feedback-Loop Automation** | Anomaly detection and rollback/recovery context; automatic production rollback is outside this controlled demo. |

The top-six synthesis additionally names PATCHAGENT, a just-in-time security
pipeline, VulnResolver and Kumushi without their primary papers in the supplied
extracts. Verify those sources before using detailed comparisons in the paper.
No literature result establishes VeraPatch's own accuracy, novelty, time saving
or security. The SRS's additional bibliography likewise needs normal citation
checking before academic submission.

## Reconcile the playbook with the implemented demo

| Playbook assumption | Current implementation / required treatment |
| --- | --- |
| Start from a mock frontend and build all backend modules. | Docs already has a persisted local demo and connected overview/findings workspace. Reuse these; keep legacy `app/` separate. |
| `demo/source_case/lookup.py`, `search_users(connection, name)`, `users(id, name)`, Alice/Bob, two-column rows. | Existing contract is `demo/sample_source/search.py` copied to `src/search.py`, `find_user(connection, username)`, `users(id, username)`, lowercase alice/bob and ID-only rows. Keep this contract and document the equivalent three behaviors; renaming would invalidate parsers, context, diffs and identities. |
| `validation_harness/test_lookup.py`, `runner/run_checks.py`, `backend/validation.py`. | Actual modules are `demo/reference_tests/test_search.py`, `backend/app/runner.py` and `backend/app/candidates.py`. S1 fixtures live in `demo/fixtures/candidates/`; file ownership follows these existing paths. |
| Start `backend.main:app`; use `/docs` when frontend is absent. | Launcher is `python -m backend`, importing `backend.app.main:app`. The imported Docs baseline disables interactive docs; enabling a local fallback must also support session/origin/token-protected mutations and be verified, not only advertise the URL. |
| Proposed health/projects endpoints and Vite proxy. | Existing API uses `/api/overview`, `/api/project/refresh` and a fixed controlled-sample path; frontend has its own API client and `/dashboard`/`/findings` routes. TU owns any compatibility contract; do not replace working interfaces merely to match illustrative filenames. |
| `CheckResult.name`, `TIMEOUT`, candidate ID. | Current checks use `kind`, `TIMED_OUT` and candidate SHA; job/diff identity is persisted around them. Document actual fields. A parent-process timeout currently produces an unavailable result with a timeout reason, never a pass. |
| Cloud-capable model, Rs 0 target / possible Rs 1,000, 8 December freeze and 9 December presentation. | These are playbook planning inputs, not a configured provider, spending authorization, completed rehearsal or accepted release. Existing adapter is loopback local-model only. Online addendum allows designing public read-only viewing with restricted execution, but auth, hosting and model choices remain open. |

The meeting record supports a developer-first, minimal connected workflow
(Layer 1 initial 04:24-05:50; Layer 2 33:01-34:27), actual integrations
(Layer 3 03:07-03:30), explicit missing-check blocks (Layer 2 20:44-22:32)
and human control (Layer 4 Q4.5). It also contains disagreements and deferred
isolation questions. Layer 5 is a recommendation draft, not another completed
meeting. The build spec resolves these into a narrow sample-only validation
boundary; the online addendum expands access requirements without authorizing
exposure of the current local API. Broader real PR, multi-provider, air-gap and
enterprise claims in early material remain outside this release.

## Samarth's proposed S1-S4 package

| Milestone | Concrete scope in this repository | Evidence still needed for receipt |
| --- | --- | --- |
| **S1** - trusted regressions | Three independent cases: normal lookup, missing name, injection. Prepare parameterized good and always-empty bad `test_stub` diffs bound to source/reference/diff digests. Keep harness outside mutable candidate. | Restricted execution must distinguish vulnerable/good/bad outcomes; TU/H reproduce them. Static fixture tests alone do not establish behavior. |
| **S2** - restricted runner | Exact candidate admission, disposable copy, fixed commands, reviewed pinned local image, bounded process output/time and no host fallback. Integrate H's comparable rescans when available. | Actual Docker server/image; real good/bad isolated runs; image, candidate, reference, test counts and sanitized logs. Portable process tests exercise the controller only. |
| **S3** - integrated acceptance | Exercise scan/proposal/confirmation/check/preview, bad patch, absent tool, changed diff, zero tests, model outage, refresh, duplicate requests and hard-disabled provider writes. Report defects to owners. | Exact app/sample revisions and observed outcomes from the designated integration machine; distinguish stubs, replay and live stages. |
| **S4** - rehearsal/release | Tested startup/reset runbook, second operator, two rehearsals including failure, measured durations, dated backup recording and frozen revision. Preserve existing paper assignment. | Actual operator confirmations, rehearsal records and authorized recording location. Dates and checklists alone do not complete release readiness. |

## Validation constraints and open handoffs

- Only the owned controlled sample may be patched. Preserve the vulnerable
  template and original checkout; bind findings, context, diff and checks to
  actual base/candidate identity. Reject changed digests, unsafe paths,
  symlinks, protected test/rule edits and malformed/non-applicable diffs.
- Candidate execution stays inside the restricted non-root, no-network,
  resource-limited container with read-only source/reference mounts, no keys
  or host Docker socket. No host execution of baseline/candidate code and no
  setting the harness guard on the host. Missing Docker/image/assets is
  `UNAVAILABLE`; zero/incomplete tests is `INCONCLUSIVE`.
- Scanner success requires real tool/rule/database versions, comparable scope,
  complete parseable reports and target/regression comparison. The bundled
  Semgrep/Trivy fixtures are synthetic replay. Missing fixed version remains
  unknown; do not invent an upgrade or apply the SQL repair to that finding.
- The model proposes; it cannot supply trusted checks or review identity.
  Context is bounded and excludes secrets. Generation and candidate admission
  require explicit actions. Replay requires a separate choice after an outage.
- Missing, stale, failed, partial or replayed required evidence cannot authorize
  provider writes. Provider PR creation stays disabled; preview and local
  acknowledgement are not an opened PR or provider approval.

Outstanding receivers under the playbook's proposed roles: **H to S/TU** must
deliver actual baseline/corrected scanner evidence and pinned assets; **TU to
S** must confirm the real candidate/check contract and model availability;
**S to TU/H** must deliver reproducible good/bad verification and defects;
**D to S/TU**, when available, must verify that the presentation route reflects
stored evidence. Record sender revision and receiver verification separately.
B0 still needs the canonical integration machine, shared contract and actual
availability confirmed in the team register. No teammate has been contacted
or impersonated by this source review.
