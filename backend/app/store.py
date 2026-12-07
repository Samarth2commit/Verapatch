"""Small SQLite boundary for demo project identity and persisted findings."""

from contextlib import contextmanager
from pathlib import Path
import sqlite3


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
                """
            )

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
