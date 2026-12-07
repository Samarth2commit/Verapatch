"""Exercise pipe handling with fixed harmless children, never sample code."""

import subprocess
import sys
import threading
import time
import unittest
from unittest.mock import patch

from backend.app.runner import _execute


class RunnerProcessTests(unittest.TestCase):
    def setUp(self):
        # These are Python children, not Docker runs. Observe cleanup requests
        # without invoking the Docker CLI or touching any actual container.
        cleanup_patch = patch("backend.app.runner.subprocess.run")
        self.cleanup = cleanup_patch.start()
        self.addCleanup(cleanup_patch.stop)

    def execute_python(self, source, timeout=5):
        return _execute([sys.executable, "-I", "-B", "-c", source], "verapatch-test-child", timeout)

    def assert_reader_stopped(self):
        self.assertFalse(any(thread.name == "verapatch-output-reader" for thread in threading.enumerate()))

    def test_collects_stdout_stderr_and_nonzero_exit(self):
        result = self.execute_python("import os,sys; os.write(1,b'normal output\\n'); os.write(2,b'failure detail\\n'); sys.exit(7)")
        self.assertEqual(result, (7, "normal output\nfailure detail\n", None))
        self.cleanup.assert_not_called()
        self.assert_reader_stopped()

    def test_drains_burst_and_decodes_utf8_without_newlines(self):
        source = "import os; os.write(1,b'x'*60000); os.write(1,'done \\u2713'.encode('utf-8'))"
        code, output, failure = self.execute_python(source)
        self.assertEqual(code, 0)
        self.assertIsNone(failure)
        self.assertEqual(len(output), 8_000)
        self.assertTrue(output.endswith("done \u2713"))
        self.cleanup.assert_not_called()
        self.assert_reader_stopped()

    def test_empty_output_and_exact_limit_are_valid(self):
        self.assertEqual(self.execute_python("pass"), (0, "", None))
        self.assertEqual(self.execute_python("import os; os.write(1,b'x'*65536)"), (0, "x" * 8_000, None))
        self.cleanup.assert_not_called()
        self.assert_reader_stopped()

    def test_output_overflow_stops_child_and_cleans_only_named_container(self):
        started = time.monotonic()
        code, output, failure = self.execute_python("import os,time; os.write(1,b'x'*131072); time.sleep(30)")
        self.assertIsNotNone(code)
        self.assertEqual(failure, "The check exceeded its output limit.")
        self.assertEqual(output, "x" * 8_000)
        self.assertLess(time.monotonic() - started, 5)
        self.cleanup.assert_called_once_with(
            ["docker", "rm", "-f", "verapatch-test-child"], capture_output=True, timeout=10, check=False,
        )
        self.assert_reader_stopped()

    def test_timeout_stops_quiet_child(self):
        started = time.monotonic()
        code, output, failure = self.execute_python("import time; time.sleep(30)", timeout=0.2)
        self.assertIsNotNone(code)
        self.assertEqual(output, "")
        self.assertEqual(failure, "The check timed out.")
        self.assertLess(time.monotonic() - started, 3)
        self.cleanup.assert_called_once()
        self.assert_reader_stopped()

    def test_closed_output_does_not_bypass_process_deadline(self):
        started = time.monotonic()
        code, output, failure = self.execute_python("import os,time; os.close(1); os.close(2); time.sleep(30)", timeout=0.2)
        self.assertIsNotNone(code)
        self.assertEqual(output, "")
        self.assertEqual(failure, "The check timed out.")
        self.assertLess(time.monotonic() - started, 3)
        self.cleanup.assert_called_once()
        self.assert_reader_stopped()

    def test_missing_executable_returns_unavailable_without_cleanup(self):
        result = _execute(["verapatch-test-nonexistent-executable"], "verapatch-test-child")
        self.assertEqual(result, (None, "", "Docker could not be started."))
        self.cleanup.assert_not_called()

    def test_cleanup_failure_does_not_replace_timeout_result(self):
        self.cleanup.side_effect = subprocess.TimeoutExpired("docker", 10)
        _, _, failure = self.execute_python("import time; time.sleep(30)", timeout=0.2)
        self.assertEqual(failure, "The check timed out.")
        self.assert_reader_stopped()


if __name__ == "__main__":
    unittest.main()
