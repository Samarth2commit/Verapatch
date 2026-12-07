"""Local-only API: honest overview and CSRF-protected sample refresh."""

from pathlib import Path
import secrets
from urllib.parse import urlsplit

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.sample import SampleUnavailable, inspect_sample
from backend.app.store import Store


ROOT = Path(__file__).resolve().parents[2]
ALLOWED_ORIGINS = {"http://localhost:5173", "http://127.0.0.1:5173"}
ALLOWED_HOSTS = {"localhost", "127.0.0.1", "::1"}


def create_app(project_root: Path = ROOT) -> FastAPI:
    root = project_root.resolve(strict=True)
    store = Store(root)
    try:
        store.sync_project(inspect_sample(root))
    except SampleUnavailable:
        pass
    csrf_token = secrets.token_urlsafe(32)
    app = FastAPI(title="VeraPatch local demo", docs_url=None, redoc_url=None)
    app.state.store = store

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
            if origin not in ALLOWED_ORIGINS or not secrets.compare_digest(supplied, csrf_token):
                return JSONResponse({"detail": "A valid local session is required."}, status_code=403)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        return response

    app.add_middleware(
        CORSMiddleware,
        allow_origins=sorted(ALLOWED_ORIGINS),
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "X-CSRF-Token"],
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
            "message": "No scan has been started from this API yet.",
        }

    @app.post("/api/project/refresh")
    def refresh_project():
        try:
            project = inspect_sample(root)
        except SampleUnavailable as exc:
            return JSONResponse({"detail": str(exc)}, status_code=409)
        store.sync_project(project)
        return {"project": project}

    return app


app = create_app()
