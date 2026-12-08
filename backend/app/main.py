"""Local-only API: honest overview and CSRF-protected sample refresh."""

import hashlib
from contextlib import asynccontextmanager
from pathlib import Path
import secrets
from typing import Literal
from urllib.parse import urlsplit

from fastapi import FastAPI, Header, HTTPException, Request, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import APIKeyHeader
from pydantic import BaseModel, ConfigDict, Field, field_validator

from backend.app.candidates import prepare_candidate
from backend.app.local_model import ModelUnavailable, generate_local
from backend.app.proposals import ProposalBlocked, context_for, replay_proposal
from backend.app.runner import ScannerExecutionError, candidate_current, cleanup_interrupted, scan_sample, validate
from backend.app.sample import SampleUnavailable, inspect_sample
from backend.app.scanners import InvalidReport, load_replay
from backend.app.store import Store
from demo.setup_sample import _remove_owned_tree, prepare_sample


ROOT = Path(__file__).resolve().parents[2]
ALLOWED_ORIGINS = {
    "http://localhost:5173", "http://127.0.0.1:5173",
    "http://localhost:8000", "http://127.0.0.1:8000",
}
ALLOWED_HOSTS = {"localhost", "127.0.0.1", "::1"}


class ScanRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["live", "replay"]
    scanners: list[Literal["semgrep", "trivy"]]

    @field_validator("scanners")
    @classmethod
    def unique_scanners(cls, value):
        if not value or len(value) != len(set(value)):
            raise ValueError("Choose one or both distinct scanners")
        return value


class GenerateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    mode: Literal["local", "replay"]
    expected_version: int
    context_digest: str


class PreviewRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    expected_version: int
    diff_digest: str


class ReviewRequest(PreviewRequest):
    preview_id: str
    decision: Literal["LOCAL_ACKNOWLEDGED", "LOCAL_REJECTED", "LOCAL_CHANGES_REQUESTED"]
    comment: str = Field(default="", max_length=1_000)


class CandidateRequest(PreviewRequest):
    candidate_id: str


class ValidationRequest(PreviewRequest):
    candidate_sha: str


class ResetRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    sample: Literal["legacy", "clean-deps"] = "legacy"


