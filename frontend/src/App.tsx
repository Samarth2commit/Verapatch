import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { GuidedDemoPage } from './pages/GuidedDemoPage';
import { PublicDemoPage } from './pages/PublicDemoPage';
import { VeraPatchStudio } from './pages/VeraPatchStudio';

export function App() {
  if (import.meta.env.VITE_VERAPATCH_VIEW === 'public') {
    return <PublicDemoPage />;
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<VeraPatchStudio />} />
        <Route path="/report" element={<VeraPatchStudio />} />
        <Route path="/fix" element={<VeraPatchStudio />} />
        <Route path="/findings" element={<VeraPatchStudio />} />
        <Route path="/demo" element={<GuidedDemoPage />} />
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
