import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';

interface ProtectedRouteProps {
  allowedRoles?: Array<'super_admin' | 'hospital_admin' | 'staff'>;
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return <div style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading session...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div style={{ padding: '2rem', color: 'var(--danger)' }}>Access Denied: Insufficient permissions</div>;
  }

  return <Outlet />;
}
