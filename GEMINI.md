# VeraPatch — AI & Operator Handoff (`GEMINI.md`)

**Worktree:** `D:\VERAPATCH\Verapatch\.worktrees\samarth-validation`  
**Branch:** `samarth-validation`  
**Updated:** 2026-12-08 (IST)  
**Read this file first** before exploring code or running the demo. When `graphify-out/graph.json` exists, query it first (`graphify query`, `graphify callers`, `graphify def`) and run `graphify update .` after code edits.

---

## 1. Architecture & Entry Points

- **Backend (connected demo):** `backend/app/main.py` (`python -m backend`, binds `http://127.0.0.1:8000`). Do **not** use legacy `app/`.
- **Frontend:** React + TypeScript + Vite in `frontend/` (`npm.cmd run dev`, binds `http://127.0.0.1:5173`).
  - `/findings` — Full live offline workflow (Live Semgrep + Trivy scan → finding → context → local AI patch → candidate commit → Docker validation → local PR preview & review).
  - `/demo` — Deterministic 7-stage replay walkthrough (safe backup if Docker/Ollama is offline).
- **Controlled Sample:** `demo/setup_sample.py` copies `demo/sample_source/search.py` and `requirements.txt` into `.demo/sample_repo` with a real Git baseline commit (`base_sha: 545b7a098e51f602f0f194a3c4de6aacf1fab0da`, `reference_tests_sha256: 9fbe6817339130be78e2eb7a868be4a3731007a3fc14d39ae3b95e43d834bff3`).
- **Trusted Tests:** `demo/reference_tests/test_search.py` (3 tests: `test_normal_lookup`, `test_missing_name_returns_no_rows`, `test_sql_injection_returns_no_rows`), mounted read-only inside the isolated runner container.

---

## 2. What Was Fixed in Code

1. **Live Semgrep Rule ID → Patch Context ([`backend/app/proposals.py`](backend/app/proposals.py))**
   - `context_for()` previously accepted only `demo.synthetic.python.sql-injection`.
   - Updated to `SUPPORTED_SQLI_RULES` accepting `demo.synthetic.python.sql-injection`, `verapatch.python.sqlite.fstring-sqli`, and `opt.verapatch.verapatch.python.sqlite.fstring-sqli` (for `scanner == "semgrep"` at `src/search.py`), while still blocking Trivy and unrelated findings.
2. **Semgrep Rule ID Consistency ([`backend/app/scanner_checks.py`](backend/app/scanner_checks.py))**
   - Added `--no-rewrite-rule-ids` to `semgrep scan` so live scans emit `verapatch.python.sqlite.fstring-sqli` cleanly.
3. **Alpine Container Compatibility ([`demo/docker/Dockerfile.semgrep`](demo/docker/Dockerfile.semgrep), [`demo/docker/Dockerfile.trivy`](demo/docker/Dockerfile.trivy))**
   - Both base images (`semgrep/semgrep:1.95.0` and `aquasec/trivy:0.58.1`) are Alpine Linux where BusyBox `timeout` rejects GNU `--signal=TERM --kill-after=3s`, and Trivy's base image sets `ENTRYPOINT ["trivy"]` (breaking `timeout ... trivy ...`).
   - Added `apk add --no-cache coreutils` and `ENV HOME=/tmp` to both Dockerfiles, `SEMGREP_SEND_METRICS=off` to Semgrep, and `ENTRYPOINT []` to Trivy.
4. **Windows Docker Bind-Mount Fix ([`backend/app/runner.py`](backend/app/runner.py))**
   - On Windows Docker Desktop, `--mount type=bind` hung indefinitely. Added `_prepare_windows_container()` in `_execute()` so Windows runs use `docker create` (preserving `--network=none`, `--cap-drop=ALL`, `--security-opt=no-new-privileges`, `--pids-limit=64`, `--memory=512m`, `--cpus=1`, `--user=65534:65534`, `--pull=never`) + `docker cp` + `docker start -a`, while keeping `_container_command()` intact for unit tests.
5. **Local Model Diff Reliability ([`backend/app/local_model.py`](backend/app/local_model.py))**
   - Small local models (like `qwen2.5:7b`) often misformat hand-written unified diff hunks.
   - Updated `generate_local()` prompt to request `patched_content` (complete patched `src/search.py`) and generate the unified diff via `difflib.unified_diff(...)`, while still accepting `unified_diff` in unit-test mocks and still enforcing `git apply --check -` and `src/search.py`-only scope.
5. **Unit Tests Added:**
   - [`backend/tests/test_proposals.py`](backend/tests/test_proposals.py): `test_live_semgrep_rule_ids_produce_bounded_context_and_reject_unknown_rules`
   - [`backend/tests/test_scanner_checks.py`](backend/tests/test_scanner_checks.py): `test_semgrep_command_preserves_rule_ids`

---

## 3. Environment & Prerequisites Configured on This Machine

