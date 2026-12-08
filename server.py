"""Vercel's FastAPI entrypoint for the hosted public demo."""

from backend.app.hosted_entry import create_app

app = create_app()
