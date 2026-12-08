import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import httpx

from backend.app.local_model import ModelUnavailable, generate_local
from backend.app.proposals import ProposalBlocked, context_for, replay_proposal
from demo.setup_sample import prepare_sample


class LocalModelTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        sample = prepare_sample(self.root)
        self.finding = {
            "id": "test", "scanner": "semgrep", "rule_id": "demo.synthetic.python.sql-injection",
            "base_sha": sample["base_sha"], "location": {"path": "src/search.py"},
        }
        self.context = context_for(self.root, self.finding)
        self.diff = replay_proposal(self.context)["unified_diff"]

    def transport(self, diff=None):
        def handler(request):
            self.assertEqual(str(request.url), "http://127.0.0.1:11434/v1/chat/completions")
            self.assertNotIn("authorization", request.headers)
            body = json.loads(request.content)
            self.assertEqual(body["model"], "gemma4:12b")
            self.assertEqual(body["reasoning_effort"], "none")
            content = {"summary": "Bind values", "rationale": "Avoid interpolation", "limitations": ["Not validated"], "unified_diff": diff or self.diff}
            return httpx.Response(200, json={"model": "gemma4:12b", "choices": [{"message": {"content": json.dumps(content)}}]})
        return httpx.MockTransport(handler)

    def test_valid_stub_response_is_checked_and_labeled(self):
        with patch.dict(os.environ, {"VERAPATCH_MODEL_NAME": "gemma4:12b", "VERAPATCH_MODEL_BASE_URL": "http://127.0.0.1:11434/v1"}):
            result = generate_local(self.root, self.finding, self.context, transport=self.transport())
        self.assertEqual(result["origin"], "model")
        self.assertEqual(result["actual_model"], "gemma4:12b")
        self.assertEqual(result["unified_diff"], self.diff)

    def test_out_of_scope_diff_and_invalid_response_are_rejected(self):
        bad_diff = self.diff.replace("src/search.py", "../outside.py")
        with self.assertRaises(ProposalBlocked):
            generate_local(self.root, self.finding, self.context, transport=self.transport(bad_diff))
        invalid = httpx.MockTransport(lambda request: httpx.Response(200, json={"choices": []}))
        with self.assertRaises(ModelUnavailable):
            generate_local(self.root, self.finding, self.context, transport=invalid)

    def test_timeout_redirect_and_nonlocal_address_are_rejected(self):
        def timeout(request):
            raise httpx.ReadTimeout("timeout", request=request)
        with self.assertRaises(ModelUnavailable):
            generate_local(self.root, self.finding, self.context, transport=httpx.MockTransport(timeout))
        redirect = httpx.MockTransport(lambda request: httpx.Response(302, headers={"location": "http://example.com"}))
        with self.assertRaises(ModelUnavailable):
            generate_local(self.root, self.finding, self.context, transport=redirect)
        with patch.dict(os.environ, {"VERAPATCH_MODEL_BASE_URL": "https://example.com/v1"}):
            with self.assertRaises(ModelUnavailable):
                generate_local(self.root, self.finding, self.context, transport=self.transport())
        with patch.dict(os.environ, {"VERAPATCH_MODEL_NAME": "gemma4:cloud"}):
            with self.assertRaises(ModelUnavailable):
                generate_local(self.root, self.finding, self.context, transport=self.transport())


if __name__ == "__main__":
    unittest.main()