### Docker Desktop & 3 Offline Images (REQUIRED for live scan & validation)
- **Installed at:** `C:\Users\Samarth\AppData\Local\Programs\DockerDesktop` (Docker Engine `29.10.1`).
- **Start Docker Desktop:** `docker desktop start` (with `C:\Users\Samarth\AppData\Local\Programs\DockerDesktop\resources\bin` on `PATH`).
- **Note on proxy env vars:** If `http_proxy`/`https_proxy` are set to `http://127.0.0.1:60480` in an agent shell, clear them before `docker build` so Docker Hub TLS verification succeeds.
- **Built & Pinned Image IDs:**
  - `verapatch-runner:local`: `sha256:2ad20afd285d09b483e040ff192e62deb49742531a5f563828dd4b0cccedbb7a`
  - `verapatch-semgrep:local`: `sha256:45bde8bf17c050ff3306423128698718ccac82a076e4749b18443fea84ace3d8`
  - `verapatch-trivy:local`: `sha256:03a030aa35bd4129f9ab27b315c9337dd4e0899db0094e34e6f9e408e68ef193` (`chmod -R a+rwX /opt/verapatch` + `ENTRYPOINT []`)

### Local AI Model (Ollama)
- **Installed at:** `C:\Users\Samarth\AppData\Local\Programs\Ollama\ollama.exe`
- **Model cached locally:** `qwen2.5:7b` (`gemma4:12b` is **not** downloaded; override with `VERAPATCH_MODEL_NAME=qwen2.5:7b`).
- **Important GPU workaround:** Ollama's CUDA runner crashed (`0xc0000409`) on this machine; start Ollama in CPU mode:
  ```powershell
  $env:CUDA_VISIBLE_DEVICES = "-1"
  $env:OLLAMA_NUM_GPU = "0"
  ollama serve
  ```

### `.demo` Directory Permissions
- Previously locked with `WinError 5: Access is denied`; ownership was reset to `laptop-u5olpgit\samarth` and `demo.setup_sample` ran cleanly.

---

## 4. Verification Log

| Check | Result | Notes |
| --- | --- | --- |
| `.\.venv\Scripts\python.exe -B -m unittest discover -s backend/tests -q` | **58 tests, OK (1 skipped)** | Skipped test requires native Windows symlink privilege. |
| `.\.venv\Scripts\python.exe -B -m unittest discover -s demo/tests -q` | **15 tests, OK (2 skipped)** | Same Windows symlink privilege skip. |
| `.\.venv\Scripts\python.exe -B -m unittest backend.tests.test_local_model -q` | **3 tests, OK** | Ran after `local_model.py` update. |
| Live `generate_local()` with `qwen2.5:7b` | **PASS** | Returned `origin="model"`, `actual_model="qwen2.5:7b"`, clean parameterized SQLite diff passing `git apply --check`. |
| `.\.venv\Scripts\python.exe -m demo.setup_sample` | **PASS** | `base_sha`: `545b7a098e51f602f0f194a3c4de6aacf1fab0da`. |
| Docker builds (`runner`, `semgrep`, `trivy`) | **PASS** | All 3 built, pinned, and executed live. |
| **Live 6-step browser demo (`/findings`)** | **PASS** | Live Semgrep (`verapatch.python.sqlite.fstring-sqli`) + Trivy (5 CVEs) → `qwen2.5:7b` diff → candidate `5e1f46561355` → `build: PASS`, `tests: PASS (3)`, `semgrep: PASS`, `trivy: FAIL` → `LOCAL ACKNOWLEDGED`. |

---

## 5. Exact Startup Commands (PowerShell)

```powershell
# 1. Start Ollama (CPU mode) in Terminal 1:
$env:CUDA_VISIBLE_DEVICES = "-1"; $env:OLLAMA_NUM_GPU = "0"; ollama serve

# 2. Start Backend in Terminal 2:
Set-Location D:\VERAPATCH\Verapatch\.worktrees\samarth-validation
$env:PATH = "C:\Users\Samarth\AppData\Local\Programs\DockerDesktop\resources\bin;" + $env:PATH
$env:VERAPATCH_RUNNER_IMAGE = "sha256:2ad20afd285d09b483e040ff192e62deb49742531a5f563828dd4b0cccedbb7a"
$env:VERAPATCH_SEMGREP_IMAGE = "sha256:45bde8bf17c050ff3306423128698718ccac82a076e4749b18443fea84ace3d8"
$env:VERAPATCH_TRIVY_IMAGE = "sha256:03a030aa35bd4129f9ab27b315c9337dd4e0899db0094e34e6f9e408e68ef193"
$env:VERAPATCH_MODEL_NAME = "qwen2.5:7b"
.\.venv\Scripts\python.exe -m backend

# 3. Start Frontend in Terminal 3:
Set-Location D:\VERAPATCH\Verapatch\.worktrees\samarth-validation\frontend
npm.cmd run dev -- --host 127.0.0.1
```

Open **`http://127.0.0.1:5173/findings`** for the live 6-step offline demo (or `http://127.0.0.1:5173/demo` for the deterministic replay backup). Real GitHub PR creation remains intentionally disabled (`403 REAL_PR_DISABLED`).
