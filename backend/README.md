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

### Offline candidate rescans

Validation now attempts Semgrep and Trivy after build/tests when their images
are configured. Set `VERAPATCH_SEMGREP_IMAGE` and `VERAPATCH_TRIVY_IMAGE` to
locally present `sha256:<64 hex>` image IDs. Mutable tags are rejected; images
are never pulled during validation. The existing `VERAPATCH_RUNNER_IMAGE`
remains required. Each scanner runs in the same no-network, non-root,
read-only, resource-limited boundary and is bound to the candidate SHA.

Reviewed scanner images must provide GNU `timeout` on PATH, the scanner CLI,
and non-root-readable assets. Semgrep requires a reviewed local ruleset at
`/opt/verapatch/rules.yml`; Trivy requires its preloaded vulnerability database
at `/opt/verapatch/trivy/db`. The image digest pins the scanner and bundled
assets together. Record rules provenance, scanner versions and database age
when preparing the images; no such images have been supplied or verified yet.
No credentials, remote rules, network updates or host execution fallback are
used. The report output budget is 64 KiB; overflow fails closed. Stored scanner
evidence contains the image ID, candidate SHA, report hash and finding count.

A clean Semgrep report must explicitly cover `src/search.py`; a clean Trivy
report must cover `requirements.txt` with a pip package inventory. Any remaining
finding fails the check, including an advisory with no fixed version. Empty or
malformed coverage cannot pass. The public service, initial scan ingestion,
real baseline/good/bad executions and offline image qualification remain
separate unfinished integration work. Controller tests use stub scanner output.

### Hosted public application image

`Dockerfile.hosted` builds the read-only public frontend and serves it from the
separate hosted API on the host-provided `PORT`. Set `VERAPATCH_PUBLIC_ORIGIN`
to the exact final HTTPS origin; startup fails without it. Supabase credentials
may be supplied as server-only environment variables (`SUPABASE_URL`,
`SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY`); do not commit them.
The hosted API does not mount the local API or runner. Operator actions return
unavailable, and the public evidence endpoint returns 503 until real evidence
storage is connected. This image is a deployment foundation, not the completed
online demo. Docker image build and remote hosting have not yet been verified.

The optional hosted public snapshot store uses
`backend/migrations/003_public_snapshot.sql`. Apply this migration to the
project database before configuring the hosted service. The table has RLS,
no browser roles and a single curated `demo` record. The hosted API reads it
using the server-only Supabase key and projects it through `PublicSnapshot`;
missing tables/rows, invalid evidence, service errors and oversize responses
return unavailable. Do not insert placeholder results: the worker publishing
real evidence is not implemented yet. This migration has not been applied or
verified against the live project.

### Vercel public deployment

Vercel can deploy the same read-only boundary without the container image:
`server.py` exports the hosted FastAPI application and `vercel.json` builds the
public Vite view into Vercel's root `public/` output. Before deploying, set the
exact production HTTPS `VERAPATCH_PUBLIC_ORIGIN` plus the server-only Supabase
variables in Vercel's project settings. Apply migration 003 and publish real
curated evidence first; otherwise the public API truthfully returns 503.
Online scan, proposal, validation and review actions remain disabled in this
deployment path.
