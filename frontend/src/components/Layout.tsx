import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore.js';

export function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="layout-container">
      <aside className="sidebar">
        <div className="sidebar-logo">MediFlow BD</div>
        <nav className="sidebar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            Dashboard
          </NavLink>
          <NavLink to="/bookings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            Bookings
          </NavLink>
          <NavLink to="/live-chat" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            Live Chat Handoff
          </NavLink>
          <NavLink to="/doctors" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            Doctors & Slots
          </NavLink>
          <NavLink to="/faqs" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            FAQs
          </NavLink>
          {user?.role === 'super_admin' && (
            <NavLink to="/super-admin/tenants" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Tenants
            </NavLink>
          )}
        </nav>
      </aside>

      <div className="main-content">
        <header className="header">
          <div style={{ fontWeight: 600, color: 'var(--text-muted)' }}>
            Hospital Management Panel
          </div>
          <div className="user-badge">
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {user?.name} ({user?.role})
            </span>
            <button onClick={handleLogout} className="btn" style={{ background: 'var(--bg-hover)', color: 'var(--danger)' }}>
              Logout
            </button>
          </div>
        </header>

        <main className="page-container">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
