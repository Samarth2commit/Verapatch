import {
  Finding,
  RemediationJob,
  ValidationRun,
  PullRequest,
  SecurityPolicy,
  AuditEvent,
  Project,
} from '../types';

export const mockProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'VeraPatch Demo Repository',
    repository: 'verapatch/verapatch-demo',
    defaultBranch: 'main',
    language: 'Python',
    framework: 'FastAPI / SQLAlchemy',
    runtime: 'Python 3.12 (Debian Bookworm)',
    lastScanAt: '2026-09-28T00:42:15Z',
    openFindingsCount: { critical: 1, high: 2, medium: 2, low: 1 },
    activeRemediationsCount: 2,
    pipelineStatus: 'HEALTHY',
    scannerConfig: {
      semgrep: true,
      trivy: true,
      schedule: 'On every push to PR & main',
    },
    sandboxConfig: {
      isolatedContainer: 'ghcr.io/verapatch/sandbox-python312:v2.4.1',
      runtimeVersion: 'Python 3.12.3',
      testCommand: 'pytest tests/ -v --cov=src',
    },
  },
  {
    id: 'proj-2',
    name: 'Payments Core Service',
    repository: 'verapatch/payments-service',
    defaultBranch: 'main',
    language: 'TypeScript',
    framework: 'Node.js / Express',
    runtime: 'Node.js 20.x LTS',
    lastScanAt: '2026-09-27T22:15:00Z',
    openFindingsCount: { critical: 0, high: 1, medium: 3, low: 0 },
    activeRemediationsCount: 1,
    pipelineStatus: 'HEALTHY',
    scannerConfig: {
      semgrep: true,
      trivy: true,
      schedule: 'Daily at 00:00 UTC',
    },
    sandboxConfig: {
      isolatedContainer: 'ghcr.io/verapatch/sandbox-node20:v1.9.0',
      runtimeVersion: 'Node 20.11.0',
      testCommand: 'npm test -- --ci',
    },
  },
  {
    id: 'proj-3',
    name: 'Auth Gateway Service',
    repository: 'verapatch/auth-gateway',
    defaultBranch: 'main',
    language: 'Go',
    framework: 'Gin / GORM',
    runtime: 'Go 1.22',
    lastScanAt: '2026-09-27T18:30:00Z',
    openFindingsCount: { critical: 1, high: 0, medium: 1, low: 2 },
    activeRemediationsCount: 0,
    pipelineStatus: 'WARNING',
    scannerConfig: {
      semgrep: true,
      trivy: false,
      schedule: 'On every push',
    },
    sandboxConfig: {
      isolatedContainer: 'ghcr.io/verapatch/sandbox-golang122:v1.2.0',
      runtimeVersion: 'Go 1.22.1',
      testCommand: 'go test -v ./...',
    },
  },
];

