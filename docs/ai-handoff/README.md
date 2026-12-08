# VeraPatch: start here for an AI handoff

Prepared 8 December 2026 (India time). This pack describes the implementation
based on application commit `bafd67c`, plus the handoff documents created after
it. It is a snapshot, not a replacement for inspecting the current checkout.

## Read in this order

1. `state.md` and `AGENTS.md` at the project root.
2. [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md): checkout, scope and actual status.
3. [WORKFLOW.md](WORKFLOW.md): repository -> scanning -> patch -> validation.
4. [VERIFICATION.md](VERIFICATION.md): evidence, startup and browser recovery.
5. [WORK_ITEMS.md](WORK_ITEMS.md): useful next tasks and completion criteria.
6. [RESUME_PROMPT.md](RESUME_PROMPT.md): pasteable instruction for another AI.

The portable ZIP also includes selected existing project documents under
`reference/` and relevant source snapshots under `source/`. The originals stay
at their repository paths. `MANIFEST.json` identifies the packaged files and
their hashes. The ZIP does not include the full executable source tree,
credentials, browser profiles, databases or a running environment. Give the next
AI repository access as well if it needs to implement and test changes.

## The central fact

The **Run full simulation** button at `/demo` loads synthetic scanner reports
and creates a deterministic saved SQL patch. It prepares a real disposable Git
candidate and asks the real validation API for results. The observed four
checks are **UNAVAILABLE**, and the endpoint creates a **local PR preview**.
There is no demonstrated live scan, accepted model-generated fix, passing
container validation, GitHub PR or human approval in that run.

## Before editing

The active project is in `.worktrees/samarth-validation`, not the older parent
checkout. Preserve existing changes and assign different files/worktrees to
different AIs. Follow the graph-first instructions. Report changed files,
commands actually run, actual outcomes, blockers and the next step when done.

`evidence/simulation-summary.json` is a small snapshot of the existing local
replay record. Its IDs are evidence references, not constants to hardcode.
