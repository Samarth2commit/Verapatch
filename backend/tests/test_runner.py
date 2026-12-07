import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from backend.app.candidates import prepare_candidate
from backend.app.proposals import context_for, replay_proposal
from backend.app.runner import validate
from demo.setup_sample import prepare_sample


class RestrictedRunnerTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        sample = prepare_sample(self.root)
        finding = {"scanner": "semgrep", "rule_id": "demo.synthetic.python.sql-injection", "location": {"path": "src/search.py"}}
        diff = replay_proposal(context_for(self.root, finding))["unified_diff"]
        self.build = prepare_candidate(self.root, sample["base_sha"], diff)

    def test_no_pinned_image_never_executes_candidate(self):
        def should_not_run(*args):
            self.fail("No container should run without an image")
        with patch.dict(os.environ, {"VERAPATCH_RUNNER_IMAGE": ""}):
            checks = validate(self.root, self.build, execute=should_not_run)
        self.assertEqual([check["status"] for check in checks], ["UNAVAILABLE"] * 4)

    def test_stubbed_container_results_require_hardening_and_nonempty_suite(self):
        commands = []
        def fake_execute(command, name):
            commands.append(command)
            self.assertIn("--network=none", command)
            self.assertIn("--read-only", command)
            self.assertIn("--cap-drop=ALL", command)
            self.assertIn("--user=65534:65534", command)
            self.assertIn("--pull=never", command)
            self.assertIn("timeout", command)
            reference_mount = next(item for item in command if "dst=/reference,readonly" in item)
            reference_path = Path(reference_mount.split(",")[1].removeprefix("src="))
            self.assertEqual([item.name for item in reference_path.iterdir()], ["test_search.py"])
            if len(commands) == 1:
                return 0, "", None
            return 0, "test_normal_lookup ... ok\ntest_missing_name_returns_no_rows ... ok\ntest_sql_injection_returns_no_rows ... ok\nRan 3 tests\nOK\n", None
        with patch.dict(os.environ, {"VERAPATCH_RUNNER_IMAGE": "sha256:" + "a" * 64}), patch("backend.app.runner.shutil.which", return_value="docker"):
            checks = validate(self.root, self.build, execute=fake_execute)
        self.assertEqual([check["status"] for check in checks], ["PASS", "PASS", "UNAVAILABLE", "UNAVAILABLE"])
        self.assertEqual(checks[1]["test_count"], 3)
        self.assertEqual(len(commands), 2)

    def test_incomplete_suite_and_changed_candidate_cannot_pass(self):
        def incomplete(command, name):
            if "-c" in command:
                return 0, "", None
            return 0, "Ran 0 tests\nOK\n", None
        with patch.dict(os.environ, {"VERAPATCH_RUNNER_IMAGE": "sha256:" + "a" * 64}), patch("backend.app.runner.shutil.which", return_value="docker"):
            checks = validate(self.root, self.build, execute=incomplete)
            self.assertEqual(checks[1]["status"], "INCONCLUSIVE")
            (self.root / self.build["relative_directory"] / "src/search.py").write_text("# changed\n")
            changed = validate(self.root, self.build, execute=incomplete)
        self.assertEqual(changed[0]["status"], "INCONCLUSIVE")
        self.assertEqual(changed[1]["status"], "INCONCLUSIVE")

    def test_old_two_case_suite_cannot_pass(self):
        def old_suite(command, name):
            if "-c" in command:
                return 0, "", None
            return 0, "test_normal_lookup ... ok\ntest_sql_injection_returns_no_rows ... ok\nRan 2 tests\nOK\n", None
        with patch.dict(os.environ, {"VERAPATCH_RUNNER_IMAGE": "sha256:" + "a" * 64}), patch("backend.app.runner.shutil.which", return_value="docker"):
            checks = validate(self.root, self.build, execute=old_suite)
        self.assertEqual(checks[1]["status"], "INCONCLUSIVE")
        self.assertIsNone(checks[1]["test_count"])


if __name__ == "__main__":
    unittest.main()
