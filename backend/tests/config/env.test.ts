/**
 * Tests for environment config validation.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getConfig, resetConfig } from '../../src/config/env.js';

describe('getConfig', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    resetConfig();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    resetConfig();
  });

  function setValidEnv() {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/mediflow_db';
    process.env.REDIS_URL = 'redis://localhost:6379';
    process.env.WHATSAPP_API_KEY = 'test-api-key';
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
    process.env.PORT = '3000';
    process.env.NODE_ENV = 'test';
  }

  it('returns valid config when all env vars are set', () => {
    setValidEnv();
    const config = getConfig();
    expect(config.DATABASE_URL).toBe('postgresql://user:pass@localhost:5432/mediflow_db');
    expect(config.PORT).toBe(3000);
    expect(config.NODE_ENV).toBe('test');
  });

  it('throws when DATABASE_URL is missing', () => {
    setValidEnv();
    delete process.env.DATABASE_URL;
    expect(() => getConfig()).toThrow();
  });

  it('throws when WHATSAPP_API_KEY is missing', () => {
    setValidEnv();
    delete process.env.WHATSAPP_API_KEY;
    expect(() => getConfig()).toThrow();
  });

  it('throws when JWT_SECRET is too short', () => {
    setValidEnv();
    process.env.JWT_SECRET = 'short';
    expect(() => getConfig()).toThrow();
  });

  it('uses default PORT when not specified', () => {
    setValidEnv();
    delete process.env.PORT;
    const config = getConfig();
    expect(config.PORT).toBe(3000);
  });

  it('uses default REDIS_URL when not specified', () => {
    setValidEnv();
    delete process.env.REDIS_URL;
    const config = getConfig();
    expect(config.REDIS_URL).toBe('redis://localhost:6379');
  });

  it('caches config after first parse', () => {
    setValidEnv();
    const config1 = getConfig();
    const config2 = getConfig();
    expect(config1).toBe(config2); // Same reference
  });
});
