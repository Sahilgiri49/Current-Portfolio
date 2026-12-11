import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { PortfolioProvider } from './hooks/usePortfolioData';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';

// Strictly code-split Admin Dashboard so administrative bundle never loads for public visitors
const AdminPage = lazy(() => import('./pages/AdminPage'));

function HiddenAdminHashWatcher() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#sahil') {
        navigate('/admin', { replace: true });
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [location.hash, location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <BrowserRouter>
          <HiddenAdminHashWatcher />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route
              path="/admin"
              element={
                <Suspense
                  fallback={
                    <div className="min-h-screen bg-[#101112] text-[#92979F] flex items-center justify-center font-mono-tech text-xs">
                      Loading administrative console...
                    </div>
                  }
                >
                  <AdminPage />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
