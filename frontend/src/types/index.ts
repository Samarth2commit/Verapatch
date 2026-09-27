export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export type FindingStatus =
  | 'NEW'
  | 'QUEUED'
  | 'ANALYZING'
  | 'CONTEXT_READY'
  | 'FIX_GENERATED'
  | 'VALIDATION_RUNNING'
  | 'VALIDATION_FAILED'
  | 'RETRYING'
  | 'VALIDATED'
  | 'PR_CREATED'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'RESOLVED'
  | 'BLOCKED';

export type ScannerType = 'SEMGREP' | 'TRIVY' | 'DEPENDABOT' | 'SNYK';

export type PipelineStage = 'RECEIVED' | 'CONTEXT' | 'POLICY' | 'GENERATE' | 'VALIDATE' | 'PR';

export interface Finding {
  id: string;
  findingKey: string; // e.g., "VP-1024"
  title: string;
  scanner: ScannerType;
  severity: Severity;
  cwe?: string; // e.g., "CWE-89"
  cve?: string; // e.g., "CVE-2024-21413"
  ruleId: string; // e.g., "python.fastapi.security.sql-injection-raw-query"
  repository: string;
  branch: string;
  file: string;
  line: number;
  endLine?: number;
  codeSnippet: string;
  description: string;
  securityEvidence: string;
  dependencyInfo?: {
    packageName: string;
    installedVersion: string;
    vulnerableVersions: string;
    fixedVersion?: string;
  };
  status: FindingStatus;
  createdAt: string;
  detectedAt: string;
  remediationJobId?: string;
  prNumber?: number;
}

export interface ProjectContext {
  repository: string;
  language: string;
  framework: string;
  runtime: string;
  database?: string;
  dependencies: Array<{
    name: string;
    version: string;
    isDirect: boolean;
    isVulnerable?: boolean;
    fixedVersion?: string;
  }>;
  relevantFiles: Array<{
    path: string;
    purpose: string;
    reason: string;
  }>;
  relevantSymbols: Array<{
    name: string;
    type: 'function' | 'class' | 'route' | 'query' | 'middleware';
    file: string;
    reason: string;
  }>;
  relevantTests: Array<{
    file: string;
    testName: string;
    status: 'PASSED' | 'FAILED' | 'PENDING';
    reason: string;
  }>;
  configDetails: Array<{
    key: string;
    value: string;
  }>;
  environmentConstraints: string[];
  selectionRationale: string[];
}

export type CheckStatus = 'PENDING' | 'RUNNING' | 'PASSED' | 'FAILED' | 'SKIPPED';

export interface ValidationCheck {
  id: string;
  name: 'Build' | 'Unit Tests' | 'Integration Tests' | 'Semgrep Rescan' | 'Trivy Rescan' | 'Regression Check';
  status: CheckStatus;
  durationMs: number;
  outputSummary: string;
  logs: string[];
  errorDetail?: {
    failedTest?: string;
    expected?: string;
    received?: string;
    ruleViolated?: string;
    rawTrace?: string;
  };
}

export interface ValidationRun {
  id: string;
  validationKey: string; // e.g. "VP-VAL-00241"
  findingId: string;
  findingKey: string;
  attemptNumber: number;
  overallStatus: 'PASS' | 'FAIL' | 'RUNNING' | 'BLOCKED';
  checks: ValidationCheck[];
  startedAt: string;
  finishedAt?: string;
  durationMs: number;
  sandboxId: string;
  environment: string;
}

export interface ChangedFile {
  path: string;
  additions: number;
  deletions: number;
  oldContent?: string;
  newContent?: string;
}

export interface CandidatePatch {
  id: string;
  attemptNumber: number;
  model: string;
  promptTokens: number;
  completionTokens: number;
  diff: string;
  changedFiles: ChangedFile[];
  summary: string;
  whyFixGenerated: string;
  createdAt: string;
}

export interface RemediationAttempt {
  id: string;
  attemptNumber: number;
  status: 'ANALYZING' | 'GENERATING' | 'VALIDATING' | 'PASSED' | 'FAILED' | 'RETRY_QUEUED';
  candidatePatch: CandidatePatch;
  validationRun?: ValidationRun;
  failureReason?: {
    category: string;
    summary: string;
    rawEvidence: string;
    feedbackPrompt: string;
  };
  policyEvaluation: {
    passed: boolean;
    checks: Array<{
      rule: string;
      passed: boolean;
      details: string;
    }>;
  };
  createdAt: string;
  completedAt?: string;
}

export interface RemediationJob {
  id: string;
  findingId: string;
  findingKey: string;
  findingTitle: string;
  repository: string;
  severity: Severity;
  currentStage: PipelineStage;
  status: FindingStatus;
  currentAttempt: number;
  maxAttempts: number;
  attempts: RemediationAttempt[];
  activeContext: ProjectContext;
  prId?: string;
  prNumber?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  repository: string;
  branch: string;
  baseBranch: string;
  findingId: string;
  findingKey: string;
  findingTitle: string;
  severity: Severity;
  status: 'OPEN' | 'IN_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED' | 'MERGED' | 'CLOSED';
  author: string;
  reviewer?: string;
  reviewerStatus: 'PENDING' | 'APPROVED' | 'CHANGES_REQUESTED';
  validationSummary: {
    totalChecks: number;
    passedChecks: number;
  };
  securityEvidenceSummary: string;
  diffStats: {
    filesChanged: number;
    additions: number;
    deletions: number;
  };
  diff: string;
  createdAt: string;
  url: string;
  comments: Array<{
    id: string;
    author: string;
    avatar?: string;
    role: string;
    text: string;
    createdAt: string;
  }>;
}

export interface SecurityPolicy {
  id: string;
  name: string;
  description: string;
  category: 'SEVERITY_GATE' | 'APPROVAL_GATE' | 'RETRY_LIMIT' | 'SANDBOX_REQUIREMENT' | 'PROTECTED_PATHS';
  enabled: boolean;
  strictness: 'ENFORCED' | 'WARN_ONLY' | 'DISABLED';
  config: Record<string, string | number | boolean | string[]>;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  actorType: 'SYSTEM' | 'AGENT' | 'SANDBOX' | 'SCANNER' | 'HUMAN';
  findingId?: string;
  findingKey?: string;
  action: string;
  component:
    | 'INGESTION'
    | 'NORMALIZER'
    | 'CONTEXT_ENGINE'
    | 'POLICY_ENGINE'
    | 'REMEDIATION_AGENT'
    | 'VALIDATION_SANDBOX'
    | 'RETRY_CONTROLLER'
    | 'GIT_INTEGRATION'
    | 'HUMAN_GATE';
  result: 'PASS' | 'FAIL' | 'SUCCESS' | 'BLOCKED' | 'INFO' | 'TRIGGERED' | 'APPROVED';
  reference: string;
  details?: string;
}

export interface Project {
  id: string;
  name: string;
  repository: string;
  defaultBranch: string;
  language: string;
  framework: string;
  runtime: string;
  lastScanAt: string;
  openFindingsCount: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  activeRemediationsCount: number;
  pipelineStatus: 'HEALTHY' | 'WARNING' | 'FAILED';
  scannerConfig: {
    semgrep: boolean;
    trivy: boolean;
    schedule: string;
  };
  sandboxConfig: {
    isolatedContainer: string;
    runtimeVersion: string;
    testCommand: string;
  };
}
