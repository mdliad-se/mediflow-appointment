/**
 * Router for Booking endpoints.
 */
import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { tenantResolver } from '../middleware/tenant-resolver.js';
import { createBookingService, listBookingsService, updateBookingStatusService } from './booking-service.js';

export const bookingRouter = Router();

bookingRouter.use(authenticate, tenantResolver);

bookingRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, doctorId, status } = req.query;
    const bookings = await listBookingsService({
      date: date as string,
      doctorId: doctorId as string,
      status: status as string,
    });
    res.json({ success: true, data: bookings });
  } catch (err) {
    next(err);
  }
});

bookingRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      patientPhone: z.string().min(1),
      patientName: z.string().min(1),
      doctorId: z.string().min(1),
      slotId: z.string().min(1),
      notes: z.string().optional(),
    });
    const payload = schema.parse(req.body);
    const booking = await createBookingService(payload);
    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    next(err);
  }
});

bookingRouter.patch('/:bookingId/status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      status: z.enum(['CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED']),
      cancelReason: z.string().optional(),
    });
    const { status, cancelReason } = schema.parse(req.body);
    const updated = await updateBookingStatusService(req.params.bookingId, status, cancelReason);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});
