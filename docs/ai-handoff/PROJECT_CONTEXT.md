# Project context

## Repository and checkout

- Repository: https://github.com/Samarth2commit/Verapatch
- Active Windows project: `D:\VERAPATCH\Verapatch\.worktrees\samarth-validation`
- Local branch: `samarth-validation`.
- Application baseline inspected: `bafd67c` - guided replay simulation.
  The local cached `origin/Main2` points to that commit at this handoff;
  this does not assert a fresh remote fetch.
- Parent checkout: `D:\VERAPATCH\Verapatch`, branch `Samarth`, at `1ed3630`.
  It has staged `netlify.toml` and `frontend/public/_redirects`, plus existing
  untracked agent/tool files. Do not overwrite, reset or move that work.
- Active worktree already has a modified `.genesis/project.json`. Preserve it.
  Genesis CLI was unavailable; no new task completion/review was recorded.

The connected demo uses `backend/`, React/TypeScript in `frontend/`, and `demo/`.
The older `app/` and root `tests/` are legacy work with separate dependencies.
Starting `app.main` is not equivalent to starting the connected demo.

## User intent and working preferences

The user wants a systematic, understandable demonstration from selecting the
repository through scanning, findings, patching, validation and review. They
asked for one button to run the rehearsal and browser verification, and want
plain explanations of where results originate. Their particular interest is
patch generation and validation. They now want context files usable by other
AIs. This handoff request does not itself request a new deployment or rewrite.

Continue useful authorized work without repeated permission questions. Explain
concrete access/tool blocks. Distinguish running software from replayed results
and implementation from execution evidence. Do not assign completed work to a
teammate or record a human review without an actual receipt.

## Current capability and evidence

| Capability | Present implementation / observed state |
| --- | --- |
| Sample repository | Bundled fixture copied into `.demo/sample_repo`; real Git baseline |
| Guided `/demo` flow | One action covers seven UI stages; `/demo?run=1` auto-starts |
| Replay findings | Two synthetic reports; fictional no-fix dependency example |
| Actual initial scanning | Docker adapters and Dockerfiles exist; live execution unverified |
| Findings | Raw reports and normalized records in local SQLite; scanner filter |
| Patch proposal | Deterministic SQL replay; separate bounded local-model adapter |
| Candidate | Actual disposable Git copy and candidate commit |
| Validation | Syntax, three trusted tests and rescans implemented; four UNAVAILABLE results |
| PR | Local preview only; provider PR endpoint deliberately disabled |
| Approval | Guided simulation records none; pending human review |
| Hosting | Separate public/auth/Supabase/container foundations; deployed live journey unverified |

Arbitrary GitHub repository import is not implemented in this controlled flow.
No externally supplied teammate repository has been established by this audit.
The old dependency manifest pins `requests==2.19.1`, but the replay Trivy advisory
is fictional and must never be described as a real requests vulnerability.

## Existing documents and authority

- `state.md`: session handoff and evidence history; latest entries first.
- `AGENTS.md`: project working rules.
- `VERAPATCH_BUILD_SPEC.md`: controlled sample, provenance, isolation and review.
- `docs/IMPLEMENTATION_PLAN.md`: ticket contracts; some early branch references
  and milestones are historical. Check actual Git state and current code.
- `docs/ONLINE_DEMO_ADDENDUM.md`: previously authorized future online demo,
  superseding older local-only scope where explicitly stated. Requires real
  hosted evidence, public viewing and approved operators. This is unfinished.
- `docs/ONLINE_DEMO_ARCHITECTURE.md`: proposed hosted architecture.
- `docs/team-plan.md`, `docs/samarth-runbook.md`,
  `docs/samarth-acceptance.md`, `docs/validation-behavior.md`: team receipts,
  baseline/good/bad execution and release gates. Pending receipts stay pending.
- `.genesis/project.json`: canonical tracker; `.genesis/KICKOFF.md` is generated
  and may lag implementation. Do not invent evidence to reconcile it.

The online defaults discussed earlier were Render, Supabase, Modal and Gemini;
they are proposals, not proof of configured integrations. The existing local
model adapter is a separate loopback OpenAI-compatible implementation.

## Navigation and boundaries for another AI

When `graphify-out/graph.json` exists, use it before source search/read. Prefer
`graphify def`, `callers`, `callees`, `outline`, `query`, `path`, `explain` or
`section` as appropriate. Use `graphify-out/wiki/index.md` if available. Put this
rule in prompts for subagents exploring code. Dirty graph output is expected.
After code changes, run `graphify update .` and report real tool failures.

On this machine the `graphify` executable failed with a uv trampoline error and
the recorded `.graphify_python` venv lacked graphify. The audit therefore used
scoped JSON graph traversal to locate symbols, then read those source lines.
No wiki index was present. Do not imply the graph CLI worked.

Preserve sample-only scope, evidence labels and the isolated runner. Never run
candidate/reference-test code directly on the host, expose the local API or
model port publicly, commit secrets, enable provider PR writes, auto-merge or
manufacture reviews. Respect the user's current task and existing instructions;
this pack does not expand authorization or grant access to another service.
