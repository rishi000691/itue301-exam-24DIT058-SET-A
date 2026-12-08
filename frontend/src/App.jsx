import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import BookParcelPage from './pages/BookParcelPage';
import LoginPage from './pages/LoginPage';
import MyParcelsPage from './pages/MyParcelsPage';

// Separate chunk: downloaded only when an agent actually opens /agent.
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  return (
    <div className="app-shell">
      <NavBar />
      <main className="main-content">
        <div className="content-container">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/book" element={<ProtectedRoute><BookParcelPage /></ProtectedRoute>} />
            <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
            <Route
              path="/agent"
              element={
                <ProtectedRoute role="agent">
                  <Suspense fallback={<p>Loading agent tools...</p>}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
