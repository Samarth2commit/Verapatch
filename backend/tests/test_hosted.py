"""Hosted authorization/projection checks; the Auth server is a test stub."""

import base64
import asyncio
import json
import time
import unittest
from unittest.mock import patch
from uuid import uuid4

import httpx
from fastapi.testclient import TestClient

from backend.app.hosted import HostedSettings, create_hosted_app
from backend.app.hosted_auth import SupabaseIdentityVerifier, validate_supabase_url
from backend.app.operator_allowlist import AllowlistUnavailable, SupabaseOperatorAllowlist
from backend.app.hosted_entry import create_app as create_hosted_from_environment

ORIGIN = "https://demo.example"
SUPABASE_URL = "https://sample-project.supabase.co"
APPROVED = str(uuid4())
OTHER = str(uuid4())


class StubAllowlist:
    async def is_approved(self, subject):
        return subject == APPROVED

    async def consume_quota(self, subject):
        return subject == APPROVED


def test_token(subject=APPROVED, *, expiry=None, issuer=None, audience="authenticated", signature="signed"):
    def encode(value):
        return base64.urlsafe_b64encode(json.dumps(value).encode()).decode().rstrip("=")

    return ".".join((
        encode({"alg": "test"}),
        encode({"sub": subject, "exp": expiry if expiry is not None else int(time.time()) + 120,
                "iss": issuer if issuer is not None else SUPABASE_URL + "/auth/v1", "aud": audience}),
        signature,
    ))


def sample_snapshot():
    return {
        "sample": {"name": "Controlled sample", "base_revision": "base123", "local_path": "/private"},
        "findings": [{
            "title": "SQL injection", "scanner": "semgrep", "severity": "HIGH", "location": "src/search.py:8",
            "origin": "live", "coverage": "complete", "base_revision": "base123", "tool_version": "1.0",
            "rules_or_db_version": "rules1", "raw_log": "private scan log",
        }],
        "proposal": {"status": "PENDING", "origin": "model", "candidate_revision": "candidate123", "prompt": "private prompt"},
        "checks": [{"kind": "tests", "status": "PASS", "origin": "live", "candidate_revision": "candidate123", "log": "private check log"}],
        "operator_email": "private@example.test",
    }


