"""Create only VeraPatch's owned disposable sample, never an arbitrary repo."""

from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
import shutil
import stat
import subprocess
import tempfile


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SOURCE_ROOT = Path(__file__).resolve().parent / "sample_source"
REFERENCE_ROOT = Path(__file__).resolve().parent / "reference_tests"
OWNER_MARKER = ".verapatch-owned-sample"
OWNER_CONTENT = "VeraPatch disposable demo sample v1\n"


def _remove_owned_tree(directory: Path, owned_parent: Path) -> None:
    """Remove one caller-owned child; retry only read-only deletion failures.

    The caller establishes ownership (the sample marker or its own mkdtemp
    result). Validate the absolute target before recursive deletion and again
    before changing a failed descendant's mode. Never follow a link or retry
    an unrelated permission/ACL failure.
    """
    parent = owned_parent.resolve(strict=True)
    target = directory.parent.resolve(strict=True) / directory.name
    if (
        owned_parent.is_symlink() or directory.is_symlink()
        or target.parent != parent or directory.resolve(strict=True) != target
        or not target.is_dir()
    ):
        raise ValueError("Refusing to remove a tree outside its owned parent")

    def retry_readonly(operation, failed_path, error):
        if not isinstance(error, PermissionError) or operation not in (os.unlink, os.remove, os.rmdir):
            raise error
        failed = Path(os.path.abspath(failed_path))
        if failed.is_symlink() or not failed.is_relative_to(target) or failed.resolve(strict=True) != failed:
            raise error
        mode = failed.stat().st_mode
        if mode & stat.S_IWUSR:
            raise error
        failed.chmod(mode | stat.S_IWUSR)
        operation(failed_path)

    shutil.rmtree(target, onexc=retry_readonly)


def _git(directory: Path, *args: str) -> str:
    """Run Git with a clean config and no hooks, without invoking a shell."""
    environment = {"PATH": os.environ.get("PATH", os.defpath)}
    environment.update(
        {
            "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_CONFIG_SYSTEM": os.devnull,
            "GIT_CONFIG_NOSYSTEM": "1",
            "GIT_CONFIG_COUNT": "0",
            "GIT_TERMINAL_PROMPT": "0",
            "GIT_AUTHOR_NAME": "VeraPatch Demo",
            "GIT_AUTHOR_EMAIL": "demo@verapatch.invalid",
            "GIT_COMMITTER_NAME": "VeraPatch Demo",
            "GIT_COMMITTER_EMAIL": "demo@verapatch.invalid",
            "GIT_AUTHOR_DATE": "2000-01-01T00:00:00Z",
            "GIT_COMMITTER_DATE": "2000-01-01T00:00:00Z",
        }
    )
    completed = subprocess.run(
        ["git", "-c", "core.hooksPath=/dev/null", "-c", "core.fsmonitor=false", "-C", str(directory), *args],
        check=True,
        capture_output=True,
        text=True,
        timeout=30,
        env=environment,
    )
    return completed.stdout.strip()


def _reference_digest() -> str:
    digest = hashlib.sha256()
    paths = sorted(REFERENCE_ROOT.glob("test_*.py"))
    if not paths:
        raise ValueError("At least one trusted reference test file is required")
    for path in paths:
        if path.is_symlink() or not path.is_file():
            raise ValueError("Reference tests must be regular files")
        digest.update(path.name.encode("utf-8") + b"\0" + path.read_bytes())
    return digest.hexdigest()


def prepare_sample(project_root: Path = PROJECT_ROOT, variant: str = "legacy") -> dict[str, str]:
    """Reset the one owned sample under project_root; callers cannot choose its path."""
    if variant not in {"legacy", "clean-deps"}:
        raise ValueError("Unsupported sample variant")
    root = project_root.resolve(strict=True)
    demo_dir = root / ".demo"
    if demo_dir.is_symlink() or (demo_dir.exists() and not demo_dir.is_dir()):
        raise ValueError("The .demo directory must be a real directory")
    demo_dir.mkdir(mode=0o700, exist_ok=True)
    sample = demo_dir / "sample_repo"
    if sample.is_symlink():
        raise ValueError("The sample directory must not be a symlink")
    if sample.exists():
        marker = sample / OWNER_MARKER
        if (
            not sample.is_dir()
            or marker.is_symlink()
            or not marker.is_file()
            or marker.read_text(encoding="utf-8") != OWNER_CONTENT
        ):
            raise ValueError("Refusing to reset a directory not owned by this demo")

    metadata_path = demo_dir / "sample.json"
    # Do not leave a previous successful revision available if setup fails.
    metadata_path.unlink(missing_ok=True)
    if sample.exists():
        _remove_owned_tree(sample, demo_dir)
    sample.mkdir(mode=0o700)
    (sample / OWNER_MARKER).write_text(OWNER_CONTENT, encoding="utf-8")
    (sample / "src").mkdir()
    req_source = SOURCE_ROOT / ("requirements-clean.txt" if variant == "clean-deps" else "requirements.txt")
    for source, destination in (
        (SOURCE_ROOT / "search.py", sample / "src/search.py"),
        (req_source, sample / "requirements.txt"),
    ):
        if source.is_symlink() or not source.is_file():
            raise ValueError("Sample source must be a regular file")
        shutil.copyfile(source, destination)

    # A fresh empty template prevents inherited template hooks in the fixture.
    with tempfile.TemporaryDirectory(prefix="git-template-", dir=demo_dir) as template:
        _git(sample, "init", "--quiet", "--initial-branch=main", f"--template={template}")
    (sample / ".git/info").mkdir(exist_ok=True)
    (sample / ".git/info/exclude").write_text(f"/{OWNER_MARKER}\n", encoding="utf-8")
    _git(sample, "add", "src/search.py", "requirements.txt")
    _git(sample, "commit", "--quiet", "-m", "Create intentionally vulnerable demo sample")
    base_sha = _git(sample, "rev-parse", "HEAD")
    metadata = {
        "project": "VeraPatch controlled sample",
        "variant": variant,
        "base_sha": base_sha,
        "reference_tests_sha256": _reference_digest(),
    }
    metadata_path.write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
    return metadata


def main() -> None:
    print(json.dumps(prepare_sample(), indent=2))


if __name__ == "__main__":
    main()
