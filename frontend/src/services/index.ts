import {
  Finding,
  RemediationJob,
  ValidationRun,
  PullRequest,
  SecurityPolicy,
  AuditEvent,
  Project,
  FindingStatus,
} from '../types';
import {
  mockFindings,
  mockProjects,
  mockRemediation1024,
  mockValidationRuns,
  mockPullRequests,
  mockPolicies,
  mockAuditEvents,
} from '../mocks/data';

// Central in-memory state store to emulate backend API and support interactive state changes
class VeraPatchStore {
  private projects: Project[] = [...mockProjects];
  private findings: Finding[] = [...mockFindings];
  private remediations: Record<string, RemediationJob> = {
    'rem-1024': { ...mockRemediation1024 },
  };
  private validationRuns: ValidationRun[] = [...mockValidationRuns];
  private pullRequests: PullRequest[] = [...mockPullRequests];
  private policies: SecurityPolicy[] = [...mockPolicies];
  private auditEvents: AuditEvent[] = [...mockAuditEvents];
  private listeners: Set<() => void> = new Set();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  // --- Project Service ---
  getProjects(): Project[] {
    return [...this.projects];
  }

  getProjectById(id: string): Project | undefined {
    return this.projects.find((p) => p.id === id || p.repository.includes(id));
  }

  // --- Finding Service ---
  getFindings(): Finding[] {
    return [...this.findings];
  }

  getFindingById(id: string): Finding | undefined {
    return this.findings.find((f) => f.id === id || f.findingKey === id);
  }

  updateFindingStatus(id: string, status: FindingStatus) {
    const finding = this.findings.find((f) => f.id === id || f.findingKey === id);
    if (finding) {
      finding.status = status;
      this.notify();
    }
  }

  // --- Remediation Service ---
  getRemediationJobs(): RemediationJob[] {
    return Object.values(this.remediations);
  }

  getRemediationJobById(id: string): RemediationJob | undefined {
    return this.remediations[id] || Object.values(this.remediations).find((r) => r.findingId === id || r.findingKey === id);
  }

  startRemediation(findingId: string): RemediationJob {
    const finding = this.getFindingById(findingId);
    if (!finding) throw new Error('Finding not found');

    const newJobId = `rem-${finding.findingKey.replace('VP-', '')}`;
    const newJob: RemediationJob = {
      id: newJobId,
      findingId: finding.id,
      findingKey: finding.findingKey,
      findingTitle: finding.title,
      repository: finding.repository,
      severity: finding.severity,
      currentStage: 'CONTEXT',
      status: 'ANALYZING',
      currentAttempt: 1,
      maxAttempts: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activeContext: {
        repository: finding.repository,
        language: 'Python',
        framework: 'FastAPI',
        runtime: 'Python 3.12',
        dependencies: [{ name: 'fastapi', version: '0.110.0', isDirect: true }],
        relevantFiles: [{ path: finding.file, purpose: 'Vulnerable source file', reason: 'Contains security finding' }],
        relevantSymbols: [{ name: 'handler', type: 'function', file: finding.file, reason: 'Target vulnerability location' }],
        relevantTests: [{ file: 'tests/test_main.py', testName: 'test_security', status: 'PENDING', reason: 'Regression test' }],
        configDetails: [{ key: 'Environment', value: 'Production' }],
        environmentConstraints: ['Non-breaking patch'],
        selectionRationale: ['Extracted relevant AST slice around line ' + finding.line],
      },
      attempts: [],
    };

    this.remediations[newJobId] = newJob;
    finding.status = 'ANALYZING';
    finding.remediationJobId = newJobId;

    this.addAuditEvent({
      actor: 'Remediation Agent',
      actorType: 'AGENT',
      findingId: finding.id,
      findingKey: finding.findingKey,
      action: 'Initiated remediation pipeline',
      component: 'REMEDIATION_AGENT',
      result: 'TRIGGERED',
      reference: `Job ${newJobId}`,
      details: 'Started context collection and policy check for ' + finding.title,
    });

    this.notify();
    return newJob;
  }

  // --- Validation Service ---
  getValidationRuns(): ValidationRun[] {
    return [...this.validationRuns];
  }

  getValidationRunById(id: string): ValidationRun | undefined {
    return this.validationRuns.find((v) => v.id === id || v.validationKey === id);
  }

  // --- Pull Request Service ---
  getPullRequests(): PullRequest[] {
    return [...this.pullRequests];
  }

  getPullRequestById(id: string): PullRequest | undefined {
    return this.pullRequests.find((p) => p.id === id || p.number.toString() === id);
  }

  approvePullRequest(id: string, reviewerName: string = 'Security Reviewer (You)') {
    const pr = this.getPullRequestById(id);
    if (pr) {
      pr.status = 'APPROVED';
      pr.reviewerStatus = 'APPROVED';
      pr.reviewer = reviewerName;
      pr.comments.push({
        id: `c-${Date.now()}`,
        author: reviewerName,
        role: 'Security Engineer',
        text: '✅ Security validation evidence verified in sandbox. Changes approved for merge.',
        createdAt: new Date().toISOString(),
      });

      const finding = this.findings.find((f) => f.prNumber === pr.number);
      if (finding) {
        finding.status = 'APPROVED';
      }

      this.addAuditEvent({
        actor: reviewerName,
        actorType: 'HUMAN',
        findingId: pr.findingId,
        findingKey: pr.findingKey,
        action: `Approved Pull Request #${pr.number}`,
        component: 'HUMAN_GATE',
        result: 'APPROVED',
        reference: `PR #${pr.number}`,
        details: 'Human sign-off completed after verifying sandbox validation evidence.',
      });

      this.notify();
    }
  }

  requestChangesPullRequest(id: string, reason: string) {
    const pr = this.getPullRequestById(id);
    if (pr) {
      pr.status = 'CHANGES_REQUESTED';
      pr.reviewerStatus = 'CHANGES_REQUESTED';
      pr.comments.push({
        id: `c-${Date.now()}`,
        author: 'Security Reviewer (You)',
        role: 'Security Engineer',
        text: `⚠️ Changes Requested: ${reason}`,
        createdAt: new Date().toISOString(),
      });

      this.addAuditEvent({
        actor: 'Security Reviewer (You)',
        actorType: 'HUMAN',
        findingId: pr.findingId,
        findingKey: pr.findingKey,
        action: `Requested changes on Pull Request #${pr.number}`,
        component: 'HUMAN_GATE',
        result: 'BLOCKED',
        reference: `PR #${pr.number}`,
        details: reason,
      });

      this.notify();
    }
  }

  // --- Policy Service ---
  getPolicies(): SecurityPolicy[] {
    return [...this.policies];
  }

  togglePolicy(id: string) {
    const policy = this.policies.find((p) => p.id === id);
    if (policy) {
      policy.enabled = !policy.enabled;
      this.addAuditEvent({
        actor: 'Security Admin',
        actorType: 'HUMAN',
        action: `${policy.enabled ? 'Enabled' : 'Disabled'} security policy: ${policy.name}`,
        component: 'POLICY_ENGINE',
        result: 'INFO',
        reference: policy.id,
      });
      this.notify();
    }
  }

  // --- Audit Service ---
  getAuditEvents(): AuditEvent[] {
    return [...this.auditEvents];
  }

  addAuditEvent(event: Omit<AuditEvent, 'id' | 'timestamp'>) {
    const newEvent: AuditEvent = {
      ...event,
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    this.auditEvents.unshift(newEvent);
    this.notify();
  }
}

export const store = new VeraPatchStore();