def create_app(project_root: Path = ROOT) -> FastAPI:
    root = project_root.resolve(strict=True)
    store = Store(root)
    try:
        store.sync_project(inspect_sample(root))
    except SampleUnavailable:
        pass
    csrf_token = secrets.token_urlsafe(32)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        for interrupted_id in store.recover_interrupted():
            cleanup_interrupted(interrupted_id)
        yield

    csrf_header = APIKeyHeader(
        name="X-CSRF-Token", auto_error=False,
        description="GET /api/session, then paste csrf_token here. Local mutations also require an allowed Origin.",
    )
    app = FastAPI(
        title="VeraPatch local demo", docs_url="/docs", redoc_url=None,
        lifespan=lifespan, dependencies=[Security(csrf_header)],
    )
    app.state.store = store

    def current_project() -> dict[str, str]:
        try:
            observed = inspect_sample(root)
        except SampleUnavailable as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        if store.project() != observed:
            raise HTTPException(status_code=409, detail="Refresh the sample before continuing.")
        return observed

    @app.middleware("http")
    async def local_request_guard(request: Request, call_next):
        try:
            host = urlsplit("//" + request.headers.get("host", "")).hostname
        except ValueError:
            host = None
        origin = request.headers.get("origin")
        if host not in ALLOWED_HOSTS:
            return JSONResponse({"detail": "Local requests only."}, status_code=400)
        if origin is not None and origin not in ALLOWED_ORIGINS:
            return JSONResponse({"detail": "Origin not allowed."}, status_code=403)
        if request.method not in {"GET", "HEAD", "OPTIONS"}:
            supplied = request.headers.get("x-csrf-token", "")
            if origin not in ALLOWED_ORIGINS or not supplied.isascii() or not secrets.compare_digest(supplied, csrf_token):
                return JSONResponse({"detail": "A valid local session is required."}, status_code=403)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        return response

    app.add_middleware(
        CORSMiddleware,
        allow_origins=sorted(ALLOWED_ORIGINS),
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "X-CSRF-Token", "Idempotency-Key"],
    )

    @app.get("/api/session")
    def session():
        return {"csrf_token": csrf_token}

    @app.get("/api/overview")
    def overview():
        try:
            observed = inspect_sample(root)
        except SampleUnavailable as exc:
            return {"mode": "local_demo", "project": None, "counts": None, "message": str(exc)}
        project = store.project()
        if project != observed:
            return {
                "mode": "local_demo",
                "project": None,
                "counts": None,
                "message": "Sample changed since startup; refresh the project to use it.",
            }
        return {
            "mode": "local_demo",
            "project": project,
            "counts": {"open_findings": store.open_findings(project)},
            "message": "Stored replay examples are synthetic and are not live scanner results.",
        }

    @app.post("/api/project/refresh")
    def refresh_project():
        try:
            project = inspect_sample(root)
        except SampleUnavailable as exc:
            return JSONResponse({"detail": str(exc)}, status_code=409)
        store.sync_project(project)
        return {"project": project}

    @app.post("/api/demo/reset")
    def reset_demo(body: ResetRequest | None = None):
        variant = body.sample if body else "legacy"
        candidates_dir = root / ".demo/candidates"
        if candidates_dir.is_dir() and not candidates_dir.is_symlink():
            for child in list(candidates_dir.iterdir()):
                _remove_owned_tree(child, candidates_dir)
        prepare_sample(root, variant=variant)
        try:
            project = inspect_sample(root)
        except SampleUnavailable as exc:
            return JSONResponse({"detail": str(exc)}, status_code=409)
        store.reset_demo(project)
        return {"status": "reset", "sample": variant, "project": project}

    @app.post("/api/projects/controlled-sample/scans", status_code=202)
    def run_scans(body: ScanRequest, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        project = current_project()
        try:
            if body.mode == "live":
                reports = scan_sample(root, project["base_sha"], body.scanners)
                scan_ids = store.save_live_scans(project, reports, idempotency_key)
                return {"scan_run_ids": scan_ids, "origin": "live", "notice": "Live offline scan completed in isolated containers."}
            reports = [(name, *load_replay(name)) for name in body.scanners]
            scan_ids = store.save_replays(project, reports, idempotency_key)
        except ScannerExecutionError as exc:
            raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc
        except InvalidReport as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {"scan_run_ids": scan_ids, "origin": "replay", "notice": "Synthetic examples, not a live scan."}

    @app.get("/api/scans")
    def scans():
        return {"scans": store.list_scans(current_project())}

    @app.get("/api/scans/{scan_id}")
    def scan_detail(scan_id: str):
        scan = store.scan(scan_id, current_project())
        if not scan:
            raise HTTPException(status_code=404, detail="Scan not found for this sample revision.")
        return scan

    @app.get("/api/findings")
    def findings():
        return {"findings": store.list_findings(current_project())}

    @app.get("/api/findings/{finding_id}")
    def finding_detail(finding_id: str):
        finding = store.finding(finding_id, current_project())
        if not finding:
            raise HTTPException(status_code=404, detail="Finding not found for this sample revision.")
        return finding

    @app.post("/api/findings/{finding_id}/jobs", status_code=202)
    def create_job(finding_id: str, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        project = current_project()
        finding = store.finding(finding_id, project)
        if not finding:
            raise HTTPException(status_code=404, detail="Finding not found for this sample revision.")
        try:
            context = context_for(root, finding)
            job_id = store.create_job(project, finding_id, context, idempotency_key)
        except ProposalBlocked as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        return {"job_id": job_id}

    @app.get("/api/jobs/{job_id}")
    def job_detail(job_id: str):
        job = store.job(job_id, current_project())
        if not job:
            raise HTTPException(status_code=404, detail="Job not found for this sample revision.")
        return job

    @app.post("/api/jobs/{job_id}/actions/generate")
    def generate(job_id: str, body: GenerateRequest, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        project = current_project()
        job = store.job(job_id, project)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found for this sample revision.")
        finding = store.finding(job["finding_id"], project)
        if not finding:
            raise HTTPException(status_code=409, detail="The selected finding is no longer available.")
        origin = "model" if body.mode == "local" else "replay"
        reserved = False
        try:
            context = context_for(root, finding)
            if context["digest"] != body.context_digest or context["digest"] != job["context"]["digest"]:
                raise ProposalBlocked("Context changed; review it again before generating.")
            previous = store.begin_generation(job_id, project, body.expected_version, body.context_digest, origin, idempotency_key)
            if previous:
                return previous
            reserved = True
            proposal = generate_local(root, finding, context) if body.mode == "local" else replay_proposal(context)
            return store.save_proposal(job_id, project, body.expected_version, body.context_digest, proposal, idempotency_key)
        except ProposalBlocked as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        except ModelUnavailable as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        finally:
            if reserved:
                store.cancel_generation(job_id, body.expected_version, body.context_digest, origin, idempotency_key)

    @app.post("/api/jobs/{job_id}/actions/prepare-candidate")
    def create_candidate(job_id: str, body: CandidateRequest, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        job = store.job(job_id, current_project())
        if not job or not job["candidate"]:
            raise HTTPException(status_code=404, detail="No proposal is available for this job.")
        candidate = job["candidate"]
        actual_digest = hashlib.sha256(candidate["unified_diff"].encode()).hexdigest()
        if actual_digest != body.diff_digest:
            raise HTTPException(status_code=409, detail="The proposal digest changed; review it again.")
        reserved = False
        build = None
        try:
            previous = store.begin_candidate(job, body.expected_version, body.candidate_id, body.diff_digest, idempotency_key)
            if previous:
                return previous
            reserved = True
            build = prepare_candidate(root, job["base_sha"], candidate["unified_diff"])
            result = store.finish_candidate(job, body.expected_version, body.candidate_id, body.diff_digest, idempotency_key, build)
            build = None
            return result
        except ProposalBlocked as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        finally:
            try:
                if build:
                    _remove_owned_tree(root / build["relative_directory"], root / ".demo/candidates")
            finally:
                if reserved:
                    store.cancel_candidate(job_id, body.expected_version, body.candidate_id, body.diff_digest, idempotency_key)

    @app.get("/api/jobs/{job_id}/candidate")
    def get_candidate(job_id: str):
        job = store.job(job_id, current_project())
        if not job or not job["candidate"]:
            raise HTTPException(status_code=404, detail="No candidate is available for this job.")
        result = store.candidate_build(job_id, job["candidate"]["diff_sha256"])
        if not result:
            raise HTTPException(status_code=404, detail="The current proposal has not been prepared.")
        return result

    @app.post("/api/jobs/{job_id}/actions/validate")
    def run_validation(job_id: str, body: ValidationRequest, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        job = store.job(job_id, current_project())
        if not job or not job["candidate"]:
            raise HTTPException(status_code=404, detail="No proposal is available for this job.")
        run_id = None
        try:
            previous, build, run_id = store.begin_validation(job, body.expected_version, body.diff_digest, body.candidate_sha, idempotency_key)
            if previous:
                return previous
            checks = validate(root, build, run_id)
            result = store.finish_validation(job, body.expected_version, body.diff_digest, body.candidate_sha, idempotency_key, run_id, checks)
            run_id = None
            return result
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc
        finally:
            if run_id:
                store.interrupt_validation(run_id)

    @app.get("/api/jobs/{job_id}/validation")
    def validation_detail(job_id: str):
        job = store.job(job_id, current_project())
        if not job or not job["candidate"]:
            raise HTTPException(status_code=404, detail="No proposal is available for this job.")
        build = store.candidate_record(job_id, job["candidate"]["diff_sha256"])
        if not build:
            raise HTTPException(status_code=404, detail="No prepared candidate is available.")
        result = store.validation(job_id, job["candidate"]["diff_sha256"], build["candidate_sha"])
        if not result:
            raise HTTPException(status_code=404, detail="No validation has been requested.")
        if result["status"] == "COMPLETED" and not candidate_current(root, build):
            result["checks"] = [{**check, "status": "STALE", "reason": "Candidate or trusted reference identity changed."} for check in result["checks"]]
        return result

    @app.post("/api/jobs/{job_id}/pr-preview")
    def create_preview(job_id: str, body: PreviewRequest, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        project = current_project()
        job = store.job(job_id, project)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found for this sample revision.")
        finding = store.finding(job["finding_id"], project)
        if not finding:
            raise HTTPException(status_code=409, detail="The selected finding is no longer available.")
        try:
            return store.create_preview(job, finding, body.expected_version, body.diff_digest, idempotency_key)
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc

    @app.get("/api/jobs/{job_id}/pr-preview")
    def get_preview(job_id: str):
        job = store.job(job_id, current_project())
        if not job or not job["candidate"]:
            raise HTTPException(status_code=404, detail="No preview is available for this job.")
        preview = store.preview(job_id, job["candidate"]["diff_sha256"])
        if not preview:
            raise HTTPException(status_code=404, detail="No preview is available for this proposal.")
        build = store.candidate_record(job_id, job["candidate"]["diff_sha256"])
        if build and not candidate_current(root, build):
            preview["checks"] = [{**check, "status": "STALE", "reason": "Candidate or trusted reference identity changed."} for check in preview["checks"]]
        return preview

    @app.post("/api/jobs/{job_id}/preview-review")
    def review_preview(job_id: str, body: ReviewRequest, idempotency_key: str = Header(alias="Idempotency-Key")):
        if not idempotency_key.strip() or len(idempotency_key) > 120:
            raise HTTPException(status_code=400, detail="A bounded idempotency key is required.")
        job = store.job(job_id, current_project())
        if not job:
            raise HTTPException(status_code=404, detail="Job not found for this sample revision.")
        try:
            return store.add_review(job, body.preview_id, body.diff_digest, body.expected_version, body.decision, body.comment, idempotency_key)
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc

    @app.get("/api/jobs/{job_id}/pr-eligibility")
    def pr_eligibility(job_id: str):
        job = store.job(job_id, current_project())
        if not job:
            raise HTTPException(status_code=404, detail="Job not found for this sample revision.")
        blockers = ["REAL_PR_DISABLED", "LIVE_BASELINE_UNAVAILABLE"]
        build = store.candidate_record(job_id, job["candidate"]["diff_sha256"]) if job["candidate"] else None
        result = store.validation(job_id, job["candidate"]["diff_sha256"], build["candidate_sha"]) if build else None
        checks = result["checks"] if result and result["status"] == "COMPLETED" else []
        if build and not candidate_current(root, build):
            checks = [{**check, "status": "STALE"} for check in checks]
        for kind in ("build", "tests", "semgrep", "trivy"):
            match = next((check for check in checks if check["kind"] == kind), None)
            if not match or match["status"] != "PASS" or match.get("origin") != "live":
                blockers.append(f"{kind.upper()}_{match['status'] if match else 'UNAVAILABLE'}")
        return {"eligible": False, "blockers": blockers}

    @app.post("/api/jobs/{job_id}/provider-pr")
    def provider_pr_disabled(job_id: str):
        return JSONResponse({"detail": "REAL_PR_DISABLED", "message": "This demo cannot create a provider PR."}, status_code=403)

    return app


app = create_app()