export const mockFindings: Finding[] = [
  {
    id: 'find-1024',
    findingKey: 'VP-1024',
    title: 'SQL Injection in user search query',
    scanner: 'SEMGREP',
    severity: 'HIGH',
    cwe: 'CWE-89',
    ruleId: 'python.fastapi.security.sql-injection-raw-query',
    repository: 'verapatch/verapatch-demo',
    branch: 'main',
    file: 'src/database/query.py',
    line: 142,
    endLine: 147,
    codeSnippet: `def search_users_by_query(db_session, search_term: str, role_filter: str = None):\n    # UNSAFE: String concatenation in raw SQL query string\n    query = f"SELECT id, username, email, role FROM users WHERE username LIKE '%{search_term}%'"\n    if role_filter:\n        query += f" AND role = '{role_filter}'"\n    return db_session.execute(query).fetchall()`,
    description:
      'Untrusted input `search_term` and `role_filter` are formatted directly into a raw SQL query string without parameter binding, allowing attackers to manipulate database queries or bypass authentication controls.',
    securityEvidence:
      'Data flow trace shows user-supplied URL parameter `q` from FastAPI route `/api/v1/users/search` passed unmodified to `search_users_by_query()` in `query.py:142`.',
    status: 'PR_CREATED',
    createdAt: '2026-09-28T00:25:00Z',
    detectedAt: '2026-09-28T00:25:00Z',
    remediationJobId: 'rem-1024',
    prNumber: 142,
  },
  {
    id: 'find-1025',
    findingKey: 'VP-1025',
    title: 'OS Command Injection in PDF report generator',
    scanner: 'SEMGREP',
    severity: 'CRITICAL',
    cwe: 'CWE-78',
    ruleId: 'python.security.injection.subprocess-shell-true',
    repository: 'verapatch/verapatch-demo',
    branch: 'main',
    file: 'src/utils/pdf_generator.py',
    line: 58,
    endLine: 62,
    codeSnippet: `def convert_html_to_pdf(input_html_path: str, output_pdf_name: str):\n    # UNSAFE: shell=True with unescaped filename argument\n    cmd = f"wkhtmltopdf --page-size A4 {input_html_path} /tmp/reports/{output_pdf_name}.pdf"\n    subprocess.call(cmd, shell=True)\n    return f"/tmp/reports/{output_pdf_name}.pdf"`,
    description:
      'Passing unescaped user-controlled filename `output_pdf_name` into `subprocess.call` with `shell=True` allows remote code execution via shell metacharacters (e.g. `; rm -rf /;`).',
    securityEvidence:
      'Sink reached at `pdf_generator.py:60` with shell execution context enabled. Parameter origin: POST `/api/reports/export`.',
    status: 'VALIDATION_FAILED',
    createdAt: '2026-09-28T00:15:00Z',
    detectedAt: '2026-09-28T00:15:00Z',
    remediationJobId: 'rem-1025',
  },
  {
    id: 'find-1026',
    findingKey: 'VP-1026',
    title: 'Vulnerable Dependency: urllib3 Cookie / Header injection',
    scanner: 'TRIVY',
    severity: 'HIGH',
    cve: 'CVE-2023-45803',
    ruleId: 'trivy.sca.python.urllib3.cve-2023-45803',
    repository: 'verapatch/verapatch-demo',
    branch: 'main',
    file: 'requirements.txt',
    line: 18,
    codeSnippet: `fastapi==0.110.0\nuvicorn==0.28.0\nSQLAlchemy==2.0.28\nurllib3==1.26.17\npytest==8.1.1`,
    description:
      'urllib3 versions prior to 2.0.7 / 1.26.18 fail to strip HTTP request body and headers during cross-domain 303 redirects, leading to credential and sensitive payload leaks.',
    securityEvidence:
      'Direct dependency `urllib3==1.26.17` detected in `requirements.txt`. Safe version is `>= 2.0.7` or `>= 1.26.18`.',
    dependencyInfo: {
      packageName: 'urllib3',
      installedVersion: '1.26.17',
      vulnerableVersions: '< 1.26.18, >= 2.0.0, < 2.0.7',
      fixedVersion: '2.0.7',
    },
    status: 'PR_CREATED',
    createdAt: '2026-09-27T23:50:00Z',
    detectedAt: '2026-09-27T23:50:00Z',
    remediationJobId: 'rem-1026',
    prNumber: 141,
  },
  {
    id: 'find-1027',
    findingKey: 'VP-1027',
    title: 'Cross-Site Scripting (XSS) in Markdown Comment View',
    scanner: 'SEMGREP',
    severity: 'MEDIUM',
    cwe: 'CWE-79',
    ruleId: 'typescript.react.security.dangerously-set-inner-html',
    repository: 'verapatch/payments-service',
    branch: 'main',
    file: 'src/components/MarkdownView.tsx',
    line: 84,
    codeSnippet: `export const MarkdownView = ({ rawMarkdown }: { rawMarkdown: string }) => {\n  const renderedHtml = parseMarkdown(rawMarkdown);\n  return <div dangerouslySetInnerHTML={{ __html: renderedHtml }} className="prose" />;\n};`,
    description:
      'Rendering unescaped HTML content using `dangerouslySetInnerHTML` allows attackers to inject malicious JavaScript via SVG or anchor tag payloads.',
    securityEvidence:
      'Raw user input from webhook payload passed directly into innerHTML renderer without DOMPurify sanitization.',
    status: 'VALIDATION_RUNNING',
    createdAt: '2026-09-28T00:30:00Z',
    detectedAt: '2026-09-28T00:30:00Z',
    remediationJobId: 'rem-1027',
  },
  {
    id: 'find-1028',
    findingKey: 'VP-1028',
    title: 'Hardcoded Fallback Secret in JWT Authentication Handler',
    scanner: 'SEMGREP',
    severity: 'HIGH',
    cwe: 'CWE-798',
    ruleId: 'python.auth.security.hardcoded-jwt-secret-fallback',
    repository: 'verapatch/verapatch-demo',
    branch: 'main',
    file: 'src/auth/jwt_handler.py',
    line: 31,
    codeSnippet: `JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev_insecure_default_secret_key_12345")\nJWT_ALGORITHM = "HS256"\n\ndef decode_token(token: str):\n    return jwt.decode(token, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM])`,
    description:
      'A predictable default fallback string is used when the `JWT_SECRET_KEY` environment variable is not defined, enabling token forgery.',
    securityEvidence:
      'Hardcoded fallback string `dev_insecure_default_secret_key_12345` discovered in production auth module.',
    status: 'ANALYZING',
    createdAt: '2026-09-28T00:40:00Z',
    detectedAt: '2026-09-28T00:40:00Z',
  },
  {
    id: 'find-1029',
    findingKey: 'VP-1029',
    title: 'Open Redirect in OAuth Callback Handler',
    scanner: 'SEMGREP',
    severity: 'MEDIUM',
    cwe: 'CWE-601',
    ruleId: 'python.fastapi.security.open-redirect-unvalidated-next-url',
    repository: 'verapatch/verapatch-demo',
    branch: 'main',
    file: 'src/auth/oauth_routes.py',
    line: 112,
    codeSnippet: `@router.get("/oauth/callback")\ndef oauth_callback(code: str, next_url: str = "/dashboard"):\n    token = exchange_code(code)\n    # UNSAFE: Redirecting directly to user-controlled next_url\n    return RedirectResponse(url=next_url)`,
    description:
      'The OAuth callback redirects the user to an unvalidated query parameter `next_url`, which can allow external phishing redirects.',
    securityEvidence:
      'Redirect URL is not validated against allowed domain host whitelist.',
    status: 'RESOLVED',
    createdAt: '2026-09-27T16:00:00Z',
    detectedAt: '2026-09-27T16:00:00Z',
    prNumber: 138,
  },
  {
    id: 'find-1030',
    findingKey: 'VP-1030',
    title: 'Insecure Deserialization in Background Cache Worker',
    scanner: 'SEMGREP',
    severity: 'CRITICAL',
    cwe: 'CWE-502',
    ruleId: 'python.security.deserialization.pickle-loads',
    repository: 'verapatch/auth-gateway',
    branch: 'main',
    file: 'src/workers/cache.py',
    line: 73,
    codeSnippet: `def get_cached_session(redis_client, session_id: str):\n    raw_bytes = redis_client.get(f"session:{session_id}")\n    if not raw_bytes:\n        return None\n    # UNSAFE: Python pickle deserialization of untrusted redis payload\n    return pickle.loads(raw_bytes)`,
    description:
      'Using `pickle.loads` to deserialize session data allows arbitrary code execution if the Redis datastore is compromised or contains untrusted input.',
    securityEvidence:
      'Binary deserialization sink `pickle.loads` called on cache retrieval.',
    status: 'NEW',
    createdAt: '2026-09-28T00:50:00Z',
    detectedAt: '2026-09-28T00:50:00Z',
  },
  {
    id: 'find-1031',
    findingKey: 'VP-1031',
    title: 'Outdated Axios Dependency (SSRF in Proxy Configuration)',
    scanner: 'TRIVY',
    severity: 'MEDIUM',
    cve: 'CVE-2023-45857',
    ruleId: 'trivy.sca.npm.axios.cve-2023-45857',
    repository: 'verapatch/payments-service',
    branch: 'main',
    file: 'package.json',
    line: 24,
    codeSnippet: `"dependencies": {\n  "express": "^4.18.2",\n  "axios": "0.27.2",\n  "dotenv": "^16.3.1"\n}`,
    description:
      'Axios <= 1.5.1 is vulnerable to Server-Side Request Forgery (SSRF) when configuring proxy instances with relative redirects.',
    securityEvidence:
      'Vulnerable version `0.27.2` discovered in `package.json`. Safe version: `>= 1.6.0`.',
    dependencyInfo: {
      packageName: 'axios',
      installedVersion: '0.27.2',
      vulnerableVersions: '<= 1.5.1',
      fixedVersion: '1.6.0',
    },
    status: 'QUEUED',
    createdAt: '2026-09-28T00:45:00Z',
    detectedAt: '2026-09-28T00:45:00Z',
  },
];

