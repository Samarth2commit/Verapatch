import hashlib
from pathlib import Path
import tempfile
import unittest

from fastapi.testclient import TestClient

from backend.app.main import create_app
from demo.setup_sample import prepare_sample


class ProposalTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.sample = prepare_sample(self.root)
        self.source = self.root / ".demo/sample_repo/src/search.py"
        self.original = self.source.read_bytes()
        self.client = TestClient(create_app(self.root), headers={"host": "127.0.0.1:8000"})
        self.addCleanup(self.client.close)
        token = self.client.get("/api/session").json()["csrf_token"]
        self.headers = {"Origin": "http://localhost:5173", "X-CSRF-Token": token}
        result = self.client.post(
            "/api/projects/controlled-sample/scans",
            headers={**self.headers, "Idempotency-Key": "scan"},
            json={"mode": "replay", "scanners": ["semgrep", "trivy"]},
        )
        self.assertEqual(result.status_code, 202)
        findings = self.client.get("/api/findings").json()["findings"]
        self.code = next(f for f in findings if f["scanner"] == "semgrep")
        self.dependency = next(f for f in findings if f["scanner"] == "trivy")

    def create_job(self):
        response = self.client.post(
            f'/api/findings/{self.code["id"]}/jobs',
            headers={**self.headers, "Idempotency-Key": "job"},
        )
        self.assertEqual(response.status_code, 202)
        return response.json()["job_id"]

    def test_context_and_explicit_replay_proposal_are_revision_bound(self):
        job_id = self.create_job()
        duplicate = self.client.post(
            f'/api/findings/{self.code["id"]}/jobs',
            headers={**self.headers, "Idempotency-Key": "job"},
        )
        self.assertEqual(duplicate.json()["job_id"], job_id)
        job = self.client.get("/api/jobs/" + job_id).json()
        self.assertEqual(job["state"], "CONTEXT_READY")
        self.assertEqual(job["context"]["files"][0]["path"], "src/search.py")
        self.assertEqual(job["context"]["digest"], hashlib.sha256(self.original).hexdigest())
        self.assertIsNone(job["candidate"])
        body = {"mode": "replay", "expected_version": job["version"], "context_digest": job["context"]["digest"]}
        headers = {**self.headers, "Idempotency-Key": "generate"}
        response = self.client.post(f"/api/jobs/{job_id}/actions/generate", headers=headers, json=body)
        self.assertEqual(response.status_code, 200)
        generated = response.json()
        self.assertEqual(generated["state"], "PATCH_PROPOSED")
        self.assertEqual(generated["candidate"]["origin"], "replay")
        self.assertIn("+        (username,),", generated["candidate"]["unified_diff"])
        self.assertEqual(self.source.read_bytes(), self.original)
        duplicate = self.client.post(f"/api/jobs/{job_id}/actions/generate", headers=headers, json=body)
        self.assertEqual(duplicate.json()["candidate"], generated["candidate"])
        self.assertEqual(self.client.get("/api/jobs/" + job_id).json()["candidate"], generated["candidate"])

    def test_context_mismatch_and_unavailable_local_model_never_generate(self):
        job_id = self.create_job()
        job = self.client.get("/api/jobs/" + job_id).json()
        url = f"/api/jobs/{job_id}/actions/generate"
        headers = {**self.headers, "Idempotency-Key": "generate"}
        bad = self.client.post(url, headers=headers, json={"mode": "replay", "expected_version": 1, "context_digest": "wrong"})
        self.assertEqual(bad.status_code, 409)
        local = self.client.post(url, headers=headers, json={"mode": "local", "expected_version": 1, "context_digest": job["context"]["digest"]})
        self.assertEqual(local.status_code, 503)
        self.assertIsNone(self.client.get("/api/jobs/" + job_id).json()["candidate"])

    def test_no_fix_dependency_cannot_receive_sql_patch(self):
        response = self.client.post(
            f'/api/findings/{self.dependency["id"]}/jobs',
            headers={**self.headers, "Idempotency-Key": "dependency-job"},
        )
        self.assertEqual(response.status_code, 409)
        self.assertIn("investigate", response.json()["detail"])
        self.assertEqual(self.source.read_bytes(), self.original)


if __name__ == "__main__":
    unittest.main()
