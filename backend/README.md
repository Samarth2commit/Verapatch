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
it does not run scanners. It also does not call a model, validate a patch, or
create a PR. A user can request bounded context for the synthetic SQL example,
then separately request its labeled replay proposal; the sample is unchanged.
A browser on the configured Vite origins must include the session token and an
idempotency key with replay or proposal requests.

Run the API tests from the root with:

```sh
.venv/bin/python -m unittest discover -s backend/tests -v
```

All runtime data is local under `.demo/`. This is a single-user demonstration,
not an authentication boundary or a service for remote clients.
