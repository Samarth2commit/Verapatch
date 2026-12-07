"""Small SQLite boundary for demo project identity and persisted findings."""

from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import sqlite3
import uuid


class Store:
    def __init__(self, project_root: Path):
        demo_dir = project_root / ".demo"
        if demo_dir.is_symlink() or (demo_dir.exists() and not demo_dir.is_dir()):
            raise ValueError("The .demo directory must be a real directory")
        demo_dir.mkdir(mode=0o700, exist_ok=True)
        self.path = demo_dir / "verapatch.sqlite3"
        if self.path.is_symlink():
            raise ValueError("The demo database must not be a symlink")
        with self.connect() as db:
            db.executescript(
                """
                CREATE TABLE IF NOT EXISTS projects (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    mode TEXT NOT NULL,
                    base_sha TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS findings (
                    id TEXT PRIMARY KEY,
                    project_id TEXT NOT NULL REFERENCES projects(id),
                    base_sha TEXT NOT NULL,
                    state TEXT NOT NULL,
                    origin TEXT NOT NULL CHECK (origin IN ('live', 'replay'))
                );
                CREATE TABLE IF NOT EXISTS scan_runs (
                    id TEXT PRIMARY KEY,
                    project_id TEXT NOT NULL REFERENCES projects(id),
                    base_sha TEXT NOT NULL,
                    scanner TEXT NOT NULL,
                    origin TEXT NOT NULL,
                    status TEXT NOT NULL,
                    coverage TEXT NOT NULL,
                    raw_report TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS replay_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    response_json TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS jobs (
                    id TEXT PRIMARY KEY,
                    project_id TEXT NOT NULL REFERENCES projects(id),
                    finding_id TEXT NOT NULL REFERENCES findings(id),
                    base_sha TEXT NOT NULL,
                    state TEXT NOT NULL,
                    version INTEGER NOT NULL,
                    context_json TEXT NOT NULL,
                    candidate_json TEXT,
                    UNIQUE(project_id, finding_id, base_sha)
                );
                CREATE TABLE IF NOT EXISTS job_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    job_id TEXT NOT NULL REFERENCES jobs(id)
                );
                CREATE TABLE IF NOT EXISTS generation_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    job_id TEXT NOT NULL REFERENCES jobs(id)
                );
                """
            )
            columns = {row[1] for row in db.execute("PRAGMA table_info(findings)")}
            if "scan_id" not in columns:
                db.execute("ALTER TABLE findings ADD COLUMN scan_id TEXT")
            if "payload" not in columns:
                db.execute("ALTER TABLE findings ADD COLUMN payload TEXT")

    @contextmanager
    def connect(self):
        connection = sqlite3.connect(self.path)
        connection.row_factory = sqlite3.Row
        try:
            connection.execute("PRAGMA foreign_keys = ON")
            with connection:
                yield connection
        finally:
            connection.close()

    def sync_project(self, project: dict[str, str]) -> None:
        with self.connect() as db:
            db.execute(
                """INSERT INTO projects (id, name, mode, base_sha) VALUES (?, ?, ?, ?)
                   ON CONFLICT(id) DO UPDATE SET
                     name = excluded.name, mode = excluded.mode, base_sha = excluded.base_sha""",
                (project["id"], project["name"], project["mode"], project["base_sha"]),
            )

    def project(self) -> dict[str, str] | None:
        with self.connect() as db:
            row = db.execute(
                "SELECT id, name, mode, base_sha FROM projects WHERE id = ?",
                ("controlled-sample",),
            ).fetchone()
            return dict(row) if row else None

    def open_findings(self, project: dict[str, str]) -> int:
        with self.connect() as db:
            return db.execute(
                """SELECT COUNT(*) FROM findings
                   WHERE project_id = ? AND base_sha = ? AND state = 'open'""",
                (project["id"], project["base_sha"]),
            ).fetchone()[0]

    def save_replays(self, project: dict[str, str], reports: list[tuple[str, dict, list[dict]]], request_key: str) -> list[str]:
        digest = hashlib.sha256(json.dumps(
            {"project": project["id"], "base": project["base_sha"], "scanners": [r[0] for r in reports]},
            sort_keys=True,
        ).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute(
                "SELECT request_digest, response_json FROM replay_requests WHERE request_key = ?",
                (request_key,),
            ).fetchone()
            if prior:
                if prior["request_digest"] != digest:
                    raise ValueError("Idempotency key was already used for a different request")
                return json.loads(prior["response_json"])
            scan_ids = []
            for scanner, report, findings in reports:
                scan_id = str(uuid.uuid4())
                scan_ids.append(scan_id)
                db.execute(
                    "INSERT INTO scan_runs VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (scan_id, project["id"], project["base_sha"], scanner, "replay", "REPLAYED", "synthetic_fixture", json.dumps(report)),
                )
                for finding in findings:
                    identity = json.dumps(
                        [project["base_sha"], scanner, finding["rule_id"], finding["location"], finding["dependency"]],
                        sort_keys=True,
                    )
                    finding_id = hashlib.sha256(identity.encode()).hexdigest()[:24]
                    payload = {
                        **finding, "id": finding_id, "project_id": project["id"],
                        "scan_id": scan_id, "base_sha": project["base_sha"],
                        "origin": "replay", "coverage": "synthetic_fixture", "state": "open",
                    }
                    db.execute(
                        """INSERT INTO findings (id, project_id, base_sha, state, origin, scan_id, payload)
                           VALUES (?, ?, ?, ?, ?, ?, ?)
                           ON CONFLICT(id) DO UPDATE SET scan_id = excluded.scan_id,
                             payload = excluded.payload, origin = excluded.origin""",
                        (finding_id, project["id"], project["base_sha"], "open", "replay", scan_id, json.dumps(payload)),
                    )
            db.execute(
                "INSERT INTO replay_requests VALUES (?, ?, ?)",
                (request_key, digest, json.dumps(scan_ids)),
            )
            return scan_ids

    def list_findings(self, project: dict[str, str]) -> list[dict]:
        with self.connect() as db:
            rows = db.execute(
                "SELECT payload FROM findings WHERE project_id = ? AND base_sha = ? AND payload IS NOT NULL ORDER BY rowid DESC",
                (project["id"], project["base_sha"]),
            ).fetchall()
            return [json.loads(row["payload"]) for row in rows]

    def scan(self, scan_id: str, project: dict[str, str]) -> dict | None:
        with self.connect() as db:
            row = db.execute(
                """SELECT id, project_id, base_sha, scanner, origin, status, coverage
                   FROM scan_runs WHERE id = ? AND project_id = ? AND base_sha = ?""",
                (scan_id, project["id"], project["base_sha"]),
            ).fetchone()
            return dict(row) if row else None

    def finding(self, finding_id: str, project: dict[str, str]) -> dict | None:
        with self.connect() as db:
            row = db.execute(
                "SELECT payload FROM findings WHERE id = ? AND project_id = ? AND base_sha = ?",
                (finding_id, project["id"], project["base_sha"]),
            ).fetchone()
            return json.loads(row["payload"]) if row and row["payload"] else None

    def create_job(self, project: dict[str, str], finding_id: str, context: dict, key: str) -> str:
        digest = hashlib.sha256(json.dumps([project["id"], project["base_sha"], finding_id]).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, job_id FROM job_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != digest:
                    raise ValueError("Idempotency key was already used for a different job")
                return prior["job_id"]
            existing = db.execute(
                "SELECT id FROM jobs WHERE project_id = ? AND finding_id = ? AND base_sha = ?",
                (project["id"], finding_id, project["base_sha"]),
            ).fetchone()
            job_id = existing["id"] if existing else str(uuid.uuid4())
            if not existing:
                db.execute(
                    "INSERT INTO jobs VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (job_id, project["id"], finding_id, project["base_sha"], "CONTEXT_READY", 1, json.dumps(context), None),
                )
            db.execute("INSERT INTO job_requests VALUES (?, ?, ?)", (key, digest, job_id))
            return job_id

    def job(self, job_id: str, project: dict[str, str]) -> dict | None:
        with self.connect() as db:
            row = db.execute(
                "SELECT * FROM jobs WHERE id = ? AND project_id = ? AND base_sha = ?",
                (job_id, project["id"], project["base_sha"]),
            ).fetchone()
            if not row:
                return None
            result = dict(row)
            result["context"] = json.loads(result.pop("context_json"))
            candidate = result.pop("candidate_json")
            result["candidate"] = json.loads(candidate) if candidate else None
            return result

    def save_proposal(self, job_id: str, project: dict[str, str], version: int, context_digest: str, proposal: dict, key: str) -> None:
        digest = hashlib.sha256(json.dumps([job_id, version, context_digest, "replay"]).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest FROM generation_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != digest:
                    raise ValueError("Idempotency key was already used for a different proposal request")
                return
            row = db.execute(
                "SELECT version, state, context_json FROM jobs WHERE id = ? AND project_id = ? AND base_sha = ?",
                (job_id, project["id"], project["base_sha"]),
            ).fetchone()
            if not row or row["version"] != version or row["state"] != "CONTEXT_READY":
                raise ValueError("Job version changed or proposal was already generated")
            if json.loads(row["context_json"])["digest"] != context_digest:
                raise ValueError("Context changed; review it again")
            db.execute("UPDATE jobs SET state = ?, version = version + 1, candidate_json = ? WHERE id = ?", ("PATCH_PROPOSED", json.dumps(proposal), job_id))
            db.execute("INSERT INTO generation_requests VALUES (?, ?, ?)", (key, digest, job_id))
