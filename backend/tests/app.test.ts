/**
 * Tests for the Express app factory.
 */
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('createApp', () => {
  const app = createApp();

  it('returns 200 with health check data on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.timestamp).toBeDefined();
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Not found');
  });

  it('accepts JSON bodies', async () => {
    const res = await request(app)
      .post('/api/does-not-exist')
      .send({ test: true })
      .set('Content-Type', 'application/json');
    expect(res.status).toBe(404); // Route doesn't exist, but JSON was parsed
  });
});
