"""Narrow offline runner for the controlled sample; no host code execution."""

import hashlib
import json
import os
from pathlib import Path
import re
import selectors
import shutil
import subprocess
import tempfile
import time
import uuid

from demo.setup_sample import REFERENCE_ROOT, _git, _reference_digest


def _unavailable(kind: str, reason: str, sha: str) -> dict:
    return {"kind": kind, "status": "UNAVAILABLE", "origin": None, "reason": reason, "candidate_sha": sha}


def _execute(command: list[str], container_name: str, timeout: int = 60) -> tuple[int | None, str, str | None]:
    """Bound wall time and output; remove a named container if the client stops."""
    try:
        process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    except OSError:
        return None, "", "Docker could not be started."
    output = bytearray()
    failure = None
    deadline = time.monotonic() + timeout
    selector = selectors.DefaultSelector()
    assert process.stdout is not None
    selector.register(process.stdout, selectors.EVENT_READ)
    try:
        while True:
            if time.monotonic() >= deadline:
                failure = "The check timed out."
                break
            events = selector.select(min(0.5, max(0, deadline - time.monotonic())))
            if events:
                chunk = os.read(process.stdout.fileno(), 4096)
                if not chunk:
                    break
                output.extend(chunk)
                if len(output) > 65_536:
                    failure = "The check exceeded its output limit."
                    break
            elif process.poll() is not None:
                break
        if failure:
            process.kill()
        process.wait(timeout=5)
    except (OSError, subprocess.TimeoutExpired):
        failure = "The check could not be completed."
        process.kill()
        process.wait()
    finally:
        selector.close()
        process.stdout.close()
        if failure:
            try:
                subprocess.run(["docker", "rm", "-f", container_name], capture_output=True, timeout=10, check=False)
            except (OSError, subprocess.TimeoutExpired):
                pass
    return process.returncode, output.decode("utf-8", errors="replace")[-8_000:], failure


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
    for kind in ("build", "tests"):
        try:
            subprocess.run(["docker", "rm", "-f", _container_name(run_id, kind)], capture_output=True, timeout=5, check=False)
        except (OSError, ValueError, subprocess.TimeoutExpired):
            pass


def validate(root: Path, build: dict, run_id: str | None = None, *, execute=_execute) -> list[dict]:
    """Run only trusted build/regression commands; scans stay unavailable."""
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
            (source / "src").mkdir(mode=0o755)
            for name in ("src/search.py", "requirements.txt"):
                original = candidate / name
                if original.is_symlink() or original.parent.is_symlink() or not original.is_file() or original.stat().st_size > 16_384:
                    raise ValueError("Candidate input is unsafe or too large.")
                shutil.copyfile(original, source / name)
                (source / name).chmod(0o644)
                if hashlib.sha256(original.read_bytes()).digest() != hashlib.sha256((source / name).read_bytes()).digest():
                    raise ValueError("Candidate snapshot does not match its source.")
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
                    complete = all(text in output for text in ("test_normal_lookup", "test_sql_injection_returns_no_rows", "Ran 2 tests"))
                    status = "PASS" if code == 0 and complete and "OK" in output else "FAIL" if code != 0 and complete and "FAILED" in output else "INCONCLUSIVE"
                    checks[index] = {"kind": kind, "status": status, "origin": "live", "reason": "Trusted regression suite executed in the restricted container.", "candidate_sha": sha, "image": image, "test_count": 2 if complete else None, "output": output}
                else:
                    status = "PASS" if code == 0 else "FAIL" if "SyntaxError" in output else "INCONCLUSIVE"
                    checks[index] = {"kind": kind, "status": status, "origin": "live", "reason": "Syntax check executed in the restricted container.", "candidate_sha": sha, "image": image, "output": output}
            _identity(root, candidate, build)
    except (OSError, ValueError, KeyError, json.JSONDecodeError, subprocess.SubprocessError):
        return [
            {"kind": kind, "status": "INCONCLUSIVE", "origin": None, "reason": "Candidate or trusted reference identity could not be verified.", "candidate_sha": sha}
            for kind in ("build", "tests")
        ] + checks[2:]
    return checks
