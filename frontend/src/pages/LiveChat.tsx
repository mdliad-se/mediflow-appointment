import React from 'react';

export function LiveChat() {
  return (
    <div>
      <h1 style={{ marginBottom: '1.5rem', fontSize: '1.75rem' }}>Live Chat & Escalated Handoffs</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Chat live with patients when escalations occur during bot conversations.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem', height: '600px' }}>
        <div className="table-card" style={{ padding: '1rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-muted)' }}>Conversations</h3>
          <div style={{ padding: '0.75rem', background: 'var(--bg-hover)', borderRadius: 'var(--radius)', cursor: 'pointer' }}>
            <div style={{ fontWeight: 600 }}>Rahim Ahmed</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>Status: HANDOFF</div>
          </div>
        </div>

        <div className="table-card" style={{ display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
          <div style={{ flex: 1, borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>
            <div style={{ background: 'var(--bg-hover)', padding: '0.75rem 1rem', borderRadius: 'var(--radius)', maxWidth: '70%', marginBottom: '0.5rem' }}>
              Patient: Can I talk to human staff?
            </div>
            <div style={{ background: 'rgba(56, 189, 248, 0.2)', padding: '0.75rem 1rem', borderRadius: 'var(--radius)', maxWidth: '70%', marginLeft: 'auto' }}>
              Staff: Hello Rahim! How can I assist you with your appointment today?
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Type message to send to patient over WhatsApp..."
              style={{ flex: 1, padding: '0.75rem', borderRadius: 'var(--radius)', background: 'var(--bg-dark)', border: '1px solid var(--border)', color: '#fff' }}
            />
            <button className="btn btn-primary">Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}
