/**
 * Booking and Patient management service.
 */
import { getPrismaClient } from '../lib/prisma.js';

export interface CreateBookingInput {
  patientPhone: string;
  patientName: string;
  doctorId: string;
  slotId: string;
  notes?: string;
}

export async function createBookingService(input: CreateBookingInput) {
  const prisma = getPrismaClient();

  // 1. Upsert Patient record
  const patient = await prisma.patient.upsert({
    where: { phone: input.patientPhone },
    update: { name: input.patientName, totalBookings: { increment: 1 }, lastBookingAt: new Date() },
    create: { phone: input.patientPhone, name: input.patientName, totalBookings: 1, lastBookingAt: new Date() },
  });

  // 2. Verify slot is available
  const slot = await prisma.timeSlot.findUnique({ where: { id: input.slotId } });
  if (!slot || slot.status !== 'AVAILABLE') {
    throw new Error('Selected time slot is not available');
  }

  // 3. Mark slot as booked
  await prisma.timeSlot.update({
    where: { id: input.slotId },
    data: { status: 'BOOKED' },
  });

  // 4. Generate human-readable booking ID (e.g. MF-20260729-XXXX)
  const code = Math.floor(1000 + Math.random() * 9000);
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const bookingId = `MF-${dateStr}-${code}`;

  // 5. Create Booking record
  return prisma.booking.create({
    data: {
      bookingId,
      patientId: patient.id,
      doctorId: input.doctorId,
      slotId: input.slotId,
      notes: input.notes,
      status: 'CONFIRMED',
    },
    include: {
      patient: true,
      doctor: true,
      slot: true,
    },
  });
}

export async function listBookingsService(filters?: { date?: string; doctorId?: string; status?: string }) {
  const prisma = getPrismaClient();
  return prisma.booking.findMany({
    where: {
      doctorId: filters?.doctorId,
      status: filters?.status as any,
    },
    include: {
      patient: true,
      doctor: true,
      slot: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateBookingStatusService(bookingId: string, status: 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | 'RESCHEDULED', cancelReason?: string) {
  const prisma = getPrismaClient();

  const booking = await prisma.booking.update({
    where: { bookingId },
    data: {
      status,
      cancelReason,
    },
    include: { slot: true },
  });

  // If cancelled, free up the time slot
  if (status === 'CANCELLED' && booking.slotId) {
    await prisma.timeSlot.update({
      where: { id: booking.slotId },
      data: { status: 'AVAILABLE' },
    });
  }

  return booking;
}
