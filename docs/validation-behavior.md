# Samarth S1: trusted sample behavior

The current sample contract is `src/search.py` with
`find_user(connection, username)` and a SQLite `users(id, username)` table.
The team playbook uses illustrative `lookup.py`/`search_users` names; retain
the implemented contract so existing scanners, context and candidate admission
continue to address the same file. Each trusted case creates a fresh in-memory
database containing `(1, "alice")` and `(2, "bob")`.

| Trusted case | Input | Required result |
| --- | --- | --- |
| `test_normal_lookup` | `alice` | `[(1,)]` |
| `test_missing_name_returns_no_rows` | `nobody` | `[]` |
| `test_sql_injection_returns_no_rows` | `' OR 1=1 --` | `[]` |

The harness is `demo/reference_tests/test_search.py`, outside candidate-editable
files. The restricted runner mounts a verified snapshot read-only at
`/reference`, separately from the read-only candidate source at `/workspace`.
It discovers `test_search.py` using `unittest`; three executed named cases and
the final summary are required. Zero tests, missing cases or an incomplete
summary must produce `INCONCLUSIVE`, never `PASS`. A changed reference digest
requires sample setup again and new validation evidence.

## Prepared candidates and expected results

`demo/fixtures/candidates/manifest.json` binds two unified diffs to the exact
sample-source SHA-256, trusted-reference digest, diff digests and resulting
source digests. These are development fixtures with origin `test_stub`.
`base_sha` is deliberately null: sample setup records the actual Git base SHA
at execution time; a prepared example must never invent a runtime commit.

| Input to the runner | Normal lookup | Missing name | Injection | Overall |
| --- | --- | --- | --- | --- |
| Vulnerable baseline, unchanged | PASS | PASS | FAIL | FAIL |
| `reference-parameterized.patch` | PASS | PASS | PASS | PASS |
| `bad-always-empty.patch` | FAIL | PASS | PASS | FAIL |

These are expected outcomes, not recorded executions. The bad repair removes
the vulnerable query by returning no rows for every input, so the normal-case
regression must reject it. The reference repair binds the username as a SQLite
parameter. Neither fixture is a live model proposal. A real isolated test on a
prepared fixture may have check origin `live`; that does not change the
candidate's `test_stub` origin or prove a model/scanner ran.

## Verification and handoff

Run safe host-side fixture checks from the repository root:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s demo/tests -p test_candidate_fixtures.py -v
```

These tests verify hashes and apply text patches only in temporary owned sample
copies. They never import or execute the vulnerable baseline, candidates or
trusted harness. SHA-256 values bind exact bytes; if line-ending conversion or
any source/test edit changes them, stop and regenerate/review fixture identities
for the agreed baseline rather than ignoring the mismatch.

For actual behavior checks, Samarth/TU first prepare the owned sample with
`python -m demo.setup_sample`. Admit the selected fixture diff through
`backend.app.candidates.prepare_candidate(root, actual_base_sha, diff)` and
pass its returned build record to `backend.app.runner.validate(root, build)`.
The API's ordinary proposal flow remains separate; these fixtures do not become
model proposals automatically. Keep the application source template unchanged.

The runner requires Docker and `VERAPATCH_RUNNER_IMAGE` set to the digest of an
already present, reviewed image. Its fixed in-container regression command is:

```text
python -I -B -m unittest discover -s /reference -p test_search.py -v
```

Use the runner's complete container configuration: non-root, no network,
read-only mounts/root, bounded resources and timeout. Do not copy the command
to a host shell or set `VERAPATCH_ISOLATED_RUNNER=1` on the host to bypass the
harness guard. If Docker/the reviewed image is unavailable, return
`UNAVAILABLE`; there is no host fallback. Baseline behavior also requires this
same isolated boundary; do not describe its expected failure as observed.

Before marking the S1 handoff received, record the actual base/candidate SHAs,
source/reference/diff digests, image ID, discovered/executed counts, per-case
outcomes and sanitized output for all three inputs. TU and H must reproduce
the expected distinction. At this handoff only static fixture checks have run;
isolated baseline/good/bad execution and scanner rescans remain unverified.
