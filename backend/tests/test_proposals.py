import hashlib
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

from backend.app.local_model import ModelUnavailable
from backend.app.main import create_app
from backend.app.proposals import ProposalBlocked, context_for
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
        with patch("backend.app.main.generate_local", side_effect=ModelUnavailable("Local model unavailable")):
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

    def test_explicit_second_attempt_preserves_history_and_idempotency(self):
        job_id = self.create_job()
        job = self.client.get("/api/jobs/" + job_id).json()
        url = f"/api/jobs/{job_id}/actions/generate"
        replay_body = {"mode": "replay", "expected_version": 1, "context_digest": job["context"]["digest"]}
        replay_headers = {**self.headers, "Idempotency-Key": "replay-attempt"}
        first = self.client.post(url, headers=replay_headers, json=replay_body).json()
        model_proposal = {**first["candidate"], "origin": "model", "summary": "Local model example"}
        model_body = {"mode": "local", "expected_version": first["version"], "context_digest": job["context"]["digest"]}
        model_headers = {**self.headers, "Idempotency-Key": "model-attempt"}
        with patch("backend.app.main.generate_local", return_value=model_proposal) as model:
            second = self.client.post(url, headers=model_headers, json=model_body)
            self.assertEqual(second.status_code, 200)
            self.assertEqual([c["origin"] for c in second.json()["history"]], ["replay", "model"])
            repeated = self.client.post(url, headers=model_headers, json=model_body)
            self.assertEqual(repeated.json(), second.json())
            self.assertEqual(model.call_count, 1)
        replay_again = self.client.post(url, headers=replay_headers, json=replay_body)
        self.assertEqual(replay_again.json()["candidate"]["origin"], "replay")
        third_body = {"mode": "replay", "expected_version": second.json()["version"], "context_digest": job["context"]["digest"]}
        third = self.client.post(url, headers={**self.headers, "Idempotency-Key": "third"}, json=third_body)
        self.assertEqual(third.status_code, 409)

    def test_preview_and_local_review_never_create_a_provider_pr(self):
        job_id = self.create_job()
        job = self.client.get("/api/jobs/" + job_id).json()
        generated = self.client.post(
            f"/api/jobs/{job_id}/actions/generate",
            headers={**self.headers, "Idempotency-Key": "generate-preview"},
            json={"mode": "replay", "expected_version": job["version"], "context_digest": job["context"]["digest"]},
        ).json()
        body = {"expected_version": generated["version"], "diff_digest": generated["candidate"]["diff_sha256"]}
        headers = {**self.headers, "Idempotency-Key": "preview"}
        url = f"/api/jobs/{job_id}/pr-preview"
        bad = self.client.post(url, headers=headers, json={**body, "diff_digest": "wrong"})
        self.assertEqual(bad.status_code, 409)
        response = self.client.post(url, headers=headers, json=body)
        self.assertEqual(response.status_code, 200)
        preview = response.json()
        self.assertEqual(preview["label"], "Preview — no PR opened")
        self.assertIsNone(preview["provider_url"])
        self.assertIsNone(preview["candidate_sha"])
        self.assertEqual({c["status"] for c in preview["checks"]}, {"UNAVAILABLE"})
        self.assertEqual(self.client.post(url, headers=headers, json=body).json(), preview)
        review_body = {**body, "preview_id": preview["id"], "decision": "LOCAL_CHANGES_REQUESTED", "comment": "Please inspect the query."}
        review_headers = {**self.headers, "Idempotency-Key": "review-1"}
        reviewed = self.client.post(f"/api/jobs/{job_id}/preview-review", headers=review_headers, json=review_body)
        self.assertEqual(reviewed.status_code, 200)
        self.assertEqual(reviewed.json()["reviews"][0]["decision"], "LOCAL_CHANGES_REQUESTED")
        self.assertEqual(self.client.post(f"/api/jobs/{job_id}/preview-review", headers=review_headers, json=review_body).json(), reviewed.json())
        self.assertEqual(len(self.client.get(url).json()["reviews"]), 1)
        eligibility = self.client.get(f"/api/jobs/{job_id}/pr-eligibility").json()
        self.assertFalse(eligibility["eligible"])
        self.assertIn("REAL_PR_DISABLED", eligibility["blockers"])
        direct = self.client.post(f"/api/jobs/{job_id}/provider-pr", headers=self.headers)
        self.assertEqual(direct.status_code, 403)
        self.assertEqual(direct.json()["detail"], "REAL_PR_DISABLED")
        self.assertEqual(self.source.read_bytes(), self.original)

    def test_confirmed_candidate_is_a_disposable_commit_without_host_execution(self):
        job_id = self.create_job()
        job = self.client.get("/api/jobs/" + job_id).json()
        generated = self.client.post(
            f"/api/jobs/{job_id}/actions/generate",
            headers={**self.headers, "Idempotency-Key": "generate-candidate"},
            json={"mode": "replay", "expected_version": job["version"], "context_digest": job["context"]["digest"]},
        ).json()
        body = {
            "expected_version": generated["version"], "candidate_id": generated["candidate"]["id"],
            "diff_digest": generated["candidate"]["diff_sha256"],
        }
        url = f"/api/jobs/{job_id}/actions/prepare-candidate"
        headers = {**self.headers, "Idempotency-Key": "prepare-candidate"}
        self.assertEqual(self.client.post(url, headers=headers, json={**body, "diff_digest": "wrong"}).status_code, 409)
        self.assertEqual(self.client.post(url, headers=headers, json={**body, "candidate_id": "wrong"}).status_code, 409)
        prepared = self.client.post(url, headers=headers, json=body)
        self.assertEqual(prepared.status_code, 200)
        self.assertEqual(prepared.json()["status"], "PREPARED")
        self.assertEqual(prepared.json()["base_sha"], self.sample["base_sha"])
        self.assertNotEqual(prepared.json()["candidate_sha"], self.sample["base_sha"])
        self.assertEqual(self.client.post(url, headers=headers, json=body).json(), prepared.json())
        self.assertEqual(self.client.get(f"/api/jobs/{job_id}/candidate").json(), prepared.json())
        copies = list((self.root / ".demo/candidates").glob("candidate-*"))
        self.assertEqual(len(copies), 1)
        self.assertIn('(username,)', (copies[0] / "src/search.py").read_text())
        self.assertEqual(self.source.read_bytes(), self.original)
        with patch.dict("os.environ", {"VERAPATCH_RUNNER_IMAGE": ""}):
            validation_body = {"expected_version": generated["version"], "diff_digest": body["diff_digest"], "candidate_sha": prepared.json()["candidate_sha"]}
            validation_headers = {**self.headers, "Idempotency-Key": "validation"}
            checked = self.client.post(f"/api/jobs/{job_id}/actions/validate", headers=validation_headers, json=validation_body)
            self.assertEqual(checked.status_code, 200)
            self.assertEqual([item["status"] for item in checked.json()["checks"]], ["UNAVAILABLE"] * 4)
            self.assertEqual(self.client.post(f"/api/jobs/{job_id}/actions/validate", headers=validation_headers, json=validation_body).json(), checked.json())
            self.assertEqual(self.client.get(f"/api/jobs/{job_id}/validation").json()["id"], checked.json()["id"])
            copies[0].joinpath("src/search.py").write_text("# changed after validation\n")
            stale = self.client.get(f"/api/jobs/{job_id}/validation").json()
            self.assertEqual({item["status"] for item in stale["checks"]}, {"STALE"})
        self.assertEqual(self.client.post(f"/api/jobs/{job_id}/provider-pr", headers=self.headers).status_code, 403)

    def test_failed_candidate_persistence_cleans_copy_and_allows_retry(self):
        job_id = self.create_job()
        job = self.client.get("/api/jobs/" + job_id).json()
        generated = self.client.post(
            f"/api/jobs/{job_id}/actions/generate",
            headers={**self.headers, "Idempotency-Key": "generate-cleanup"},
            json={"mode": "replay", "expected_version": job["version"], "context_digest": job["context"]["digest"]},
        ).json()
        body = {"expected_version": generated["version"], "candidate_id": generated["candidate"]["id"], "diff_digest": generated["candidate"]["diff_sha256"]}
        url = f"/api/jobs/{job_id}/actions/prepare-candidate"
        headers = {**self.headers, "Idempotency-Key": "prepare-cleanup"}
        with patch.object(self.client.app.state.store, "finish_candidate", side_effect=ValueError("Candidate changed before persistence")):
            failed = self.client.post(url, headers=headers, json=body)
        self.assertEqual(failed.status_code, 409)
        self.assertEqual(list((self.root / ".demo/candidates").iterdir()), [])
        self.assertEqual(self.source.read_bytes(), self.original)
        retried = self.client.post(url, headers=headers, json=body)
        self.assertEqual(retried.status_code, 200)
        self.assertEqual(retried.json()["status"], "PREPARED")

    def test_interrupted_validation_never_becomes_a_pass(self):
        job_id = self.create_job()
        job = self.client.get("/api/jobs/" + job_id).json()
        generated = self.client.post(
            f"/api/jobs/{job_id}/actions/generate",
            headers={**self.headers, "Idempotency-Key": "generate-interruption"},
            json={"mode": "replay", "expected_version": job["version"], "context_digest": job["context"]["digest"]},
        ).json()
        body = {"expected_version": generated["version"], "candidate_id": generated["candidate"]["id"], "diff_digest": generated["candidate"]["diff_sha256"]}
        prepared = self.client.post(
            f"/api/jobs/{job_id}/actions/prepare-candidate", headers={**self.headers, "Idempotency-Key": "prepare-interruption"}, json=body,
        ).json()
        store = self.client.app.state.store
        _, _, run_id = store.begin_validation(generated, generated["version"], body["diff_digest"], prepared["candidate_sha"], "interrupted")
        self.assertEqual(store.recover_interrupted(), [run_id])
        status = self.client.get(f"/api/jobs/{job_id}/validation").json()
        self.assertEqual(status["status"], "INTERRUPTED")
        self.assertEqual(status["checks"], [])
        self.assertFalse(self.client.get(f"/api/jobs/{job_id}/pr-eligibility").json()["eligible"])

    def test_live_semgrep_rule_ids_produce_bounded_context_and_reject_unknown_rules(self):
        for rule_id in ("verapatch.python.sqlite.fstring-sqli", "opt.verapatch.verapatch.python.sqlite.fstring-sqli"):
            context = context_for(self.root, {"scanner": "semgrep", "rule_id": rule_id, "location": {"path": "src/search.py"}})
            self.assertEqual(context["digest"], hashlib.sha256(self.original).hexdigest())
            self.assertEqual(context["files"][0]["path"], "src/search.py")
        with self.assertRaises(ProposalBlocked):
            context_for(self.root, {"scanner": "semgrep", "rule_id": "unrelated.rule", "location": {"path": "src/search.py"}})


if __name__ == "__main__":
    unittest.main()
