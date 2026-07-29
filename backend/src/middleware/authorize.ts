/**
 * Authorization middleware.
 * Checks that the authenticated user has one of the allowed roles.
 */
import type { Request, Response, NextFunction } from 'express';
import './types.js';

type Role = 'super_admin' | 'hospital_admin' | 'staff';

/**
 * Middleware factory: require the user to have one of the specified roles.
 * Must be used AFTER the authenticate middleware (req.user must be set).
 *
 * Usage: `router.get('/admin-only', authenticate, authorize('super_admin'), handler)`
 */
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Insufficient permissions',
      });
      return;
    }

    next();
  };
}
