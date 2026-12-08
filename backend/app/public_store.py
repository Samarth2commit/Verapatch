"""Read the single curated public snapshot through a server-only credential."""
import json
import httpx

from backend.app.hosted_auth import validate_supabase_url


class PublicStoreUnavailable(Exception):
    pass


class SupabasePublicStore:
    def __init__(self, url, secret, transport=None):
        self.url = validate_supabase_url(url) if url else None
        self.secret = secret
        self.transport = transport

    async def read(self):
        if not self.url or not self.secret:
            raise PublicStoreUnavailable()
        try:
            async with httpx.AsyncClient(timeout=5, follow_redirects=False, trust_env=False, transport=self.transport) as client:
                async with client.stream('GET', f'{self.url}/rest/v1/verapatch_public_snapshot',
                    params={'select': 'snapshot', 'id': 'eq.demo', 'limit': '1'},
                    headers={'apikey': self.secret, 'Accept': 'application/json'}) as response:
                    if response.status_code != 200:
                        raise PublicStoreUnavailable()
                    data = bytearray()
                    async for chunk in response.aiter_bytes():
                        data.extend(chunk)
                        if len(data) > 131072:
                            raise PublicStoreUnavailable()
            rows = json.loads(data)
            if not isinstance(rows, list) or len(rows) != 1 or not isinstance(rows[0], dict):
                raise PublicStoreUnavailable()
            return rows[0]['snapshot']
        except (httpx.HTTPError, ValueError, TypeError, KeyError) as exc:
            raise PublicStoreUnavailable() from exc
