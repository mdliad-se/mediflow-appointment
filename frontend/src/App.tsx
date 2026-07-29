import { BrowserRouter, Routes, Route } from 'react-router-dom';

function DashboardPlaceholder() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, system-ui, sans-serif',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      color: '#e2e8f0',
    }}>
      <div style={{
        fontSize: '3rem',
        fontWeight: 700,
        marginBottom: '0.5rem',
        background: 'linear-gradient(135deg, #38bdf8, #818cf8)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        MediFlow
      </div>
      <p style={{ fontSize: '1.1rem', color: '#94a3b8', marginBottom: '2rem' }}>
        Admin Dashboard — Coming in Phase 5
      </p>
      <div style={{
        padding: '1rem 2rem',
        borderRadius: '0.75rem',
        background: 'rgba(56, 189, 248, 0.1)',
        border: '1px solid rgba(56, 189, 248, 0.2)',
        fontSize: '0.9rem',
        color: '#7dd3fc',
      }}>
        ✓ Frontend scaffold is running
      </div>
    </div>
  );
}

function LoginPlaceholder() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, system-ui, sans-serif',
      background: '#0f172a',
      color: '#e2e8f0',
    }}>
      <p>Login page — Phase 5</p>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPlaceholder />} />
        <Route path="/*" element={<DashboardPlaceholder />} />
      </Routes>
    </BrowserRouter>
  );
}
