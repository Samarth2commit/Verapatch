import io
import json
import tarfile
import unittest

from backend.app.github_scan import github_repo, source_archive, result_snapshot
from backend.app.hosted_semgrep import InvalidScan


class GithubScanTests(unittest.TestCase):
    def test_only_public_github_repo_urls_are_accepted(self):
        self.assertEqual(github_repo('https://github.com/example/repo.git'), ('example', 'repo'))
        for url in ('https://github.com.evil.test/example/repo', 'https://github.com@evil.test/a/b',
                    'https://github.com/a/b/tree/main', 'http://github.com/a/b',
                    'https://github.com/a/../', 'https://github.com/a/b?token=secret'):
            with self.subTest(url=url), self.assertRaises(InvalidScan):
                github_repo(url)

    def test_archive_only_copies_bounded_regular_source(self):
        raw = io.BytesIO()
        with tarfile.open(fileobj=raw, mode='w:gz') as archive:
            for name, contents in [('repo/Folder with spaces/app.py', b'eval(user)'), ('repo/README.md', b'text')]:
                entry = tarfile.TarInfo(name)
                entry.size = len(contents)
                archive.addfile(entry, io.BytesIO(contents))
            entry = tarfile.TarInfo('repo/symlink.py')
            entry.type = tarfile.SYMTYPE
            entry.linkname = '/etc/passwd'
            archive.addfile(entry)
        packed, count = source_archive(raw.getvalue())
        self.assertEqual(count, 1)
        with tarfile.open(fileobj=io.BytesIO(packed), mode='r:gz') as archive:
            self.assertEqual(archive.getnames(), ['src/Folder with spaces/app.py'])

    def test_archive_rejects_traversal_paths(self):
        for name in ('repo/../outside.py', '/repo/absolute.py', 'repo/a\\b.py', 'repo/bad\nname.py'):
            raw = io.BytesIO()
            with tarfile.open(fileobj=raw, mode='w:gz') as archive:
                entry = tarfile.TarInfo(name)
                entry.size = 1
                archive.addfile(entry, io.BytesIO(b'x'))
            with self.subTest(name=name), self.assertRaises(InvalidScan):
                source_archive(raw.getvalue())

    def test_report_requires_live_coverage_and_safe_locations(self):
        report = {'version': '1.188.0', 'errors': [], 'paths': {'scanned': ['src/app.py']},
                  'results': [{'path': 'src/app.py', 'start': {'line': 3},
                               'extra': {'severity': 'WARNING', 'message': 'Dynamic evaluation'}}]}
        result = result_snapshot(json.dumps(report).encode(), ('owner', 'repo'), 'a' * 40, 'sha256:rules', 1)
        self.assertEqual(result['findings'][0]['location'], 'app.py:3')
        self.assertIn('1/1', result['coverage'])
        report['results'][0]['path'] = '../secret'
        with self.assertRaises(InvalidScan):
            result_snapshot(json.dumps(report).encode(), ('owner', 'repo'), 'a' * 40, 'sha256:rules', 1)
        report['errors'] = ['parse error']
        with self.assertRaises(InvalidScan):
            result_snapshot(json.dumps(report).encode(), ('owner', 'repo'), 'a' * 40, 'sha256:rules', 1)


if __name__ == '__main__':
    unittest.main()
