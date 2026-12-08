"""Read the operator allowlist with a server-only Supabase secret key."""

import json
from uuid import UUID

import httpx

from backend.app.hosted_auth import validate_supabase_url


class AllowlistUnavailable(Exception):
    pass


class SupabaseOperatorAllowlist:
    def __init__(self, url: str | None, secret_key: str | None, transport=None):
        if secret_key and not url:
            raise ValueError("Supabase URL is required with the server secret")
        self.url = validate_supabase_url(url) if url else None
        self.secret_key = secret_key
        self.transport = transport

    async def is_approved(self, subject: str) -> bool:
        if not self.url or not self.secret_key:
            raise AllowlistUnavailable()
        try:
            canonical = str(UUID(subject))
            if canonical != subject:
                raise ValueError("noncanonical subject")
            async with httpx.AsyncClient(
                timeout=httpx.Timeout(5.0), follow_redirects=False, trust_env=False, transport=self.transport
            ) as client:
                async with client.stream(
                    "GET", f"{self.url}/rest/v1/verapatch_operator_allowlist",
                    params={"select": "subject,enabled", "subject": f"eq.{subject}", "enabled": "eq.true", "limit": "1"},
                    headers={"apikey": self.secret_key, "Accept": "application/json"},
                ) as response:
                    if response.status_code != 200:
                        raise AllowlistUnavailable()
                    data = bytearray()
                    async for chunk in response.aiter_bytes():
                        data.extend(chunk)
                        if len(data) > 16384:
                            raise AllowlistUnavailable()
            rows = json.loads(data)
            if not isinstance(rows, list) or len(rows) > 1:
                raise AllowlistUnavailable()
            if not rows:
                return False
            row = rows[0]
            if not isinstance(row, dict) or row.get("subject") != subject or row.get("enabled") is not True:
                raise AllowlistUnavailable()
            return True
        except (httpx.HTTPError, ValueError, TypeError, UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise AllowlistUnavailable() from exc

    async def consume_quota(self, subject: str) -> bool:
        if not self.url or not self.secret_key:
            raise AllowlistUnavailable()
        try:
            if str(UUID(subject)) != subject:
                raise ValueError("noncanonical subject")
            async with httpx.AsyncClient(
                timeout=httpx.Timeout(5.0), follow_redirects=False, trust_env=False, transport=self.transport
            ) as client:
                async with client.stream(
                    "POST", f"{self.url}/rest/v1/rpc/verapatch_consume_operator_quota",
                    json={"p_subject": subject},
                    headers={"apikey": self.secret_key, "Accept": "application/json"},
                ) as response:
                    if response.status_code != 200:
                        raise AllowlistUnavailable()
                    data = bytearray()
                    async for chunk in response.aiter_bytes():
                        data.extend(chunk)
                        if len(data) > 64:
                            raise AllowlistUnavailable()
            result = json.loads(data)
            if not isinstance(result, bool):
                raise AllowlistUnavailable()
            return result
        except (httpx.HTTPError, ValueError, TypeError, UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise AllowlistUnavailable() from exc
