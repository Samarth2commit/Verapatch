import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { FindingsPage } from './pages/FindingsPage';
import { FindingDetailPage } from './pages/FindingDetailPage';
import { RemediationsPage } from './pages/RemediationsPage';
import { RemediationDetailPage } from './pages/RemediationDetailPage';
import { ValidationPage } from './pages/ValidationPage';
import { ValidationDetailPage } from './pages/ValidationDetailPage';
import { PullRequestsPage } from './pages/PullRequestsPage';
import { PullRequestDetailPage } from './pages/PullRequestDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { PoliciesPage } from './pages/PoliciesPage';
import { AuditPage } from './pages/AuditPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="findings" element={<FindingsPage />} />
          <Route path="findings/:id" element={<FindingDetailPage />} />
          <Route path="remediations" element={<RemediationsPage />} />
          <Route path="remediations/:id" element={<RemediationDetailPage />} />
          <Route path="validation" element={<ValidationPage />} />
          <Route path="validation/:id" element={<ValidationDetailPage />} />
          <Route path="pull-requests" element={<PullRequestsPage />} />
          <Route path="pull-requests/:id" element={<PullRequestDetailPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="policies" element={<PoliciesPage />} />
          <Route path="audit" element={<AuditPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
