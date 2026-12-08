import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// No token -> "/". If a role is required and does not match -> "/my-parcels".
export default function ProtectedRoute({ role, children }) {
  const auth = useAuth();

  if (!auth.token) return <Navigate to="/" replace />;
  if (role && auth.role !== role) return <Navigate to="/my-parcels" replace />;
  return children;
}
