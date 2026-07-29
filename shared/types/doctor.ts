/**
 * Doctor, department, schedule, and time slot types.
 */

export interface Department {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  departmentId: string;
  department?: Department;
  qualification: string | null;
  avatarUrl: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDoctorRequest {
  name: string;
  specialty: string;
  departmentId: string;
  qualification?: string;
  phone?: string;
}

export interface UpdateDoctorRequest {
  name?: string;
  specialty?: string;
  departmentId?: string;
  qualification?: string;
  avatarUrl?: string;
  phone?: string;
  isActive?: boolean;
}

export type DayOfWeek =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday';

export interface Schedule {
  id: string;
  doctorId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // "09:00"
  endTime: string; // "17:00"
  slotDurationMinutes: number;
  isActive: boolean;
}

export interface SetScheduleRequest {
  doctorId: string;
  schedules: Array<{
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
    isActive: boolean;
  }>;
}

export type TimeSlotStatus = 'available' | 'booked' | 'blocked';

export interface TimeSlot {
  id: string;
  doctorId: string;
  date: string; // "2026-07-29"
  startTime: string; // "09:00"
  endTime: string; // "09:30"
  status: TimeSlotStatus;
  bookingId: string | null;
}

export interface Holiday {
  id: string;
  doctorId: string | null; // null = applies to all doctors
  date: string;
  reason: string | null;
  createdAt: string;
}
