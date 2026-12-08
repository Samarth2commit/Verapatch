
from typing import Literal

from pydantic import BaseModel, Field


class VulnerabilityFinding(BaseModel):
    """Defines the data structure of a VeraPatch finding."""

    # Require a title between 1 and 200 characters.
    title: str = Field(min_length=1, max_length=200)

    # Restrict severity to these four allowed values.
    severity: Literal["low", "medium", "high", "critical"]

    # Require a non-empty file path.
    file_path: str = Field(min_length=1)

    # Require a valid, positive source-code line number.
    line_number: int = Field(ge=1)

