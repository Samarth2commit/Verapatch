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

## Hosted API foundation (not deployment-ready)

`backend.app.hosted_entry:create_app` creates a separate hosted API; it does
not mount the local API, sample runner, model adapter or GitHub write routes.
It requires `VERAPATCH_PUBLIC_ORIGIN` to be an exact HTTPS origin (or a
localhost HTTP origin for development). Configure `SUPABASE_URL`,
`SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` on the server. The secret
key reads the database-backed operator allowlist and must never enter browser
code. Missing identity or allowlist configuration denies operator actions. Do
not put service credentials or user tokens in this document or the repository.

The hosted boundary asks Supabase Auth's user endpoint to verify each bearer
token, validates its issuer/audience/expiry/subject, and checks an enabled
`verapatch_operator_allowlist` row. The proposed table and restricted grants
are in `backend/migrations/001_operator_allowlist.sql`. A database-backed
five-request-per-minute operator quota is in `002_operator_quota.sql`; it is
enforced before each mutation and fails closed if unavailable. Quota history
currently has no automated retention policy. Both scripts were applied to the
user's demo project through the SQL editor; role permissions, unapproved-user
denial, and five allowed requests followed by a blocked sixth were verified
there with rollback-only test data. Live API access still requires verification. Mutation
requests also require the exact origin and an idempotency key. Public
responses use an explicit projection that excludes
private fields and rejects inconsistent passing evidence. The provider tests
use a stub Auth server; they are not proof of a live Supabase integration.

Currently no durable public-snapshot provider is connected, so the public
endpoint responds `503`; online run, proposal, validation and review actions
also remain disabled after authorization. Live database checks, durable job
idempotency, provider spending limits, operator login, sandbox isolation and
independent review are still required.
Do not expose this unfinished boundary to the public internet.