export const mockContext1024 = {
  repository: 'verapatch/verapatch-demo',
  language: 'Python',
  framework: 'FastAPI / SQLAlchemy 2.0',
  runtime: 'Python 3.12.3',
  database: 'PostgreSQL 15',
  dependencies: [
    { name: 'fastapi', version: '0.110.0', isDirect: true },
    { name: 'SQLAlchemy', version: '2.0.28', isDirect: true },
    { name: 'psycopg2-binary', version: '2.9.9', isDirect: true },
    { name: 'pydantic', version: '2.6.4', isDirect: true },
  ],
  relevantFiles: [
    {
      path: 'src/database/query.py',
      purpose: 'User query execution functions and DB session wrappers',
      reason: 'Contains vulnerable function search_users_by_query() at line 142',
    },
    {
      path: 'src/api/routes/users.py',
      purpose: 'FastAPI route endpoints for user management',
      reason: 'Incoming search endpoint passes query parameters into search_users_by_query',
    },
    {
      path: 'src/database/connection.py',
      purpose: 'SQLAlchemy engine and sessionmaker config',
      reason: 'Defines database driver and bound query execution dialect (PostgreSQL)',
    },
    {
      path: 'tests/test_user_query.py',
      purpose: 'Unit test suite validating user search behavior and query safety',
      reason: 'Contains test_user_query_validation() and regression assertions',
    },
  ],
  relevantSymbols: [
    {
      name: 'search_users_by_query',
      type: 'function' as const,
      file: 'src/database/query.py',
      reason: 'Primary vulnerable function requiring parameterization patch',
    },
    {
      name: 'get_db_session',
      type: 'function' as const,
      file: 'src/database/connection.py',
      reason: 'Session dependency yielding SQLAlchemy Session instance',
    },
    {
      name: 'search_users_endpoint',
      type: 'route' as const,
      file: 'src/api/routes/users.py',
      reason: 'Upstream caller that parses HTTP query string',
    },
  ],
  relevantTests: [
    {
      file: 'tests/test_user_query.py',
      testName: 'test_user_query_validation',
      status: 'PASSED' as const,
      reason: 'Verifies SQL injection payloads are safely handled as parameter literals',
    },
    {
      file: 'tests/test_user_query.py',
      testName: 'test_search_with_role_filter',
      status: 'PASSED' as const,
      reason: 'Verifies role filter criteria works properly when combined with query term',
    },
  ],
  configDetails: [
    { key: 'ORM Dialect', value: 'SQLAlchemy 2.0 text() with bound named parameters' },
    { key: 'Session Type', value: 'Scoped Session (Asyncpg / Psycopg2)' },
    { key: 'SQLAlchemy Safe Query Standard', value: 'text("... :param").bindparams(param=...)' },
  ],
  environmentConstraints: [
    'Must remain backward compatible with SQLAlchemy 2.x cursor execution format',
    'Must not alter return tuple signature (id, username, email, role)',
    'Must handle optional role_filter without dynamic string formatting',
  ],
  selectionRationale: [
    'Targeted database access layer file src/database/query.py instead of entire backend codebase',
    'Loaded SQLAlchemy 2.0 version constraints to avoid deprecated 1.4 execute syntax',
    'Identified specific test file tests/test_user_query.py for sandbox verification',
    'Excluded unrelated billing, auth, and frontend code to optimize token usage and accuracy',
  ],
};

