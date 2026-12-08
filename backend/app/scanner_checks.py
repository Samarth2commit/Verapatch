"""Offline candidate rescans using administrator-reviewed, immutable images."""
import hashlib
import json
import os
import re

from .scanners import InvalidReport, parse_semgrep, parse_trivy


def run_scanner_report(kind, sha, source, reference, name, execute, container_command):
    image = os.environ.get(f"VERAPATCH_{kind.upper()}_IMAGE", "")
    result = {"kind": kind, "candidate_sha": sha, "status": "UNAVAILABLE", "origin": None,
              "reason": "Pinned offline scanner image is not configured."}
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
        return result, None, []
    # Reuse the runner's isolation boundary, replacing only its trusted command.
    command = container_command(image, name, source, reference, "build")
    command = command[:command.index(image) + 1]
    command += ["timeout", "--signal=TERM", "--kill-after=3s", "90s"]
    if kind == "semgrep":
        command += ["semgrep", "scan", "--config=/opt/verapatch/rules.yml", "--no-rewrite-rule-ids",
                    "--metrics=off", "--disable-version-check", "--disable-nosem", "--strict", "--quiet",
                    "--json", "src/search.py"]
    else:
        command += ["trivy", "filesystem", "--cache-dir=/opt/verapatch/trivy", "--cache-backend=memory",
                    "--offline-scan", "--skip-db-update", "--skip-java-db-update", "--scanners=vuln",
                    "--list-all-pkgs", "--format=json", "--quiet", "."]
    code, output, failure = execute(command, name)
    result["image"] = image
    if failure or code in (None, 125, 126, 127):
        result["reason"] = failure or "Scanner image or executable is unavailable."
        return result, None, []
    if code == 124:
        return {**result, "status": "TIMED_OUT", "origin": "live", "reason": "Scanner reached its time limit."}, None, []
    if code != 0:
        result["reason"] = "Scanner failed; verify pinned rules/database and image configuration."
        return result, None, []
    try:
        report = json.loads(output)
        if kind == "semgrep":
            findings = parse_semgrep(report)
            if report.get("paths", {}).get("scanned") != ["src/search.py"]:
                raise InvalidReport("Source coverage missing")
        else:
            # No Results is not evidence of a clean dependency scan. Require the
            # expected manifest and package inventory, even with no advisories.
            results = report.get("Results")
            if not isinstance(results, list) or len(results) != 1:
                raise InvalidReport("Manifest coverage missing")
            entry = results[0]
            if entry.get("Target") != "requirements.txt" or entry.get("Type") != "pip" or not entry.get("Packages"):
                raise InvalidReport("Package coverage missing")
            entry.setdefault("Vulnerabilities", [])
            if entry["Vulnerabilities"] is None:
                entry["Vulnerabilities"] = []
            findings = parse_trivy(report)
    except (ValueError, TypeError, AttributeError, KeyError):
        return {**result, "status": "INCONCLUSIVE", "origin": "live", "reason": "Scanner report is invalid or lacks required coverage."}, None, []
    return {**result, "status": "FAIL" if findings else "PASS", "origin": "live",
            "reason": "Offline rescan found remaining findings." if findings else "Offline rescan completed with required coverage and no findings.",
            "finding_count": len(findings), "report_sha256": hashlib.sha256(output.encode()).hexdigest()}, report, findings


def scanner_check(kind, sha, source, reference, name, execute, container_command):
    result, _, _ = run_scanner_report(kind, sha, source, reference, name, execute, container_command)
    return result
