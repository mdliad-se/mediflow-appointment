/**
 * Tests for authenticate middleware.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import express from 'express';
import request from 'supertest';
import { authenticate } from '../../src/middleware/authenticate.js';
import { generateAccessToken, type JwtPayload } from '../../src/auth/jwt.js';

// Set env vars required by getConfig()
beforeAll(() => {
  process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/mediflow_db';
  process.env.WHATSAPP_API_KEY = 'test-key';
  process.env.JWT_SECRET = 'a'.repeat(32);
  process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
});

function createTestApp() {
  const app = express();
  app.get('/protected', authenticate, (req, res) => {
    res.json({ success: true, data: req.user });
  });
  return app;
}

const testPayload: JwtPayload = {
  userId: 'user-123',
  tenantId: 'tenant-456',
  role: 'hospital_admin',
  email: 'admin@clinic.com',
};

describe('authenticate middleware', () => {
  it('allows request with valid Bearer token', async () => {
    const app = createTestApp();
    const token = generateAccessToken(testPayload);

    const res = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.userId).toBe('user-123');
    expect(res.body.data.role).toBe('hospital_admin');
  });

  it('rejects request without Authorization header', async () => {
    const app = createTestApp();

    const res = await request(app).get('/protected');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('Authorization');
  });

  it('rejects request with non-Bearer token', async () => {
    const app = createTestApp();

    const res = await request(app)
      .get('/protected')
      .set('Authorization', 'Basic abc123');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects request with invalid token', async () => {
    const app = createTestApp();

    const res = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid.token.here');

    expect(res.status).toBe(401);
    expect(res.body.error).toContain('Invalid');
  });
});
