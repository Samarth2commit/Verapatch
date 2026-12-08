"""Bounded sample context and one finding-matched synthetic proposal."""

import difflib
import hashlib
from pathlib import Path
import re

from demo.setup_sample import SOURCE_ROOT


class ProposalBlocked(ValueError):
    pass


SUPPORTED_SQLI_RULES = frozenset({
    "demo.synthetic.python.sql-injection",
    "verapatch.python.sqlite.fstring-sqli",
    "opt.verapatch.verapatch.python.sqlite.fstring-sqli",
})


def context_for(root: Path, finding: dict) -> dict:
    if finding.get("scanner") != "semgrep" or finding.get("rule_id") not in SUPPORTED_SQLI_RULES:
        raise ProposalBlocked("No automated patch context is available for this finding; investigate it manually.")
    if finding.get("location", {}).get("path") != "src/search.py":
        raise ProposalBlocked("The finding is outside the permitted sample context.")
    path = root / ".demo/sample_repo/src/search.py"
    if path.is_symlink() or not path.is_file() or path.stat().st_size > 16_384:
        raise ProposalBlocked("Sample context is unavailable or exceeds the allowed size.")
    try:
        data = path.read_bytes()
        text = data.decode("utf-8")
    except (OSError, UnicodeError) as exc:
        raise ProposalBlocked("Sample context is not readable UTF-8.") from exc
    if re.search(r"-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16}", text):
        raise ProposalBlocked("Potential sensitive content was found in the selected context.")
    digest = hashlib.sha256(data).hexdigest()
    return {
        "digest": digest,
        "files": [{"path": "src/search.py", "reason": "Finding location", "sha256": digest, "content": text}],
    }


def replay_proposal(context: dict) -> dict:
    source = context["files"][0]["content"]
    expected = SOURCE_ROOT / "search.py"
    if expected.is_symlink() or not expected.is_file() or source != expected.read_text(encoding="utf-8"):
        raise ProposalBlocked("This replay applies only to the original sample source.")
    old = '        f"SELECT id FROM users WHERE username = \'{username}\'"\n'
    replacement = '        "SELECT id FROM users WHERE username = ?",\n        (username,),\n'
    if source.count(old) != 1:
        raise ProposalBlocked("The sample no longer matches the replay proposal.")
    updated = source.replace(old, replacement, 1)
    diff = "".join(difflib.unified_diff(
        source.splitlines(keepends=True), updated.splitlines(keepends=True),
        fromfile="a/src/search.py", tofile="b/src/search.py",
    ))
    return {
        "origin": "replay",
        "summary": "Use a parameterized SQLite query",
        "rationale": "Bind the username as a value rather than placing it in the query string.",
        "limitations": ["Synthetic example; the proposal has not been validated."],
        "unified_diff": diff,
        "diff_sha256": hashlib.sha256(diff.encode()).hexdigest(),
        "paths": ["src/search.py"],
    }
