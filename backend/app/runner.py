"""Narrow offline runner for the controlled sample; no host code execution."""

import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import threading
import time
import uuid

from demo.setup_sample import REFERENCE_ROOT, _git, _reference_digest
from .scanner_checks import run_scanner_report, scanner_check


class ScannerExecutionError(Exception):
    def __init__(self, message: str, status_code: int = 503):
        super().__init__(message)
        self.status_code = status_code


def _unavailable(kind: str, reason: str, sha: str) -> dict:
    return {"kind": kind, "status": "UNAVAILABLE", "origin": None, "reason": reason, "candidate_sha": sha}


def _run_windows_container(command: list[str], container_name: str, timeout: int, *, full_output: bool) -> tuple[int | None, str, str | None]:
    """Run a docker run command via create+cp+start+wait+logs on Windows to avoid bind-mount and attach-EOF hangs."""
    mounts: list[tuple[str, str]] = []
    create_cmd = ["docker", "create"]
    i = 2
    while i < len(command):
        arg = command[i]
        if arg in ("--read-only", "--rm"):
            i += 1
            continue
        if arg == "--mount" and i + 1 < len(command):
            spec = dict(part.split("=", 1) for part in command[i + 1].split(",") if "=" in part)
            if spec.get("type") == "bind" and "src" in spec and "dst" in spec:
                mounts.append((spec["src"], spec["dst"]))
                i += 2
                continue
        create_cmd.append(arg)
        i += 1
    if not mounts:
        return None, "", "Container or pinned image is unavailable."
    cid = None
    try:
        created = subprocess.run(create_cmd, capture_output=True, text=True, timeout=15, check=False)
        if created.returncode != 0 or not created.stdout.strip():
            return None, "", "Container or pinned image is unavailable."
        cid = created.stdout.strip().splitlines()[-1]
        for src, dst in mounts:
            copied = subprocess.run(["docker", "cp", src + os.sep + ".", f"{cid}:{dst}"], capture_output=True, text=True, timeout=15, check=False)
            if copied.returncode != 0:
                return None, "", "Container or pinned image is unavailable."
        started = subprocess.run(["docker", "start", cid], capture_output=True, text=True, timeout=15, check=False)
        if started.returncode != 0:
            return None, "", "Container or pinned image is unavailable."
        waited = subprocess.run(["docker", "wait", cid], capture_output=True, text=True, timeout=timeout, check=False)
        if waited.returncode != 0 or not waited.stdout.strip():
            return None, "", "The check could not be completed."
        exit_code = int(waited.stdout.strip().splitlines()[-1])
        logged = subprocess.run(["docker", "logs", cid], capture_output=True, timeout=15, check=False)
        raw = logged.stdout + logged.stderr
        if len(raw) > 65_536:
            return exit_code, raw[:65_536].decode("utf-8", errors="replace"), "The check exceeded its output limit."
        text = raw.decode("utf-8", errors="replace")
        return exit_code, text[0 if full_output else -8_000:], None
    except subprocess.TimeoutExpired:
        return None, "", "The check timed out."
    except (OSError, ValueError):
        return None, "", "Docker could not be started."
    finally:
        if cid:
            try:
                subprocess.run(["docker", "rm", "-f", cid], capture_output=True, timeout=10, check=False)
            except (OSError, subprocess.TimeoutExpired):
                pass
        try:
            subprocess.run(["docker", "rm", "-f", container_name], capture_output=True, timeout=10, check=False)
        except (OSError, subprocess.TimeoutExpired):
            pass


