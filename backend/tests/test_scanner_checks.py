import json
import os
from pathlib import Path
import unittest
from unittest.mock import patch

from backend.app.runner import _container_command
from backend.app.scanner_checks import scanner_check


class ScannerCheckTests(unittest.TestCase):
    def check_report(self, kind, report, code=0, failure=None):
        def execute(command, name):
            for flag in ('--network=none', '--read-only', '--pull=never', '--user=65534:65534'):
                self.assertIn(flag, command)
            self.assertIn('timeout', command)
            return code, json.dumps(report), failure
        with patch.dict(os.environ, {f'VERAPATCH_{kind.upper()}_IMAGE': 'sha256:' + 'a' * 64}):
            return scanner_check(kind, 'candidate', Path('/sample'), Path('/reference'), 'test', execute, _container_command)

    def test_semgrep_requires_coverage_and_no_errors(self):
        self.assertEqual(self.check_report('semgrep', {'results': [], 'errors': []})['status'], 'INCONCLUSIVE')
        report = {'results': [], 'errors': [], 'paths': {'scanned': ['src/search.py']}}
        self.assertEqual(self.check_report('semgrep', report)['status'], 'PASS')
        report['errors'] = ['failed rule']
        self.assertEqual(self.check_report('semgrep', report)['status'], 'INCONCLUSIVE')

    def test_semgrep_command_preserves_rule_ids(self):
        captured = []
        def execute(command, name):
            captured.append(command)
            return 0, json.dumps({'results': [], 'errors': [], 'paths': {'scanned': ['src/search.py']}}), None
        with patch.dict(os.environ, {'VERAPATCH_SEMGREP_IMAGE': 'sha256:' + 'a' * 64}):
            result = scanner_check('semgrep', 'candidate', Path('/sample'), Path('/reference'), 'test', execute, _container_command)
        self.assertEqual(result['status'], 'PASS')
        self.assertIn('--no-rewrite-rule-ids', captured[0])

    def test_trivy_requires_manifest_inventory(self):
        self.assertEqual(self.check_report('trivy', {'Results': []})['status'], 'INCONCLUSIVE')
        report = {'Results': [{'Target': 'requirements.txt', 'Type': 'pip', 'Packages': [{'Name': 'flask', 'Version': '0.12'}]}]}
        self.assertEqual(self.check_report('trivy', report)['status'], 'PASS')
        report['Results'][0]['Vulnerabilities'] = [{'VulnerabilityID': 'CVE-test', 'PkgName': 'flask', 'InstalledVersion': '0.12', 'Title': 'Example', 'Severity': 'HIGH'}]
        self.assertEqual(self.check_report('trivy', report)['status'], 'FAIL')

    def test_execution_failure_never_passes(self):
        for code, expected in [(1, 'UNAVAILABLE'), (124, 'TIMED_OUT'), (125, 'UNAVAILABLE')]:
            self.assertEqual(self.check_report('semgrep', {}, code)['status'], expected)
        self.assertEqual(self.check_report('semgrep', {}, failure='output limit')['status'], 'UNAVAILABLE')

    def test_unpinned_image_does_not_execute(self):
        with patch.dict(os.environ, {'VERAPATCH_SEMGREP_IMAGE': 'latest'}):
            result = scanner_check('semgrep', 'sha', None, None, 'test', lambda *args: self.fail('executed'), _container_command)
        self.assertEqual(result['status'], 'UNAVAILABLE')
