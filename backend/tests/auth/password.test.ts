/**
 * Tests for password hashing utilities.
 */
import { describe, it, expect } from 'vitest';
import { hashPassword, comparePassword } from '../../src/auth/password.js';

describe('password', () => {
  it('hashPassword returns a bcrypt hash (starts with $2b$)', async () => {
    const hash = await hashPassword('test-password-123');
    expect(hash).toMatch(/^\$2[aby]\$/);
    expect(hash).not.toBe('test-password-123');
  });

  it('hashPassword produces different hashes for same input (salt)', async () => {
    const hash1 = await hashPassword('same-password');
    const hash2 = await hashPassword('same-password');
    expect(hash1).not.toBe(hash2);
  });

  it('comparePassword returns true for correct password', async () => {
    const hash = await hashPassword('correct-password');
    const result = await comparePassword('correct-password', hash);
    expect(result).toBe(true);
  });

  it('comparePassword returns false for wrong password', async () => {
    const hash = await hashPassword('correct-password');
    const result = await comparePassword('wrong-password', hash);
    expect(result).toBe(false);
  });
});
