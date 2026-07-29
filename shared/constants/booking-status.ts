/**
 * Booking status constants.
 */
import type { BookingStatus } from '../types/booking.js';

export const BOOKING_STATUS = {
  CONFIRMED: 'confirmed' as const,
  COMPLETED: 'completed' as const,
  CANCELLED: 'cancelled' as const,
  NO_SHOW: 'no_show' as const,
  RESCHEDULED: 'rescheduled' as const,
} satisfies Record<string, BookingStatus>;

/** All valid booking statuses. */
export const ALL_BOOKING_STATUSES: readonly BookingStatus[] = Object.values(BOOKING_STATUS);

/** Statuses that represent an "active" booking (not yet completed/cancelled). */
export const ACTIVE_BOOKING_STATUSES: readonly BookingStatus[] = [
  BOOKING_STATUS.CONFIRMED,
] as const;

/** Statuses that represent a "closed" booking. */
export const CLOSED_BOOKING_STATUSES: readonly BookingStatus[] = [
  BOOKING_STATUS.COMPLETED,
  BOOKING_STATUS.CANCELLED,
  BOOKING_STATUS.NO_SHOW,
  BOOKING_STATUS.RESCHEDULED,
] as const;
