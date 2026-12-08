"""Small SQLite boundary for demo project identity and persisted findings."""

from contextlib import contextmanager
import hashlib
import json
from datetime import datetime, timezone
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
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    response_json TEXT
                );
                CREATE TABLE IF NOT EXISTS candidate_attempts (
                    id TEXT PRIMARY KEY,
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    attempt_number INTEGER NOT NULL,
                    candidate_json TEXT NOT NULL,
                    UNIQUE(job_id, attempt_number)
                );
                CREATE TABLE IF NOT EXISTS previews (
                    id TEXT PRIMARY KEY,
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    diff_digest TEXT NOT NULL,
                    snapshot_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    UNIQUE(job_id, diff_digest)
                );
                CREATE TABLE IF NOT EXISTS preview_reviews (
                    id TEXT PRIMARY KEY,
                    preview_id TEXT NOT NULL REFERENCES previews(id),
                    decision TEXT NOT NULL,
                    comment TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS preview_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    response_json TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS review_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    review_id TEXT NOT NULL REFERENCES preview_reviews(id),
                    response_json TEXT
                );
                CREATE TABLE IF NOT EXISTS candidate_builds (
                    id TEXT PRIMARY KEY,
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    diff_digest TEXT NOT NULL,
                    base_sha TEXT NOT NULL,
                    candidate_sha TEXT NOT NULL,
                    tree_sha TEXT NOT NULL,
                    relative_directory TEXT NOT NULL,
                    UNIQUE(job_id, diff_digest)
                );
                CREATE TABLE IF NOT EXISTS candidate_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    response_json TEXT
                );
                CREATE TABLE IF NOT EXISTS validation_runs (
                    id TEXT PRIMARY KEY,
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    diff_digest TEXT NOT NULL,
                    candidate_sha TEXT NOT NULL,
                    status TEXT NOT NULL,
                    checks_json TEXT,
                    started_at TEXT NOT NULL,
                    ended_at TEXT
                );
                CREATE TABLE IF NOT EXISTS validation_requests (
                    request_key TEXT PRIMARY KEY,
                    request_digest TEXT NOT NULL,
                    job_id TEXT NOT NULL REFERENCES jobs(id),
                    run_id TEXT NOT NULL REFERENCES validation_runs(id),
                    response_json TEXT
                );
                """
            )
            columns = {row[1] for row in db.execute("PRAGMA table_info(findings)")}
            if "scan_id" not in columns:
                db.execute("ALTER TABLE findings ADD COLUMN scan_id TEXT")
            if "payload" not in columns:
                db.execute("ALTER TABLE findings ADD COLUMN payload TEXT")
            request_columns = {row[1] for row in db.execute("PRAGMA table_info(generation_requests)")}
            if "response_json" not in request_columns:
                db.execute("ALTER TABLE generation_requests ADD COLUMN response_json TEXT")
                # Preserve the response for existing single-attempt requests before adding retries.
                for row in db.execute("SELECT request_key, job_id FROM generation_requests").fetchall():
                    snapshot = self._job_from_db(db, row["job_id"])
                    if snapshot:
                        db.execute("UPDATE generation_requests SET response_json = ? WHERE request_key = ?", (json.dumps(snapshot), row["request_key"]))
            review_columns = {row[1] for row in db.execute("PRAGMA table_info(review_requests)")}
            if "response_json" not in review_columns:
                db.execute("ALTER TABLE review_requests ADD COLUMN response_json TEXT")

    def recover_interrupted(self) -> list[str]:
        with self.connect() as db:
            ids = [row["id"] for row in db.execute("SELECT id FROM validation_runs WHERE status = 'RUNNING'").fetchall()]
            db.execute("UPDATE validation_runs SET status = 'INTERRUPTED', ended_at = ? WHERE status = 'RUNNING'", (datetime.now(timezone.utc).isoformat(),))
            return ids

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

    def reset_demo(self, project: dict[str, str]) -> None:
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            for table in (
                "validation_requests",
                "validation_runs",
                "candidate_requests",
                "candidate_builds",
                "review_requests",
                "preview_reviews",
                "preview_requests",
                "previews",
                "generation_requests",
                "candidate_attempts",
                "job_requests",
                "jobs",
                "findings",
                "scan_runs",
                "replay_requests",
            ):
                db.execute(f"DELETE FROM {table}")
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

    def _save_scans(
        self,
        project: dict[str, str],
        reports: list[tuple[str, dict, list[dict]]],
        request_key: str,
        *,
        origin: str,
        status: str,
        coverage: str,
    ) -> list[str]:
        digest = hashlib.sha256(json.dumps(
            {"project": project["id"], "base": project["base_sha"], "origin": origin, "scanners": [r[0] for r in reports]},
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
                    (scan_id, project["id"], project["base_sha"], scanner, origin, status, coverage, json.dumps(report)),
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
                        "origin": origin, "coverage": coverage, "state": "open",
                    }
                    db.execute(
                        """INSERT INTO findings (id, project_id, base_sha, state, origin, scan_id, payload)
                           VALUES (?, ?, ?, ?, ?, ?, ?)
                           ON CONFLICT(id) DO UPDATE SET scan_id = excluded.scan_id,
                             payload = excluded.payload, origin = excluded.origin""",
                        (finding_id, project["id"], project["base_sha"], "open", origin, scan_id, json.dumps(payload)),
                    )
            db.execute(
                "INSERT INTO replay_requests VALUES (?, ?, ?)",
                (request_key, digest, json.dumps(scan_ids)),
            )
            return scan_ids

    def save_replays(self, project: dict[str, str], reports: list[tuple[str, dict, list[dict]]], request_key: str) -> list[str]:
        return self._save_scans(project, reports, request_key, origin="replay", status="REPLAYED", coverage="synthetic_fixture")

    def save_live_scans(self, project: dict[str, str], reports: list[tuple[str, dict, list[dict]]], request_key: str) -> list[str]:
        return self._save_scans(project, reports, request_key, origin="live", status="COMPLETED", coverage="sample_files")

    def list_findings(self, project: dict[str, str]) -> list[dict]:
        with self.connect() as db:
            rows = db.execute(
                "SELECT payload FROM findings WHERE project_id = ? AND base_sha = ? AND payload IS NOT NULL ORDER BY rowid DESC",
                (project["id"], project["base_sha"]),
            ).fetchall()
            return [json.loads(row["payload"]) for row in rows]

    def list_scans(self, project: dict[str, str]) -> list[dict]:
        with self.connect() as db:
            rows = db.execute(
                """SELECT id, project_id, base_sha, scanner, origin, status, coverage, raw_report
                   FROM scan_runs WHERE project_id = ? AND base_sha = ? ORDER BY rowid DESC""",
                (project["id"], project["base_sha"]),
            ).fetchall()
            return [
                {
                    "id": row["id"],
                    "project_id": row["project_id"],
                    "base_sha": row["base_sha"],
                    "scanner": row["scanner"],
                    "origin": row["origin"],
                    "status": row["status"],
                    "coverage": row["coverage"],
                    "report": json.loads(row["raw_report"]),
                }
                for row in rows
            ]

    def scan(self, scan_id: str, project: dict[str, str]) -> dict | None:
        with self.connect() as db:
            row = db.execute(
                """SELECT id, project_id, base_sha, scanner, origin, status, coverage, raw_report
                   FROM scan_runs WHERE id = ? AND project_id = ? AND base_sha = ?""",
                (scan_id, project["id"], project["base_sha"]),
            ).fetchone()
            if not row:
                return None
            return {
                "id": row["id"],
                "project_id": row["project_id"],
                "base_sha": row["base_sha"],
                "scanner": row["scanner"],
                "origin": row["origin"],
                "status": row["status"],
                "coverage": row["coverage"],
                "report": json.loads(row["raw_report"]),
            }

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

    @staticmethod
    def _job_from_db(db: sqlite3.Connection, job_id: str) -> dict | None:
        row = db.execute("SELECT * FROM jobs WHERE id = ?", (job_id,)).fetchone()
        if not row:
            return None
        result = dict(row)
        result["context"] = json.loads(result.pop("context_json"))
        candidate = result.pop("candidate_json")
        result["candidate"] = json.loads(candidate) if candidate else None
        if result["candidate"] and not result["candidate"].get("id"):
            result["candidate"]["id"] = hashlib.sha256(
                (job_id + ":" + result["candidate"]["diff_sha256"]).encode()
            ).hexdigest()[:24]
        result["history"] = [json.loads(item["candidate_json"]) for item in db.execute(
            "SELECT candidate_json FROM candidate_attempts WHERE job_id = ? ORDER BY attempt_number", (job_id,)
        ).fetchall()]
        return result

    def job(self, job_id: str, project: dict[str, str]) -> dict | None:
        with self.connect() as db:
            result = self._job_from_db(db, job_id)
            if result and result["project_id"] == project["id"] and result["base_sha"] == project["base_sha"]:
                return result
            return None

    @staticmethod
    def _generation_digest(job_id: str, version: int, context_digest: str, origin: str) -> str:
        return hashlib.sha256(json.dumps([job_id, version, context_digest, origin]).encode()).hexdigest()

    def begin_generation(self, job_id: str, project: dict[str, str], version: int, context_digest: str, origin: str, key: str) -> dict | None:
        digest = self._generation_digest(job_id, version, context_digest, origin)
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, response_json FROM generation_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != digest:
                    raise ValueError("Idempotency key was already used for a different proposal request")
                if prior["response_json"]:
                    return json.loads(prior["response_json"])
                raise ValueError("This proposal request is still running or was interrupted; inspect the job before retrying")
            row = db.execute(
                "SELECT version, state, context_json, candidate_json FROM jobs WHERE id = ? AND project_id = ? AND base_sha = ?",
                (job_id, project["id"], project["base_sha"]),
            ).fetchone()
            if not row or row["version"] != version or row["state"] not in {"CONTEXT_READY", "PATCH_PROPOSED"}:
                raise ValueError("Job version changed or the job cannot accept a proposal")
            if json.loads(row["context_json"])["digest"] != context_digest:
                raise ValueError("Context changed; review it again")
            if db.execute("SELECT 1 FROM generation_requests WHERE job_id = ? AND response_json IS NULL", (job_id,)).fetchone():
                raise ValueError("A proposal request is already running or was interrupted")
            count = db.execute("SELECT COUNT(*) FROM candidate_attempts WHERE job_id = ?", (job_id,)).fetchone()[0]
            if max(count, 1 if row["candidate_json"] else 0) >= 2:
                raise ValueError("This demo permits at most two explicitly requested proposals")
            db.execute("INSERT INTO generation_requests (request_key, request_digest, job_id) VALUES (?, ?, ?)", (key, digest, job_id))
            return None

    def cancel_generation(self, job_id: str, version: int, context_digest: str, origin: str, key: str) -> None:
        digest = self._generation_digest(job_id, version, context_digest, origin)
        with self.connect() as db:
            db.execute("DELETE FROM generation_requests WHERE request_key = ? AND request_digest = ? AND response_json IS NULL", (key, digest))

    def save_proposal(self, job_id: str, project: dict[str, str], version: int, context_digest: str, proposal: dict, key: str) -> dict:
        digest = self._generation_digest(job_id, version, context_digest, proposal["origin"])
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, response_json FROM generation_requests WHERE request_key = ?", (key,)).fetchone()
            if not prior or prior["request_digest"] != digest:
                raise ValueError("Proposal request was not reserved for this job")
            if prior["response_json"]:
                return json.loads(prior["response_json"])
            row = db.execute(
                "SELECT version, state, context_json, candidate_json FROM jobs WHERE id = ? AND project_id = ? AND base_sha = ?",
                (job_id, project["id"], project["base_sha"]),
            ).fetchone()
            if not row or row["version"] != version or row["state"] not in {"CONTEXT_READY", "PATCH_PROPOSED"}:
                raise ValueError("Job version changed or the job cannot accept a proposal")
            if json.loads(row["context_json"])["digest"] != context_digest:
                raise ValueError("Context changed; review it again")
            count = db.execute("SELECT COUNT(*) FROM candidate_attempts WHERE job_id = ?", (job_id,)).fetchone()[0]
            if row["candidate_json"] and count == 0:
                db.execute("INSERT INTO candidate_attempts VALUES (?, ?, ?, ?)", (str(uuid.uuid4()), job_id, 1, row["candidate_json"]))
                count = 1
            if count >= 2:
                raise ValueError("This demo permits at most two explicitly requested proposals")
            proposal = {**proposal, "id": str(uuid.uuid4())}
            db.execute("INSERT INTO candidate_attempts VALUES (?, ?, ?, ?)", (str(uuid.uuid4()), job_id, count + 1, json.dumps(proposal)))
            db.execute("UPDATE jobs SET state = ?, version = version + 1, candidate_json = ? WHERE id = ?", ("PATCH_PROPOSED", json.dumps(proposal), job_id))
            snapshot = self._job_from_db(db, job_id)
            db.execute("UPDATE generation_requests SET response_json = ? WHERE request_key = ?", (json.dumps(snapshot), key))
            return snapshot

    @staticmethod
    def _preview_from_db(db: sqlite3.Connection, job_id: str, digest: str) -> dict | None:
        row = db.execute("SELECT * FROM previews WHERE job_id = ? AND diff_digest = ?", (job_id, digest)).fetchone()
        if not row:
            return None
        preview = json.loads(row["snapshot_json"])
        preview["id"] = row["id"]
        preview["created_at"] = row["created_at"]
        build = db.execute(
            "SELECT candidate_sha FROM candidate_builds WHERE job_id = ? AND diff_digest = ?", (job_id, digest)
        ).fetchone()
        if build:
            preview["candidate_sha"] = build["candidate_sha"]
            validation = Store._validation_from_db(db, job_id, digest, build["candidate_sha"])
            if validation and validation["status"] == "COMPLETED":
                preview["checks"] = validation["checks"]
            elif validation and validation["status"] in {"RUNNING", "INTERRUPTED"}:
                status = "RUNNING" if validation["status"] == "RUNNING" else "INCONCLUSIVE"
                preview["checks"] = [
                    {"kind": kind, "status": status, "origin": None, "reason": f"Validation is {validation['status'].lower()}."}
                    for kind in ("build", "tests", "semgrep", "trivy")
                ]
        preview["reviews"] = [dict(item) for item in db.execute(
            "SELECT id, decision, comment, created_at FROM preview_reviews WHERE preview_id = ? ORDER BY rowid", (row["id"],)
        ).fetchall()]
        return preview

    def preview(self, job_id: str, digest: str) -> dict | None:
        with self.connect() as db:
            return self._preview_from_db(db, job_id, digest)

    def create_preview(self, job: dict, finding: dict, version: int, digest: str, key: str) -> dict:
        request_digest = hashlib.sha256(json.dumps([job["id"], version, digest]).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, response_json FROM preview_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != request_digest:
                    raise ValueError("Idempotency key was already used for a different preview")
                return json.loads(prior["response_json"])
            current = self._job_from_db(db, job["id"])
            if not current or current["version"] != version or not current["candidate"] or current["candidate"]["diff_sha256"] != digest:
                raise ValueError("The proposal changed; review it again before creating a preview")
            existing = self._preview_from_db(db, job["id"], digest)
            if existing:
                db.execute("INSERT INTO preview_requests VALUES (?, ?, ?)", (key, request_digest, json.dumps(existing)))
                return existing
            snapshot = {
                "kind": "preview", "label": "Preview — no PR opened", "job_id": job["id"],
                "base_sha": current["base_sha"], "candidate_sha": None,
                "diff_sha256": digest, "finding": finding, "candidate": current["candidate"],
                "checks": [
                    {"kind": kind, "status": "UNAVAILABLE", "origin": None, "reason": "Restricted validation has not run."}
                    for kind in ("build", "tests", "semgrep", "trivy")
                ],
                "provider_id": None, "provider_url": None,
                "notice": "Blocked — preview only. No provider PR or approval exists.",
            }
            preview_id = str(uuid.uuid4())
            created = datetime.now(timezone.utc).isoformat()
            db.execute("INSERT INTO previews VALUES (?, ?, ?, ?, ?)", (preview_id, job["id"], digest, json.dumps(snapshot), created))
            result = self._preview_from_db(db, job["id"], digest)
            db.execute("INSERT INTO preview_requests VALUES (?, ?, ?)", (key, request_digest, json.dumps(result)))
            return result

    def add_review(self, job: dict, preview_id: str, digest: str, version: int, decision: str, comment: str, key: str) -> dict:
        request_digest = hashlib.sha256(json.dumps([job["id"], preview_id, digest, version, decision, comment]).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, response_json FROM review_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != request_digest:
                    raise ValueError("Idempotency key was already used for a different review")
                if not prior["response_json"]:
                    raise ValueError("Previous review could not be reconciled")
                return json.loads(prior["response_json"])
            current = self._job_from_db(db, job["id"])
            preview = self._preview_from_db(db, job["id"], digest)
            if not current or current["version"] != version or not current["candidate"] or current["candidate"]["diff_sha256"] != digest:
                raise ValueError("The proposal changed; review the current proposal instead")
            if not preview or preview["id"] != preview_id:
                raise ValueError("Preview does not match the current proposal")
            review_id = str(uuid.uuid4())
            created = datetime.now(timezone.utc).isoformat()
            db.execute("INSERT INTO preview_reviews VALUES (?, ?, ?, ?, ?)", (review_id, preview_id, decision, comment, created))
            snapshot = self._preview_from_db(db, job["id"], digest)
            db.execute("INSERT INTO review_requests VALUES (?, ?, ?, ?)", (key, request_digest, review_id, json.dumps(snapshot)))
            return snapshot

    @staticmethod
    def _candidate_digest(job_id: str, version: int, candidate_id: str, diff_digest: str) -> str:
        return hashlib.sha256(json.dumps([job_id, version, candidate_id, diff_digest]).encode()).hexdigest()

    def begin_candidate(self, job: dict, version: int, candidate_id: str, diff_digest: str, key: str) -> dict | None:
        request_digest = self._candidate_digest(job["id"], version, candidate_id, diff_digest)
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, response_json FROM candidate_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != request_digest:
                    raise ValueError("Idempotency key was already used for a different candidate")
                if prior["response_json"]:
                    return json.loads(prior["response_json"])
                raise ValueError("Candidate preparation is still running or was interrupted")
            current = self._job_from_db(db, job["id"])
            candidate = current and current["candidate"]
            if not current or current["version"] != version or not candidate or candidate["id"] != candidate_id or candidate["diff_sha256"] != diff_digest:
                raise ValueError("The proposal changed; confirm the current candidate")
            existing = db.execute(
                "SELECT id, base_sha, candidate_sha, tree_sha, diff_digest FROM candidate_builds WHERE job_id = ? AND diff_digest = ?",
                (job["id"], diff_digest),
            ).fetchone()
            if existing:
                result = {**dict(existing), "status": "PREPARED", "notice": "Candidate prepared; no validation has run."}
                db.execute("INSERT INTO candidate_requests VALUES (?, ?, ?, ?)", (key, request_digest, job["id"], json.dumps(result)))
                return result
            if db.execute("SELECT 1 FROM candidate_requests WHERE job_id = ? AND response_json IS NULL", (job["id"],)).fetchone():
                raise ValueError("Another candidate preparation is running or was interrupted")
            db.execute("INSERT INTO candidate_requests (request_key, request_digest, job_id) VALUES (?, ?, ?)", (key, request_digest, job["id"]))
            return None

    def finish_candidate(self, job: dict, version: int, candidate_id: str, diff_digest: str, key: str, build: dict) -> dict:
        request_digest = self._candidate_digest(job["id"], version, candidate_id, diff_digest)
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            reserved = db.execute("SELECT request_digest, response_json FROM candidate_requests WHERE request_key = ?", (key,)).fetchone()
            current = self._job_from_db(db, job["id"])
            candidate = current and current["candidate"]
            if not reserved or reserved["request_digest"] != request_digest or reserved["response_json"]:
                raise ValueError("Candidate request is not reserved")
            if not current or current["version"] != version or not candidate or candidate["id"] != candidate_id or candidate["diff_sha256"] != diff_digest:
                raise ValueError("The proposal changed during candidate preparation")
            build_id = str(uuid.uuid4())
            db.execute("INSERT INTO candidate_builds VALUES (?, ?, ?, ?, ?, ?, ?)", (
                build_id, job["id"], diff_digest, build["base_sha"], build["candidate_sha"], build["tree_sha"], build["relative_directory"],
            ))
            result = {"id": build_id, "base_sha": build["base_sha"], "candidate_sha": build["candidate_sha"], "tree_sha": build["tree_sha"], "diff_digest": diff_digest, "status": "PREPARED", "notice": "Candidate prepared; no validation has run."}
            db.execute("UPDATE candidate_requests SET response_json = ? WHERE request_key = ?", (json.dumps(result), key))
            return result

    def cancel_candidate(self, job_id: str, version: int, candidate_id: str, diff_digest: str, key: str) -> None:
        digest = self._candidate_digest(job_id, version, candidate_id, diff_digest)
        with self.connect() as db:
            db.execute("DELETE FROM candidate_requests WHERE request_key = ? AND request_digest = ? AND response_json IS NULL", (key, digest))

    def candidate_build(self, job_id: str, digest: str) -> dict | None:
        with self.connect() as db:
            row = db.execute("SELECT id, base_sha, candidate_sha, tree_sha, diff_digest FROM candidate_builds WHERE job_id = ? AND diff_digest = ?", (job_id, digest)).fetchone()
            return {**dict(row), "status": "PREPARED", "notice": "Candidate prepared; no validation has run."} if row else None

    def candidate_record(self, job_id: str, digest: str) -> dict | None:
        with self.connect() as db:
            row = db.execute("SELECT * FROM candidate_builds WHERE job_id = ? AND diff_digest = ?", (job_id, digest)).fetchone()
            return dict(row) if row else None

    @staticmethod
    def _validation_from_db(db: sqlite3.Connection, job_id: str, digest: str, sha: str) -> dict | None:
        row = db.execute(
            "SELECT * FROM validation_runs WHERE job_id = ? AND diff_digest = ? AND candidate_sha = ? ORDER BY rowid DESC LIMIT 1",
            (job_id, digest, sha),
        ).fetchone()
        if not row:
            return None
        result = dict(row)
        checks_json = result.pop("checks_json")
        result["checks"] = json.loads(checks_json) if checks_json else []
        return result

    def validation(self, job_id: str, digest: str, sha: str) -> dict | None:
        with self.connect() as db:
            return self._validation_from_db(db, job_id, digest, sha)

    def begin_validation(self, job: dict, version: int, diff_digest: str, candidate_sha: str, key: str) -> tuple[dict | None, dict | None, str | None]:
        digest = hashlib.sha256(json.dumps([job["id"], version, diff_digest, candidate_sha]).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT request_digest, response_json FROM validation_requests WHERE request_key = ?", (key,)).fetchone()
            if prior:
                if prior["request_digest"] != digest:
                    raise ValueError("Idempotency key was used for a different validation")
                if prior["response_json"]:
                    return json.loads(prior["response_json"]), None, None
                raise ValueError("Validation is still running or was interrupted; inspect its status")
            current = self._job_from_db(db, job["id"])
            candidate = current and current["candidate"]
            if not current or current["version"] != version or not candidate or candidate["diff_sha256"] != diff_digest:
                raise ValueError("The proposal changed; confirm the current candidate")
            build = db.execute(
                "SELECT * FROM candidate_builds WHERE job_id = ? AND diff_digest = ? AND candidate_sha = ?",
                (job["id"], diff_digest, candidate_sha),
            ).fetchone()
            if not build:
                raise ValueError("The confirmed candidate commit is unavailable")
            if db.execute("SELECT 1 FROM validation_runs WHERE job_id = ? AND status = 'RUNNING'", (job["id"],)).fetchone():
                raise ValueError("Validation is already running for this job")
            run_id = str(uuid.uuid4())
            started = datetime.now(timezone.utc).isoformat()
            db.execute("INSERT INTO validation_runs VALUES (?, ?, ?, ?, ?, ?, ?, ?)", (run_id, job["id"], diff_digest, candidate_sha, "RUNNING", None, started, None))
            db.execute("INSERT INTO validation_requests (request_key, request_digest, job_id, run_id) VALUES (?, ?, ?, ?)", (key, digest, job["id"], run_id))
            return None, dict(build), run_id

    def finish_validation(self, job: dict, version: int, diff_digest: str, candidate_sha: str, key: str, run_id: str, checks: list[dict]) -> dict:
        digest = hashlib.sha256(json.dumps([job["id"], version, diff_digest, candidate_sha]).encode()).hexdigest()
        with self.connect() as db:
            db.execute("BEGIN IMMEDIATE")
            reservation = db.execute("SELECT request_digest, run_id, response_json FROM validation_requests WHERE request_key = ?", (key,)).fetchone()
            current = self._job_from_db(db, job["id"])
            if not reservation or reservation["request_digest"] != digest or reservation["run_id"] != run_id or reservation["response_json"]:
                raise ValueError("Validation request is no longer reserved")
            candidate = current and current["candidate"]
            if not current or current["version"] != version or not candidate or candidate["diff_sha256"] != diff_digest:
                checks = [{**item, "status": "STALE", "reason": "The proposal changed during validation."} for item in checks]
            ended = datetime.now(timezone.utc).isoformat()
            db.execute("UPDATE validation_runs SET status = 'COMPLETED', checks_json = ?, ended_at = ? WHERE id = ? AND status = 'RUNNING'", (json.dumps(checks), ended, run_id))
            result = self._validation_from_db(db, job["id"], diff_digest, candidate_sha)
            db.execute("UPDATE validation_requests SET response_json = ? WHERE request_key = ?", (json.dumps(result), key))
            return result

    def interrupt_validation(self, run_id: str) -> None:
        with self.connect() as db:
            db.execute("UPDATE validation_runs SET status = 'INTERRUPTED', ended_at = ? WHERE id = ? AND status = 'RUNNING'", (datetime.now(timezone.utc).isoformat(), run_id))
