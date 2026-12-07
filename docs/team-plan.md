# Team handoff: Samarth validation and integration

Updated 7 December 2026, India time. The team build playbook assigns Samarth
S1-S4 and proposes H = Harsh, TU = Durvankur and D = Divyansh. These are work
packages, not proof that a teammate accepted or completed a handoff. The user
has asked to start Samarth's work; no teammate receipt or review is invented.

## Shared starting point

| Source | Fetched revision | What it supplies |
| --- | --- | --- |
| `origin/main` | `0eaf031` | Original frontend and deployment configuration |
| `origin/Samarth` | `1ed3630` | Legacy `app/` API and normalization work |
| `origin/Docs` | `9658f69` | Updated demo backend/frontend, spec and meeting documents |
| Local integration merge | `82effa8` | Docs work reconciled with Samarth's existing backend |

Work continues on `codex/samarth-validation` in the isolated worktree
`.worktrees/samarth-validation`. The original `Samarth` checkout and its staged
Netlify files are preserved. `app/` is the legacy backend; `backend/` serves the
connected demo. Use the actual sample contract `src/search.py`,
`find_user(connection, username)` and `users(id, username)` instead of creating
a second sample to match the playbook's illustrative filenames.

## Samarth's work packages

| Package | Provision made | Outstanding acceptance |
| --- | --- | --- |
| S1: trusted behavior | Three independent cases, good/bad `test_stub` patch fixtures and digest-bound manifest; static applicability checks | Execute baseline/good/bad in the restricted runner; baseline security case fails, reference passes, bad repair fails normal lookup; TU/H reproduce |
| S2: disposable runner | Portable bounded process reader, Windows sample reset, exact-candidate confirmation and unavailable-state handling | Reviewed local image/Docker server; actual restricted execution and scanner rescans; TU boundary review |
| S3: integration | Existing API/proposal/preview flow retained; `/docs` operation and Windows setup documented | Live scan/model/check journey, recorded failures and recovery, receiver verification on integration machine |
| S4: release | Operator runbook and receipt register started | Second operator setup/reset, two timed rehearsals, recording, frozen revision and human go/no-go |

See [trusted behavior](validation-behavior.md) and the
[Samarth operator runbook](samarth-runbook.md). Controller tests, mocked HTTP
responses and prepared patches do not complete live behavior acceptance.
Genesis review/evidence gates remain independent and are not marked complete
by this document. Current authoritative limitations belong in `state.md`.

## Receiver handoff register

Every receipt needs a sender revision/PR, exact input/output, verification
command, limitation and the receiver's actual confirmation. All rows below
still need that human receipt; implementation present is not receipt.

| ID | Sender -> receiver | Deliverable / receiver check | Current receipt |
| --- | --- | --- | --- |
| B0 | TU -> all | Confirm existing API/sample contract and field names; identify integration machine | Pending |
| H1 | H -> S/TU | Controlled sample and behavior; S repeats expected unsafe/normal behavior in isolation | Sample exists; receipt pending |
| H2 | H -> TU/S | Pinned Semgrep rule, real report, comparable baseline/candidate rescan | Live adapter/assets outstanding |
| H3 | H -> TU/D | Trivy evidence with real advisory/DB identity; preserve absent fixed version | Synthetic replay present; live evidence outstanding |
| TU1 | TU -> S/D/H | Start `python -m backend`, read overview and persisted finding via API | Local implementation present; second operator pending |
| TU2 | TU -> S/D | Persist actual normalized findings, source and scanner provenance | Replay only; live handoff outstanding |
| TU3 | TU -> S/D | Actual model candidate with exact diff/base/origin | Replay path present; accepted live model outstanding |
| TU4 | TU -> S/D | Confirm candidate, persist individual checks, blocked preview/local review | Implementation present; live acceptance pending |
| S1 | S -> TU/H | Harness, digest manifest and good/bad patches; reproduce outcome distinction | Prepared; isolated proof/receipt pending |
| S2 | S -> TU | Restricted validator against exact candidate; no host execution fallback | Portability provision made; image/live proof pending |
| S3 | S -> owners | Integrated acceptance record and reproducible defects | Pending live prerequisites |
| S4 | S -> all | Exact rehearsed revision, reset steps, recording and claim level | Pending human rehearsal/go-no-go |
| D1-D3 | D -> TU/S/all | Existing connected workspace; actual evidence labels and verified build | No frontend rewrite assigned to Samarth; receiver check pending |

## Planned checkpoints

The playbook proposes starting on **7 December**, freezing features on
**8 December evening**, and presenting on **9 December 2026**, all India time.
These are planning targets; confirm team availability and the actual freeze
revision. Samarth records the final go/no-go after evidence and rehearsals.
Until live prerequisites are verified, the claim level is **reduced demo**:
synthetic replay, disposable preparation and explicit unavailable checks.

No purchase, hosting deployment, provider PR write, team message or human
approval was performed as part of this local provision. Keep provider writes
disabled; do not expose the local API publicly. Infrastructure and paid-service
choices remain separate decisions.
