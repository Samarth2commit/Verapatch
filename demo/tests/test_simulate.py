"""Offline checks for replay orchestration and honest evidence persistence."""

from contextlib import redirect_stdout
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import URLError

from demo import simulate


class SimulationTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.report = Path(temporary.name) / "full-simulation.json"
        report_patch = patch.object(simulate, "REPORT", self.report)
        report_patch.start()
        self.addCleanup(report_patch.stop)

    def test_unreachable_api_replaces_previous_success_with_current_failure(self):
        self.report.write_text(json.dumps({"completed": True, "stages": ["old"]}))
        with patch.object(simulate, "request", side_effect=URLError("API unavailable")):
            with self.assertRaises(URLError):
                simulate.run()
        evidence = json.loads(self.report.read_text())
        self.assertFalse(evidence["completed"])
        self.assertEqual(evidence["status"], "failed")
        self.assertEqual(evidence["stages"], [])
        self.assertIn("API unavailable", evidence["error"])
        self.assertIn("ended_at", evidence)

    def restored_workflow(self, *, other_validation=False, other_preview=None):
        candidate = {"id": "proposal", "origin": "replay", "diff_sha256": "digest"}
        build = {"candidate_sha": "candidate-sha"}
        validation = {
            "id": "validation-request", "candidate_sha": "candidate-sha", "diff_digest": "digest",
            "checks": [{"kind": kind, "status": "UNAVAILABLE", "origin": None, "reason": "No runner"}
                       for kind in ("build", "tests", "semgrep", "trivy")],
        }

        def response(path, body=None, **_kwargs):
            if path == "/overview":
                return {"project": {"id": "controlled-sample", "base_sha": "base"}}
            if path == "/session":
                return {"csrf_token": "secret-session-token"}
            if path.endswith("/scans"):
                return {"origin": "replay"}
            if path == "/findings":
                return {"findings": [{"id": "sql", "origin": "replay",
                                      "rule_id": "demo.synthetic.python.sql-injection"}]}
            if path == "/findings/sql/jobs":
                return {"job_id": "job"}
            if path == "/jobs/job":
                return {"id": "job", "version": 2, "context": {"digest": "context"},
                        "candidate": candidate}
            if path == "/jobs/job/candidate":
                return build
            if path == "/jobs/job/actions/validate":
                return validation
            if path == "/jobs/job/validation":
                return {**validation, "id": "other-run"} if other_validation else validation
            if path == "/jobs/job/pr-preview":
                return {"label": "Preview — no PR opened", "provider_url": None,
                        "candidate_sha": "other-sha" if other_preview == "sha" else "candidate-sha",
                        "diff_sha256": "other-digest" if other_preview == "digest" else "digest",
                        "checks": validation["checks"]}
            if path == "/jobs/job/pr-eligibility":
                return {"eligible": False, "blockers": ["REAL_PR_DISABLED"]}
            raise AssertionError(f"Unexpected operation during restored workflow: {path}")

        return response

    def test_rerun_restores_proposal_and_candidate_without_consuming_attempts(self):
        with patch.object(simulate, "request", side_effect=self.restored_workflow()) as request:
            with redirect_stdout(io.StringIO()):
                result = simulate.run()
        self.assertTrue(result["completed"])
        self.assertEqual(len(result["stages"]), 8)
        paths = [call.args[0] for call in request.call_args_list]
        self.assertFalse(any(path.endswith("/actions/generate") for path in paths))
        self.assertFalse(any(path.endswith("/actions/prepare-candidate") for path in paths))
        checks = result["stages"][6]["validation"]["checks"]
        self.assertEqual({check["status"] for check in checks}, {"UNAVAILABLE"})
        self.assertNotIn("secret-session-token", self.report.read_text())
        self.assertEqual(paths[-2:], ["/jobs/job/pr-preview", "/jobs/job/pr-eligibility"])

    def test_concurrent_validation_record_cannot_replace_requested_run(self):
        with patch.object(simulate, "request", side_effect=self.restored_workflow(other_validation=True)):
            with redirect_stdout(io.StringIO()):
                with self.assertRaisesRegex(RuntimeError, "Validation is not bound"):
                    simulate.run()
        result = json.loads(self.report.read_text())
        self.assertFalse(result["completed"])
        self.assertEqual(result["status"], "failed")

    def test_validation_timeout_allows_four_sequential_bounded_checks(self):
        with patch.object(simulate, "urlopen", return_value=io.BytesIO(b"{}")) as open_request:
            simulate.request("/overview")
            self.assertEqual(open_request.call_args.kwargs["timeout"], 30)
        with patch.object(simulate, "urlopen", return_value=io.BytesIO(b"{}")) as open_request:
            simulate.request("/jobs/job/actions/validate", token="token")
            self.assertEqual(open_request.call_args.kwargs["timeout"], 300)

    def test_concurrent_preview_cannot_present_another_candidate_as_this_patch(self):
        for mismatch in ("sha", "digest"):
            with self.subTest(mismatch=mismatch):
                with patch.object(simulate, "request", side_effect=self.restored_workflow(other_preview=mismatch)):
                    with redirect_stdout(io.StringIO()):
                        with self.assertRaisesRegex(RuntimeError, "PR preview is not bound"):
                            simulate.run()
                evidence = json.loads(self.report.read_text())
                self.assertFalse(evidence["completed"])
                self.assertEqual(evidence["status"], "failed")
                self.assertEqual(len(evidence["stages"]), 7)


if __name__ == "__main__":
    unittest.main()
