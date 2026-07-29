/**
 * Authentication middleware.
 * Extracts JWT from the Authorization header, verifies it,
 * and attaches the decoded payload to req.user.
 */
import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../auth/jwt.js';
import './types.js'; // Ensure type augmentation is loaded

/**
 * Middleware: require a valid JWT access token.
 * Expects `Authorization: Bearer <token>` header.
 * On success, sets `req.user` to the decoded JWT payload.
 * On failure, responds with 401.
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Missing or invalid Authorization header',
    });
    return;
  }

  const token = authHeader.slice(7); // Remove "Bearer "

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
    });
  }
}
