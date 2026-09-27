import { useState, useEffect } from 'react';
import { store } from '../services';

export function useVeraPatch() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  return {
    projects: store.getProjects(),
    findings: store.getFindings(),
    remediations: store.getRemediationJobs(),
    validationRuns: store.getValidationRuns(),
    pullRequests: store.getPullRequests(),
    policies: store.getPolicies(),
    auditEvents: store.getAuditEvents(),
    getProjectById: (id: string) => store.getProjectById(id),
    getFindingById: (id: string) => store.getFindingById(id),
    getRemediationJobById: (id: string) => store.getRemediationJobById(id),
    getValidationRunById: (id: string) => store.getValidationRunById(id),
    getPullRequestById: (id: string) => store.getPullRequestById(id),
    startRemediation: (findingId: string) => store.startRemediation(findingId),
    approvePullRequest: (id: string, reviewer?: string) => store.approvePullRequest(id, reviewer),
    requestChangesPullRequest: (id: string, reason: string) => store.requestChangesPullRequest(id, reason),
    togglePolicy: (id: string) => store.togglePolicy(id),
  };
}
