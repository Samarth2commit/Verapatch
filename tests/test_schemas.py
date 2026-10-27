
import pytest

# Import the model that we want to test.
from app.schemas import VulnerabilityFinding

# Import Pydantic's validation exception.
from pydantic import ValidationError


def test_valid_vulnerability_finding():
    """A finding with valid data should be accepted."""

    finding = VulnerabilityFinding(
        title="SQL injection risk",
        severity="high",
        file_path="app/database.py",
        line_number=42,
    )

    # Check that the model kept the expected values.
    assert finding.title == "SQL injection risk"
    assert finding.severity == "high"
    assert finding.file_path == "app/database.py"
    assert finding.line_number == 42


def test_invalid_severity_is_rejected():
    """An unsupported severity should fail validation."""

    # pytest.raises checks that the expected exception occurs.
    with pytest.raises(ValidationError):
        VulnerabilityFinding(
            title="SQL injection risk",
            severity="super-dangerous",
            file_path="app/database.py",
            line_number=42,
        )


def test_invalid_line_number_is_rejected():
    """A line number below 1 should fail validation."""

    with pytest.raises(ValidationError):
        VulnerabilityFinding(
            title="SQL injection risk",
            severity="high",
            file_path="app/database.py",
            line_number=-5,
        )
