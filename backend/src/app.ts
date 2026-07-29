/**
 * Express application factory.
 * Creates and configures the Express app with middleware and routes.
 */
import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';

/** Standard API response envelope. */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Create and configure the Express application.
 * Registers global middleware, routes, and error handler.
 */
export function createApp(): Express {
  const app = express();

  // --- Global Middleware ---
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // --- Health Check ---
  app.get('/api/health', (_req: Request, res: Response) => {
    const response: ApiResponse<{ status: string; timestamp: string }> = {
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    };
    res.json(response);
  });

  // --- Routes (registered in later phases) ---
  // app.use('/api/auth', authRouter);
  // app.use('/api/bookings', bookingRouter);
  // etc.

  // --- 404 Handler ---
  app.use((_req: Request, res: Response) => {
    const response: ApiResponse<never> = {
      success: false,
      error: 'Not found',
    };
    res.status(404).json(response);
  });

  // --- Global Error Handler ---
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    const isDev = process.env.NODE_ENV !== 'production';
    const response: ApiResponse<never> = {
      success: false,
      error: isDev ? err.message : 'Internal server error',
    };
    res.status(500).json(response);
  });

  return app;
}
