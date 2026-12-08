import errno
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from backend.app.candidates import prepare_candidate
from backend.app.proposals import ProposalBlocked, context_for, replay_proposal
from demo.setup_sample import prepare_sample


class CandidateSafetyTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.sample = prepare_sample(self.root)
        finding = {"scanner": "semgrep", "rule_id": "demo.synthetic.python.sql-injection", "location": {"path": "src/search.py"}}
        self.diff = replay_proposal(context_for(self.root, finding))["unified_diff"]

    def test_out_of_scope_and_invalid_base_are_rejected(self):
        with self.assertRaises(ProposalBlocked):
            prepare_candidate(self.root, self.sample["base_sha"], self.diff.replace("src/search.py", "../outside.py"))
        with self.assertRaises(ProposalBlocked):
            prepare_candidate(self.root, "0" * 40, self.diff)
        self.assertEqual(list((self.root / ".demo/candidates").glob("candidate-*")), [])

    def test_symlinked_candidate_directory_is_refused(self):
        elsewhere = self.root / "elsewhere"
        elsewhere.mkdir()
        try:
            (self.root / ".demo/candidates").symlink_to(elsewhere, target_is_directory=True)
        except NotImplementedError:
            self.skipTest("This platform does not implement symlinks")
        except OSError as exc:
            if getattr(exc, "winerror", None) == 1314 or exc.errno in (errno.ENOSYS, errno.EOPNOTSUPP):
                self.skipTest("Symlink support or Windows symlink privilege is unavailable")
            raise
        with self.assertRaises(ProposalBlocked):
            prepare_candidate(self.root, self.sample["base_sha"], self.diff)
        self.assertEqual(list(elsewhere.iterdir()), [])

    def test_symlink_guard_is_exercised_without_os_link_privilege(self):
        candidate_dir = self.root / ".demo/candidates"
        candidate_dir.mkdir()
        original = Path.is_symlink
        with patch.object(
            Path, "is_symlink", autospec=True,
            side_effect=lambda path: path == candidate_dir or original(path),
        ):
            with self.assertRaisesRegex(ProposalBlocked, "symlinks"):
                prepare_candidate(self.root, self.sample["base_sha"], self.diff)
        self.assertEqual(list(candidate_dir.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
