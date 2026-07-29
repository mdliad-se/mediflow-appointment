/**
 * Schedule & slot generation logic for doctors.
 */
import { getPrismaClient } from '../lib/prisma.js';

export interface ScheduleInput {
  dayOfWeek: 'SUNDAY' | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY';
  startTime: string; // e.g. "09:00"
  endTime: string;   // e.g. "17:00"
  slotDurationMinutes: number;
}

export async function setDoctorScheduleService(doctorId: string, schedules: ScheduleInput[]) {
  const prisma = getPrismaClient();

  // Upsert schedules for doctor
  for (const s of schedules) {
    await prisma.schedule.upsert({
      where: {
        doctorId_dayOfWeek: {
          doctorId,
          dayOfWeek: s.dayOfWeek,
        },
      },
      update: {
        startTime: s.startTime,
        endTime: s.endTime,
        slotDurationMinutes: s.slotDurationMinutes,
        isActive: true,
      },
      create: {
        doctorId,
        dayOfWeek: s.dayOfWeek,
        startTime: s.startTime,
        endTime: s.endTime,
        slotDurationMinutes: s.slotDurationMinutes,
      },
    });
  }

  return prisma.schedule.findMany({ where: { doctorId } });
}

export async function generateAvailableSlotsService(doctorId: string, dateStr: string) {
  const prisma = getPrismaClient();
  const date = new Date(dateStr);
  const days: Array<'SUNDAY' | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY'> = [
    'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'
  ];
  const dayOfWeek = days[date.getDay()];

  // Fetch schedule for this day
  const schedule = await prisma.schedule.findUnique({
    where: { doctorId_dayOfWeek: { doctorId, dayOfWeek } },
  });

  if (!schedule || !schedule.isActive) {
    return [];
  }

  // Generate slots algorithmically
  const slots: Array<{ startTime: string; endTime: string }> = [];
  let [currentHour, currentMin] = schedule.startTime.split(':').map(Number);
  const [endHour, endMin] = schedule.endTime.split(':').map(Number);

  const startTotal = currentHour * 60 + currentMin;
  const endTotal = endHour * 60 + endMin;

  for (let time = startTotal; time + schedule.slotDurationMinutes <= endTotal; time += schedule.slotDurationMinutes) {
    const sH = String(Math.floor(time / 60)).padStart(2, '0');
    const sM = String(time % 60).padStart(2, '0');
    const eH = String(Math.floor((time + schedule.slotDurationMinutes) / 60)).padStart(2, '0');
    const eM = String((time + schedule.slotDurationMinutes) % 60).padStart(2, '0');

    slots.push({
      startTime: `${sH}:${sM}`,
      endTime: `${eH}:${eM}`,
    });
  }

  // Create slot records in DB if not already existing
  for (const slot of slots) {
    await prisma.timeSlot.upsert({
      where: {
        doctorId_date_startTime: {
          doctorId,
          date,
          startTime: slot.startTime,
        },
      },
      update: {},
      create: {
        doctorId,
        date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        status: 'AVAILABLE',
      },
    });
  }

  return prisma.timeSlot.findMany({
    where: { doctorId, date },
    orderBy: { startTime: 'asc' },
  });
}