def _execute(command: list[str], container_name: str, timeout: int = 100, *, full_output: bool = False) -> tuple[int | None, str, str | None]:
    """Bound wall time and output; remove a named container if the client stops."""
    if os.name == "nt" and command[:2] == ["docker", "run"]:
        return _run_windows_container(command, container_name, timeout, full_output=full_output)
    try:
        process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, bufsize=0)
    except OSError:
        return None, "", "Docker could not be started."
    output = bytearray()
    failure = None
    deadline = time.monotonic() + timeout
    assert process.stdout is not None
    finished = threading.Event()
    stopping = threading.Event()
    read_failure = []

    def read_output() -> None:
        # Windows selectors cannot watch anonymous subprocess pipes. A dedicated
        # reader blocks in the OS instead, retaining at most the output budget.
        try:
            while not stopping.is_set():
                chunk = os.read(process.stdout.fileno(), 4096)
                if not chunk or stopping.is_set():
                    break
                remaining = 65_536 - len(output)
                output.extend(chunk[:remaining])
                if len(chunk) > remaining:
                    read_failure.append("The check exceeded its output limit.")
                    break
        except (OSError, ValueError):
            if not stopping.is_set():
                read_failure.append("The check output could not be read.")
        finally:
            finished.set()

    reader = threading.Thread(target=read_output, name="verapatch-output-reader", daemon=True)
    try:
        reader.start()
        if not finished.wait(max(0, deadline - time.monotonic())):
            failure = "The check timed out."
        elif read_failure:
            failure = read_failure[0]
        else:
            # EOF alone does not prove the child exited: it can close stdout
            # and keep running, so waiting for exit uses the same deadline.
            process.wait(timeout=max(0, deadline - time.monotonic()))
    except subprocess.TimeoutExpired:
        failure = "The check timed out."
    except OSError:
        failure = "The check could not be completed."
    finally:
        stopping.set()
        interrupted = process.poll() is None
        if interrupted:
            try:
                process.kill()
                process.wait(timeout=5)
            except (OSError, subprocess.TimeoutExpired):
                failure = failure or "The check could not be stopped."
        if failure or interrupted:
            try:
                subprocess.run(["docker", "rm", "-f", container_name], capture_output=True, timeout=10, check=False)
            except (OSError, subprocess.TimeoutExpired):
                pass
        # Use an unbuffered pipe so closing it never waits for a buffered-read
        # lock. A bounded join also covers an inherited pipe held by a child.
        process.stdout.close()
        if reader.ident is not None:
            reader.join(timeout=1)
    return process.returncode, output.decode("utf-8", errors="replace")[0 if full_output else -8_000:], failure


def _candidate_path(root: Path, build: dict) -> Path:
    parent = root / ".demo/candidates"
    relative = Path(build["relative_directory"])
    if relative.is_absolute() or ".." in relative.parts or parent.is_symlink():
        raise ValueError("Candidate path is invalid.")
    path = root / relative
    if path.is_symlink() or not path.is_dir() or path.parent.resolve() != parent.resolve():
        raise ValueError("Candidate copy is unavailable.")
    return path


def _identity(root: Path, candidate: Path, build: dict) -> None:
    if (candidate / ".git").is_symlink() or not (candidate / ".git").is_dir():
        raise ValueError("Candidate Git data is unavailable.")
    if _git(candidate, "rev-parse", "HEAD") != build["candidate_sha"] or _git(candidate, "rev-parse", "HEAD^{tree}") != build["tree_sha"]:
        raise ValueError("Candidate revision changed.")
    if _git(candidate, "status", "--porcelain", "--untracked-files=normal"):
        raise ValueError("Candidate copy has uncommitted changes.")
    metadata = json.loads((root / ".demo/sample.json").read_text(encoding="utf-8"))
    if metadata.get("reference_tests_sha256") != _reference_digest():
        raise ValueError("Trusted reference tests changed since sample setup.")


def candidate_current(root: Path, build: dict) -> bool:
    try:
        _identity(root, _candidate_path(root, build), build)
        return True
    except (OSError, ValueError, KeyError, json.JSONDecodeError, subprocess.SubprocessError):
        return False


