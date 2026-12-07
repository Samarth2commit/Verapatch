"""Prepare a confirmed patch as a Git commit in an owned disposable copy."""

import os
from pathlib import Path
import shutil
import subprocess
import tempfile

from backend.app.local_model import _validate_diff
from backend.app.proposals import ProposalBlocked
from demo.setup_sample import _git, _remove_owned_tree


def prepare_candidate(root: Path, base_sha: str, diff: str) -> dict[str, str]:
    """Copy only the controlled sample files; never execute its code or scripts."""
    _validate_diff(root, diff)
    demo_dir = root / ".demo"
    samples = demo_dir / "sample_repo"
    candidates = demo_dir / "candidates"
    if demo_dir.is_symlink() or samples.is_symlink() or candidates.is_symlink():
        raise ProposalBlocked("Candidate directories must not be symlinks.")
    if candidates.exists() and not candidates.is_dir():
        raise ProposalBlocked("Candidate directory is unavailable.")
    candidates.mkdir(mode=0o700, exist_ok=True)
    candidate = Path(tempfile.mkdtemp(prefix="candidate-", dir=candidates))
    try:
        source_dir = samples / "src"
        if source_dir.is_symlink():
            raise ProposalBlocked("Sample source directory must not be a symlink.")
        (candidate / "src").mkdir()
        for name in ("src/search.py", "requirements.txt"):
            source = samples / name
            if source.is_symlink() or not source.is_file() or source.stat().st_size > 16_384:
                raise ProposalBlocked("A sample file is unavailable or outside the size limit.")
            shutil.copyfile(source, candidate / name)
        with tempfile.TemporaryDirectory(prefix="git-template-", dir=candidates) as template:
            _git(candidate, "init", "--quiet", "--initial-branch=main", f"--template={template}")
        _git(candidate, "add", "src/search.py", "requirements.txt")
        _git(candidate, "commit", "--quiet", "-m", "Create intentionally vulnerable demo sample")
        if _git(candidate, "rev-parse", "HEAD") != base_sha:
            raise ProposalBlocked("The copied sample does not match the recorded base revision.")
        environment = {
            "PATH": os.environ.get("PATH", os.defpath), "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_CONFIG_SYSTEM": os.devnull, "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_COUNT": "0",
        }
        try:
            result = subprocess.run(
                ["git", "-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false", "-C", str(candidate), "apply", "-"],
                input=diff.encode("utf-8"), capture_output=True, timeout=10, env=environment,
            )
        except (OSError, subprocess.TimeoutExpired) as exc:
            raise ProposalBlocked("Could not apply the proposal to the disposable copy.") from exc
        if result.returncode != 0 or _git(candidate, "diff", "--name-only").splitlines() != ["src/search.py"]:
            raise ProposalBlocked("The proposal could not be applied within the allowed path.")
        _git(candidate, "add", "src/search.py")
        _git(candidate, "commit", "--quiet", "-m", "Prepare confirmed demo candidate")
        return {
            "base_sha": base_sha,
            "candidate_sha": _git(candidate, "rev-parse", "HEAD"),
            "tree_sha": _git(candidate, "rev-parse", "HEAD^{tree}"),
            "relative_directory": str(candidate.relative_to(root)),
        }
    except BaseException:
        _remove_owned_tree(candidate, candidates)
        raise
