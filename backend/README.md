# Local demo API

From the repository root, using Python 3.14 (the version tested here):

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

All runtime data is local under `.demo/`. This is a single-user demonstration,
not an authentication boundary or a service for remote clients.
