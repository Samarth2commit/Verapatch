# Paste this into the next AI chat

```text
You are continuing my VeraPatch project. Read the attached VeraPatch AI handoff
pack first. If you have project filesystem access, start with state.md,
AGENTS.md and docs/ai-handoff/README.md, then follow their reading order.

Repository: https://github.com/Samarth2commit/Verapatch
Active Windows root:
D:\VERAPATCH\Verapatch\.worktrees\samarth-validation
Application baseline inspected for the handoff: bafd67c, local branch
samarth-validation; cached origin/Main2 matched it. Recheck current state.
The parent D:\VERAPATCH\Verapatch checkout is older Samarth work and has staged
changes. Preserve it and the existing .genesis/project.json modification.

The guided /demo button is a REPLAY rehearsal: saved synthetic Semgrep/Trivy
reports, bounded context, deterministic SQL patch, a real disposable Git
candidate, actual validation records and a LOCAL PR PREVIEW. The four observed
checks are UNAVAILABLE because runner/scanner images are unconfigured. No live
scanner/model success, passing container validation, GitHub PR or human approval
has been established by that run. Do not describe it as fully live.

The sample comes from demo/sample_source/, not an imported GitHub repo.
Live scanner adapters exist, but scope is only the two controlled sample files.
The live Semgrep rule ID does not match the current synthetic-only context
gate; that integration still needs explicit support. Findings use insertion
order, not severity ranking. Read WORKFLOW.md for the exact implementation.

Latest browser automation was stopped because its tool could not verify whether
the local Chrome URL was allowed; the in-app browser host was unavailable.
Both app/API HTTP endpoints responded 200. Do not confuse tool restrictions
with application bugs or claim browser clicks were verified. Use the manual
checklist in VERIFICATION.md if browser automation is unavailable.

First inspect the current checkout, report what is actually working and identify
the smallest useful next step for the task I assign below. Use the existing
graphify graph before source searches/reads, including in subagent prompts.
If its CLI fails, use scoped graph traversal and report the failure. After code
edits run graphify update . as instructed. Preserve dirty files and coordinate
file ownership with any other AI.

Explain the source of results in plain language, especially scanning, patching
and validation. Keep replay, mocked tests and live execution distinct. Never
run candidate code/trusted sample tests on the host, bypass isolation, invent
passing evidence/reviews, expose local services, or enable real provider PR
writes. The demo stops at a local preview with human review pending.

For my assigned task, carry out authorized reversible work without repeatedly
asking permission. If access is actually blocked, state the exact reason and
give reproducible manual steps. Finish with changed files, checks actually run,
remaining limitations and a state.md update. If I have not assigned a task,
summarize the handoff and ask which work package I want next.

TASK FOR THIS AI: [replace with one specific task from WORK_ITEMS.md, or explain
the current workflow without coding].
```

If the AI only has uploaded files and cannot access the repository, ask it to
state that limit explicitly. It should reason from this snapshot and request
the relevant source files before proposing or claiming tested code changes.
