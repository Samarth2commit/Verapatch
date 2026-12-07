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
