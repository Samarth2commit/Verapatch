# Local demo API

From the repository root, using Python 3.14 (the version tested here):

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements-dev.txt
.venv/bin/python -m demo.setup_sample
.venv/bin/python -m backend
```

The launcher binds only to `127.0.0.1:8000`. The initial API provides a local
session token, sample identity and real counts from SQLite. It does not scan,
call a model, validate a patch, or create a PR. A browser on the configured
Vite origins must include the session token with state-changing requests.

Run the API tests from the root with:

```sh
.venv/bin/python -m unittest discover -s backend/tests -v
```

All runtime data is local under `.demo/`. This is a single-user demonstration,
not an authentication boundary or a service for remote clients.
