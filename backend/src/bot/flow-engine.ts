/**
 * Flow Engine driving the WhatsApp Chatbot state machine.
 */
import { getBotSession, saveBotSession, clearBotSession, type BotSession } from './session-store.js';
import type { WhatsAppProvider, ParsedMessage } from '../whatsapp/provider.interface.js';
import { listDepartmentsService, listDoctorsService } from '../doctor/doctor-service.js';
import { generateAvailableSlotsService } from '../doctor/schedule-service.js';
import { createBookingService } from '../booking/booking-service.js';
import { getPrismaClient } from '../lib/prisma.js';

export async function handleIncomingMessage(
  tenantId: string,
  message: ParsedMessage,
  provider: WhatsAppProvider,
): Promise<void> {
  const prisma = getPrismaClient();

  // Set tenant database schema context
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) return;
  await prisma.$executeRawUnsafe(`SET search_path TO "${tenant.schemaName}", "public"`);

  const phone = message.from;
  const input = (message.text || message.buttonId || '').trim();
  const session = await getBotSession(tenantId, phone);

  // State Machine Transitions
  switch (session.state) {
    case 'START':
    case 'GREETING':
      session.state = 'SELECT_DEPT';
      await saveBotSession(tenantId, phone, session);

      const depts = await listDepartmentsService();
      if (depts.length === 0) {
        await provider.sendTextMessage(phone, `Welcome to ${tenant.name}! Currently no departments are active.`);
        return;
      }

      const deptButtons = depts.slice(0, 3).map((d) => ({ id: `dept_${d.id}`, title: d.name }));
      await provider.sendInteractiveButtons(
        phone,
        `Welcome to ${tenant.name}!\n\nPlease select a department to book an appointment:`,
        deptButtons,
      );
      break;

    case 'SELECT_DEPT':
      if (input.startsWith('dept_')) {
        const deptId = input.replace('dept_', '');
        session.context.departmentId = deptId;
        session.state = 'SELECT_DOCTOR';
        await saveBotSession(tenantId, phone, session);

        const doctors = await listDoctorsService(deptId);
        if (doctors.length === 0) {
          await provider.sendTextMessage(phone, 'No doctors available in this department. Please select another department.');
          session.state = 'START';
          await saveBotSession(tenantId, phone, session);
          return;
        }

        const docButtons = doctors.slice(0, 3).map((doc) => ({ id: `doc_${doc.id}`, title: doc.name }));
        await provider.sendInteractiveButtons(phone, 'Select a doctor:', docButtons);
      } else {
        await provider.sendTextMessage(phone, 'Please select one of the department options provided.');
      }
      break;

    case 'SELECT_DOCTOR':
      if (input.startsWith('doc_')) {
        const docId = input.replace('doc_', '');
        session.context.doctorId = docId;
        session.state = 'SELECT_SLOT';
        await saveBotSession(tenantId, phone, session);

        const today = new Date().toISOString().split('T')[0];
        const slots = await generateAvailableSlotsService(docId, today);
        const available = slots.filter((s) => s.status === 'AVAILABLE');

        if (available.length === 0) {
          await provider.sendTextMessage(phone, 'No slots available for today. Please try again later.');
          session.state = 'START';
          await saveBotSession(tenantId, phone, session);
          return;
        }

        const slotButtons = available.slice(0, 3).map((slot) => ({ id: `slot_${slot.id}`, title: `${slot.startTime}-${slot.endTime}` }));
        await provider.sendInteractiveButtons(phone, 'Select an available time slot:', slotButtons);
      } else {
        await provider.sendTextMessage(phone, 'Please select a doctor using the buttons.');
      }
      break;

    case 'SELECT_SLOT':
      if (input.startsWith('slot_')) {
        const slotId = input.replace('slot_', '');
        session.context.slotId = slotId;
        session.state = 'CONFIRM';
        await saveBotSession(tenantId, phone, session);

        await provider.sendInteractiveButtons(phone, 'Please confirm your appointment:', [
          { id: 'confirm_yes', title: 'Confirm Booking' },
          { id: 'confirm_no', title: 'Cancel' },
        ]);
      }
      break;

    case 'CONFIRM':
      if (input === 'confirm_yes') {
        if (!session.context.doctorId || !session.context.slotId) {
          await provider.sendTextMessage(phone, 'Session invalid. Starting over.');
          session.state = 'START';
          await saveBotSession(tenantId, phone, session);
          return;
        }

        const booking = await createBookingService({
          patientPhone: phone,
          patientName: 'WhatsApp Patient',
          doctorId: session.context.doctorId,
          slotId: session.context.slotId,
        });

        await provider.sendTextMessage(
          phone,
          `🎉 Appointment Confirmed!\n\nBooking ID: ${booking.bookingId}\nStatus: Confirmed\nThank you for choosing ${tenant.name}!`,
        );

        await clearBotSession(tenantId, phone);
      } else {
        await provider.sendTextMessage(phone, 'Booking cancelled. Send any message to start again.');
        await clearBotSession(tenantId, phone);
      }
      break;

    default:
      await clearBotSession(tenantId, phone);
      break;
  }
}
