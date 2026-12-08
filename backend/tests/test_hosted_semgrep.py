import json
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend.app.hosted_semgrep import InvalidScan, LimitedOutput, public_snapshot, run_sample_scan


class HostedSemgrepTests(unittest.TestCase):
    def report(self):
        return {"version": "1.188.0", "errors": [],
                "paths": {"scanned": ["src/search.py"]},
                "results": [{"check_id": "demo-sql-interpolated-query", "path": "src/search.py",
                             "start": {"line": 5}, "extra": {"severity": "ERROR", "message": "SQL injection"}}]}

    def test_actual_finding_is_bound_to_sample_and_scanner(self):
        snapshot = public_snapshot(json.dumps(self.report()).encode(), "sha256:sample", "sha256:rules")
        self.assertEqual(snapshot["findings"][0]["location"], "src/search.py:5")
        self.assertEqual(snapshot["findings"][0]["origin"], "live")
        self.assertEqual(snapshot["findings"][0]["base_revision"], "sha256:sample")
        self.assertEqual(snapshot["findings"][0]["tool_version"], "1.188.0")

    def test_uncovered_failed_or_unexpected_scan_is_rejected(self):
        for alteration in (lambda r: r.update(errors=["failure"]),
                           lambda r: r.update(paths={"scanned": []}),
                           lambda r: r.update(version="unknown"),
                           lambda r: r["results"][0].update(path="other.py")):
            report = self.report()
            alteration(report)
            with self.assertRaises(InvalidScan):
                public_snapshot(json.dumps(report).encode(), "sha256:sample", "sha256:rules")

    def test_output_limit_does_not_keep_overflow_bytes(self):
        output = LimitedOutput()
        output.write(b"a" * 512_000)
        output.write(b"extra")
        self.assertTrue(output.overflow)
        self.assertEqual(len(output.getvalue()), 512_000)


class HostedWorkerTests(unittest.IsolatedAsyncioTestCase):
    async def test_worker_uses_offline_snapshot_and_only_bundled_sample(self):
        from vercel import sandbox
        captured = {}

        class Files:
            async def mkdir(self, path):
                self.directory = path

            async def write_bytes(self, path, contents):
                captured[path] = contents

        class Box:
            fs = Files()

            async def __aenter__(self):
                return self

            async def __aexit__(self, *args):
                pass

            async def run_command(self, command, args, **options):
                captured["command"] = (command, args)
                report = HostedSemgrepTests().report()
                options["stdout"].write(json.dumps(report).encode())
                return SimpleNamespace(returncode=0)

        def create(**kwargs):
            captured["options"] = kwargs
            return Box()

        with patch.object(sandbox, "create_sandbox", side_effect=create):
            snapshot = await run_sample_scan("snap_12345678")
        self.assertEqual(captured["options"]["network_policy"].mode, "deny-all")
        self.assertEqual(captured["options"]["persistent"], False)
        self.assertEqual(captured["command"][1][-1], "src/search.py")
        self.assertIn(b"connection.execute", captured["src/search.py"])
        self.assertEqual(snapshot["findings"][0]["origin"], "live")

    async def test_unconfigured_worker_never_starts(self):
        with self.assertRaises(InvalidScan):
            await run_sample_scan("latest")


if __name__ == "__main__":
    unittest.main()
