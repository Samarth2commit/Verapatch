import errno
import json
import os
from pathlib import Path
import stat
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from demo.setup_sample import OWNER_CONTENT, OWNER_MARKER, _remove_owned_tree, prepare_sample


class SampleSetupTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.sample = self.root / ".demo/sample_repo"

    def create_symlink_or_skip(self, link, target):
        try:
            link.symlink_to(target, target_is_directory=True)
        except NotImplementedError:
            self.skipTest("This platform does not implement symlinks")
        except OSError as exc:
            if getattr(exc, "winerror", None) == 1314 or exc.errno in (errno.ENOSYS, errno.EOPNOTSUPP):
                self.skipTest("Symlink support or Windows symlink privilege is unavailable")
            raise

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
        self.create_symlink_or_skip(self.sample, elsewhere)
        with self.assertRaisesRegex(ValueError, "symlink"):
            prepare_sample(self.root)
        self.assertEqual((elsewhere / "keep.txt").read_text(encoding="utf-8"), "keep")

    def test_symlinked_demo_root_is_refused(self):
        elsewhere = self.root / "elsewhere"
        elsewhere.mkdir()
        self.create_symlink_or_skip(self.root / ".demo", elsewhere)
        with self.assertRaisesRegex(ValueError, "real directory"):
            prepare_sample(self.root)
        self.assertEqual(list(elsewhere.iterdir()), [])

    def test_symlink_checks_remain_exercised_without_os_link_privilege(self):
        self.sample.mkdir(parents=True)
        (self.sample / OWNER_MARKER).write_text(OWNER_CONTENT, encoding="utf-8")
        sentinel = self.sample / "keep.txt"
        sentinel.write_text("keep", encoding="utf-8")
        original = Path.is_symlink
        for blocked in (self.sample, self.sample.parent):
            with self.subTest(path=blocked), patch.object(
                Path, "is_symlink", autospec=True,
                side_effect=lambda path: path == blocked or original(path),
            ):
                with self.assertRaisesRegex(ValueError, "symlink|real directory"):
                    prepare_sample(self.root)
            self.assertEqual(sentinel.read_text(encoding="utf-8"), "keep")

    def test_reset_removes_readonly_owned_files_and_preserves_other_work(self):
        first = prepare_sample(self.root)
        readonly = self.sample / "discard.txt"
        readonly.write_text("discard", encoding="utf-8")
        readonly.chmod(stat.S_IRUSR)
        sentinel = self.root / "keep.txt"
        sentinel.write_text("keep", encoding="utf-8")
        self.assertEqual(prepare_sample(self.root), first)
        self.assertFalse(readonly.exists())
        self.assertEqual(sentinel.read_text(encoding="utf-8"), "keep")

    def test_tree_cleanup_refuses_parent_and_outside_paths(self):
        self.sample.mkdir(parents=True)
        outside = self.root / "outside"
        outside.mkdir()
        sentinel = outside / "keep.txt"
        sentinel.write_text("keep", encoding="utf-8")
        for target in (outside, self.sample.parent):
            with self.subTest(target=target), self.assertRaisesRegex(ValueError, "owned parent"):
                _remove_owned_tree(target, self.sample.parent)
        self.assertEqual(sentinel.read_text(encoding="utf-8"), "keep")

    def test_cleanup_does_not_retry_unrelated_permission_failures(self):
        self.sample.mkdir(parents=True)
        writable = self.sample / "keep.txt"
        writable.write_text("keep", encoding="utf-8")
        denied = PermissionError("ACL denial on writable file")

        def fail_delete(target, *, onexc):
            onexc(os.unlink, str(writable), denied)

        with patch("demo.setup_sample.shutil.rmtree", side_effect=fail_delete):
            with self.assertRaises(PermissionError) as caught:
                _remove_owned_tree(self.sample, self.sample.parent)
        self.assertIs(caught.exception, denied)
        self.assertEqual(writable.read_text(encoding="utf-8"), "keep")


if __name__ == "__main__":
    unittest.main()
