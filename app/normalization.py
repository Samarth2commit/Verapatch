
from typing import Any

from app.schemas import VulnerabilityFinding


# Convert common scanner severity labels into VeraPatch's standard labels.
SEVERITY_MAP = {
    "info": "low",
    "warning": "medium",
    "error": "high",
    "fatal": "critical",
    "low": "low",
    "medium": "medium",
    "high": "high",
    "critical": "critical",
}


def normalize_finding(raw: dict[str, Any]) -> VulnerabilityFinding:
    """
    Convert a scanner finding into VeraPatch's standard format.

    The input is a dictionary from a scanner.
    The output is a validated VulnerabilityFinding object.
    """

    # Accept common alternative names used by scanners.
    title = raw.get("title") or raw.get("message") or raw.get("rule_name")
    file_path = raw.get("file_path") or raw.get("path")
    line_number = raw.get("line_number") or raw.get("line")

    # Convert severity to lowercase before mapping it.
    raw_severity = str(raw.get("severity", "")).strip().lower()
    severity = SEVERITY_MAP.get(raw_severity)

    # Reject incomplete or unsupported scanner data rather than guessing.
    if not title:
        raise ValueError("Finding is missing a title or message.")

    if not file_path:
        raise ValueError("Finding is missing a file path.")

    if line_number is None:
        raise ValueError("Finding is missing a line number.")

    if severity is None:
        raise ValueError(f"Unsupported severity: {raw_severity!r}")

    # Pydantic validates the final standardized finding.
    return VulnerabilityFinding(
        title=str(title),
        severity=severity,
        file_path=str(file_path),
        line_number=line_number,
    )