export const mockRemediation1024: RemediationJob = {
  id: 'rem-1024',
  findingId: 'find-1024',
  findingKey: 'VP-1024',
  findingTitle: 'SQL Injection in user search query',
  repository: 'verapatch/verapatch-demo',
  severity: 'HIGH',
  currentStage: 'PR',
  status: 'PR_CREATED',
  currentAttempt: 2,
  maxAttempts: 3,
  prId: 'pr-142',
  prNumber: 142,
  createdAt: '2026-09-28T00:25:30Z',
  updatedAt: '2026-09-28T00:42:00Z',
  activeContext: mockContext1024,
  attempts: [
    {
      id: 'att-1024-1',
      attemptNumber: 1,
      status: 'FAILED',
      createdAt: '2026-09-28T00:26:00Z',
      completedAt: '2026-09-28T00:32:00Z',
      candidatePatch: {
        id: 'patch-1024-1',
        attemptNumber: 1,
        model: 'Claude 3.5 Sonnet (2024-10-22)',
        promptTokens: 1420,
        completionTokens: 380,
        diff: `--- a/src/database/query.py
+++ b/src/database/query.py
@@ -140,8 +140,9 @@ def search_users_by_query(db_session, search_term: str, role_filter: str = None):
-    query = f"SELECT id, username, email, role FROM users WHERE username LIKE '%{search_term}%'"
-    if role_filter:
-        query += f" AND role = '{role_filter}'"
-    return db_session.execute(query).fetchall()
+    # Sanitizing search_term with regex substitution
+    sanitized_term = re.sub(r"[^a-zA-Z0-9_ -]", "", search_term)
+    query = f"SELECT id, username, email, role FROM users WHERE username LIKE '%{sanitized_term}%'"
+    if role_filter:
+        sanitized_role = re.sub(r"[^a-zA-Z0-9_]", "", role_filter)
+        query += f" AND role = '{sanitized_role}'"
+    return db_session.execute(query).fetchall()`,
        changedFiles: [
          {
            path: 'src/database/query.py',
            additions: 6,
            deletions: 4,
          },
        ],
        summary:
          'Attempted to neutralize SQL injection by stripping non-alphanumeric characters using regex sanitization.',
        whyFixGenerated:
          'Agent attempted string sanitization approach instead of parameterized query binding.',
        createdAt: '2026-09-28T00:26:45Z',
      },
      failureReason: {
        category: 'UNIT_TEST_FAILURE',
        summary: 'Unit test test_user_query_validation failed.',
        rawEvidence:
          'AssertionError: Expected query to utilize parameterized binding (:search_param). Found raw string formatting in database cursor call.',
        feedbackPrompt:
          'Validation sandbox failed on tests/test_user_query.py:test_user_query_validation. String sanitization via regex is rejected by security policy. You MUST use SQLAlchemy 2.0 parameterized binding with text() and bound parameters dict.',
      },
      policyEvaluation: {
        passed: true,
        checks: [
          { rule: 'Protected Paths Check', passed: true, details: 'File is not in protected list' },
          { rule: 'Max Diff Size (< 100 lines)', passed: true, details: 'Diff is 10 lines' },
        ],
      },
      validationRun: {
        id: 'val-run-00240',
        validationKey: 'VP-VAL-00240',
        findingId: 'find-1024',
        findingKey: 'VP-1024',
        attemptNumber: 1,
        overallStatus: 'FAIL',
        sandboxId: 'sbx-container-09a2f',
        environment: 'Isolated Docker (Python 3.12, Postgres 15 testcontainer)',
        startedAt: '2026-09-28T00:27:00Z',
        finishedAt: '2026-09-28T00:32:00Z',
        durationMs: 5000,
        checks: [
          {
            id: 'chk-1',
            name: 'Build',
            status: 'PASSED',
            durationMs: 420,
            outputSummary: 'Python bytecode compiled cleanly. No syntax errors.',
            logs: [
              '[10:27:01] Initializing isolated sandbox container sbx-container-09a2f...',
              '[10:27:02] Mounting candidate patch diff...',
              '[10:27:03] Running `python -m py_compile src/database/query.py` -> 0 exit code',
            ],
          },
          {
            id: 'chk-2',
            name: 'Unit Tests',
            status: 'FAILED',
            durationMs: 1420,
            outputSummary: '1 failed, 12 passed in 1.42s',
            errorDetail: {
              failedTest: 'tests/test_user_query.py::test_user_query_validation',
              expected: 'Parameterized query with SQLAlchemy text() binding',
              received: 'Raw query string format f"SELECT ... WHERE username LIKE \'%{sanitized_term}%\'"',
              rawTrace: `FAILED tests/test_user_query.py::test_user_query_validation - AssertionError: Query passed to db_session.execute() must be an instance of sqlalchemy.sql.elements.TextClause or ClauseElement with bound params, received raw str`,
            },
            logs: [
              '[10:27:05] Running pytest tests/test_user_query.py -v...',
              '[10:27:06] tests/test_user_query.py::test_basic_user_search PASSED [ 50%]',
              '[10:27:06] tests/test_user_query.py::test_user_query_validation FAILED [100%]',
              '[10:27:06] AssertionError: Query must use parameterized binding',
            ],
          },
          {
            id: 'chk-3',
            name: 'Integration Tests',
            status: 'SKIPPED',
            durationMs: 0,
            outputSummary: 'Skipped due to prior unit test failure.',
            logs: ['[10:27:07] Stage skipped.'],
          },
          {
            id: 'chk-4',
            name: 'Semgrep Rescan',
            status: 'FAILED',
            durationMs: 980,
            outputSummary: '1 security finding still detected by Semgrep scanner.',
            errorDetail: {
              ruleViolated: 'python.fastapi.security.sql-injection-raw-query',
              rawTrace: 'src/database/query.py:144: query string formatted with variables in execute() call',
            },
            logs: [
              '[10:27:08] Executing Semgrep CLI rescan on modified files...',
              '[10:27:09] 1 finding reported: python.fastapi.security.sql-injection-raw-query',
            ],
          },
          {
            id: 'chk-5',
            name: 'Trivy Rescan',
            status: 'SKIPPED',
            durationMs: 0,
            outputSummary: 'Skipped.',
            logs: [],
          },
          {
            id: 'chk-6',
            name: 'Regression Check',
            status: 'SKIPPED',
            durationMs: 0,
            outputSummary: 'Skipped.',
            logs: [],
          },
        ],
      },
    },
    {
      id: 'att-1024-2',
      attemptNumber: 2,
      status: 'PASSED',
      createdAt: '2026-09-28T00:33:00Z',
      completedAt: '2026-09-28T00:42:00Z',
      candidatePatch: {
        id: 'patch-1024-2',
        attemptNumber: 2,
        model: 'Claude 3.5 Sonnet (2024-10-22)',
        promptTokens: 1850,
        completionTokens: 420,
        diff: `--- a/src/database/query.py
+++ b/src/database/query.py
@@ -1,5 +1,6 @@
 import logging
+from sqlalchemy import text
 
 logger = logging.getLogger(__name__)
 
@@ -140,8 +141,12 @@ def search_users_by_query(db_session, search_term: str, role_filter: str = None):
-    query = f"SELECT id, username, email, role FROM users WHERE username LIKE '%{search_term}%'"
-    if role_filter:
-        query += f" AND role = '{role_filter}'"
-    return db_session.execute(query).fetchall()
+    query_str = "SELECT id, username, email, role FROM users WHERE username LIKE :search_pattern"
+    params = {"search_pattern": f"%{search_term}%"}
+    if role_filter:
+        query_str += " AND role = :role_filter"
+        params["role_filter"] = role_filter
+    return db_session.execute(text(query_str), params).fetchall()`,
        changedFiles: [
          {
            path: 'src/database/query.py',
            additions: 7,
            deletions: 4,
          },
        ],
        summary:
          'Refactored raw SQL string concatenation into SQLAlchemy text() with bound named parameters (:search_pattern and :role_filter).',
        whyFixGenerated:
          'Revised based on Retry Controller feedback evidence from Attempt 1 unit test failure. Uses strictly parameterized queries to eliminate CWE-89.',
        createdAt: '2026-09-28T00:34:15Z',
      },
      policyEvaluation: {
        passed: true,
        checks: [
          { rule: 'Protected Paths Check', passed: true, details: 'File is not in protected list' },
          { rule: 'Max Diff Size (< 100 lines)', passed: true, details: 'Diff is 11 lines' },
          { rule: 'Required Security Policy Gates', passed: true, details: 'All 4 baseline gates passed' },
        ],
      },
      validationRun: {
        id: 'val-run-00241',
        validationKey: 'VP-VAL-00241',
        findingId: 'find-1024',
        findingKey: 'VP-1024',
        attemptNumber: 2,
        overallStatus: 'PASS',
        sandboxId: 'sbx-container-18c7e',
        environment: 'Isolated Docker (Python 3.12, Postgres 15 testcontainer)',
        startedAt: '2026-09-28T00:35:00Z',
        finishedAt: '2026-09-28T00:41:30Z',
        durationMs: 6500,
        checks: [
          {
            id: 'chk-1',
            name: 'Build',
            status: 'PASSED',
            durationMs: 380,
            outputSummary: 'Compiled cleanly. AST inspection verified valid syntax.',
            logs: [
              '[10:35:01] Container sbx-container-18c7e initialized.',
              '[10:35:02] Applied patch diff cleanly to working tree.',
              '[10:35:03] Python AST validation -> Clean PASS.',
            ],
          },
          {
            id: 'chk-2',
            name: 'Unit Tests',
            status: 'PASSED',
            durationMs: 1250,
            outputSummary: '13 passed, 0 failed in 1.25s (100% pass rate)',
            logs: [
              '[10:35:05] Running pytest tests/test_user_query.py -v',
              '[10:35:06] tests/test_user_query.py::test_basic_user_search PASSED [ 33%]',
              '[10:35:06] tests/test_user_query.py::test_user_query_validation PASSED [ 66%]',
              '[10:35:06] tests/test_user_query.py::test_search_with_role_filter PASSED [100%]',
              '[10:35:07] Unit test suite passed with 0 errors.',
            ],
          },
          {
            id: 'chk-3',
            name: 'Integration Tests',
            status: 'PASSED',
            durationMs: 2400,
            outputSummary: '6 integration scenarios verified against real PostgreSQL testcontainer.',
            logs: [
              '[10:35:08] Bootstrapping PostgreSQL 15 testcontainer...',
              '[10:35:09] Executing API integration suites /api/v1/users/search...',
              '[10:35:10] Verified SQL injection payload "\' OR 1=1 --" safely matched 0 records.',
              '[10:35:10] Integration tests: 6 passed.',
            ],
          },
          {
            id: 'chk-4',
            name: 'Semgrep Rescan',
            status: 'PASSED',
            durationMs: 820,
            outputSummary: '0 findings reported. Rule python.fastapi.security.sql-injection-raw-query resolved.',
            logs: [
              '[10:35:11] Running Semgrep scanner on src/database/query.py...',
              '[10:35:12] Rule python.fastapi.security.sql-injection-raw-query: NO MATCHES (CLEAN)',
              '[10:35:12] Scanner exit code 0.',
            ],
          },
          {
            id: 'chk-5',
            name: 'Trivy Rescan',
            status: 'PASSED',
            durationMs: 740,
            outputSummary: '0 new vulnerable dependencies introduced in AST import graph.',
            logs: [
              '[10:35:13] Running Trivy AST dependency and secret scanner...',
              '[10:35:14] Clean scan.',
            ],
          },
          {
            id: 'chk-6',
            name: 'Regression Check',
            status: 'PASSED',
            durationMs: 910,
            outputSummary: 'Full test suite regression diff: 142/142 tests passed.',
            logs: [
              '[10:35:15] Running full repository regression suite...',
              '[10:35:16] 142 passed, 0 failed, 0 warnings.',
            ],
          },
        ],
      },
    },
  ],
};