def _container_command(image: str, name: str, source: Path, reference: Path, kind: str) -> list[str]:
    base = [
        "docker", "run", "--rm", "--pull=never", "--name", name, "--label=verapatch.demo=true", "--network=none",
        "--read-only", "--cap-drop=ALL", "--security-opt=no-new-privileges", "--pids-limit=64",
        "--memory=512m", "--cpus=1", "--user=65534:65534", "--tmpfs=/tmp:rw,nosuid,nodev,noexec,size=16m",
        "--mount", f"type=bind,src={source},dst=/workspace,readonly",
        "--mount", f"type=bind,src={reference},dst=/reference,readonly",
        "--workdir=/workspace", "--env=VERAPATCH_ISOLATED_RUNNER=1", "--env=VERAPATCH_SAMPLE_PATH=/workspace",
        image, "timeout", "--signal=TERM", "--kill-after=3s", "55s", "python", "-I", "-B",
    ]
    if kind == "build":
        return base + ["-c", 'import ast,pathlib; ast.parse(pathlib.Path("/workspace/src/search.py").read_text())']
    return base + ["-m", "unittest", "discover", "-s", "/reference", "-p", "test_search.py", "-v"]


def _container_name(run_id: str, kind: str) -> str:
    return "verapatch-demo-" + uuid.UUID(run_id).hex + "-" + kind


def cleanup_interrupted(run_id: str) -> None:
    """Remove only containers named for one interrupted demo run."""
    for kind in ("build", "tests", "semgrep", "trivy"):
        try:
            subprocess.run(["docker", "rm", "-f", _container_name(run_id, kind)], capture_output=True, timeout=5, check=False)
        except (OSError, ValueError, subprocess.TimeoutExpired):
            pass


def _stage_sample_files(source_repo: Path, dest_source: Path) -> None:
    (dest_source / "src").mkdir(mode=0o755)
    for name in ("src/search.py", "requirements.txt"):
        original = source_repo / name
        if original.is_symlink() or original.parent.is_symlink() or not original.is_file() or original.stat().st_size > 16_384:
            raise ValueError("Candidate input is unsafe or too large.")
        shutil.copyfile(original, dest_source / name)
        (dest_source / name).chmod(0o644)
        if hashlib.sha256(original.read_bytes()).digest() != hashlib.sha256((dest_source / name).read_bytes()).digest():
            raise ValueError("Candidate snapshot does not match its source.")


def scan_sample(root: Path, base_sha: str, scanners: list[str], run_id: str | None = None, *, execute=_execute) -> list[tuple[str, dict, list[dict]]]:
    """Run pinned offline Semgrep/Trivy containers on the controlled sample."""
    for kind in scanners:
        image = os.environ.get(f"VERAPATCH_{kind.upper()}_IMAGE", "")
        if not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
            raise ScannerExecutionError(f"Pinned offline {kind} image (VERAPATCH_{kind.upper()}_IMAGE) is not configured.", 503)
    if execute is _execute and not shutil.which("docker"):
        raise ScannerExecutionError("Docker is unavailable for live offline scanning.", 503)
    sample_repo = root / ".demo/sample_repo"
    if sample_repo.is_symlink() or not sample_repo.is_dir():
        raise ScannerExecutionError("Controlled sample repository is unavailable.", 409)
    run_id = run_id or str(uuid.uuid4())
    scanner_execute = (lambda command, name: _execute(command, name, full_output=True)) if execute is _execute else execute
    results: list[tuple[str, dict, list[dict]]] = []
    with tempfile.TemporaryDirectory(prefix="scan-input-", dir=root / ".demo") as temp:
        staging = Path(temp)
        staging.chmod(0o755)
        source = staging / "sample"
        source.mkdir(mode=0o755)
        reference = staging / "reference"
        reference.mkdir(mode=0o755)
        _stage_sample_files(sample_repo, source)
        for kind in scanners:
            check, report, findings = run_scanner_report(
                kind, base_sha, source, reference, _container_name(run_id, kind), scanner_execute, _container_command,
            )
            if check["status"] == "UNAVAILABLE":
                raise ScannerExecutionError(check["reason"], 503)
            if check["status"] in ("TIMED_OUT", "INCONCLUSIVE") or report is None:
                raise ScannerExecutionError(check["reason"], 502)
            results.append((kind, report, findings))
    return results


