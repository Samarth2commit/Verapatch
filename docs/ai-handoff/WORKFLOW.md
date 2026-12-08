# How this implementation works

Line references below refer to application baseline `bafd67c`; symbols and paths
are more durable than line numbers. All paths are relative to the active root.

```text
demo/sample_source/ -> .demo/sample_repo (real baseline Git commit)
                          |
                scan API: replay OR live
                          |
          raw reports + normalized findings in SQLite
                          |
                bounded source context
                          |
           replay SQL diff OR local model diff
                          |
            disposable candidate Git commit
                          |
      syntax -> trusted tests -> Semgrep -> Trivy
                          |
              local PR preview / review pending
```

## 1. Where the repository comes from

`demo/setup_sample.py:95` (`prepare_sample`) copies the two checked-in fixtures
from `demo/sample_source/` into `.demo/sample_repo/src/search.py` and
`.demo/sample_repo/requirements.txt`. It initializes Git, creates an actual
baseline commit and writes its SHA plus the trusted-test digest to
`.demo/sample.json`. It installs no sample dependency. This is a locally created
test repository, not a clone of another GitHub repository.

The deliberately vulnerable `find_user(connection, username)` executes SQL
containing an f-string. Trusted tests are separately held at
`demo/reference_tests/test_search.py`; a patch cannot edit those tests.

## 2. Why the button gives results immediately

`frontend/src/pages/GuidedDemoPage.tsx:53` calls
`frontend/src/services/guidedDemo.ts:44` (`runGuidedDemo`). The latter explicitly
calls `replayExamples()` and retains `origin === 'replay'` records.
It selects `demo.synthetic.python.sql-injection` for patching. No scanner or
model runs merely because the UI says the simulation stage is ready.

`backend/app/main.py:169` branches the scan endpoint by explicit mode:

| Mode | Work performed |
| --- | --- |
| `replay` | `scanners.load_replay()` reads `backend/fixtures/semgrep-replay.json` and `trivy-replay.json` |
| `live` | `runner.scan_sample()` launches actual configured Docker scanners |

The dependency replay is `DEMO-SYNTHETIC-NO-FIX` for a fictional package. It
demonstrates missing fixed-version handling, not an advisory lookup result.

## 3. Where real scanning would execute

`backend/app/runner.py:170` snapshots only `src/search.py` and `requirements.txt`
to temporary input, then calls `backend/app/scanner_checks.py:10`. Execution
occurs in local Docker containers, orchestrated by the local FastAPI backend.
It is scoped to those sample files; it does not scan arbitrary repositories.

Semgrep runs `semgrep scan` with the image's local
`/opt/verapatch/rules.yml`, JSON output, metrics/version checks off, and
`src/search.py` as target. `demo/docker/rules.yml` contains a narrow f-string SQL
pattern rule, `verapatch.python.sqlite.fstring-sqli`.

Trivy runs `trivy filesystem` against staged input with offline scanning,
database updates disabled, JSON output and package inventory. Its database must
already exist in the reviewed image at `/opt/verapatch/trivy/db`.

Images must be configured using immutable local `sha256:<64 hex>` IDs in
`VERAPATCH_RUNNER_IMAGE`, `VERAPATCH_SEMGREP_IMAGE` and `VERAPATCH_TRIVY_IMAGE`.
The code never pulls them during a scan/check. Dockerfiles exist in
`demo/docker/`; actual builds, compatibility, tool versions and DB age still
need qualification. Do not assume a Dockerfile proves a runnable image.

## 4. Findings normalization, storage and ordering

`backend/app/scanners.py:30` and `:55` convert the two formats into common
scanner/rule/severity/description/location/dependency fields. They reject invalid
or out-of-scope reports. `backend/app/store.py:201` saves raw reports and
normalized findings in `.demo/` SQLite storage. Stable finding IDs incorporate
baseline, scanner, rule, location and dependency to deduplicate repeated input.

