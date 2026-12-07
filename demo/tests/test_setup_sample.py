import json
from pathlib import Path
import subprocess
import tempfile
import unittest

from demo.setup_sample import OWNER_CONTENT, OWNER_MARKER, prepare_sample


class SampleSetupTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.sample = self.root / ".demo/sample_repo"

    def test_setup_and_reset_record_a_real_clean_commit(self):
        outside = self.root / "unrelated.txt"
        outside.write_text("keep", encoding="utf-8")
        first = prepare_sample(self.root)
        actual_sha = subprocess.check_output(
            ["git", "-C", str(self.sample), "rev-parse", "HEAD"], text=True
        ).strip()
        self.assertEqual(first["base_sha"], actual_sha)
        self.assertEqual(len(first["reference_tests_sha256"]), 64)
        self.assertEqual(
            subprocess.check_output(
                ["git", "-C", str(self.sample), "status", "--porcelain"], text=True
            ),
            "",
        )
        (self.sample / "extra.txt").write_text("discard", encoding="utf-8")
        second = prepare_sample(self.root)
        self.assertEqual(first, second)
        self.assertFalse((self.sample / "extra.txt").exists())
        self.assertEqual(outside.read_text(encoding="utf-8"), "keep")
        self.assertEqual(json.loads((self.root / ".demo/sample.json").read_text()), second)

    def test_unowned_directory_is_never_reset(self):
        self.sample.mkdir(parents=True)
        valuable = self.sample / "keep.txt"
        valuable.write_text("keep", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "not owned"):
            prepare_sample(self.root)
        self.assertEqual(valuable.read_text(encoding="utf-8"), "keep")

    def test_symlinked_sample_is_never_reset(self):
        self.sample.parent.mkdir()
        elsewhere = self.root / "elsewhere"
        elsewhere.mkdir()
        (elsewhere / OWNER_MARKER).write_text(OWNER_CONTENT, encoding="utf-8")
        (elsewhere / "keep.txt").write_text("keep", encoding="utf-8")
        self.sample.symlink_to(elsewhere, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "symlink"):
            prepare_sample(self.root)
        self.assertEqual((elsewhere / "keep.txt").read_text(encoding="utf-8"), "keep")

    def test_symlinked_demo_root_is_refused(self):
        elsewhere = self.root / "elsewhere"
        elsewhere.mkdir()
        (self.root / ".demo").symlink_to(elsewhere, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "real directory"):
            prepare_sample(self.root)
        self.assertEqual(list(elsewhere.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
