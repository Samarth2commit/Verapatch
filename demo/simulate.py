"""Run the complete, explicitly replayed local demo against the running API.

Run ``python -m demo.simulate`` from the project root after starting the API.
Only the controlled sample is used. No candidate code runs on the host, no
provider PR is created, and no human review is recorded.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
import uuid


API = "http://127.0.0.1:8000/api"
ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / ".demo/full-simulation.json"


def _now() -> str:
    return datetime.now(timezone(timedelta(hours=5, minutes=30))).isoformat()


def _save_report(evidence: dict) -> None:
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    temporary = REPORT.with_name(f".{REPORT.name}.{uuid.uuid4().hex}.tmp")
    temporary.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf-8")
    temporary.replace(REPORT)


def request(path: str, body: dict | None = None, *, key: str | None = None,
            token: str | None = None, optional: bool = False) -> dict | None:
    headers = {"Origin": "http://127.0.0.1:5173"}
    data = None
    if token is not None:
        headers.update({"X-CSRF-Token": token, "Idempotency-Key": key or str(uuid.uuid4()),
                        "Content-Type": "application/json"})
        data = json.dumps(body or {}).encode("utf-8")
    try:
        # Four bounded checks can run in sequence; ordinary reads should fail
        # promptly when the local API is absent.
        timeout = 300 if path.endswith("/actions/validate") else 30
        with urlopen(Request(API + path, data=data, headers=headers), timeout=timeout) as response:
            return json.load(response)
    except HTTPError as exc:
        if optional and exc.code == 404:
            return None
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"{path}: HTTP {exc.code}: {detail}") from exc


def run() -> dict:
    evidence = {
        "mode": "replay_simulation",
        "run_id": str(uuid.uuid4()),
        "started_at": _now(),
        "status": "running",
        "completed": False,
        "notice": "Scanner reports and patch are synthetic replay. Validation statuses are actual API results. PR is a local preview.",
        "stages": [],
    }
    # Replace an older success before the first network operation, including
    # when the API is unavailable or the sample no longer exists.
    _save_report(evidence)
    try:
        return _run(evidence)
    except (RuntimeError, URLError, OSError, KeyError, TypeError, ValueError, StopIteration) as exc:
        evidence.update({"status": "failed", "ended_at": _now(), "error": str(exc)})
        _save_report(evidence)
        raise


def _run(evidence: dict) -> dict:
    def stage(name: str, result: dict) -> None:
        evidence["stages"].append({"stage": name, **result})
        _save_report(evidence)
        print(f"{len(evidence['stages'])}. {name}", flush=True)

    overview = request("/overview")
    project = overview["project"]
    if not project or project["id"] != "controlled-sample":
        raise RuntimeError("Prepare the controlled sample before starting the simulation.")
    token = request("/session")["csrf_token"]
    stage("Repository selected", {"project": project, "source": "Bundled local sample; no GitHub import"})

    scan = request("/projects/controlled-sample/scans", {"mode": "replay", "scanners": ["semgrep", "trivy"]}, token=token)
    if scan["origin"] != "replay":
        raise RuntimeError("Expected explicitly synthetic scan reports.")
    stage("Synthetic scanner reports loaded", {"scan": scan})
    findings = request("/findings")["findings"]
    selected = next((f for f in findings if f["origin"] == "replay" and
                     f["rule_id"] == "demo.synthetic.python.sql-injection"), None)
    if not selected:
        raise RuntimeError("The synthetic SQL injection finding is unavailable.")
    stage("Findings inspected", {"findings": findings, "selected_finding_id": selected["id"],
                                 "dependency_notice": "The no-fix dependency example is fictional and requires human investigation; no upgrade is invented."})

    result = request(f"/findings/{selected['id']}/jobs", token=token, key=f"job-{selected['id']}")
    job_path = f"/jobs/{result['job_id']}"
    job = request(job_path)
    stage("Bounded source context prepared", {"job_id": job["id"], "context": job["context"]})
    if job["candidate"] is None or job["candidate"]["origin"] != "replay":
        job = request(job_path + "/actions/generate", {
            "mode": "replay", "expected_version": job["version"], "context_digest": job["context"]["digest"],
        }, token=token, key=f"proposal-{job['id']}-{job['version']}-replay")
    candidate = job["candidate"]
    if candidate["origin"] != "replay":
        raise RuntimeError("The proposal is not a replay.")
    stage("Replayed SQL patch inspected", {"proposal": candidate})

    build = request(job_path + "/candidate", optional=True)
    if build is None:
        build = request(job_path + "/actions/prepare-candidate", {
            "expected_version": job["version"], "candidate_id": candidate["id"], "diff_digest": candidate["diff_sha256"],
        }, token=token, key=f"candidate-{job['id']}-{job['version']}-{candidate['diff_sha256']}")
    stage("Disposable candidate commit prepared", {"candidate": build})

    requested_validation = request(job_path + "/actions/validate", {
        "expected_version": job["version"], "diff_digest": candidate["diff_sha256"], "candidate_sha": build["candidate_sha"],
    }, token=token)
    validation = request(job_path + "/validation")
    if (validation["id"] != requested_validation["id"] or
            validation["candidate_sha"] != build["candidate_sha"] or
            validation["diff_digest"] != candidate["diff_sha256"]):
        raise RuntimeError("Validation is not bound to the selected candidate.")
    stage("Validation and test results recorded", {"validation": validation})
    for check in validation["checks"]:
        print(f"   {check['kind']}: {check['status']} - {check['reason']}", flush=True)

    request(job_path + "/pr-preview", {"expected_version": job["version"], "diff_digest": candidate["diff_sha256"]},
            token=token, key=f"preview-{job['id']}-{job['version']}-{candidate['diff_sha256']}")
    preview = request(job_path + "/pr-preview")
    if (preview["diff_sha256"] != candidate["diff_sha256"] or
            preview["candidate_sha"] != build["candidate_sha"]):
        raise RuntimeError("PR preview is not bound to the selected candidate.")
    eligibility = request(job_path + "/pr-eligibility")
    if eligibility["eligible"] or "REAL_PR_DISABLED" not in eligibility["blockers"]:
        raise RuntimeError("Unexpected provider PR eligibility; simulation stopped.")
    stage("Local PR preview opened; human review pending", {"preview": preview, "provider_gate": eligibility})
    evidence["completed_at"] = _now()
    evidence["status"] = "completed"
    evidence["completed"] = True
    _save_report(evidence)
    print(f"Simulation complete. Evidence: {REPORT}", flush=True)
    return evidence


if __name__ == "__main__":
    try:
        run()
    except (RuntimeError, URLError, OSError, KeyError, TypeError, ValueError, StopIteration) as exc:
        print(f"Simulation could not finish: {exc}", file=sys.stderr)
        sys.exit(1)