`Store.list_findings` at line 263 filters to the current project/baseline and
orders by descending insertion row ID. This is not severity/risk ranking.
`frontend/src/pages/FindingsPage.tsx:229` filters by scanner and preserves API
order. Severity is displayed, not used to prioritize that list.

## 5. Patch generation and its current limits

`backend/app/proposals.py:15` creates bounded context for the one synthetic SQL
rule at `src/search.py`. It checks size (16 KiB), regular file/path and selected
secret patterns, then records a content SHA-256 digest.

The guided button explicitly requests a **replay** proposal. `replay_proposal`
at line 37 verifies the source matches the original fixture, constructs a
unified diff and records its SHA-256. The change is:

```python
# Original query argument
f"SELECT id FROM users WHERE username = '{username}'"

# Replacement arguments to connection.execute
"SELECT id FROM users WHERE username = ?",
(username,),
```

The separate `backend/app/local_model.py:63` adapter can POST bounded context to
`/v1/chat/completions`. Its defaults are `http://127.0.0.1:11434/v1` and
`gemma4:12b`, configurable through `VERAPATCH_MODEL_BASE_URL` and
`VERAPATCH_MODEL_NAME`. These are code defaults, not evidence of an installed
model or a working server. Only explicit loopback HTTP `/v1` is accepted.
The adapter checks response size/schema and a cleanly applicable text diff
affecting only `src/search.py`; model errors do not silently become replay.

**Integration gap:** context preparation currently accepts only the synthetic
SQL rule, whereas the Docker Semgrep rule has a different ID. Turning on images
does not by itself connect a live finding to the current patch workflow. Add
explicit support with provenance tests; never relabel live findings as replay.
There is no general dependency patch generator. A missing fixed version must
remain unknown and cannot receive the SQL patch.

## 6. Candidate preparation is actual Git work

`backend/app/candidates.py:14` creates `.demo/candidates/candidate-*`, copies the
two allowed files, verifies the expected base, checks/applies the exact diff
and creates a real Git commit. It records candidate and tree SHAs. This does
not execute candidate code or modify the original sample.

`backend/app/store.py` binds job, proposal version, base, context, diff digest
and candidate identity. Explicit proposal attempts are limited; idempotency
prevents the same request consuming another attempt. Guided reruns reuse the
current replay proposal/candidate.

## 7. What validation actually checks

`backend/app/main.py:312` requests validation for the confirmed proposal version,
diff digest and candidate SHA. `backend/app/runner.py:204` checks image/Docker
availability before execution. If those prerequisites are absent, it records
UNAVAILABLE rather than running sample code on the host.

| Check | Implemented behavior |
| --- | --- |
| Build/syntax | Parse `src/search.py` with Python `ast.parse`; not a full application build |
| Trusted tests | Three isolated SQLite tests: normal user, missing user, SQL injection returns no users |
| Semgrep rescan | Scan patched source; complete required coverage plus no remaining findings to pass |
| Trivy rescan | Scan dependency manifest; package coverage plus no remaining findings to pass |

Containers have no network, read-only mounts/filesystem, a non-root user,
dropped capabilities, resource limits and time/output limits. Trusted tests
are mounted separately. Candidate commit/tree/clean status and trusted-test
digest are checked before and after. Changed evidence becomes STALE or
INCONCLUSIVE. A request status of COMPLETED means it ended, not that it passed.

A SQL-only fix leaves `requirements.txt` unchanged. Therefore, a real Trivy
finding may remain and block acceptance even after SQL tests pass. No-fix
findings are not silently ignored.

## 8. Review stops at a local preview

`backend/app/store.py:464` persists a local preview containing finding, patch
and checks. `backend/app/main.py:390` reports PR ineligibility;
`provider-pr` at line 406 returns HTTP 403. REAL_PR_DISABLED and missing live
baseline evidence remain blockers. The guided button records no human review.
