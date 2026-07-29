/**
 * JWT token generation and verification.
 */
import jwt from 'jsonwebtoken';
import { getConfig } from '../config/env.js';

export type Role = 'super_admin' | 'hospital_admin' | 'staff';

/** JWT payload matching @mediflow/shared Role type. */
export interface JwtPayload {
  userId: string;
  tenantId: string | null;
  role: Role;
  email: string;
}

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

/**
 * Generate a short-lived access token (15 minutes).
 */
export function generateAccessToken(payload: JwtPayload): string {
  const config = getConfig();
  return jwt.sign(payload, config.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
}

/**
 * Generate a long-lived refresh token (7 days).
 */
export function generateRefreshToken(payload: JwtPayload): string {
  const config = getConfig();
  return jwt.sign(payload, config.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
}

/**
 * Verify and decode an access token.
 * Throws if expired or invalid.
 */
export function verifyAccessToken(token: string): JwtPayload {
  const config = getConfig();
  return jwt.verify(token, config.JWT_SECRET) as JwtPayload;
}

/**
 * Verify and decode a refresh token.
 * Throws if expired or invalid.
 */
export function verifyRefreshToken(token: string): JwtPayload {
  const config = getConfig();
  return jwt.verify(token, config.JWT_REFRESH_SECRET) as JwtPayload;
}
