"""Validate Semgrep evidence before publishing the controlled sample."""

import hashlib
import io
import json
import re
from datetime import datetime, timezone
from pathlib import Path

from .scanners import InvalidReport, parse_semgrep


class InvalidScan(ValueError):
    pass


class LimitedOutput(io.BytesIO):
    """Keep scanner output bounded even if the process emits excessive data."""

    def __init__(self):
        super().__init__()
        self.overflow = False

    def write(self, data):
        if self.tell() + len(data) > 512_000:
            self.overflow = True
            return len(data)
        return super().write(data)


def public_snapshot(output: bytes, sample_revision: str, rules_revision: str) -> dict:
    if not isinstance(output, bytes) or len(output) > 512_000:
        raise InvalidScan("Scanner output is unavailable or too large")
    try:
        report = json.loads(output)
        if not isinstance(report, dict) or report.get("version") != "1.188.0":
            raise InvalidScan("Unexpected scanner version")
        if report.get("paths", {}).get("scanned") != ["src/search.py"]:
            raise InvalidScan("Controlled sample coverage missing")
        findings = parse_semgrep(report)
        if len(findings) > 100 or any(item["rule_id"] != "demo-sql-interpolated-query" for item in findings):
            raise InvalidScan("Unexpected findings")
    except (UnicodeError, ValueError, TypeError, AttributeError, KeyError, InvalidReport) as exc:
        raise InvalidScan("Invalid or incomplete Semgrep evidence") from exc

    return {
        "sample": {"name": "Controlled SQL injection sample", "base_revision": sample_revision},
        "findings": [{
            "title": item["description"], "scanner": "semgrep", "severity": item["severity"],
            "location": f'{item["location"]["path"]}:{item["location"]["start_line"]}',
            "origin": "live", "coverage": "src/search.py", "base_revision": sample_revision,
            "tool_version": report["version"], "rules_or_db_version": rules_revision,
        } for item in findings],
        "proposal": None,
        "checks": [],
    }


async def run_sample_scan(snapshot_id: str) -> dict:
    """Scan only the bundled sample in a prequalified, offline Vercel Sandbox."""
    if not re.fullmatch(r"snap_[A-Za-z0-9_-]{8,128}", snapshot_id or ""):
        raise InvalidScan("Approved scanner snapshot is not configured")
    from vercel import sandbox
    from vercel.sandbox import NetworkPolicy, SandboxResources, SnapshotSource

    root = Path(__file__).resolve().parents[2]
    source = (root / "demo/sample_source/search.py").read_bytes()
    rules = (root / "demo/semgrep.yml").read_bytes()
    if len(source) > 16_384 or len(rules) > 16_384:
        raise InvalidScan("Sample or scanner rules exceed the size limit")
    source_digest = "sha256:" + hashlib.sha256(source).hexdigest()
    rules_digest = "sha256:" + hashlib.sha256(rules).hexdigest()
    output, errors = LimitedOutput(), LimitedOutput()
    async with sandbox.create_sandbox(
        source=SnapshotSource(snapshot_id=snapshot_id), persistent=False,
        network_policy=NetworkPolicy.deny_all(), execution_time_limit=90,
        resources=SandboxResources(vcpus=2, memory=4096),
    ) as box:
        await box.fs.mkdir("src")
        await box.fs.write_bytes("src/search.py", source)
        await box.fs.write_bytes("rules.yml", rules)
        result = await box.run_command(
            "/vercel/sandbox/semgrep/bin/semgrep",
            ["scan", "--config=rules.yml", "--metrics=off", "--disable-version-check",
             "--disable-nosem", "--strict", "--quiet", "--json", "src/search.py"],
            kill_after=60, stdout=output, stderr=errors,
        )
        if result.returncode != 0 or output.overflow or errors.overflow:
            raise InvalidScan("Semgrep failed or exceeded its output limit")
        snapshot = public_snapshot(output.getvalue(), source_digest, rules_digest)
        snapshot["scanned_at"] = datetime.now(timezone.utc).isoformat()
        snapshot["worker_snapshot"] = snapshot_id
        return snapshot
