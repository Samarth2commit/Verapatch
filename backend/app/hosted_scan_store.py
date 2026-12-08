"""Server-only coordinator for idempotent, single-concurrency sample scans."""
import httpx

from .hosted_auth import validate_supabase_url


class ScanStoreUnavailable(Exception):
    pass


class ScanStore:
    def __init__(self, url, secret, transport=None):
        self.url = validate_supabase_url(url) if url else None
        self.secret = secret
        self.transport = transport

    async def _rpc(self, name, payload):
        if not self.url or not self.secret:
            raise ScanStoreUnavailable()
        try:
            async with httpx.AsyncClient(timeout=5, follow_redirects=False, trust_env=False, transport=self.transport) as client:
                response = await client.post(f"{self.url}/rest/v1/rpc/{name}", json=payload,
                                             headers={"apikey": self.secret, "Accept": "application/json"})
                if response.status_code != 200 or len(response.content) > 4096:
                    raise ScanStoreUnavailable()
                return response.json()
        except (httpx.HTTPError, ValueError) as exc:
            raise ScanStoreUnavailable() from exc

    async def begin(self, subject, key):
        result = await self._rpc("verapatch_begin_scan", {"p_subject": subject, "p_key": key})
        if not isinstance(result, dict) or result.get("status") not in {"RUNNING", "COMPLETED", "FAILED", "INTERRUPTED", "BUSY"} or type(result.get("created")) is not bool:
            raise ScanStoreUnavailable()
        return result

    async def finish(self, job_id, subject, snapshot):
        result = await self._rpc("verapatch_finish_scan", {"p_id": job_id, "p_subject": subject, "p_snapshot": snapshot})
        if result is not True:
            raise ScanStoreUnavailable()
