"""Normalize explicitly synthetic replay reports; never execute a scanner."""

import json
from pathlib import Path, PurePosixPath


FIXTURES = Path(__file__).resolve().parent.parent / "fixtures"
MAX_REPORT_BYTES = 512_000
MAX_FINDINGS = 1_000


class InvalidReport(ValueError):
    pass


def _text(value: object, field: str) -> str:
    if not isinstance(value, str) or not value.strip() or len(value) > 4_000:
        raise InvalidReport(f"Missing or invalid {field}")
    return value


def _path(value: object, allowed: set[str]) -> str:
    path = _text(value, "path")
    pure = PurePosixPath(path)
    if "\\" in path or pure.is_absolute() or ".." in pure.parts or path not in allowed:
        raise InvalidReport("Finding path is outside the allowed sample scope")
    return path


def parse_semgrep(report: object) -> list[dict]:
    if not isinstance(report, dict) or not isinstance(report.get("results"), list):
        raise InvalidReport("Semgrep results are missing")
    if not isinstance(report.get("errors"), list) or report["errors"]:
        raise InvalidReport("Semgrep report is incomplete or contains errors")
    if len(report["results"]) > MAX_FINDINGS:
        raise InvalidReport("Too many Semgrep results")
    findings = []
    for item in report["results"]:
        if not isinstance(item, dict) or not isinstance(item.get("start"), dict) or not isinstance(item.get("extra"), dict):
            raise InvalidReport("Invalid Semgrep finding")
        line = item["start"].get("line")
        if type(line) is not int or line < 1:
            raise InvalidReport("Invalid Semgrep location")
        path = _path(item.get("path"), {"src/search.py"})
        rule = _text(item.get("check_id"), "rule id")
        findings.append({
            "scanner": "semgrep", "rule_id": rule,
            "severity": _text(item["extra"].get("severity"), "severity"),
            "description": _text(item["extra"].get("message"), "message"),
            "location": {"path": path, "start_line": line}, "dependency": None,
        })
    return findings


def parse_trivy(report: object) -> list[dict]:
    if not isinstance(report, dict) or not isinstance(report.get("Results"), list):
        raise InvalidReport("Trivy results are missing")
    findings = []
    for result in report["Results"]:
        if not isinstance(result, dict) or not isinstance(result.get("Vulnerabilities"), list):
            raise InvalidReport("Trivy report has incomplete coverage")
        target = _path(result.get("Target"), {"requirements.txt"})
        for item in result["Vulnerabilities"]:
            if not isinstance(item, dict):
                raise InvalidReport("Invalid Trivy finding")
            advisory = _text(item.get("VulnerabilityID"), "advisory id")
            package = _text(item.get("PkgName"), "package")
            version = _text(item.get("InstalledVersion"), "installed version")
            fixed = item.get("FixedVersion")
            if fixed is not None and (not isinstance(fixed, str) or len(fixed) > 400):
                raise InvalidReport("Invalid fixed version")
            findings.append({
                "scanner": "trivy", "rule_id": advisory,
                "severity": _text(item.get("Severity"), "severity"),
                "description": _text(item.get("Title"), "title"),
                "location": {"path": target, "start_line": None},
                "dependency": {"package": package, "installed_version": version, "fixed_version": fixed or None},
            })
            if len(findings) > MAX_FINDINGS:
                raise InvalidReport("Too many Trivy findings")
    return findings


def load_replay(scanner: str) -> tuple[dict, list[dict]]:
    if scanner not in {"semgrep", "trivy"}:
        raise InvalidReport("Unsupported scanner")
    path = FIXTURES / f"{scanner}-replay.json"
    if path.is_symlink() or not path.is_file() or path.stat().st_size > MAX_REPORT_BYTES:
        raise InvalidReport("Replay fixture is missing or too large")
    try:
        report = json.loads(path.read_text(encoding="utf-8"))
    except (UnicodeError, OSError, json.JSONDecodeError) as exc:
        raise InvalidReport("Replay fixture cannot be parsed") from exc
    parsed = parse_semgrep(report) if scanner == "semgrep" else parse_trivy(report)
    return report, parsed
