"""Application factory for a future hosted deployment; no secrets are stored here."""

import os

from backend.app.hosted import HostedSettings, create_hosted_app


def create_app():
    origin = os.environ.get("VERAPATCH_PUBLIC_ORIGIN", "")
    if not origin:
        raise ValueError("VERAPATCH_PUBLIC_ORIGIN is required for hosted mode")
    return create_hosted_app(HostedSettings(
        public_origin=origin,
        supabase_url=os.environ.get("SUPABASE_URL") or None,
        supabase_publishable_key=os.environ.get("SUPABASE_PUBLISHABLE_KEY") or None,
        supabase_secret_key=os.environ.get("SUPABASE_SECRET_KEY") or None,
    ))