class HostedApiTests(unittest.TestCase):
    def setUp(self):
        self.calls = []

        def auth_server(request):
            self.calls.append(request)
            self.assertEqual(str(request.url), SUPABASE_URL + "/auth/v1/user")
            self.assertEqual(request.headers["apikey"], "public-project-key")
            token = request.headers["authorization"].removeprefix("Bearer ")
            if token.endswith(".forged"):
                return httpx.Response(401)
            try:
                payload = token.split(".")[1]
                claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
                return httpx.Response(200, json={"id": claims["sub"]})
            except (ValueError, KeyError, IndexError):
                return httpx.Response(401)

        verifier = SupabaseIdentityVerifier(SUPABASE_URL, "public-project-key", transport=httpx.MockTransport(auth_server))
        settings = HostedSettings(ORIGIN, SUPABASE_URL, "public-project-key")
        self.client = TestClient(create_hosted_app(settings, identity_verifier=verifier, operator_allowlist=StubAllowlist(), public_snapshot=sample_snapshot), base_url=ORIGIN)
        self.addCleanup(self.client.close)

    def headers(self, token=None):
        return {"Origin": ORIGIN, "Authorization": "Bearer " + (token or test_token()), "Idempotency-Key": "request-123456"}

    def test_public_projection_excludes_private_fields_without_auth(self):
        response = self.client.get("/api/public/demo")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["checks"][0]["status"], "PASS")
        self.assertNotIn("private", response.text)
        self.assertEqual(response.headers["cache-control"], "no-store")
        self.assertEqual(len(self.calls), 0)

    def test_scan_authorization_idempotency_and_failure(self):
        class Verifier:
            async def subject(self, token):
                return APPROVED
        class Store:
            status = None
            async def begin(self, subject, key):
                if self.status:
                    return {"id": "job-1", "status": self.status, "created": False}
                self.status = "RUNNING"
                return {"id": "job-1", "status": "RUNNING", "created": True}
            async def finish(self, job_id, subject, snapshot):
                self.status = "COMPLETED" if snapshot else "FAILED"
                self.saved = snapshot
        store = Store()
        async def scan(snapshot_id, repo):
            return sample_snapshot()
        settings = HostedSettings(ORIGIN, scanner_snapshot="snap_12345678")
        client = TestClient(create_hosted_app(settings, identity_verifier=Verifier(), operator_allowlist=StubAllowlist(), scan_store=store, scanner=scan), base_url=ORIGIN)
        self.addCleanup(client.close)
        self.assertEqual(client.post('/api/operator/runs', headers={'Origin': ORIGIN}).status_code, 401)
        self.assertEqual(client.post('/api/operator/runs', headers=self.headers(), json={'repo_url': 'https://github.com/owner/repo'}).json()['status'], 'COMPLETED')
        self.assertEqual(client.post('/api/operator/runs', headers=self.headers(), json={'repo_url': 'https://github.com/owner/repo'}).json()['status'], 'COMPLETED')
        self.assertNotIn('private', json.dumps(store.saved))

    def test_anonymous_forged_expired_and_unapproved_operators_are_denied(self):
        self.assertEqual(self.client.post("/api/operator/runs", headers={"Origin": ORIGIN}).status_code, 401)
        self.assertEqual(self.client.post("/api/operator/runs", headers=self.headers(test_token(signature="forged"))).status_code, 401)
        self.assertEqual(self.client.post("/api/operator/runs", headers=self.headers(test_token(expiry=int(time.time()) - 10))).status_code, 401)
        self.assertEqual(self.client.post("/api/operator/runs", headers=self.headers(test_token(subject=OTHER))).status_code, 403)
        self.assertEqual(self.client.post("/api/operator/runs", headers=self.headers(test_token(issuer="https://evil.example"))).status_code, 401)
        self.assertEqual(self.client.post("/api/operator/runs", headers=self.headers(test_token(audience="anon"))).status_code, 401)

    def test_approved_operator_is_recognized_but_actions_remain_disabled(self):
        response = self.client.get("/api/operator/session", headers={"Authorization": "Bearer " + test_token()})
        self.assertEqual(response.json(), {"approved": True, "runs_enabled": False})
        for path in ("/api/operator/runs", "/api/operator/jobs/job1/proposal", "/api/operator/jobs/job1/validate", "/api/operator/jobs/job1/reviews"):
            response = self.client.post(path, headers=self.headers())
            self.assertEqual(response.status_code, 503)
            self.assertIn("not configured", response.json()["detail"])

    def test_origin_idempotency_host_and_local_routes_are_restricted(self):
        foreign = self.headers()
        foreign["Origin"] = "https://evil.example"
        self.assertEqual(self.client.post("/api/operator/runs", headers=foreign).status_code, 403)
        missing_key = self.headers()
        del missing_key["Idempotency-Key"]
        self.assertEqual(self.client.post("/api/operator/runs", headers=missing_key).status_code, 400)
        self.assertEqual(self.client.get("/api/public/demo", headers={"Host": "evil.example"}).status_code, 400)
        before = len(self.calls)
        self.assertEqual(self.client.post("/api/operator/runs", headers={**self.headers(), "Host": "evil.example"}).status_code, 400)
        self.assertEqual(len(self.calls), before)
        self.assertEqual(self.client.get("/api/session").status_code, 404)
        self.assertEqual(self.client.post("/api/projects/controlled-sample/scans", headers=self.headers()).status_code, 404)

    def test_public_invalid_or_missing_evidence_is_unavailable(self):
        settings = HostedSettings(ORIGIN)
        empty = TestClient(create_hosted_app(settings), base_url=ORIGIN)
        self.addCleanup(empty.close)
        self.assertEqual(empty.get("/api/public/demo").status_code, 503)
        invalid = sample_snapshot()
        invalid["checks"][0]["origin"] = "replay"
        bad = TestClient(create_hosted_app(settings, public_snapshot=lambda: invalid), base_url=ORIGIN)
        self.addCleanup(bad.close)
        self.assertEqual(bad.get("/api/public/demo").status_code, 503)

    def test_signin_failure_and_redirect_fail_closed(self):
        for status in (302, 500):
            calls = []

            def unavailable(request):
                calls.append(request)
                return httpx.Response(status, headers={"Location": "https://evil.example"})

            verifier = SupabaseIdentityVerifier(SUPABASE_URL, "public-project-key", transport=httpx.MockTransport(unavailable))
            client = TestClient(create_hosted_app(HostedSettings(ORIGIN), identity_verifier=verifier, operator_allowlist=StubAllowlist()), base_url=ORIGIN)
            self.addCleanup(client.close)
            self.assertEqual(client.post("/api/operator/runs", headers=self.headers()).status_code, 503)
            self.assertEqual(len(calls), 1)

    def test_provider_user_must_match_subject_and_large_responses_fail_closed(self):
        for payload, expected in (({"id": OTHER}, 401), ({"id": APPROVED, "excess": "x" * 70000}, 503)):
            verifier = SupabaseIdentityVerifier(
                SUPABASE_URL, "public-project-key",
                transport=httpx.MockTransport(lambda _: httpx.Response(200, json=payload)),
            )
            client = TestClient(create_hosted_app(HostedSettings(ORIGIN), identity_verifier=verifier, operator_allowlist=StubAllowlist()), base_url=ORIGIN)
            self.addCleanup(client.close)
            self.assertEqual(client.post("/api/operator/runs", headers=self.headers()).status_code, expected)

    def test_provider_configuration_rejects_untrusted_or_insecure_urls(self):
        for url in ("http://sample-project.supabase.co", "https://sample-project.supabase.co.evil.example", "https://u:p@sample-project.supabase.co", "https://sample-project.supabase.co:444", "https://sample-project.supabase.co/path"):
            with self.assertRaises(ValueError):
                validate_supabase_url(url)
        with self.assertRaises(ValueError):
            HostedSettings("https://*.example")

    def test_hosted_factory_requires_an_exact_origin_and_fails_closed_without_services(self):
        with patch.dict("os.environ", {}, clear=True):
            with self.assertRaises(ValueError):
                create_hosted_from_environment()
        with patch.dict("os.environ", {"VERAPATCH_PUBLIC_ORIGIN": ORIGIN}, clear=True):
            client = TestClient(create_hosted_from_environment(), base_url=ORIGIN)
            self.addCleanup(client.close)
            self.assertEqual(client.get("/api/public/demo").status_code, 503)
            self.assertEqual(client.get("/api/operator/session", headers={"Authorization": "Bearer " + test_token()}).status_code, 503)

    def test_database_allowlist_accepts_only_the_exact_enabled_subject(self):
        def database(request):
            self.assertEqual(str(request.url).split("?")[0], SUPABASE_URL + "/rest/v1/verapatch_operator_allowlist")
            self.assertEqual(request.headers["apikey"], "server-only-test-secret")
            self.assertEqual(request.url.params["subject"], "eq." + APPROVED)
            self.assertEqual(request.url.params["enabled"], "eq.true")
            return httpx.Response(200, json=[{"subject": APPROVED, "enabled": True}])

        allowlist = SupabaseOperatorAllowlist(SUPABASE_URL, "server-only-test-secret", transport=httpx.MockTransport(database))
        settings = HostedSettings(ORIGIN, SUPABASE_URL, "public-project-key")
        verifier = SupabaseIdentityVerifier(
            SUPABASE_URL, "public-project-key",
            transport=httpx.MockTransport(lambda _: httpx.Response(200, json={"id": APPROVED})),
        )
        client = TestClient(create_hosted_app(settings, identity_verifier=verifier, operator_allowlist=allowlist), base_url=ORIGIN)
        self.addCleanup(client.close)
        self.assertTrue(client.get("/api/operator/session", headers={"Authorization": "Bearer " + test_token()}).json()["approved"])

    def test_allowlist_denial_and_outage_fail_closed(self):
        verifier = SupabaseIdentityVerifier(
            SUPABASE_URL, "public-project-key",
            transport=httpx.MockTransport(lambda _: httpx.Response(200, json={"id": APPROVED})),
        )
        for status, response, expected in ((200, [], 403), (200, [{"subject": OTHER, "enabled": True}], 503), (503, {}, 503)):
            allowlist = SupabaseOperatorAllowlist(
                SUPABASE_URL, "server-only-test-secret",
                transport=httpx.MockTransport(lambda _, status=status, response=response: httpx.Response(status, json=response)),
            )
            client = TestClient(create_hosted_app(HostedSettings(ORIGIN), identity_verifier=verifier, operator_allowlist=allowlist), base_url=ORIGIN)
            self.addCleanup(client.close)
            self.assertEqual(client.post("/api/operator/runs", headers=self.headers()).status_code, expected)

    def test_operator_quota_denial_and_outage_fail_closed(self):
        verifier = SupabaseIdentityVerifier(
            SUPABASE_URL, "public-project-key",
            transport=httpx.MockTransport(lambda _: httpx.Response(200, json={"id": APPROVED})),
        )
        for result, expected in ((False, 429), (None, 503)):
            class Quota(StubAllowlist):
                async def consume_quota(self, subject):
                    if result is None:
                        raise AllowlistUnavailable()
                    return result

            client = TestClient(create_hosted_app(HostedSettings(ORIGIN), identity_verifier=verifier, operator_allowlist=Quota()), base_url=ORIGIN)
            self.addCleanup(client.close)
            self.assertEqual(client.post("/api/operator/runs", headers=self.headers()).status_code, expected)

    def test_quota_uses_private_rpc_and_rejects_invalid_results(self):
        for payload, expected in ((True, True), (False, False), ({"accepted": True}, None)):
            calls = []

            def database(request):
                calls.append(request)
                self.assertEqual(request.method, "POST")
                self.assertEqual(str(request.url), SUPABASE_URL + "/rest/v1/rpc/verapatch_consume_operator_quota")
                self.assertEqual(request.headers["apikey"], "server-only-test-secret")
                self.assertEqual(json.loads(request.content), {"p_subject": APPROVED})
                return httpx.Response(200, json=payload)

            quota = SupabaseOperatorAllowlist(SUPABASE_URL, "server-only-test-secret", transport=httpx.MockTransport(database))
            if expected is None:
                with self.assertRaises(AllowlistUnavailable):
                    asyncio.run(quota.consume_quota(APPROVED))
            else:
                self.assertEqual(asyncio.run(quota.consume_quota(APPROVED)), expected)
            self.assertEqual(len(calls), 1)


