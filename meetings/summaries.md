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