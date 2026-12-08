# Suggested next work and multi-AI coordination

These are proposed work packages, not newly approved tracker completions. The
next AI should confirm the user's selected objective and inspect current state.
The latest request was to prepare this handoff pack.

| Package | Concrete result to produce | Evidence needed |
| --- | --- | --- |
| Browser verification | Inspect existing `/demo` button and all seven panels | Actual click/visible outcome, errors and reproduction steps; blocked tool access reported separately |
| Runner/image qualification | Three reviewed immutable local images and recorded configuration | Actual builds/inspect, scanner versions/rules/DB identity, restricted execution logs |
| Baseline/good/bad validation | Distinguish unsafe code, correct fix and behavior-breaking patch | Baseline security failure; good candidate passes trusted behavior; bad candidate fails normal lookup; exact candidate identities |
| Live scanner-to-patch integration | Bounded context for approved actual Semgrep finding | Real scan evidence, correct rule mapping, preserved origin and rejected unrelated findings |
| Live model proposal | Actual bounded response accepted as a candidate | Provider/model identity, request outcome, schema/diff checks, no hidden replay fallback |
| Live end-to-end rehearsal | Actual scan -> finding -> proposal -> candidate -> checks -> local preview | Revision-bound evidence; residual/no-fix dependency findings remain visible and block where required |
| Hosted demo | Continue previously approved online scope if assigned | Read addendum; real auth/storage/isolated worker, persistent results and HTTPS browser checks |

The live Docker Semgrep rule ID differs from the synthetic-only context gate.
Inspect `demo/docker/rules.yml` and `backend/app/proposals.py` before promising
that configuring Docker alone completes the live journey. A SQL patch also
does not fix the dependency manifest. Do not force every check to green.

Useful independent roles: one AI owns backend scanner/context integration;
one owns validation and evidence; one owns frontend explanation/browser checks;
one integrates/reviews. Give each a separate worktree or non-overlapping files,
explicit API contracts and an exact starting revision. Keep a single integrator
for shared files and tracker updates. Never reset another AI's dirty checkout.

At each handoff, provide:

```text
Task and starting revision:
Files changed and final commit (if any):
Behavior implemented:
Commands actually run and outcomes:
Execution origin (live / replay / stub / unavailable):
Candidate/diff/check identities if relevant:
Known failures and exact reproduction:
Remaining work and next action:
```

Follow AGENTS.md for ticket/spec/design consultation, verification, state and
Genesis checkpoints, commit/push rules and authorization boundaries. If a tool
is unavailable, record that fact rather than inventing a successful checkpoint,
review or remote synchronization. Obtain any genuinely needed service access
only at the point it blocks the assigned task. Do not request secrets in chat.
