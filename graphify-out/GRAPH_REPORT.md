# Graph Report - samarth-validation  (2026-12-08)

## Corpus Check
- 143 files · ~134,420 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: (none) 6, .patch 2, .hosted 1)

## Summary
- 1124 nodes · 2289 edges · 61 communities (38 shown, 23 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 69 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3a978982`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- create_hosted_app
- useVeraPatch
- client.ts
- app/main.py
- VeraPatchStore
- VeraPatch demo — session state
- package.json
- publicDemo.ts
- Store
- setup_sample.py
- SampleSetupTests
- VeraPatch Build Specification
- create_app
- VeraPatch demo implementation plan
- backend/app/main.py
- runner.py
- Summary
- compilerOptions
- Samarth's local demo runbook
- simulate.py
- RunnerProcessTests
- compilerOptions
- scanner_check
- test_replay.py
- manifest.json
- Summary
- Summary
- Online demo architecture
- ProposalTests
- rules
- Summary
- How this implementation works
- prepare_candidate
- Source review for Samarth's validation work
- VeraPatch — AI & Operator Handoff (`GEMINI.md`)
- .oxlintrc.json
- SearchRegressionTests
- Local demo API
- git
- Offline Runner & Scanner Images
- tsconfig.json
- KICKOFF — Verapatch
- AGENTS.md
- CLAUDE.md
- demo/README.md
- DEMO_UI.md
- VeraPatch — AI-Assisted Vulnerability Remediation & Validation Control Plane
- Online extension
- README.md
- Online demo: next-round scope and handoff
- backend/app/main.py
- DemoApiTests
- prepare_candidate

## God Nodes (most connected - your core abstractions)
1. `create_app()` - 51 edges
2. `Store` - 39 edges
3. `prepare_sample()` - 38 edges
4. `useVeraPatch()` - 33 edges
5. `react` - 30 edges
6. `FindingsPage()` - 29 edges
7. `VeraPatchStore` - 28 edges
8. `create_hosted_app()` - 25 edges
9. `validate()` - 24 edges
10. `lucide-react` - 24 edges

## Surprising Connections (you probably didn't know these)
- `4. Verification Log` --references--> `generate_local()`  [INFERRED]
  GEMINI.md → backend/app/local_model.py
- `Q5: Why was React 19 + TypeScript + Tailwind v4 chosen over Next.js or full-stack frameworks for this phase?` --references--> `useVeraPatch()`  [INFERRED]
  README.md → frontend/src/hooks/useVeraPatch.ts
- `5. Patch generation and its current limits` --references--> `replay_proposal()`  [INFERRED]
  docs/ai-handoff/WORKFLOW.md → backend/app/proposals.py
- `1. Where the repository comes from` --references--> `prepare_sample()`  [INFERRED]
  docs/ai-handoff/WORKFLOW.md → demo/setup_sample.py
- `2. What Was Fixed in Code` --references--> `_execute()`  [INFERRED]
  GEMINI.md → backend/app/runner.py

## Import Cycles
- None detected.

## Communities (61 total, 23 thin omitted)

### Community 0 - "create_hosted_app"
Cohesion: 0.05
Nodes (26): IdentityUnavailable, InvalidIdentity, parse_bearer(), SupabaseIdentityVerifier, validate_supabase_url(), verified_claim_subject(), create_hosted_app(), approved_subject() (+18 more)

### Community 1 - "useVeraPatch"
Cohesion: 0.07
Nodes (35): CodeDiffViewer(), CodeDiffViewerProps, MetricItem, MetricStrip(), MetricStripProps, PageHeader(), PageHeaderProps, PipelineStepper() (+27 more)

### Community 2 - "client.ts"
Cohesion: 0.08
Nodes (68): 2. Why the button gives results immediately, action(), CandidateBuild, CheckEvidence, createPreview(), Finding, generateProposal(), getCandidate() (+60 more)

### Community 3 - "app/main.py"
Cohesion: 0.06
Nodes (24): Base, get_db(), init_db(), create_finding(), health_check(), ingest_finding(), list_findings(), Finding (+16 more)

### Community 4 - "VeraPatchStore"
Cohesion: 0.09
Nodes (27): StatusBadgeProps, mockAuditEvents, mockContext1024, mockFindings, mockPolicies, mockProjects, mockPullRequests, mockRemediation1024 (+19 more)

### Community 5 - "VeraPatch demo — session state"
Cohesion: 0.15
Nodes (13): Current integration — 8 December 2026, Current Samarth integration - 7 December 2026 (India time), Current status, Deployment preparation — 8 December 2026, Goal and scope, Guided replay simulation — 8 December 2026, Important decisions, Portable AI handoff - 8 December 2026 (+5 more)

### Community 6 - "package.json"
Cohesion: 0.06
Nodes (44): dependencies, clsx@^2.1.1, lucide-react@^1.48.0, react@^19.2.8, react-dom@^19.2.8, react-router-dom@^7.18.4, recharts@^3.10.1, tailwind-merge@^3.7.0 (+36 more)

### Community 7 - "publicDemo.ts"
Cohesion: 0.09
Nodes (25): checkKinds, getPublicSnapshot(), isOptionalText(), isOrigin(), isRecord(), isStatus(), isText(), Origin (+17 more)

### Community 11 - "VeraPatch Build Specification"
Cohesion: 0.06
Nodes (31): 10. Risks, open questions, and decisions, 1. Project overview, 2. Scope and release phases, 3. Product requirements and user experience, 4. System architecture, 5. Data, interfaces, and workflows, 6. AI remediation, security, and human review, 7. Reliability and operations (+23 more)

### Community 12 - "create_app"
Cohesion: 0.11
Nodes (25): create_app(), create_candidate(), create_job(), create_preview(), current_project(), finding_detail(), findings(), generate() (+17 more)

### Community 13 - "VeraPatch demo implementation plan"
Cohesion: 0.10
Nodes (21): D00 — Repository handoff and plan (project setup), D01 — Controlled sample project (sample/backend), D02 — Local project and persisted empty state (backend), D03 — Honest overview (frontend), D04 — Replay scanner reports and normalized findings (backend), D05 — Finding triage (frontend), D06 — Context and explicit replay proposal (backend), D07 — Proposal workspace (frontend) (+13 more)

### Community 14 - "backend/app/main.py"
Cohesion: 0.14
Nodes (8): generate_local(), ModelUnavailable, _settings(), _validate_diff(), ProposalBlocked, replay_proposal(), LocalModelTests, 2. What Was Fixed in Code

### Community 15 - "runner.py"
Cohesion: 0.19
Nodes (12): _candidate_path(), _container_command(), _container_name(), _identity(), scan_sample(), ScannerExecutionError, _stage_sample_files(), _unavailable() (+4 more)

### Community 16 - "Summary"
Cohesion: 0.08
Nodes (23): Accountability and Trust, AI Code Scanning Workflow, Decisions Made, Decisions Made, Demo Story, Developer Pain Points, Differentiation vs Scanners and AI Assistants, Flow Summary (+15 more)

### Community 17 - "compilerOptions"
Cohesion: 0.09
Nodes (21): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, baseUrl, ignoreDeprecations, jsx, lib, module (+13 more)

### Community 18 - "Samarth's local demo runbook"
Cohesion: 0.10
Nodes (17): Actual verification, Implemented and checked, Remaining proof and handoffs, Samarth validation handoff - 7 December 2026, Checks before a handoff or presentation, Prepare and start on Windows, S3/S4 evidence and human rehearsal, Samarth's local demo runbook (+9 more)

### Community 19 - "simulate.py"
Cohesion: 0.18
Nodes (8): _now(), request(), run(), _run(), stage(), _save_report(), SimulationTests, response()

### Community 20 - "RunnerProcessTests"
Cohesion: 0.18
Nodes (3): _execute(), _run_windows_container(), RunnerProcessTests

### Community 21 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 23 - "test_replay.py"
Cohesion: 0.34
Nodes (7): InvalidReport, load_replay(), parse_semgrep(), parse_trivy(), _path(), _text(), ReplayTests

### Community 24 - "manifest.json"
Cohesion: 0.13
Nodes (14): base_sha, baseline_expected, cases, status, test_count, candidates, test_missing_name_returns_no_rows, test_normal_lookup (+6 more)

### Community 25 - "Summary"
Cohesion: 0.14
Nodes (13): Decisions Made, Failure Handling and Retries (4.7 to 4.15), Flow Summary, Next Steps, Patch Context and Data Safety (4.1 to 4.4), Permissions and Prompt Injection (4.5 to 4.6), Project Scope and Approach, Research Paper and Team Roles (+5 more)

### Community 26 - "Summary"
Cohesion: 0.15
Nodes (12): Decisions Made, Development Approach, Flow Summary, Job Recovery, Progress and Deduplication, Next Steps, React FastAPI Architecture Planning, Remediation Workflow and Demo, Scanner Inputs and Data Model (+4 more)

### Community 27 - "Online demo architecture"
Cohesion: 0.17
Nodes (11): Cost and rollout gates, Decision, Durable state and lifecycle, Evidence to collect in later tickets, Isolated validation contract, Model boundary, Official references checked on 7 December 2026, Online demo architecture (+3 more)

### Community 29 - "rules"
Cohesion: 0.18
Nodes (10): category, cwe, pattern, rules, id, languages, message, metadata (+2 more)

### Community 30 - "Summary"
Cohesion: 0.18
Nodes (10): Dashboard and Triage (Block A), Dashboard Prioritization and Triage UI, Decisions Made, Finding Details and Remediation (Block B), Flow Summary, Next Steps, Summary, Transcript (+2 more)

### Community 31 - "How this implementation works"
Cohesion: 0.06
Nodes (27): Current capability and evidence, Existing documents and authority, Navigation and boundaries for another AI, Project context, Repository and checkout, User intent and working preferences, Before editing, Read in this order (+19 more)

### Community 33 - "Source review for Samarth's validation work"
Cohesion: 0.25
Nodes (7): Reconcile the playbook with the implemented demo, Repository baseline, Research topics and relevance, Samarth's proposed S1-S4 package, Source inventory and authority, Source review for Samarth's validation work, Validation constraints and open handoffs

### Community 35 - "VeraPatch — AI & Operator Handoff (`GEMINI.md`)"
Cohesion: 0.25
Nodes (8): 1. Architecture & Entry Points, 3. Environment & Prerequisites Configured on This Machine, 4. Verification Log, 5. Exact Startup Commands (PowerShell), `.demo` Directory Permissions, Docker Desktop & 3 Offline Images (REQUIRED for live scan & validation), Local AI Model (Ollama), VeraPatch — AI & Operator Handoff (`GEMINI.md`)

### Community 36 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 38 - "Local demo API"
Cohesion: 0.50
Nodes (3): Hosted public application image, Local demo API, Offline candidate rescans

### Community 39 - "git"
Cohesion: 0.50
Nodes (3): Samarth, git, deploymentEnabled

### Community 54 - "VeraPatch — AI-Assisted Vulnerability Remediation & Validation Control Plane"
Cohesion: 0.08
Nodes (24): 1. Finding Ingestion & Normalization, 2. Targeted Context Engine (Deterministic & Scoped), 3. Policy Engine, 4. Remediation Agent (Candidate Patch Generation), 5. Isolated Validation Sandbox, 6. Multi-Attempt Retry Controller, 7. Pull Request Integration & Human AppSec Sign-Off, Building for Production (+16 more)

### Community 55 - "Online extension"
Cohesion: 0.22
Nodes (9): D19 — Online demo boundary and hosting decision (docs), D20 — Public read-only demo view (frontend), D21 — Authenticated execution API (backend), D22 — Remote sample execution (backend), D23 — Authorized run controls (frontend), D24 — Online model execution boundary (backend), D25 — Deploy the authorized demo (infrastructure), D26 — Online rehearsal and handoff (integration/docs) (+1 more)

### Community 57 - "Online demo: next-round scope and handoff"
Cohesion: 0.29
Nodes (7): Accounts, default services and costs, Downloadable option, Isolation and evidence boundaries, Next session: start here, Online demo: next-round scope and handoff, Provider references, Required outcome

### Community 59 - "backend/app/main.py"
Cohesion: 0.15
Nodes (8): CandidateRequest, GenerateRequest, PreviewRequest, ResetRequest, ReviewRequest, ScanRequest, ValidationRequest, SampleUnavailable

### Community 60 - "DemoApiTests"
Cohesion: 0.15
Nodes (3): DemoApiTests, prepare_sample(), CandidateFixtureTests

### Community 61 - "prepare_candidate"
Cohesion: 0.16
Nodes (5): prepare_candidate(), lifespan(), cleanup_interrupted(), CandidateSafetyTests, _git()

## Knowledge Gaps
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `2. Why the button gives results immediately` connect `client.ts` to `test_replay.py`, `How this implementation works`, `runner.py`?**
  _High betweenness centrality (0.322) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `create_app()` (e.g. with `lifespan()` and `.sync_project()`) actually correct?**
  _`create_app()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `create_hosted_app` be split into smaller, more focused modules?**
  _Cohesion score 0.05292702485966319 - nodes in this community are weakly interconnected._
- **Why does `scan_sample()` connect `runner.py` to `client.ts`, `setup_sample.py`, `create_app`, `simulate.py`, `RunnerProcessTests`, `backend/app/main.py`?**
  _High betweenness centrality (0.188) - this node is a cross-community bridge._
- **Should `useVeraPatch` be split into smaller, more focused modules?**
  _Cohesion score 0.07315315315315316 - nodes in this community are weakly interconnected._
- **Should `client.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08385964912280702 - nodes in this community are weakly interconnected._
- **Should `app/main.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05874125874125874 - nodes in this community are weakly interconnected._