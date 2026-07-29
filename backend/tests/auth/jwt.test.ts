/**
 * Tests for JWT token generation and verification.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  type JwtPayload,
} from '../../src/auth/jwt.js';

// Set env vars required by getConfig()
beforeAll(() => {
  process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/mediflow_db';
  process.env.WHATSAPP_API_KEY = 'test-key';
  process.env.JWT_SECRET = 'a'.repeat(32);
  process.env.JWT_REFRESH_SECRET = 'b'.repeat(32);
});

const testPayload: JwtPayload = {
  userId: 'user-123',
  tenantId: 'tenant-456',
  role: 'hospital_admin',
  email: 'admin@clinic.com',
};

describe('JWT', () => {
  describe('access token', () => {
    it('generates a valid JWT string', () => {
      const token = generateAccessToken(testPayload);
      expect(token).toBeDefined();
      expect(token.split('.')).toHaveLength(3); // header.payload.signature
    });

    it('verifies and returns the original payload', () => {
      const token = generateAccessToken(testPayload);
      const decoded = verifyAccessToken(token);
      expect(decoded.userId).toBe('user-123');
      expect(decoded.tenantId).toBe('tenant-456');
      expect(decoded.role).toBe('hospital_admin');
      expect(decoded.email).toBe('admin@clinic.com');
    });

    it('throws on invalid token', () => {
      expect(() => verifyAccessToken('invalid.token.here')).toThrow();
    });

    it('throws when verifying with refresh secret', () => {
      const token = generateRefreshToken(testPayload);
      expect(() => verifyAccessToken(token)).toThrow();
    });
  });

  describe('refresh token', () => {
    it('generates a valid JWT string', () => {
      const token = generateRefreshToken(testPayload);
      expect(token).toBeDefined();
      expect(token.split('.')).toHaveLength(3);
    });

    it('verifies and returns the original payload', () => {
      const token = generateRefreshToken(testPayload);
      const decoded = verifyRefreshToken(token);
      expect(decoded.userId).toBe('user-123');
      expect(decoded.role).toBe('hospital_admin');
    });

    it('throws on invalid token', () => {
      expect(() => verifyRefreshToken('invalid.token.here')).toThrow();
    });
  });

  describe('super_admin (null tenantId)', () => {
    it('handles null tenantId correctly', () => {
      const superPayload: JwtPayload = {
        userId: 'super-1',
        tenantId: null,
        role: 'super_admin',
        email: 'super@mediflow.com',
      };
      const token = generateAccessToken(superPayload);
      const decoded = verifyAccessToken(token);
      expect(decoded.tenantId).toBeNull();
      expect(decoded.role).toBe('super_admin');
    });
  });
});
