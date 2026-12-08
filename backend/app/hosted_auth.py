"""Fail-closed authentication for the future same-origin hosted demo."""

import base64
import binascii
import json
import re
import time
from urllib.parse import urlsplit
from uuid import UUID

import httpx


class InvalidIdentity(Exception):
    pass


class IdentityUnavailable(Exception):
    pass


def validate_supabase_url(value: str) -> str:
    parsed = urlsplit(value)
    try:
        port = parsed.port
    except ValueError as exc:
        raise ValueError("invalid Supabase URL") from exc
    if (
        parsed.scheme != "https" or not parsed.hostname
        or not re.fullmatch(r"[a-z0-9-]{1,63}\.supabase\.co", parsed.hostname)
        or port is not None or parsed.username or parsed.password
        or parsed.path not in {"", "/"} or parsed.query or parsed.fragment
    ):
        raise ValueError("Supabase URL must be the project's HTTPS supabase.co origin")
    return f"https://{parsed.hostname}"


def parse_bearer(header: str | None) -> str:
    if not header or len(header) > 8192:
        raise InvalidIdentity()
    match = re.fullmatch(r"(?i:Bearer) ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)", header)
    if not match:
        raise InvalidIdentity()
    return match.group(1)


def verified_claim_subject(token: str, expected_issuer: str, user_id: object) -> str:
    """Validate claims only after the Auth server has verified the token."""
    try:
        segment = token.split(".")[1]
        decoded = base64.urlsafe_b64decode(segment + "=" * (-len(segment) % 4))
        claims = json.loads(decoded)
        if not isinstance(claims, dict):
            raise ValueError("invalid claims")
        subject = str(UUID(claims["sub"]))
        verified_user = str(UUID(user_id)) if isinstance(user_id, str) else None
        expiry = claims["exp"]
        audience = claims["aud"]
        if (
            claims.get("iss") != expected_issuer or subject != verified_user
            or isinstance(expiry, bool) or not isinstance(expiry, int) or expiry <= time.time()
            or not (audience == "authenticated" or (
                isinstance(audience, list) and "authenticated" in audience
                and all(isinstance(entry, str) for entry in audience)
            ))
        ):
            raise ValueError("invalid claims")
        return subject
    except (ValueError, KeyError, IndexError, TypeError, UnicodeDecodeError, binascii.Error, json.JSONDecodeError) as exc:
        raise InvalidIdentity() from exc


class SupabaseIdentityVerifier:
    """Ask Supabase Auth to verify each access token before trusting its claims."""

    def __init__(self, url: str | None, publishable_key: str | None, transport=None):
        if bool(url) != bool(publishable_key):
            raise ValueError("Supabase URL and publishable key must be configured together")
        self.url = validate_supabase_url(url) if url else None
        self.key = publishable_key
        self.transport = transport

    async def subject(self, token: str) -> str:
        if not self.url or not self.key:
            raise IdentityUnavailable()
        try:
            async with httpx.AsyncClient(
                timeout=httpx.Timeout(5.0), follow_redirects=False, trust_env=False, transport=self.transport
            ) as client:
                async with client.stream(
                    "GET", f"{self.url}/auth/v1/user",
                    headers={"apikey": self.key, "Authorization": f"Bearer {token}", "Accept": "application/json"},
                ) as response:
                    if response.status_code in {401, 403}:
                        raise InvalidIdentity()
                    if response.status_code != 200:
                        raise IdentityUnavailable()
                    data = bytearray()
                    async for chunk in response.aiter_bytes():
                        data.extend(chunk)
                        if len(data) > 65536:
                            raise IdentityUnavailable()
            user = json.loads(data)
            if not isinstance(user, dict) or user.get("deleted_at") or user.get("banned_until"):
                raise InvalidIdentity()
            return verified_claim_subject(token, f"{self.url}/auth/v1", user.get("id"))
        except (httpx.HTTPError, json.JSONDecodeError, UnicodeDecodeError) as exc:
            raise IdentityUnavailable() from exc
