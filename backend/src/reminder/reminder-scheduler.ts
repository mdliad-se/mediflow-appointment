/**
 * Automated appointment reminder scheduler using node-cron.
 */
import cron from 'node-cron';
import { getPrismaClient } from '../lib/prisma.js';
import { MockWhatsAppProvider } from '../whatsapp/mock-provider.js';
import { logger } from '../lib/logger.js';

const provider = new MockWhatsAppProvider();

export function startReminderScheduler() {
  logger.info('Starting appointment reminder scheduler (cron every 5m)...');

  // Run every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      await processPendingReminders();
    } catch (err) {
      logger.error('Reminder scheduler error:', { error: err instanceof Error ? err.message : String(err) });
    }
  });
}

export async function processPendingReminders() {
  const prisma = getPrismaClient();

  const now = new Date();
  const pendingReminders = await prisma.reminder.findMany({
    where: {
      status: 'PENDING',
      scheduledFor: { lte: now },
    },
    include: {
      booking: {
        include: {
          patient: true,
          doctor: true,
          slot: true,
        },
      },
    },
  });

  for (const reminder of pendingReminders) {
    try {
      const patientPhone = reminder.booking.patient.phone;
      const messageText = `Reminder: You have an upcoming appointment with ${reminder.booking.doctor.name} at ${reminder.booking.slot.startTime} on ${reminder.booking.slot.date.toISOString().split('T')[0]}. Booking ID: ${reminder.booking.bookingId}`;

      await provider.sendTextMessage(patientPhone, messageText);

      await prisma.reminder.update({
        where: { id: reminder.id },
        data: {
          status: 'SENT',
          sentAt: new Date(),
        },
      });

      logger.info(`Reminder ${reminder.type} sent for booking ${reminder.booking.bookingId}`);
    } catch (err) {
      await prisma.reminder.update({
        where: { id: reminder.id },
        data: { status: 'FAILED' },
      });
    }
  }
}
