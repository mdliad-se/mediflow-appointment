/**
 * Tests for authorize middleware.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import request from 'supertest';
import { authenticate } from '../../src/middleware/authenticate.js';
import { authorize } from '../../src/middleware/authorize.js';
import { generateAccessToken, type JwtPayload } from '../../src/auth/jwt.js';

beforeAll(() => {
  process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/mediflow_db';
  process.env.WHATSAPP_API_KEY = 'test-key';
  process.env.JWT_SECRET = 'a'.repeat(32);
  process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
});

function createTestApp(allowedRoles: Array<'super_admin' | 'hospital_admin' | 'staff'>) {
  const app = express();
  app.get('/guarded', authenticate, authorize(...allowedRoles), (_req, res) => {
    res.json({ success: true, data: 'allowed' });
  });
  return app;
}

describe('authorize middleware', () => {
  it('allows super_admin when role is permitted', async () => {
    const app = createTestApp(['super_admin']);
    const token = generateAccessToken({
      userId: 'u1', tenantId: null, role: 'super_admin', email: 'sa@mediflow.com',
    });

    const res = await request(app)
      .get('/guarded')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toBe('allowed');
  });

  it('rejects staff when only super_admin is allowed', async () => {
    const app = createTestApp(['super_admin']);
    const token = generateAccessToken({
      userId: 'u2', tenantId: 't1', role: 'staff', email: 'staff@clinic.com',
    });

    const res = await request(app)
      .get('/guarded')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error).toContain('Insufficient');
  });

  it('allows hospital_admin when multiple roles are permitted', async () => {
    const app = createTestApp(['super_admin', 'hospital_admin']);
    const token = generateAccessToken({
      userId: 'u3', tenantId: 't2', role: 'hospital_admin', email: 'ha@clinic.com',
    });

    const res = await request(app)
      .get('/guarded')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  it('returns 401 when no user is attached (no auth middleware)', async () => {
    const app = express();
    app.get('/no-auth', authorize('super_admin'), (_req, res) => {
      res.json({ success: true });
    });

    const res = await request(app).get('/no-auth');

    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Authentication required');
  });
});
