"""Fetch bounded public GitHub source and scan it in the offline worker."""
import gzip
import hashlib
import io
import json
import re
import tarfile
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit

import httpx

from .hosted_semgrep import InvalidScan, LimitedOutput

MAX_ARCHIVE = 10_000_000
MAX_SOURCE = 12_000_000
MAX_FILES = 500
EXTENSIONS = {'.py', '.js', '.jsx', '.ts', '.tsx'}


def github_repo(value):
    if not isinstance(value, str) or len(value) > 220:
        raise InvalidScan('Enter a public GitHub repository URL.')
    url = urlsplit(value.strip())
    if url.scheme != 'https' or url.netloc.lower() != 'github.com' or url.query or url.fragment:
        raise InvalidScan('Enter a public GitHub repository URL, such as https://github.com/owner/repo.')
    parts = url.path.strip('/').split('/')
    if len(parts) != 2 or not re.fullmatch(r'[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})', parts[0]):
        raise InvalidScan('Enter a public GitHub repository URL.')
    name = parts[1].removesuffix('.git')
    if not re.fullmatch(r'[A-Za-z0-9_.-]{1,100}', name) or name in {'.', '..'}:
        raise InvalidScan('Enter a public GitHub repository URL.')
    return parts[0], name


async def _get(client, url, limit):
    async with client.stream('GET', url, headers={'Accept': 'application/vnd.github+json'}) as response:
        if response.status_code != 200:
            raise InvalidScan('Repository is unavailable, private, or GitHub is rate limiting requests.')
        result = bytearray()
        async for chunk in response.aiter_bytes():
            result.extend(chunk)
            if len(result) > limit:
                raise InvalidScan('Repository exceeds the scan size limit.')
        return bytes(result)


def source_archive(data):
    """Copy regular source files into a new archive; never extract untrusted paths."""
    output = io.BytesIO()
    count = size = 0
    try:
        with gzip.GzipFile(fileobj=io.BytesIO(data)) as compressed:
            unpacked = compressed.read(30_000_001)
        if len(unpacked) > 30_000_000:
            raise InvalidScan('Repository archive exceeds the expanded size limit.')
        with tarfile.open(fileobj=io.BytesIO(unpacked), mode='r:') as source, tarfile.open(fileobj=output, mode='w:gz') as target:
            for index, entry in enumerate(source):
                if index >= 10_000:
                    raise InvalidScan('Repository contains too many files.')
                parts = entry.name.split('/')
                if len(parts) < 2 or not entry.isfile() or Path(entry.name).suffix.lower() not in EXTENSIONS:
                    continue
                path = '/'.join(parts[1:])
                if (entry.name.startswith('/') or len(path) > 220 or '\\' in path
                        or any(part in {'', '.', '..'} or not part.isprintable() for part in parts)):
                    raise InvalidScan('Repository contains an unsupported source file path.')
                count += 1
                size += entry.size
                if count > MAX_FILES or size > MAX_SOURCE or entry.size > 1_000_000:
                    raise InvalidScan('Repository source exceeds the scan limits (500 files, 12 MB).')
                contents = source.extractfile(entry)
                if contents is None:
                    raise InvalidScan('Could not read repository source.')
                info = tarfile.TarInfo('src/' + path)
                info.size = entry.size
                target.addfile(info, contents)
    except (tarfile.TarError, OSError, EOFError) as exc:
        raise InvalidScan('Could not read the repository archive.') from exc
    if not count:
        raise InvalidScan('No Python, JavaScript or TypeScript source files were found.')
    return output.getvalue(), count


