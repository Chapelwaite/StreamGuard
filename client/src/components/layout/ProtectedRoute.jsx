import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth.js';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';

/**
 * Gatekeeper for the authenticated app shell.
 * - While auth is resolving -> full-screen spinner.
 * - When unauthenticated -> redirect to /login.
 * - Otherwise render the nested routes via <Outlet/>.
 */
export default function ProtectedRoute() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen label="Loading your workspace…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
