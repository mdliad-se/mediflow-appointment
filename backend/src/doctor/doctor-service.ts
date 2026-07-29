/**
 * Department and Doctor services for tenant-scoped operations.
 */
import { getPrismaClient } from '../lib/prisma.js';

export interface DepartmentData {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface DoctorData {
  id: string;
  name: string;
  specialty: string;
  departmentId: string;
  qualification: string | null;
  avatarUrl: string | null;
  phone: string | null;
  isActive: boolean;
}

// Department Services
export async function listDepartmentsService(): Promise<DepartmentData[]> {
  const prisma = getPrismaClient();
  return prisma.department.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function createDepartmentService(name: string, description?: string): Promise<DepartmentData> {
  const prisma = getPrismaClient();
  return prisma.department.create({
    data: { name, description },
  });
}

// Doctor Services
export async function listDoctorsService(departmentId?: string): Promise<DoctorData[]> {
  const prisma = getPrismaClient();
  return prisma.doctor.findMany({
    where: departmentId ? { departmentId } : undefined,
    orderBy: { name: 'asc' },
  });
}

export async function createDoctorService(data: {
  name: string;
  specialty: string;
  departmentId: string;
  qualification?: string;
  phone?: string;
}): Promise<DoctorData> {
  const prisma = getPrismaClient();
  return prisma.doctor.create({
    data,
  });
}

export async function updateDoctorService(
  id: string,
  data: Partial<Omit<DoctorData, 'id'>>,
): Promise<DoctorData> {
  const prisma = getPrismaClient();
  return prisma.doctor.update({
    where: { id },
    data,
  });
}
