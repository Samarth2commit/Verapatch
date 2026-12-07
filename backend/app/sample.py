"""Inspect only the controlled sample created by the demo setup tool."""

import json
from pathlib import Path
import re
import subprocess

from demo.setup_sample import OWNER_CONTENT, OWNER_MARKER, _git


class SampleUnavailable(Exception):
    pass


def inspect_sample(root: Path) -> dict[str, str]:
    demo = root / ".demo"
    sample = demo / "sample_repo"
    metadata = demo / "sample.json"
    marker = sample / OWNER_MARKER
    git_dir = sample / ".git"
    if (
        demo.is_symlink()
        or sample.is_symlink()
        or metadata.is_symlink()
        or marker.is_symlink()
        or git_dir.is_symlink()
        or not sample.is_dir()
        or not git_dir.is_dir()
        or not metadata.is_file()
        or not marker.is_file()
    ):
        raise SampleUnavailable("Run python3 -m demo.setup_sample to prepare the sample.")
    try:
        record = json.loads(metadata.read_text(encoding="utf-8"))
        base_sha = record["base_sha"]
        if not isinstance(base_sha, str) or not re.fullmatch(r"[0-9a-f]{40}", base_sha):
            raise ValueError("Invalid sample revision")
        if marker.read_text(encoding="utf-8") != OWNER_CONTENT:
            raise ValueError("Invalid ownership marker")
        actual_sha = _git(sample, "rev-parse", "HEAD")
        clean = not _git(sample, "status", "--porcelain", "--untracked-files=normal")
        if actual_sha != base_sha or not clean:
            raise ValueError("Sample revision or working tree changed")
    except (OSError, ValueError, KeyError, json.JSONDecodeError, subprocess.SubprocessError) as exc:
        raise SampleUnavailable(
            "Sample identity is unavailable or changed; reset the demo sample before continuing."
        ) from exc
    return {
        "id": "controlled-sample",
        "name": "VeraPatch controlled sample",
        "mode": "sample_local",
        "base_sha": base_sha,
    }
