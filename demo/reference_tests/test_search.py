"""Trusted regression tests, to be executed only in the isolated runner."""

import importlib.util
import os
from pathlib import Path
import sqlite3
import unittest


if os.environ.get("VERAPATCH_ISOLATED_RUNNER") != "1":
    raise RuntimeError("Reference tests must run inside the isolated demo runner")

# The runner mounts this harness read-only, separately from the candidate tree.
sample_path = Path(os.environ["VERAPATCH_SAMPLE_PATH"])
spec = importlib.util.spec_from_file_location("sample_search", sample_path / "src/search.py")
search = importlib.util.module_from_spec(spec)
spec.loader.exec_module(search)


class SearchRegressionTests(unittest.TestCase):
    def setUp(self):
        self.connection = sqlite3.connect(":memory:")
        self.addCleanup(self.connection.close)
        self.connection.execute("CREATE TABLE users (id INTEGER, username TEXT)")
        self.connection.executemany(
            "INSERT INTO users VALUES (?, ?)", [(1, "alice"), (2, "bob")]
        )

    def test_normal_lookup(self):
        self.assertEqual(search.find_user(self.connection, "alice"), [(1,)])

    def test_missing_name_returns_no_rows(self):
        self.assertEqual(search.find_user(self.connection, "nobody"), [])

    def test_sql_injection_returns_no_rows(self):
        self.assertEqual(search.find_user(self.connection, "' OR 1=1 --"), [])
