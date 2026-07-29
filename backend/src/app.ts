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

import { authRouter } from './auth/auth-router.js';
import { tenantRouter } from './tenant/tenant-router.js';
import { doctorRouter } from './doctor/doctor-router.js';
import { bookingRouter } from './booking/booking-router.js';
import { faqRouter } from './faq/faq-router.js';
import { webhookRouter } from './whatsapp/webhook-router.js';
import { conversationRouter } from './conversation/conversation-router.js';
import { errorHandler } from './middleware/error-handler.js';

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

  // --- Routes ---
  app.use('/api/auth', authRouter);
  app.use('/api/admin/tenants', tenantRouter);
  app.use('/api/doctors', doctorRouter);
  app.use('/api/bookings', bookingRouter);
  app.use('/api/faqs', faqRouter);
  app.use('/api/conversations', conversationRouter);
  app.use('/api/webhook', webhookRouter);

  // --- 404 Handler ---
  app.use((_req: Request, res: Response) => {
    const response: ApiResponse<never> = {
      success: false,
      error: 'Not found',
    };
    res.status(404).json(response);
  });

  // --- Global Error Handler ---
  app.use(errorHandler);

  return app;
}
