/**
 * Booking and patient types.
 */

export type BookingStatus =
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'rescheduled';

export interface Booking {
  id: string;
  bookingId: string; // Human-readable ID (e.g., "MF-20260729-001")
  patientId: string;
  patient?: Patient;
  doctorId: string;
  doctor?: import('./doctor.js').Doctor;
  slotId: string;
  slot?: import('./doctor.js').TimeSlot;
  status: BookingStatus;
  notes: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  patientPhone: string;
  patientName: string;
  doctorId: string;
  slotId: string;
  notes?: string;
}

export interface UpdateBookingRequest {
  status?: BookingStatus;
  notes?: string;
  cancelReason?: string;
  slotId?: string; // for rescheduling
}

export interface Patient {
  id: string;
  phone: string;
  name: string;
  lastBookingAt: string | null;
  totalBookings: number;
  createdAt: string;
  updatedAt: string;
}

export interface Faq {
  id: string;
  questionPattern: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFaqRequest {
  questionPattern: string;
  answer: string;
  sortOrder?: number;
}

export interface UpdateFaqRequest {
  questionPattern?: string;
  answer?: string;
  isActive?: boolean;
  sortOrder?: number;
}
