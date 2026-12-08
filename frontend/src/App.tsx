import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { FindingsPage } from './pages/FindingsPage';
import { GuidedDemoPage } from './pages/GuidedDemoPage';
import { PublicDemoPage } from './pages/PublicDemoPage';

export function App() {
  if (import.meta.env.VITE_VERAPATCH_VIEW === 'public') {
    return <PublicDemoPage />;
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="findings" element={<FindingsPage />} />
          <Route path="demo" element={<GuidedDemoPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
