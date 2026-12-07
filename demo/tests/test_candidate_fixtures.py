"""Check prepared candidate identities and applicability without running code."""

import ast
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from demo.setup_sample import REFERENCE_ROOT, SOURCE_ROOT, _git, _reference_digest, prepare_sample


FIXTURES = Path(__file__).resolve().parents[1] / "fixtures/candidates"


class CandidateFixtureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads((FIXTURES / "manifest.json").read_text(encoding="utf-8"))

    def test_manifest_binds_exact_source_and_trusted_cases(self):
        source = SOURCE_ROOT / "search.py"
        self.assertEqual(self.manifest["origin"], "test_stub")
        self.assertIsNone(self.manifest["base_sha"])
        self.assertEqual(self.manifest["source_path"], "src/search.py")
        self.assertEqual(self.manifest["source_sha256"], hashlib.sha256(source.read_bytes()).hexdigest())
        self.assertEqual(self.manifest["reference_tests_sha256"], _reference_digest())

        # Inspect declarations only: importing the trusted harness would execute
        # the chosen sample, which is reserved for the restricted container.
        tree = ast.parse((REFERENCE_ROOT / "test_search.py").read_text(encoding="utf-8"))
        declared = {
            node.name for node in ast.walk(tree)
            if isinstance(node, ast.FunctionDef) and node.name.startswith("test_")
        }
        self.assertEqual(declared, {
            "test_normal_lookup", "test_missing_name_returns_no_rows", "test_sql_injection_returns_no_rows"
        })
        outcomes = [self.manifest["baseline_expected"]] + [
            fixture["expected"] for fixture in self.manifest["candidates"]
        ]
        for expected in outcomes:
            self.assertEqual(expected["test_count"], len(declared))
            self.assertEqual(set(expected["cases"]), declared)
        self.assertEqual(self.manifest["baseline_expected"]["status"], "FAIL")
        self.assertEqual(self.manifest["baseline_expected"]["cases"]["test_sql_injection_returns_no_rows"], "FAIL")

    def test_patches_apply_to_recorded_source_and_preserve_reference_suite(self):
        original_source = (SOURCE_ROOT / "search.py").read_bytes()
        original_reference = _reference_digest()
        fixtures = self.manifest["candidates"]
        self.assertEqual({fixture["id"] for fixture in fixtures}, {"reference-parameterized", "bad-always-empty"})

        for fixture in fixtures:
            with self.subTest(candidate=fixture["id"]), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                metadata = prepare_sample(root)
                sample = root / ".demo/sample_repo"
                patch = FIXTURES / fixture["patch"]
                self.assertEqual(patch.parent, FIXTURES)
                self.assertEqual(fixture["origin"], "test_stub")
                self.assertEqual(hashlib.sha256(patch.read_bytes()).hexdigest(), fixture["diff_sha256"])
                self.assertEqual(hashlib.sha256((sample / "src/search.py").read_bytes()).hexdigest(), self.manifest["source_sha256"])
                self.assertEqual(metadata["reference_tests_sha256"], original_reference)

                # Git applies text only. Neither the baseline nor either candidate
                # is imported, compiled or executed by this host-side test.
                _git(sample, "apply", "--check", str(patch))
                _git(sample, "apply", str(patch))
                self.assertEqual(_git(sample, "diff", "--name-only"), "src/search.py")
                self.assertEqual(
                    hashlib.sha256((sample / "src/search.py").read_bytes()).hexdigest(),
                    fixture["candidate_source_sha256"],
                )

        self.assertEqual((SOURCE_ROOT / "search.py").read_bytes(), original_source)
        self.assertEqual(_reference_digest(), original_reference)


if __name__ == "__main__":
    unittest.main()