if __name__ == "__main__":
    unittest.main()

class HostedStaticTests(unittest.TestCase):
    def test_static_mount_keeps_api_routes_and_requires_a_build(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as temp:
            with patch.dict('os.environ', {'VERAPATCH_PUBLIC_ORIGIN': ORIGIN, 'VERAPATCH_PUBLIC_STATIC_DIR': temp}):
                with self.assertRaises(ValueError):
                    create_hosted_from_environment()
                Path(temp, 'index.html').write_text('<h1>Public view</h1>')
                client = TestClient(create_hosted_from_environment(), base_url=ORIGIN)
                self.assertIn('Public view', client.get('/').text)
                self.assertEqual(client.get('/api/public/demo').status_code, 503)
                self.assertEqual(client.get('/api/not-a-route').status_code, 404)
                self.assertEqual(client.post('/api/operator/runs').status_code, 403)

class PublicStoreTests(unittest.IsolatedAsyncioTestCase):
    async def test_server_only_read_and_fail_closed(self):
        from backend.app.public_store import SupabasePublicStore, PublicStoreUnavailable
        def handler(request):
            self.assertEqual(request.headers['apikey'], 'server-secret')
            self.assertEqual(request.url.path, '/rest/v1/verapatch_public_snapshot')
            return httpx.Response(200, json=[{'snapshot': sample_snapshot()}])
        store = SupabasePublicStore(SUPABASE_URL, 'server-secret', httpx.MockTransport(handler))
        self.assertEqual((await store.read())['sample']['name'], 'Controlled sample')
        empty = SupabasePublicStore(SUPABASE_URL, 'secret', httpx.MockTransport(lambda request: httpx.Response(200, json=[])))
        with self.assertRaises(PublicStoreUnavailable):
            await empty.read()