export const mockValidationRuns: ValidationRun[] = [
  mockRemediation1024.attempts[1].validationRun!,
  mockRemediation1024.attempts[0].validationRun!,
  {
    id: 'val-run-00239',
    validationKey: 'VP-VAL-00239',
    findingId: 'find-1025',
    findingKey: 'VP-1025',
    attemptNumber: 1,
    overallStatus: 'FAIL',
    sandboxId: 'sbx-container-04f11',
    environment: 'Isolated Docker (Python 3.12)',
    startedAt: '2026-09-28T00:18:00Z',
    finishedAt: '2026-09-28T00:22:00Z',
    durationMs: 4000,
    checks: [
      {
        id: 'chk-239-1',
        name: 'Build',
        status: 'PASSED',
        durationMs: 310,
        outputSummary: 'Build passed.',
        logs: ['[10:18:01] Code compiled.'],
      },
      {
        id: 'chk-239-2',
        name: 'Unit Tests',
        status: 'FAILED',
        durationMs: 1100,
        outputSummary: 'Test test_pdf_generation_escaped failed.',
        errorDetail: {
          failedTest: 'tests/test_pdf.py::test_pdf_generation_escaped',
          expected: 'subprocess.run with list arguments and shell=False',
          received: 'shlex.quote with shell=True',
          rawTrace: 'AssertionError: Security policy forbids shell=True in subprocess calls',
        },
        logs: [
          '[10:18:05] Running test_pdf.py...',
          '[10:18:06] FAILED: Policy test failure - shell=True remains present.',
        ],
      },
      {
        id: 'chk-239-3',
        name: 'Integration Tests',
        status: 'SKIPPED',
        durationMs: 0,
        outputSummary: 'Skipped.',
        logs: [],
      },
      {
        id: 'chk-239-4',
        name: 'Semgrep Rescan',
        status: 'FAILED',
        durationMs: 780,
        outputSummary: 'Semgrep flagged subprocess-shell-true rule.',
        logs: ['[10:18:08] 1 finding flagged.'],
      },
      {
        id: 'chk-239-5',
        name: 'Trivy Rescan',
        status: 'SKIPPED',
        durationMs: 0,
        outputSummary: 'Skipped.',
        logs: [],
      },
      {
        id: 'chk-239-6',
        name: 'Regression Check',
        status: 'SKIPPED',
        durationMs: 0,
        outputSummary: 'Skipped.',
        logs: [],
      },
    ],
  },
  {
    id: 'val-run-00238',
    validationKey: 'VP-VAL-00238',
    findingId: 'find-1026',
    findingKey: 'VP-1026',
    attemptNumber: 1,
    overallStatus: 'PASS',
    sandboxId: 'sbx-container-01a99',
    environment: 'Isolated Docker (Python 3.12)',
    startedAt: '2026-09-27T23:55:00Z',
    finishedAt: '2026-09-28T00:01:00Z',
    durationMs: 5200,
    checks: [
      {
        id: 'chk-238-1',
        name: 'Build',
        status: 'PASSED',
        durationMs: 400,
        outputSummary: 'pip install requirements.txt passed with no dependency conflicts.',
        logs: ['[23:55:02] Resolving wheels for urllib3==2.0.7... Done.'],
      },
      {
        id: 'chk-238-2',
        name: 'Unit Tests',
        status: 'PASSED',
        durationMs: 1800,
        outputSummary: 'All 84 unit tests passed.',
        logs: ['[23:55:04] 84 passed.'],
      },
      {
        id: 'chk-238-3',
        name: 'Integration Tests',
        status: 'PASSED',
        durationMs: 1400,
        outputSummary: 'HTTP client integration suites passed.',
        logs: ['[23:55:06] Verified redirect handling.'],
      },
      {
        id: 'chk-238-4',
        name: 'Semgrep Rescan',
        status: 'PASSED',
        durationMs: 500,
        outputSummary: 'Clean.',
        logs: [],
      },
      {
        id: 'chk-238-5',
        name: 'Trivy Rescan',
        status: 'PASSED',
        durationMs: 650,
        outputSummary: 'CVE-2023-45803 resolved. 0 vulnerabilities reported.',
        logs: ['[23:55:08] Trivy SCA scan: 0 CVEs.'],
      },
      {
        id: 'chk-238-6',
        name: 'Regression Check',
        status: 'PASSED',
        durationMs: 450,
        outputSummary: 'Full suite clean.',
        logs: [],
      },
    ],
  },
];

