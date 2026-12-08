"""Application factory for a future hosted deployment; no secrets are stored here."""

import os
from pathlib import Path

from fastapi.staticfiles import StaticFiles

from backend.app.hosted import HostedSettings, create_hosted_app


def create_app():
    origin = os.environ.get("VERAPATCH_PUBLIC_ORIGIN", "")
    if not origin:
        raise ValueError("VERAPATCH_PUBLIC_ORIGIN is required for hosted mode")
    app = create_hosted_app(HostedSettings(
        public_origin=origin,
        supabase_url=os.environ.get("SUPABASE_URL") or None,
        supabase_publishable_key=os.environ.get("SUPABASE_PUBLISHABLE_KEY") or None,
        supabase_secret_key=os.environ.get("SUPABASE_SECRET_KEY") or None,
        scanner_snapshot=os.environ.get("VERAPATCH_SEMGREP_SNAPSHOT") or None,
    ))

    # Serve only the explicitly configured public build. API routes stay first;
    # missing API endpoints must not turn into successful HTML responses.
    static_dir = os.environ.get("VERAPATCH_PUBLIC_STATIC_DIR")
    if static_dir:
        directory = Path(static_dir)
        if not directory.is_dir() or not (directory / "index.html").is_file():
            raise ValueError("public static build is missing")
        app.mount("/", StaticFiles(directory=directory, html=True), name="public-static")
    return app
