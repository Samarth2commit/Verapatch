# Instructions for coding agents

1. **Read `state.md` first**, before implementation or loading a large context.
2. Read the current ticket in `docs/IMPLEMENTATION_PLAN.md`, its blockers and
   the referenced specification sections. For the online demo, also read
   `docs/ONLINE_DEMO_ADDENDUM.md`, which supersedes older local-only scope.
   Run `genesis brief . <ticket-id>`
   when Genesis is installed. Read `.genesis/KICKOFF.md` for tracker status.
3. Work only within the authorized demo scope. Preserve existing changes. Never
   invent evidence, approvals, scanner findings, review identities, or commits.
4. Each ticket delivers a testable user-facing or observable capability. Backend
   and frontend work are separate tickets, connected by explicit API contracts.
   Each ticket identifies prerequisites, source files, and acceptance checks.
5. Before a frontend change, consult `docs/design/VeraPatch_Worksheet.pdf`
   pages 2–3 and `docs/design/DEMO_UI.md`, plus the referenced spec sections.
6. Preserve the security boundaries in `VERAPATCH_BUILD_SPEC.md`: the sample
   only; explicit provenance and consent; isolated validation; a fail-closed
   provider gate. Never present a preview or replay as a real PR or live check.
7. Keep modules deep and interfaces small. Avoid extra features or infrastructure.
   Document decisions and any security-relevant tradeoffs where they matter.
8. Verify the ticket with its checks, update `state.md`, record durable task and
   evidence state in Genesis, run `genesis checkpoint .`, then make a focused
   commit. Push without force to the owner's `Docs` branch when the remote is
   reachable, as explicitly requested by the user on 8 December 2026.
   Do not claim Genesis tasks are complete without its required evidence/review.
9. Do not merge, deploy outside the authorized demo, enable provider PR writes,
   run untrusted code on the host, commit secrets, or change unrelated user
   work. Never impersonate a reviewer. Never expose the current unauthenticated
   local API or a developer's workstation directly to the public internet.

Genesis is the tracker: `.genesis/project.json` is canonical; its kickoff and
other views are generated. Install instructions: https://github.com/ayush488-glitch/genesis-kit.
This demo is already authorized for implementation by the owner; never
manufacture an approval or bypass a real review gate.