export const mockPullRequests: PullRequest[] = [
  {
    id: 'pr-142',
    number: 142,
    title: 'Fix SQL Injection in user search query (VP-1024)',
    repository: 'verapatch/verapatch-demo',
    branch: 'verapatch/fix-vp-1024-sql-injection',
    baseBranch: 'main',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    findingTitle: 'SQL Injection in user search query',
    severity: 'HIGH',
    status: 'OPEN',
    author: 'verapatch-bot[bot]',
    reviewer: 'Security Review Team',
    reviewerStatus: 'PENDING',
    validationSummary: {
      totalChecks: 6,
      passedChecks: 6,
    },
    securityEvidenceSummary:
      'Verified in Isolated Sandbox #VP-VAL-00241: Build, Unit Tests, Integration Tests with live Postgres, Semgrep Rescan (0 findings), and full test regression PASSED.',
    diffStats: {
      filesChanged: 1,
      additions: 7,
      deletions: 4,
    },
    diff: `--- a/src/database/query.py
+++ b/src/database/query.py
@@ -1,5 +1,6 @@
 import logging
+from sqlalchemy import text
 
 logger = logging.getLogger(__name__)
 
@@ -140,8 +141,12 @@ def search_users_by_query(db_session, search_term: str, role_filter: str = None):
-    query = f"SELECT id, username, email, role FROM users WHERE username LIKE '%{search_term}%'"
-    if role_filter:
-        query += f" AND role = '{role_filter}'"
-    return db_session.execute(query).fetchall()
+    query_str = "SELECT id, username, email, role FROM users WHERE username LIKE :search_pattern"
+    params = {"search_pattern": f"%{search_term}%"}
+    if role_filter:
+        query_str += " AND role = :role_filter"
+        params["role_filter"] = role_filter
+    return db_session.execute(text(query_str), params).fetchall()`,
    createdAt: '2026-09-28T00:42:00Z',
    url: 'https://github.com/verapatch/verapatch-demo/pull/142',
    comments: [
      {
        id: 'c-1',
        author: 'verapatch-bot[bot]',
        role: 'VeraPatch Orchestrator',
        text: `### 🛡️ VeraPatch Automated Remediation Report\n\n**Finding:** [VP-1024](https://verapatch.io/findings/find-1024) — SQL Injection in user search query (CWE-89)\n**Attempt:** 2 of 3 (Attempt 1 rejected after unit test validation)\n\n#### 🔍 Validation Evidence\n- **Build**: PASS (Compiled cleanly)\n- **Unit Tests**: PASS (13/13 passed)\n- **Integration Tests**: PASS (Postgres testcontainer)\n- **Semgrep Rescan**: PASS (0 findings for \`python.fastapi.security.sql-injection-raw-query\`)\n- **Trivy Rescan**: PASS\n- **Regression Check**: PASS (142/142 passed)\n\n*Note: In accordance with security policy, this PR requires human review and sign-off before merge.*`,
        createdAt: '2026-09-28T00:42:05Z',
      },
    ],
  },
  {
    id: 'pr-141',
    number: 141,
    title: 'Bump urllib3 to 2.0.7 to remediate CVE-2023-45803 (VP-1026)',
    repository: 'verapatch/verapatch-demo',
    branch: 'verapatch/fix-vp-1026-urllib3',
    baseBranch: 'main',
    findingId: 'find-1026',
    findingKey: 'VP-1026',
    findingTitle: 'Vulnerable Dependency: urllib3',
    severity: 'HIGH',
    status: 'IN_REVIEW',
    author: 'verapatch-bot[bot]',
    reviewer: 'Alex Chen (SecOps)',
    reviewerStatus: 'PENDING',
    validationSummary: {
      totalChecks: 6,
      passedChecks: 6,
    },
    securityEvidenceSummary: 'Trivy SCA confirmed CVE-2023-45803 resolved with urllib3==2.0.7.',
    diffStats: {
      filesChanged: 1,
      additions: 1,
      deletions: 1,
    },
    diff: `--- a/requirements.txt
+++ b/requirements.txt
@@ -18,1 +18,1 @@
-urllib3==1.26.17
+urllib3==2.0.7`,
    createdAt: '2026-09-28T00:02:00Z',
    url: 'https://github.com/verapatch/verapatch-demo/pull/141',
    comments: [],
  },
  {
    id: 'pr-138',
    number: 138,
    title: 'Sanitize redirect URI in OAuth callback handler (VP-1029)',
    repository: 'verapatch/verapatch-demo',
    branch: 'verapatch/fix-vp-1029-open-redirect',
    baseBranch: 'main',
    findingId: 'find-1029',
    findingKey: 'VP-1029',
    findingTitle: 'Open Redirect in OAuth Callback',
    severity: 'MEDIUM',
    status: 'APPROVED',
    author: 'verapatch-bot[bot]',
    reviewer: 'Sarah Miller (AppSec Lead)',
    reviewerStatus: 'APPROVED',
    validationSummary: {
      totalChecks: 6,
      passedChecks: 6,
    },
    securityEvidenceSummary: 'Validated whitelist domain validation function across 12 edge cases.',
    diffStats: {
      filesChanged: 1,
      additions: 9,
      deletions: 2,
    },
    diff: `--- a/src/auth/oauth_routes.py
+++ b/src/auth/oauth_routes.py
@@ -112,2 +112,9 @@ def oauth_callback(code: str, next_url: str = "/dashboard"):
-    token = exchange_code(code)
-    return RedirectResponse(url=next_url)
+    token = exchange_code(code)
+    allowed_hosts = {"app.verapatch.io", "dashboard.verapatch.io"}
+    parsed = urllib.parse.urlparse(next_url)
+    if parsed.netloc and parsed.netloc not in allowed_hosts:
+        logger.warning(f"Unsafe redirect URL intercepted: {next_url}")
+        next_url = "/dashboard"
+    return RedirectResponse(url=next_url)`,
    createdAt: '2026-09-27T17:15:00Z',
    url: 'https://github.com/verapatch/verapatch-demo/pull/138',
    comments: [],
  },
];

