# VeraPatch — AI-Assisted Vulnerability Remediation & Validation Control Plane

> **Demo under development:** Start with [state.md](state.md), the
> [implementation plan](docs/IMPLEMENTATION_PLAN.md) and the
> [online demo addendum](docs/ONLINE_DEMO_ADDENDUM.md). Much of the original
> README below describes the intended product, not verified functionality.
> The current demo uses synthetic replay findings, a local proposal/preview
> workflow, and a partially implemented isolated runner. Live scanners,
> online access control and deployment are still being built.

<div align="center">

![VeraPatch](https://img.shields.io/badge/Platform-VeraPatch%20v2.4.1-2563EB?style=for-the-badge)
![React 19](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite)

**Orchestration and isolated sandbox validation control plane bridging the gap between security scanner findings and reviewable, verified Pull Requests.**

</div>

---

## 📖 Executive Summary

**VeraPatch is NOT a vulnerability scanner.** 

Existing security scanners such as **Semgrep (SAST)** and **Trivy (SCA/CVE)** already detect security flaws effectively. The fundamental bottleneck in modern DevSecOps begins **AFTER** a vulnerability is detected:

```
[ Traditional Workflow - Manual & Slow ]
Security Scanner ➔ Developer interprets finding ➔ Gathers local codebase context ➔
Drafts fix ➔ Edits code ➔ Runs local tests ➔ Rescans ➔ Checks for regressions ➔
Submits PR ➔ AppSec Reviewer manually checks everything (High friction / Delays)

[ VeraPatch Orchestrated Workflow - Automated & Validated ]
Scanner Ingestion ➔ Targeted Context Engine ➔ Policy Enforcement ➔
Remediation Agent (Candidate Patch) ➔ Isolated Sandbox Container ➔
Multi-Attempt Retry Loop ➔ Verified Pull Request ➔ Human AppSec Sign-Off
```

VeraPatch treats AI-generated code as **untrusted candidate patches**. No patch is submitted as a Pull Request until it has passed through an **isolated validation sandbox** (compilation, unit tests, integration tests, scanner rescans, and regression checks).

---

## 🏗️ End-to-End System Architecture

```
                                +--------------------------------------+
                                |   Security Scanners (Semgrep, Trivy) |
                                +-------------------+------------------+
                                                    |
                                                    v
                                    +---------------+---------------+
                                    |     1. Finding Ingestion      |
                                    +---------------+---------------+
                                                    |
                                                    v
                                    +---------------+---------------+
                                    |   2. Targeted Context Engine  |
                                    +---------------+---------------+
                                                    |
                                                    v
                                    +---------------+---------------+
                                    |     3. Security Policy Engine |
                                    +---------------+---------------+
                                                    |
                                                    v
                                    +---------------+---------------+
                                    |   4. Remediation Agent (LLM)  |
                                    +---------------+---------------+
                                                    |
                                                    v
                                    +---------------+---------------+
                                    |  5. Isolated Sandbox Container|
                                    +-------+---------------+-------+
                                            |               |
                                     [CHECKS FAIL]    [ALL CHECKS PASS]
                                            |               |
                                            v               v
                                  +---------+-------+ +-----+-------------+
                                  | 6. Retry Loop   | | 7. Pull Request   |
                                  | (Attempt Budget)| |    Creation       |
                                  +---------+-------+ +-----+-------------+
                                            |               |
                                    [Feeds Failure          v
                                     Traceback to     +-----+-------------+
                                     Attempt N+1]     | 8. Human AppSec   |
                                                      |    Approval Gate  |
                                                      +-------------------+
```

### 1. Finding Ingestion & Normalization
- Ingests SAST findings (Semgrep) and SCA dependency alerts (Trivy).
- Normalizes disparate alerts into unified VeraPatch findings with severity (CVSS), CWE/CVE references, vulnerable file paths, and sink lines.

### 2. Targeted Context Engine (Deterministic & Scoped)
- **Avoids whole-repo dumps:** Solves token-cost explosion and LLM hallucination risks by extracting only relevant code snippets, caller functions, AST definitions, and test fixtures.
- Resolves framework dialects (e.g., SQLAlchemy 2.0 cursor binding vs raw SQL strings).

### 3. Policy Engine
- Enforces organizational rules prior to remediation dispatch:
  - Human review mandates on High/Critical vulnerabilities (`SEC-PROD-04`).
  - Maximum attempt budget (e.g., max 3 attempts per job).
  - Protected path locks (e.g., payments, auth routing, crypto primitives).

### 4. Remediation Agent (Candidate Patch Generation)
- Generates precise unified diffs targeting only the vulnerable code sink.
- Formats parameter bindings and updates package lockfiles.

### 5. Isolated Validation Sandbox
- Executes candidate patches in isolated ephemeral Docker/MicroVM containers:
  - **Check 1:** Build & AST syntax compilation
  - **Check 2:** Unit test execution (`pytest`, `jest`)
  - **Check 3:** SAST rescan verification (confirms original CWE is eliminated)
  - **Check 4:** SCA dependency rescan (confirms no secondary CVEs introduced)
  - **Check 5:** Integration regression test suite (verifies API backward compatibility)

### 6. Multi-Attempt Retry Controller
- If validation fails, extracts exact error tracebacks, test assertion failures, or scanner errors.
- Injects failure rationale into the context for **Attempt N+1** with a strict retry budget.

### 7. Pull Request Integration & Human AppSec Sign-Off
- Automatically opens a Git Pull Request with a comprehensive security validation summary.
- Enforces mandatory human AppSec review before merge.

---

## 🛠️ Technology Stack & In-Depth Technical Justifications

| Technology | Role | Technical Justification |
| :--- | :--- | :--- |
| **React 19** | Core UI Framework | Provides fine-grained reactivity, fast concurrent rendering, and clean component-driven composition required for real-time security dashboards and multi-stage pipeline steppers. |
| **TypeScript (v5.x)** | Type Safety & Architecture | Strict type definitions (`Finding`, `RemediationJob`, `ValidationRun`, `PullRequest`, `Policy`) prevent runtime regressions, enforce schema consistency between backend APIs and UI components, and enable safe refactoring. |
| **Vite 6 / 8** | Build Tool & Dev Server | Offers sub-millisecond Hot Module Replacement (HMR) and optimized Rollup-based production tree-shaking, resulting in a lightweight ~50kB production CSS and fast load times. |
| **Tailwind CSS v4** | Modern Design Engine | Features zero-runtime CSS variables, instant `@custom-variant` class-based dark mode toggling, and atomic utility composition without bulky style sheets or runtime CSS-in-JS performance penalties. |
| **Lucide React** | Iconography System | Clean, lightweight, consistent SVG icons designed for modern engineering tools (Git branches, shields, diffs, terminals, sandboxes). |
| **React Router (v7/DOM)** | Client Routing & Deep-Linking | Full URL-driven state management enabling direct bookmarking and team sharing of security findings (`/findings/:id`), remediation workspaces (`/remediations/:id`), validation runs (`/validation/:id`), and PRs (`/pull-requests/:id`). |

---

## 🎨 Design System & Color Palette

VeraPatch uses an engineering-first design language inspired by modern DevSecOps tools (Linear, Datadog, GitHub Security):

* **Canvas:** Subtle Dot-Matrix Grid overlay on `#EEF2F6` (Light Mode) / `#080C14` (Dark Mode).
* **Primary (Royal Blue):** `#2563EB` — Core actions, active navigation, pipeline focus.
* **Secondary (Sky Blue):** `#0284C7` — Dependency links, secondary badges.
* **Tertiary / Success (Emerald Green):** `#059669` — Validated fixes, passed sandbox steps, clean rescans.
* **Danger / Critical (Crimson Red):** `#DC2626` — Critical CVEs, failed validation attempts, security sinks.
* **Neutral / Text (Slate):** `#0F172A` (Light mode primary text) / `#F8FAFC` (Dark mode primary text).
* **Cards & Surfaces:** `#FFFFFF` in Light Mode with `#E2E8F0` borders / `#111827` in Dark Mode with `#1E293B` borders.

---

## 📂 Project Structure

```
VeraPatch Project/
├── .gitignore                      # Root Git ignore configuration
├── README.md                       # Complete Project Documentation & Interview Guide
└── frontend/                       # React 19 + TypeScript frontend application
    ├── index.html                  # HTML entry point with web font imports
    ├── package.json                # Project dependencies and npm scripts
    ├── tsconfig.json               # TypeScript compiler configuration
    ├── vite.config.ts              # Vite bundler configuration
    ├── src/
    │   ├── main.tsx                # React root mount with ThemeProvider
    │   ├── App.tsx                 # Route declarations & AppLayout wrapper
    │   ├── index.css               # Tailwind v4 theme tokens & dot-matrix canvas
    │   ├── types/
    │   │   └── index.ts            # Type definitions (Finding, Job, Sandbox, PR)
    │   ├── context/
    │   │   └── ThemeContext.tsx    # Dynamic Light / Dark mode persistence state
    │   ├── data/
    │   │   └── mockData.ts         # Realistic cybersecurity findings, AST diffs, logs
    │   ├── hooks/
    │   │   └── useVeraPatch.ts     # State management hook & mock service layer
    │   ├── layouts/
    │   │   └── AppLayout.tsx       # Sidebar navigation, top header, theme toggle
    │   ├── components/
    │   │   └── common/
    │   │       ├── CodeDiffViewer.tsx    # Unified diff viewer with syntax highlighting
    │   │       ├── PipelineStepper.tsx   # 6-step remediation pipeline progress bar
    │   │       ├── ValidationCheckRow.tsx# Expandable sandbox check step with logs
    │   │       ├── MetricStrip.tsx       # Top KPI summary cards
    │   │       ├── PageHeader.tsx        # Breadcrumb header with badges & actions
    │   │       ├── SeverityBadge.tsx     # High-contrast CRITICAL/HIGH/MED badge
    │   │       ├── StatusBadge.tsx       # Status pills (Validated, PR Created, Failed)
    │   │       └── ScannerBadge.tsx      # Semgrep SAST & Trivy SCA identifier tags
    │   └── pages/
    │       ├── DashboardPage.tsx         # Control plane overview & activity feed
    │       ├── FindingsPage.tsx          # Filterable finding inventory & search
    │       ├── FindingDetailPage.tsx    # Full finding view with Context Engine
    │       ├── RemediationsPage.tsx      # Remediation job directory
    │       ├── RemediationDetailPage.tsx # Remediation workspace with dual-attempt diffs
    │       ├── ValidationPage.tsx        # Sandbox run matrix across test suites
    │       ├── ValidationDetailPage.tsx  # Granular validation run with terminal logs
    │       ├── PullRequestsPage.tsx      # PR sign-off queue
    │       ├── PullRequestDetailPage.tsx # PR detail, files changed, and approval gate
    │       ├── ProjectsPage.tsx          # Connected repositories & runtime specs
    │       ├── ProjectDetailPage.tsx     # Codebase sandbox config & scanner schedules
    │       ├── PoliciesPage.tsx          # Security rules & human gate policies
    │       └── AuditPage.tsx             # Immutable ledger of all automated events
```

---

## 🚀 Setup and Run Instructions

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm** or **pnpm** / **yarn**

### Installation

```bash
# 1. Navigate to the frontend workspace
cd frontend

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

The application will be available at **`http://localhost:5173/`**.

### Building for Production

```bash
# Run TypeScript compilation and Vite production build
npm run build

# Preview the production build locally
npm run preview
```

---

## 🎯 Interview & Technical Q&A Guide

Below is a curated set of questions and in-depth answers that may be asked by technical interviewers, security leads, or project reviewers.

---

### Q1: Why is VeraPatch needed if companies already use Semgrep, Snyk, or Trivy?
> **Answer:**  
> Security scanners excel at **detection**, but detection is only 20% of the lifecycle. The remaining 80% is human-intensive: understanding the AST, locating the caller chain, drafting safe parameter bindings, running test suites, verifying that fixes don't introduce regressions, and writing PR descriptions.  
> VeraPatch automates the post-detection lifecycle by serving as the **orchestration and validation control plane**, taking raw scanner alerts, generating verified patches in sandboxes, and handing AppSec engineers a verified PR.

---

### Q2: How does VeraPatch address the risk of AI hallucinations and broken code?
> **Answer:**  
> VeraPatch adopts a **Zero-Trust AI Architecture**:
> 1. **No direct code pushes:** AI candidate patches are never applied directly to production branches.
> 2. **Deterministic Sandbox Validation:** Every patch must execute inside an isolated container and pass 5 distinct checks (Build, Unit Tests, SAST Rescan, SCA Rescan, and Integration Regressions).
> 3. **Mandatory Human Gate:** Even when all 5 sandbox checks pass, high/critical vulnerabilities require a human AppSec engineer's cryptographic approval before merge.

---

### Q3: Why does VeraPatch use a "Targeted Context Engine" instead of passing the whole repository to the LLM?
> **Answer:**  
> Whole-repo dumps create two critical failure modes:
> 1. **Token bloat & latency:** Sending hundreds of files burns API budgets and causes slow responses.
> 2. **Hallucinations & Context Dilution:** LLMs perform best when given laser-focused context (the sink function, immediate callers, database client dialect, and relevant unit test files).  
> The VeraPatch Context Engine uses static dependency graphs and AST parsing to select only the ~3-5 relevant files, minimizing hallucination risk.

---

### Q4: What happens when Attempt 1 of a fix fails validation?
> **Answer:**  
> In VeraPatch, a failed validation is treated as high-value feedback. The **Retry Controller**:
> 1. Extracts the exact failure output (e.g., `AssertionError: Raw f-string detected in cursor.execute`).
> 2. Formulates a targeted prompt for Attempt 2 containing both the original finding and the failure traceback.
> 3. Tracks the attempt against a strict **Attempt Budget** (e.g., maximum 3 retries) to prevent infinite loops.

---

### Q5: Why was React 19 + TypeScript + Tailwind v4 chosen over Next.js or full-stack frameworks for this phase?
> **Answer:**  
> 1. **Control Plane SPA Model:** Security control planes operate as single-page dashboard applications where high-frequency state updates (running sandbox steps, filterable finding matrices) happen client-side.
> 2. **Clean Service Abstraction:** By decoupling the React frontend from any specific backend runtime via `useVeraPatch` service hooks, the UI is 100% API-ready. It can connect to FastAPI, Go, or Node.js microservices by replacing mock adapters with REST/GraphQL clients.
> 3. **Tailwind CSS v4 Performance:** Tailwind v4 removes configuration overhead with CSS-first variable tokenization, delivering sub-millisecond compile times and native dark/light switching.

---

### Q6: How does the Light/Dark mode implementation work?
> **Answer:**  
> In Tailwind CSS v4, we configure a custom variant `@custom-variant dark (&:where(.dark, .dark *));` in `index.css`. The `ThemeContext` manages the theme state, synchronizes with browser `localStorage`, and toggles the `.dark` CSS class on `document.documentElement`. Every card, table, badge, and canvas grid uses high-contrast tokens for full WCAG compliance in both modes.

---

## 🔒 Security & Privacy Notice
VeraPatch is designed with privacy-by-design principles:
- Code snippets extracted by the Context Engine can be filtered via custom redaction policies.
- Ephemeral sandboxes are destroyed immediately after validation check completion.

---

<div align="center">
  <sub>Built for DevSecOps & Software Security Engineering Teams.</sub>
</div>
