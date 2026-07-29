/**
 * Global error handler middleware.
 * Catches unhandled errors, formats Zod validation errors nicely.
 */
import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../lib/logger.js';

/**
 * Global Express error handler.
 * - ZodError → 400 with field-level error details
 * - Other errors → 500 with generic message (dev shows real message)
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  // Zod validation errors → 400 with details
  if (err instanceof ZodError) {
    const fieldErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: fieldErrors,
    });
    return;
  }

  // Log unexpected errors
  logger.error('Unhandled error:', {
    message: err.message,
    stack: err.stack,
  });

  const isDev = process.env.NODE_ENV !== 'production';
  res.status(500).json({
    success: false,
    error: isDev ? err.message : 'Internal server error',
  });
}