export const mockPolicies: SecurityPolicy[] = [
  {
    id: 'pol-1',
    name: 'Critical & High Findings Approval Gate',
    description: 'Require explicit human engineer approval on GitHub PR before merging candidate fixes for Critical and High severity findings.',
    category: 'APPROVAL_GATE',
    enabled: true,
    strictness: 'ENFORCED',
    config: {
      severities: ['CRITICAL', 'HIGH'],
      requireHumanSignoff: true,
      minReviewers: 1,
    },
  },
  {
    id: 'pol-2',
    name: 'Production Branch Direct Merge Lock',
    description: 'VeraPatch bot will NEVER merge directly into main/master branch without going through reviewable Pull Request and validation checks.',
    category: 'APPROVAL_GATE',
    enabled: true,
    strictness: 'ENFORCED',
    config: {
      protectedBranches: ['main', 'master', 'release/*'],
      allowAutoMerge: false,
    },
  },
  {
    id: 'pol-3',
    name: 'Bounded Retry Budget',
    description: 'Enforce maximum remediation retry limit to prevent runaway loops or unbounded LLM spend upon validation failure.',
    category: 'RETRY_LIMIT',
    enabled: true,
    strictness: 'ENFORCED',
    config: {
      maxRetries: 3,
      cooldownSeconds: 15,
      failoverAction: 'NOTIFY_ENGINEER',
    },
  },
  {
    id: 'pol-4',
    name: 'Mandatory Sandbox Validation Suite',
    description: 'A candidate patch is rejected if it fails compilation, unit tests, integration tests, or if security scanner rescan reproduces finding.',
    category: 'SANDBOX_REQUIREMENT',
    enabled: true,
    strictness: 'ENFORCED',
    config: {
      requireBuild: true,
      requireUnitTests: true,
      requireSecurityRescan: true,
      requireRegressionCheck: true,
    },
  },
  {
    id: 'pol-5',
    name: 'Protected Sensitive Files Policy',
    description: 'Automated patch generation is restricted from touching root infrastructure, TLS certificates, or credential stores.',
    category: 'PROTECTED_PATHS',
    enabled: true,
    strictness: 'ENFORCED',
    config: {
      restrictedPaths: ['.github/workflows/*', 'infra/*', 'certs/*', '*.pem', '.env*'],
      actionOnViolation: 'BLOCK_AND_FLAG',
    },
  },
];

