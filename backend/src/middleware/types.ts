/**
 * Express Request type augmentation.
 * Adds `user` (JWT payload) and `tenantSchemaName` to the Request object.
 */
import type { JwtPayload } from '../auth/jwt.js';

declare global {
  namespace Express {
    interface Request {
      /** Authenticated user's JWT payload. Set by authenticate middleware. */
      user?: JwtPayload;
      /** Resolved tenant's schema name. Set by tenant resolver middleware. */
      tenantSchemaName?: string;
    }
  }
}

export {};
