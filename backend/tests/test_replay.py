from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from backend.app.main import create_app
from backend.app.scanners import InvalidReport, load_replay, parse_semgrep, parse_trivy
from demo.setup_sample import prepare_sample


class ReplayTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.sample = prepare_sample(self.root)
        self.client = TestClient(create_app(self.root), headers={"host": "127.0.0.1:8000"})
        self.addCleanup(self.client.close)
        token = self.client.get("/api/session").json()["csrf_token"]
        self.headers = {
            "Origin": "http://localhost:5173", "X-CSRF-Token": token,
            "Idempotency-Key": "test-request-1",
        }
        self.url = "/api/projects/controlled-sample/scans"

    def test_explicit_replay_persists_two_distinct_labeled_findings(self):
        body = {"mode": "replay", "scanners": ["semgrep", "trivy"]}
        result = self.client.post(self.url, headers=self.headers, json=body)
        self.assertEqual(result.status_code, 202)
        self.assertEqual(result.json()["origin"], "replay")
        self.assertEqual(len(result.json()["scan_run_ids"]), 2)
        records = self.client.get("/api/findings").json()["findings"]
        self.assertEqual({item["scanner"] for item in records}, {"semgrep", "trivy"})
        self.assertEqual(len({item["id"] for item in records}), 2)
        for item in records:
            self.assertEqual(item["origin"], "replay")
            self.assertEqual(item["coverage"], "synthetic_fixture")
            self.assertEqual(item["base_sha"], self.sample["base_sha"])
            detail = self.client.get("/api/findings/" + item["id"]).json()
            self.assertEqual(detail, item)
        dependency = next(item for item in records if item["scanner"] == "trivy")
        self.assertIsNone(dependency["dependency"]["fixed_version"])
        scan = self.client.get("/api/scans/" + dependency["scan_id"]).json()
        self.assertEqual(scan["status"], "REPLAYED")
        self.assertEqual(self.client.get("/api/overview").json()["counts"]["open_findings"], 2)
        restarted = TestClient(create_app(self.root), headers={"host": "127.0.0.1:8000"})
        self.addCleanup(restarted.close)
        self.assertEqual(len(restarted.get("/api/findings").json()["findings"]), 2)

    def test_idempotency_and_explicit_mode(self):
        body = {"mode": "replay", "scanners": ["semgrep"]}
        first = self.client.post(self.url, headers=self.headers, json=body)
        duplicate = self.client.post(self.url, headers=self.headers, json=body)
        self.assertEqual(first.json()["scan_run_ids"], duplicate.json()["scan_run_ids"])
        conflict = self.client.post(self.url, headers=self.headers, json={"mode": "replay", "scanners": ["trivy"]})
        self.assertEqual(conflict.status_code, 409)
        self.assertEqual(self.client.post(self.url, headers=self.headers, json={"mode": "live", "scanners": ["semgrep"]}).status_code, 422)
        self.assertEqual(self.client.post(self.url, json=body).status_code, 403)

    def test_rejects_bad_reports_and_escaped_paths(self):
        semgrep, _ = load_replay("semgrep")
        semgrep["results"][0]["path"] = "../../outside.py"
        with self.assertRaises(InvalidReport):
            parse_semgrep(semgrep)
        semgrep["results"][0]["path"] = "src/search.py"
        semgrep["errors"] = [{"message": "scanner failed"}]
        with self.assertRaises(InvalidReport):
            parse_semgrep(semgrep)
        with self.assertRaises(InvalidReport):
            parse_trivy({"Results": [{"Target": "requirements.txt"}]})
        with self.assertRaises(InvalidReport):
            parse_trivy({"Results": [{"Target": "../requirements.txt", "Vulnerabilities": []}]})


if __name__ == "__main__":
    unittest.main()