export const mockAuditEvents: AuditEvent[] = [
  {
    id: 'aud-24',
    timestamp: '2026-09-28T00:42:05Z',
    actor: 'Git / PR Integration',
    actorType: 'SYSTEM',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Created Pull Request #142',
    component: 'GIT_INTEGRATION',
    result: 'SUCCESS',
    reference: 'PR #142 (verapatch/verapatch-demo)',
    details: 'Branch verapatch/fix-vp-1024-sql-injection created and PR opened with attached validation evidence.',
  },
  {
    id: 'aud-23',
    timestamp: '2026-09-28T00:41:30Z',
    actor: 'Validation Sandbox',
    actorType: 'SANDBOX',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Validation run completed for Attempt 2',
    component: 'VALIDATION_SANDBOX',
    result: 'PASS',
    reference: 'Run #VP-VAL-00241',
    details: 'All 6 checks passed: Build, Unit Tests, Integration Tests, Semgrep Rescan, Trivy Rescan, Regression Check.',
  },
  {
    id: 'aud-22',
    timestamp: '2026-09-28T00:35:00Z',
    actor: 'Validation Sandbox',
    actorType: 'SANDBOX',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Started isolated test execution for Attempt 2',
    component: 'VALIDATION_SANDBOX',
    result: 'TRIGGERED',
    reference: 'Sandbox container sbx-container-18c7e',
    details: 'Running isolated test suite with Postgres 15 testcontainer.',
  },
  {
    id: 'aud-21',
    timestamp: '2026-09-28T00:34:15Z',
    actor: 'Remediation Agent',
    actorType: 'AGENT',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Candidate Patch generated (Attempt 2)',
    component: 'REMEDIATION_AGENT',
    result: 'SUCCESS',
    reference: 'Patch #patch-1024-2 (Claude 3.5 Sonnet)',
    details: 'Generated parameterized query patch using SQLAlchemy text() and bound parameters based on retry feedback.',
  },
  {
    id: 'aud-20',
    timestamp: '2026-09-28T00:33:00Z',
    actor: 'Retry Controller',
    actorType: 'SYSTEM',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Dispatched feedback evidence to Remediation Agent',
    component: 'RETRY_CONTROLLER',
    result: 'TRIGGERED',
    reference: 'Retry Cycle 2 / 3',
    details: 'Supplied objective failure evidence from test_user_query_validation to agent prompt.',
  },
  {
    id: 'aud-19',
    timestamp: '2026-09-28T00:32:00Z',
    actor: 'Validation Sandbox',
    actorType: 'SANDBOX',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Validation run failed for Attempt 1',
    component: 'VALIDATION_SANDBOX',
    result: 'FAIL',
    reference: 'Run #VP-VAL-00240',
    details: 'Unit test test_user_query_validation failed: Expected parameterized query, received string interpolation.',
  },
  {
    id: 'aud-18',
    timestamp: '2026-09-28T00:26:45Z',
    actor: 'Remediation Agent',
    actorType: 'AGENT',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Candidate Patch generated (Attempt 1)',
    component: 'REMEDIATION_AGENT',
    result: 'SUCCESS',
    reference: 'Patch #patch-1024-1',
    details: 'Generated regex sanitization patch.',
  },
  {
    id: 'aud-17',
    timestamp: '2026-09-28T00:25:40Z',
    actor: 'Policy Engine',
    actorType: 'SYSTEM',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Evaluated security policies for VP-1024',
    component: 'POLICY_ENGINE',
    result: 'PASS',
    reference: 'Policy Evaluation Gate',
    details: 'Approved remediation workflow. Severity: HIGH, Human approval required before merge.',
  },
  {
    id: 'aud-16',
    timestamp: '2026-09-28T00:25:20Z',
    actor: 'Context Engine',
    actorType: 'SYSTEM',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Targeted context collected',
    component: 'CONTEXT_ENGINE',
    result: 'SUCCESS',
    reference: 'Context Package (4 files, 3 symbols, 2 tests)',
    details: 'Selected database query layer, SQLAlchemy 2.0 dialect specs, and test_user_query.py.',
  },
  {
    id: 'aud-15',
    timestamp: '2026-09-28T00:25:00Z',
    actor: 'Semgrep Scanner',
    actorType: 'SCANNER',
    findingId: 'find-1024',
    findingKey: 'VP-1024',
    action: 'Vulnerability finding received & normalized',
    component: 'INGESTION',
    result: 'INFO',
    reference: 'Rule: python.fastapi.security.sql-injection-raw-query',
    details: 'Ingested finding from CI scan run #8942 on branch main.',
  },
  {
    id: 'aud-14',
    timestamp: '2026-09-28T00:22:00Z',
    actor: 'Validation Sandbox',
    actorType: 'SANDBOX',
    findingId: 'find-1025',
    findingKey: 'VP-1025',
    action: 'Validation run failed for Attempt 1',
    component: 'VALIDATION_SANDBOX',
    result: 'FAIL',
    reference: 'Run #VP-VAL-00239',
    details: 'Unit tests failed for command injection patch. Policy forbids shell=True.',
  },
  {
    id: 'aud-13',
    timestamp: '2026-09-28T00:15:00Z',
    actor: 'Semgrep Scanner',
    actorType: 'SCANNER',
    findingId: 'find-1025',
    findingKey: 'VP-1025',
    action: 'Vulnerability finding received & normalized',
    component: 'INGESTION',
    result: 'INFO',
    reference: 'Rule: python.security.injection.subprocess-shell-true',
    details: 'Ingested finding VP-1025 on src/utils/pdf_generator.py:58.',
  },
  {
    id: 'aud-12',
    timestamp: '2026-09-28T00:02:00Z',
    actor: 'Git / PR Integration',
    actorType: 'SYSTEM',
    findingId: 'find-1026',
    findingKey: 'VP-1026',
    action: 'Created Pull Request #141',
    component: 'GIT_INTEGRATION',
    result: 'SUCCESS',
    reference: 'PR #141 (verapatch/verapatch-demo)',
    details: 'Bumped urllib3 to 2.0.7 to remediate CVE-2023-45803.',
  },
  {
    id: 'aud-11',
    timestamp: '2026-09-28T00:01:00Z',
    actor: 'Validation Sandbox',
    actorType: 'SANDBOX',
    findingId: 'find-1026',
    findingKey: 'VP-1026',
    action: 'Validation run completed for Attempt 1',
    component: 'VALIDATION_SANDBOX',
    result: 'PASS',
    reference: 'Run #VP-VAL-00238',
    details: 'All 6 checks passed. CVE-2023-45803 resolved.',
  },
  {
    id: 'aud-10',
    timestamp: '2026-09-27T17:30:00Z',
    actor: 'Sarah Miller (AppSec Lead)',
    actorType: 'HUMAN',
    findingId: 'find-1029',
    findingKey: 'VP-1029',
    action: 'Approved Pull Request #138',
    component: 'HUMAN_GATE',
    result: 'APPROVED',
    reference: 'PR #138',
    details: 'Human review completed. Whitelist redirect verification confirmed secure.',
  },
];
