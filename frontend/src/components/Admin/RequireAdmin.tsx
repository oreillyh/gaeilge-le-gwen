import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAdmin } from '../../contexts/AdminContext';

/** Sends visitors without a valid admin session to the login page, then back. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAdmin();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
