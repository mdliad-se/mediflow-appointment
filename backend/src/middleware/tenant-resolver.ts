/**
 * Tenant resolver middleware.
 * Sets the Prisma search_path per-request based on tenant context.
 */
import type { Request, Response, NextFunction } from 'express';
import { getPrismaClient } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';
import './types.js';

/**
 * Middleware: resolve tenant and set PostgreSQL search_path.
 * Super admins bypass tenant schema resolution (use public schema).
 * Non-super-admins MUST have a valid tenantId in req.user.
 */
export async function tenantResolver(req: Request, res: Response, next: NextFunction): Promise<void> {
  // If user is super_admin, no tenant schema resolution needed (operates on public schema)
  if (req.user?.role === 'super_admin') {
    next();
    return;
  }

  // Non-super-admin must have a tenantId in JWT
  const tenantId = req.user?.tenantId;
  if (!tenantId) {
    res.status(400).json({
      success: false,
      error: 'Tenant context missing in user session',
    });
    return;
  }

  try {
    const prisma = getPrismaClient();

    // Find tenant by ID to get its schema_name
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { schemaName: true, status: true },
    });

    if (!tenant) {
      res.status(404).json({
        success: false,
        error: 'Tenant not found',
      });
      return;
    }

    if (tenant.status !== 'ACTIVE') {
      res.status(403).json({
        success: false,
        error: `Tenant account is ${tenant.status.toLowerCase()}`,
      });
      return;
    }

    // Set search_path for this database transaction/connection
    const schemaName = tenant.schemaName;
    await prisma.$executeRawUnsafe(`SET search_path TO "${schemaName}", "public"`);
    
    req.tenantSchemaName = schemaName;
    next();
  } catch (err) {
    logger.error('Failed to resolve tenant schema:', { error: err instanceof Error ? err.message : String(err) });
    res.status(500).json({
      success: false,
      error: 'Tenant resolution error',
    });
  }
}
