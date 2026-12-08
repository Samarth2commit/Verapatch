
import pytest

from app.normalization import normalize_finding


def test_normalize_scanner_alternative_field_names():
    raw = {
        "message": "SQL injection risk",
        "severity": "ERROR",
        "path": "app/database.py",
        "line": 42,
    }

    finding = normalize_finding(raw)

    assert finding.title == "SQL injection risk"
    assert finding.severity == "high"
    assert finding.file_path == "app/database.py"
    assert finding.line_number == 42


def test_normalize_severity_case_insensitively():
    raw = {
        "title": "Hardcoded secret",
        "severity": "CRITICAL",
        "file_path": "app/config.py",
        "line_number": 12,
    }

    finding = normalize_finding(raw)

    assert finding.severity == "critical"


def test_normalization_rejects_missing_title():
    raw = {
        "severity": "high",
        "file_path": "app/database.py",
        "line_number": 42,
    }

    with pytest.raises(ValueError, match="missing a title"):
        normalize_finding(raw)


def test_normalization_rejects_unsupported_severity():
    raw = {
        "title": "Example finding",
        "severity": "unknown",
        "file_path": "app/example.py",
        "line_number": 5,
    }

    with pytest.raises(ValueError, match="Unsupported severity"):
        normalize_finding(raw)