def validate(root: Path, build: dict, run_id: str | None = None, *, execute=_execute) -> list[dict]:
    """Run trusted checks and configured offline rescans in restricted containers."""
    sha = build["candidate_sha"]
    image = os.environ.get("VERAPATCH_RUNNER_IMAGE", "")
    checks = [_unavailable(kind, "Restricted runner image is not configured.", sha) for kind in ("build", "tests")]
    checks += [_unavailable(kind, "Pinned offline scanner assets are not configured.", sha) for kind in ("semgrep", "trivy")]
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", image):
        return checks
    if not shutil.which("docker"):
        return [_unavailable(kind, "Docker is unavailable.", sha) for kind in ("build", "tests")] + checks[2:]
    try:
        candidate = _candidate_path(root, build)
        _identity(root, candidate, build)
        with tempfile.TemporaryDirectory(prefix="validation-input-", dir=root / ".demo") as temp:
            staging = Path(temp)
            staging.chmod(0o755)
            source = staging / "sample"
            source.mkdir(mode=0o755)
            reference = staging / "reference"
            reference.mkdir(mode=0o755)
            test_files = sorted(REFERENCE_ROOT.glob("test_*.py"))
            if len(test_files) != 1 or test_files[0].name != "test_search.py" or test_files[0].is_symlink():
                raise ValueError("The trusted test suite is incomplete or unexpected.")
            shutil.copyfile(test_files[0], reference / "test_search.py")
            (reference / "test_search.py").chmod(0o644)
            if hashlib.sha256(test_files[0].read_bytes()).digest() != hashlib.sha256((reference / "test_search.py").read_bytes()).digest():
                raise ValueError("Trusted reference snapshot changed.")
            _stage_sample_files(candidate, source)
            run_id = run_id or str(uuid.uuid4())
            for index, kind in enumerate(("build", "tests")):
                name = _container_name(run_id, kind)
                command = _container_command(image, name, source, reference, kind)
                code, output, failure = execute(command, name)
                if failure:
                    checks[index] = _unavailable(kind, failure, sha)
                elif code in (125, 126, 127) or code is None:
                    checks[index] = _unavailable(kind, "Container or pinned image is unavailable.", sha)
                elif code == 124:
                    checks[index] = {"kind": kind, "status": "TIMED_OUT", "origin": "live", "reason": "The restricted check reached its time limit.", "candidate_sha": sha, "image": image}
                elif kind == "tests":
                    complete = all(text in output for text in ("test_normal_lookup", "test_missing_name_returns_no_rows", "test_sql_injection_returns_no_rows", "Ran 3 tests"))
                    status = "PASS" if code == 0 and complete and "OK" in output else "FAIL" if code != 0 and complete and "FAILED" in output else "INCONCLUSIVE"
                    checks[index] = {"kind": kind, "status": status, "origin": "live", "reason": "Trusted regression suite executed in the restricted container.", "candidate_sha": sha, "image": image, "test_count": 3 if complete else None, "output": output}
                else:
                    status = "PASS" if code == 0 else "FAIL" if "SyntaxError" in output else "INCONCLUSIVE"
                    checks[index] = {"kind": kind, "status": status, "origin": "live", "reason": "Syntax check executed in the restricted container.", "candidate_sha": sha, "image": image, "output": output}
            for index, kind in enumerate(("semgrep", "trivy"), start=2):
                scanner_execute = (lambda command, name: _execute(command, name, full_output=True)) if execute is _execute else execute
                checks[index] = scanner_check(kind, sha, source, reference, _container_name(run_id, kind), scanner_execute, _container_command)
            _identity(root, candidate, build)
    except (OSError, ValueError, KeyError, json.JSONDecodeError, subprocess.SubprocessError):
        return [
            {"kind": kind, "status": "INCONCLUSIVE", "origin": None, "reason": "Candidate or trusted reference identity could not be verified.", "candidate_sha": sha}
            for kind in ("build", "tests", "semgrep", "trivy")
        ]
    return checks
