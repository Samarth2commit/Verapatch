import sqlite3
from contextlib import closing
from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from backend.app.main import create_app
from demo.setup_sample import prepare_sample


class DemoApiTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.client = TestClient(create_app(self.root), headers={"host": "127.0.0.1:8000"})
        self.addCleanup(self.client.close)

    def test_missing_sample_returns_empty_actionable_state(self):
        response = self.client.get("/api/overview")
        self.assertEqual(response.status_code, 200)
        self.assertIsNone(response.json()["project"])
        self.assertIsNone(response.json()["counts"])
        self.assertIn("demo.setup_sample", response.json()["message"])

    def test_actual_sample_and_findings_survive_restart(self):
        sample = prepare_sample(self.root)
        self.assertIsNone(self.client.get("/api/overview").json()["project"])
        token = self.client.get("/api/session").json()["csrf_token"]
        self.assertEqual(
            self.client.post(
                "/api/project/refresh",
                headers={"Origin": "http://localhost:5173", "X-CSRF-Token": token},
            ).status_code,
            200,
        )
        initial = self.client.get("/api/overview").json()
        self.assertEqual(initial["project"]["base_sha"], sample["base_sha"])
        self.assertEqual(initial["counts"]["open_findings"], 0)
        with closing(sqlite3.connect(self.root / ".demo/verapatch.sqlite3")) as db:
            with db:
                db.execute(
                    "INSERT INTO findings (id, project_id, base_sha, state, origin) VALUES (?, ?, ?, ?, ?)",
                    ("test-only", "controlled-sample", sample["base_sha"], "open", "replay"),
                )
        second_client = TestClient(create_app(self.root), headers={"host": "127.0.0.1:8000"})
        self.addCleanup(second_client.close)
        after = second_client.get("/api/overview").json()
        self.assertEqual(after["counts"]["open_findings"], 1)
        self.assertEqual(after["project"]["base_sha"], sample["base_sha"])

    def test_mutation_requires_matching_origin_and_session_token(self):
        prepare_sample(self.root)
        token = self.client.get("/api/session").json()["csrf_token"]
        url = "/api/project/refresh"
        origin = "http://localhost:5173"
        self.assertEqual(self.client.post(url).status_code, 403)
        self.assertEqual(self.client.post(url, headers={"Origin": origin}).status_code, 403)
        self.assertEqual(
            self.client.post(url, headers={"Origin": "http://evil.example", "X-CSRF-Token": token}).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(url, headers={"Origin": origin, "X-CSRF-Token": token}).status_code,
            200,
        )

    def test_rejects_nonlocal_host_and_cross_origin_reads(self):
        self.assertEqual(self.client.get("/api/session", headers={"host": "evil.example"}).status_code, 400)
        response = self.client.get("/api/session", headers={"Origin": "http://evil.example"})
        self.assertEqual(response.status_code, 403)
        self.assertNotIn("access-control-allow-origin", response.headers)

    def test_replay_preflight_allows_required_idempotency_header(self):
        response = self.client.options(
            "/api/projects/controlled-sample/scans",
            headers={
                "Origin": "http://localhost:5173",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type,x-csrf-token,idempotency-key",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("idempotency-key", response.headers["access-control-allow-headers"].lower())

    def test_interactive_docs_expose_session_header_and_keep_mutations_guarded(self):
        prepare_sample(self.root)
        origin = "http://127.0.0.1:8000"
        response = self.client.get("/docs", headers={"Origin": origin})
        self.assertEqual(response.status_code, 200)
        self.assertIn("SwaggerUIBundle", response.text)
        self.assertEqual(response.headers["cache-control"], "no-store")
        schema = self.client.get("/openapi.json").json()
        security = schema["components"]["securitySchemes"]["APIKeyHeader"]
        self.assertEqual(security["name"], "X-CSRF-Token")
        self.assertEqual(self.client.post("/api/project/refresh", headers={"Origin": origin}).status_code, 403)
        token = self.client.get("/api/session", headers={"Origin": origin}).json()["csrf_token"]
        self.assertEqual(self.client.post(
            "/api/project/refresh", headers={"Origin": origin, "X-CSRF-Token": token},
        ).status_code, 200)
        self.assertEqual(self.client.get("/docs", headers={"Host": "evil.example"}).status_code, 400)

    def test_changed_sample_is_not_misrepresented_as_current(self):
        prepare_sample(self.root)
        (self.root / ".demo/sample_repo/src/search.py").write_text("# modified\n", encoding="utf-8")
        response = self.client.get("/api/overview").json()
        self.assertIsNone(response["project"])
        self.assertIn("changed", response["message"])


if __name__ == "__main__":
    unittest.main()
