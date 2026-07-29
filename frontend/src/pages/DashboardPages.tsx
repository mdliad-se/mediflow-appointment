import React from 'react';

export function DashboardHome() {
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Dashboard Overview</h1>
      <div className="card-grid">
        <div className="stat-card">
          <div className="stat-title">Today's Bookings</div>
          <div className="stat-value">24</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Active Doctors</div>
          <div className="stat-value">8</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Registered Patients</div>
          <div className="stat-value">142</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Bot Conversations</div>
          <div className="stat-value">56</div>
        </div>
      </div>
    </div>
  );
}

export function Bookings() {
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Patient Bookings</h1>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Slot</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>MF-20260729-1024</td>
              <td>Rahim Ahmed (+8801711223344)</td>
              <td>Dr. Alim Rahman (Cardiology)</td>
              <td>10:00 - 10:30 AM</td>
              <td><span className="status-badge status-confirmed">Confirmed</span></td>
            </tr>
            <tr>
              <td>MF-20260729-1025</td>
              <td>Karim Chowdhury (+8801811223344)</td>
              <td>Dr. Nusrat Jahan (ENT)</td>
              <td>11:00 - 11:30 AM</td>
              <td><span className="status-badge status-completed">Completed</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Doctors() {
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Doctors & Schedules</h1>
      <p style={{ color: 'var(--text-muted)' }}>Manage doctor profiles, specialties, and weekly slot schedules.</p>
    </div>
  );
}

export function Faqs() {
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Chatbot FAQs</h1>
      <p style={{ color: 'var(--text-muted)' }}>Pre-configure automatic chatbot answers for patient queries.</p>
    </div>
  );
}

export function SuperAdminTenants() {
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Tenant Management (Super Admin)</h1>
      <p style={{ color: 'var(--text-muted)' }}>Onboard new hospital clients & manage database schemas.</p>
    </div>
  );
}
