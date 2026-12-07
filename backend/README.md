# Local demo API

Use this demo backend for the connected frontend. The older `app/` package is
preserved from Samarth's branch and has separate dependencies and tests.

From the repository root on Windows (PowerShell):

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
.\.venv\Scripts\python.exe -m demo.setup_sample
.\.venv\Scripts\python.exe -m backend
```

The interactive API is at `http://127.0.0.1:8000/docs`. The correct ASGI import
is `backend.app.main:app`; the team playbook's proposed `backend.main:app`
does not exist in the current implementation.

In Swagger, execute `GET /api/session`, copy `csrf_token`, then click
**Authorize** and paste that value as `X-CSRF-Token`. Supply a distinct
`Idempotency-Key` for each new operation; reuse it only to repeat the same
request. Keep `/docs` on the same local API origin. Its Swagger assets use the
standard CDN, so initial rendering needs internet access. The PowerShell API
walkthrough in `docs/samarth-runbook.md` works without those UI assets.

On Linux/macOS (the original development environment used Python 3.14):

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements-dev.txt
.venv/bin/python -m demo.setup_sample
.venv/bin/python -m backend
```

The launcher binds only to `127.0.0.1:8000`. The API provides a local session
token, sample identity and real counts from SQLite. The replay endpoint accepts
only an explicit request for the bundled **synthetic** Semgrep/Trivy examples;
it does not run scanners, validate a patch, or create a PR. A user can request
bounded context for the synthetic SQL example, then separately request a replay
or a local-model proposal; the sample is unchanged. The local model adapter uses
`http://127.0.0.1:11434/v1` and `gemma4:12b` by default, configurable through
`VERAPATCH_MODEL_BASE_URL` and `VERAPATCH_MODEL_NAME`. No model is downloaded.
The operator must ensure the local service does not forward code remotely.
A browser on the configured Vite origins must include the session token and an
idempotency key with replay or proposal requests.

The local PR preview reports all four checks as unavailable until a restricted
runner exists. Local acknowledgements, rejections and change requests are
stored against the exact proposal; they are not provider reviews. The provider
PR endpoint is hard-disabled and makes no external writes.

After an explicit confirmation of proposal ID, version and diff digest, the
backend can prepare a real candidate commit in an owned `.demo/candidates/`
copy. It never executes that code on the host. Preparation alone is not a
validation result, and a candidate commit cannot authorize a provider PR.

For optional isolated build and regression checks, set
`VERAPATCH_RUNNER_IMAGE=sha256:<local-image-id>` before starting the backend.
The operator must choose an inspected, locally available image containing
Python and GNU `timeout`; the runner never pulls an image. It copies only the
two sample files and the separately trusted test into read-only mounts, and
uses a non-root, network-disabled, resource-limited container. Without the
image or Docker it reports `UNAVAILABLE`; it never runs the candidate on the
host. Semgrep and Trivy checks remain unavailable until pinned offline scanner
assets are implemented. This sample-only container is not a production sandbox.

Run the API tests from the root with:

```sh
.venv/bin/python -m unittest discover -s backend/tests -v
```

On Windows, run both the API and sample setup/fixture tests with:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
.\.venv\Scripts\python.exe -m unittest discover -s demo/tests -v
```

These controller tests never run a candidate on the host. See
`../docs/validation-behavior.md` for the three independent behavioral checks
and prepared good/bad `test_stub` candidates. Real execution still requires
an inspected local Docker image; test doubles are not live validation evidence.

All runtime data is local under `.demo/`. This is a single-user demonstration,
not an authentication boundary or a service for remote clients.