def result_snapshot(output, repo, sha, rules_digest, source_count):
    try:
        report = json.loads(output)
        scanned = report['paths']['scanned']
        results = report['results']
        if report['version'] != '1.188.0' or report['errors'] or not isinstance(scanned, list) or not scanned or not isinstance(results, list) or len(results) > 100:
            raise ValueError()
        if any(not isinstance(path, str) or not path.startswith('src/') or '..' in PurePosixPath(path).parts for path in scanned):
            raise ValueError()
        findings = []
        coverage = f'{len(scanned)}/{source_count} supported source files; limited Python/JS/TS security rules'
        for item in results:
            path, line, extra = item['path'], item['start']['line'], item['extra']
            if path not in scanned or type(line) is not int or line < 1:
                raise ValueError()
            message, severity = extra['message'], extra['severity']
            if not isinstance(message, str) or not message.strip() or len(message) > 300 or severity not in {'ERROR', 'WARNING', 'INFO'}:
                raise ValueError()
            location = f'{path.removeprefix("src/")}:{line}'
            if len(location) > 300:
                raise ValueError()
            findings.append({'title': message, 'scanner': 'semgrep', 'severity': severity, 'location': location,
                             'origin': 'live', 'coverage': coverage, 'base_revision': sha,
                             'tool_version': report['version'], 'rules_or_db_version': rules_digest})
        return {'sample': {'name': f'github.com/{repo[0]}/{repo[1]}', 'base_revision': sha},
                'coverage': coverage, 'findings': findings, 'proposal': None, 'checks': []}
    except (ValueError, KeyError, TypeError, AttributeError, UnicodeError) as exc:
        raise InvalidScan('Semgrep returned incomplete or excessive results.') from exc


async def run_github_scan(snapshot_id, repo):
    if not re.fullmatch(r'snap_[A-Za-z0-9_-]{8,128}', snapshot_id or ''):
        raise InvalidScan('Approved scanner snapshot is not configured.')
    from vercel import sandbox
    from vercel.sandbox import NetworkPolicy, SandboxResources, SnapshotSource

    owner, name = repo
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(20), follow_redirects=False, trust_env=False) as client:
            metadata = json.loads(await _get(client, f'https://api.github.com/repos/{owner}/{name}', 200_000))
            if metadata.get('private') is not False:
                raise InvalidScan('Only public repositories are supported.')
            commit = json.loads(await _get(client, f'https://api.github.com/repos/{owner}/{name}/commits/HEAD', 200_000))
            sha = commit['sha']
            if not isinstance(sha, str) or not re.fullmatch(r'[0-9a-f]{40}', sha):
                raise InvalidScan('GitHub returned an invalid revision.')
            archive = await _get(client, f'https://codeload.github.com/{owner}/{name}/tar.gz/{sha}', MAX_ARCHIVE)
    except (httpx.HTTPError, json.JSONDecodeError, KeyError, TypeError) as exc:
        raise InvalidScan('Could not fetch the public GitHub repository.') from exc
    packed, source_count = source_archive(archive)
    rules = (Path(__file__).resolve().parents[2] / 'demo/github_rules.yml').read_bytes()
    digest = 'sha256:' + hashlib.sha256(rules).hexdigest()
    output, errors = LimitedOutput(), LimitedOutput()
    async with sandbox.create_sandbox(source=SnapshotSource(snapshot_id=snapshot_id), persistent=False,
            network_policy=NetworkPolicy.deny_all(), execution_time_limit=120,
            resources=SandboxResources(vcpus=2, memory=4096)) as box:
        await box.fs.write_bytes('source.tar.gz', packed)
        await box.fs.write_bytes('rules.yml', rules)
        await box.run_command('tar', ['-xzf', 'source.tar.gz'], check=True, kill_after=20)
        result = await box.run_command('/vercel/sandbox/semgrep/bin/semgrep',
            ['scan', '--config=rules.yml', '--metrics=off', '--disable-version-check', '--disable-nosem',
             '--no-git-ignore', '--strict', '--quiet', '--json', 'src'],
            kill_after=75, stdout=output, stderr=errors)
        if result.returncode != 0 or output.overflow or errors.overflow:
            raise InvalidScan('Semgrep failed or exceeded its output limit.')
        snapshot = result_snapshot(output.getvalue(), repo, sha, digest, source_count)
        snapshot['scanned_at'] = datetime.now(timezone.utc).isoformat()
        snapshot['worker_snapshot'] = snapshot_id
        return snapshot
