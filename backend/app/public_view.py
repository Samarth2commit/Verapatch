"""Allowlisted projection shared with the anonymous frontend contract."""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

PublicText = Annotated[str, Field(strict=True, min_length=1, max_length=300)]
PublicStatus = Literal[
    "PENDING", "RUNNING", "PASS", "PASSED", "FAIL", "FAILED", "UNAVAILABLE",
    "STALE", "REPLAYED", "INTERRUPTED", "BLOCKED", "INCONCLUSIVE", "SKIPPED",
]
Origin = Literal["live", "replay"]


class PublicModel(BaseModel):
    # Nested records are also projected through a PublicModel subclass. Extra
    # database fields, prompts, private logs and identity are never serialized.
    model_config = ConfigDict(extra="ignore", strict=True)

    @field_validator("*", mode="after")
    @classmethod
    def reject_blank_text(cls, value):
        if isinstance(value, str) and not value.strip():
            raise ValueError("public text cannot be blank")
        return value


class PublicSample(PublicModel):
    name: PublicText
    base_revision: PublicText


class PublicFinding(PublicModel):
    title: PublicText
    scanner: Literal["semgrep", "trivy"]
    severity: PublicText
    location: PublicText | None
    origin: Origin
    coverage: PublicText
    base_revision: PublicText
    tool_version: PublicText | None
    rules_or_db_version: PublicText | None


class PublicProposal(PublicModel):
    status: PublicStatus
    origin: Literal["model", "replay"] | None
    candidate_revision: PublicText | None


class PublicCheck(PublicModel):
    kind: Literal["build", "tests", "semgrep", "trivy"]
    status: PublicStatus
    origin: Origin | None
    candidate_revision: PublicText | None


class PublicSnapshot(PublicModel):
    sample: PublicSample
    coverage: PublicText | None = None
    scanned_at: PublicText | None = None
    worker_snapshot: PublicText | None = None
    findings: Annotated[list[PublicFinding], Field(max_length=100)]
    proposal: PublicProposal | None
    checks: Annotated[list[PublicCheck], Field(max_length=20)]

    @model_validator(mode="after")
    def passing_checks_match_live_candidate(self):
        candidate = self.proposal.candidate_revision if self.proposal else None
        for check in self.checks:
            if check.status in {"PASS", "PASSED"} and (
                check.origin != "live" or not candidate or check.candidate_revision != candidate
            ):
                raise ValueError("passing checks require live current-candidate evidence")
        return self
