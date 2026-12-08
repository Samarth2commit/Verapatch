"""Isolated hosted API skeleton. No local routes or live workers are mounted."""

from dataclasses import dataclass
import inspect
import re
from typing import Callable
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from pydantic import ValidationError

from backend.app.hosted_auth import (
    IdentityUnavailable,
    InvalidIdentity,
    SupabaseIdentityVerifier,
    parse_bearer,
)
from backend.app.public_view import PublicSnapshot
from backend.app.public_store import PublicStoreUnavailable, SupabasePublicStore
from backend.app.operator_allowlist import AllowlistUnavailable, SupabaseOperatorAllowlist
from backend.app.hosted_scan_store import ScanStore, ScanStoreUnavailable
from backend.app.hosted_semgrep import InvalidScan
from backend.app.github_scan import github_repo, run_github_scan


@dataclass(frozen=True)
class HostedSettings:
    public_origin: str
    supabase_url: str | None = None
    supabase_publishable_key: str | None = None
    supabase_secret_key: str | None = None
    scanner_snapshot: str | None = None

    def __post_init__(self):
        parsed = urlsplit(self.public_origin)
        try:
            _ = parsed.port
        except ValueError as exc:
            raise ValueError("invalid public origin") from exc
        if (
            not parsed.hostname or parsed.username or parsed.password or parsed.path
            or parsed.query or parsed.fragment
            or not (parsed.scheme == "https" or (
                parsed.scheme == "http" and parsed.hostname in {"127.0.0.1", "localhost"}
            ))
            or "*" in parsed.hostname
        ):
            raise ValueError("public origin must be an exact HTTPS origin or local development origin")


def create_hosted_app(
    settings: HostedSettings,
    *,
    identity_verifier=None,
    operator_allowlist=None,
    public_snapshot: Callable[[], object | None] | None = None,
    scan_store=None,
    scanner=None,
) -> FastAPI:
    """Create the hosted boundary without mounting the local API or Docker runner.

    Run actions intentionally stay unavailable until durable storage, real
    workers, budgets and independently reviewed authorization are connected.
    """
    verifier = identity_verifier or SupabaseIdentityVerifier(
        settings.supabase_url, settings.supabase_publishable_key
    )
    allowlist = operator_allowlist or SupabaseOperatorAllowlist(settings.supabase_url, settings.supabase_secret_key)
    store = SupabasePublicStore(settings.supabase_url, settings.supabase_secret_key)
    scans = scan_store or ScanStore(settings.supabase_url, settings.supabase_secret_key)
    scanner = scanner or run_github_scan
    app = FastAPI(title="VeraPatch public demo", docs_url=None, redoc_url=None, openapi_url=None)

    def denied(message: str, status: int) -> JSONResponse:
        return JSONResponse(
            {"detail": message}, status_code=status,
            headers={"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"},
        )

    async def approved_subject(request: Request) -> str:
        token = parse_bearer(request.headers.get("authorization"))
        subject = await verifier.subject(token)
        if not await allowlist.is_approved(subject):
            raise PermissionError()
        return subject

    @app.middleware("http")
    async def guard_hosted_requests(request: Request, call_next):
        if request.method not in {"GET", "HEAD", "OPTIONS"}:
            if request.headers.get("origin") != settings.public_origin:
                return denied("Origin not allowed.", 403)
            try:
                request.state.operator_subject = await approved_subject(request)
            except InvalidIdentity:
                return denied("Valid operator sign-in required.", 401)
            except PermissionError:
                return denied("Operator is not approved.", 403)
            except IdentityUnavailable:
                return denied("Sign-in service is unavailable.", 503)
            except AllowlistUnavailable:
                return denied("Operator access is unavailable.", 503)
            key = request.headers.get("idempotency-key", "")
            if not re.fullmatch(r"[A-Za-z0-9._:-]{8,128}", key):
                return denied("A valid idempotency key is required.", 400)
            try:
                if not await allowlist.consume_quota(request.state.operator_subject):
                    return denied("Operator request limit reached.", 429)
            except AllowlistUnavailable:
                return denied("Operator request limits are unavailable.", 503)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Content-Type-Options"] = "nosniff"
        return response

    @app.get("/api/public/demo")
    async def get_public_demo():
        try:
            snapshot = public_snapshot() if public_snapshot else store.read()
            if inspect.isawaitable(snapshot):
                snapshot = await snapshot
            if snapshot is None:
                raise ValueError("no publishable evidence")
            return PublicSnapshot.model_validate(snapshot).model_dump()
        except (ValueError, TypeError, ValidationError, PublicStoreUnavailable):
            return JSONResponse({"detail": "Public sample results are unavailable."}, status_code=503)

    @app.get("/api/public/auth-config")
    async def auth_config():
        if not settings.supabase_url or not settings.supabase_publishable_key:
            return denied("Operator sign-in is unavailable.", 503)
        return {"url": settings.supabase_url, "key": settings.supabase_publishable_key}

    @app.get("/api/operator/session")
    async def get_operator_session(request: Request):
        try:
            await approved_subject(request)
        except InvalidIdentity:
            return JSONResponse({"detail": "Valid operator sign-in required."}, status_code=401)
        except PermissionError:
            return JSONResponse({"detail": "Operator is not approved."}, status_code=403)
        except IdentityUnavailable:
            return JSONResponse({"detail": "Sign-in service is unavailable."}, status_code=503)
        except AllowlistUnavailable:
            return JSONResponse({"detail": "Operator access is unavailable."}, status_code=503)
        return {"approved": True, "runs_enabled": bool(settings.scanner_snapshot)}

    @app.post("/api/operator/runs")
    async def run_scan(request: Request):
        if not settings.scanner_snapshot:
            return denied("Online scanning is not configured.", 503)
        try:
            body = await request.body()
            if len(body) > 1024:
                return denied("Request is too large.", 413)
            import json
            data = json.loads(body)
            repo = github_repo(data.get("repo_url") if isinstance(data, dict) else None)
        except (InvalidScan, ValueError, UnicodeError) as exc:
            return denied(str(exc) if isinstance(exc, InvalidScan) else "Invalid request.", 400)
        try:
            subject = request.state.operator_subject
            import hashlib
            key = hashlib.sha256((request.headers["idempotency-key"] + ":" + "/".join(repo).lower()).encode()).hexdigest()
            job = await scans.begin(subject, key)
            if job["status"] == "BUSY":
                return denied("Another scan is running.", 409)
            if not job["created"]:
                return {"id": job["id"], "status": job["status"]}
            try:
                from vercel.headers import HeadersContext
                with HeadersContext(dict(request.headers)).use():
                    snapshot = PublicSnapshot.model_validate(await scanner(settings.scanner_snapshot, repo)).model_dump()
            except InvalidScan as exc:
                await scans.finish(job["id"], subject, None)
                return denied(str(exc), 422)
            except Exception:
                await scans.finish(job["id"], subject, None)
                return denied("Semgrep scan failed; no result was published.", 503)
            await scans.finish(job["id"], subject, snapshot)
            return {"id": job["id"], "status": "COMPLETED"}
        except (ScanStoreUnavailable, KeyError, TypeError):
            return denied("Scan storage is unavailable.", 503)

    @app.post("/api/operator/jobs/{job_id}/proposal")
    @app.post("/api/operator/jobs/{job_id}/validate")
    @app.post("/api/operator/jobs/{job_id}/reviews")
    async def unavailable_action():
        return JSONResponse({"detail": "Online actions are not configured."}, status_code=503)

    # Added last so Host validation runs before authentication or any route.
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=[urlsplit(settings.public_origin).hostname])
    return app
