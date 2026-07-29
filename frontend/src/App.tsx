import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Login } from './pages/Login.js';
import { Layout } from './components/Layout.js';
import { ProtectedRoute } from './components/ProtectedRoute.js';
import { useAuthStore } from './store/useAuthStore.js';
import {
  DashboardHome,
  Bookings,
  Doctors,
  Faqs,
  SuperAdminTenants,
} from './pages/DashboardPages.js';
import { LiveChat } from './pages/LiveChat.js';

export function App() {
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/live-chat" element={<LiveChat />} />
            <Route path="/doctors" element={<Doctors />} />
            <Route path="/faqs" element={<Faqs />} />
            <Route
              path="/super-admin/tenants"
              element={<ProtectedRoute allowedRoles={['super_admin']} />}
            >
              <Route path="" element={<SuperAdminTenants />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
