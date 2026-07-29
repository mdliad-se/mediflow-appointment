/**
 * Tenant service for Super Admin management and schema provisioning.
 */
import { getPrismaClient } from '../lib/prisma.js';
export interface Tenant {
  id: string;
  name: string;
  slug: string;
  schemaName: string;
  whatsappNumber: string;
  status: 'active' | 'inactive' | 'suspended';
  plan: 'free' | 'basic' | 'pro';
  address: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  logoUrl: string | null;
  welcomeMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTenantRequest {
  name: string;
  slug: string;
  whatsappNumber: string;
  plan: 'free' | 'basic' | 'pro';
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  welcomeMessage?: string;
}

export interface UpdateTenantRequest {
  name?: string;
  whatsappNumber?: string;
  status?: 'active' | 'inactive' | 'suspended';
  plan?: 'free' | 'basic' | 'pro';
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  logoUrl?: string;
  welcomeMessage?: string;
}

export interface TenantStats {
  tenantId: string;
  totalBookings: number;
  todayBookings: number;
  totalDoctors: number;
  totalPatients: number;
  activeConversations: number;
}
import { logger } from '../lib/logger.js';

export async function listTenantsService(): Promise<Tenant[]> {
  const prisma = getPrismaClient();
  const tenants = await prisma.tenant.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return tenants.map(t => ({
    id: t.id,
    name: t.name,
    slug: t.slug,
    schemaName: t.schemaName,
    whatsappNumber: t.whatsappNumber,
    status: t.status.toLowerCase() as Tenant['status'],
    plan: t.plan.toLowerCase() as Tenant['plan'],
    address: t.address,
    contactEmail: t.contactEmail,
    contactPhone: t.contactPhone,
    logoUrl: t.logoUrl,
    welcomeMessage: t.welcomeMessage,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }));
}

export async function createTenantService(data: CreateTenantRequest): Promise<Tenant> {
  const prisma = getPrismaClient();
  const schemaName = `tenant_${data.slug.replace(/[^a-z0-9_]/gi, '_').toLowerCase()}`;

  // 1. Create tenant record in public schema
  const created = await prisma.tenant.create({
    data: {
      name: data.name,
      slug: data.slug,
      schemaName,
      whatsappNumber: data.whatsappNumber,
      plan: data.plan.toUpperCase() as any,
      address: data.address,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      welcomeMessage: data.welcomeMessage,
    },
  });

  // 2. Provision PostgreSQL schema dynamically
  await provisionTenantSchema(schemaName);

  return {
    id: created.id,
    name: created.name,
    slug: created.slug,
    schemaName: created.schemaName,
    whatsappNumber: created.whatsappNumber,
    status: created.status.toLowerCase() as Tenant['status'],
    plan: created.plan.toLowerCase() as Tenant['plan'],
    address: created.address,
    contactEmail: created.contactEmail,
    contactPhone: created.contactPhone,
    logoUrl: created.logoUrl,
    welcomeMessage: created.welcomeMessage,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function updateTenantService(id: string, data: UpdateTenantRequest): Promise<Tenant> {
  const prisma = getPrismaClient();

  const updated = await prisma.tenant.update({
    where: { id },
    data: {
      name: data.name,
      whatsappNumber: data.whatsappNumber,
      status: data.status ? (data.status.toUpperCase() as any) : undefined,
      plan: data.plan ? (data.plan.toUpperCase() as any) : undefined,
      address: data.address,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      logoUrl: data.logoUrl,
      welcomeMessage: data.welcomeMessage,
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    slug: updated.slug,
    schemaName: updated.schemaName,
    whatsappNumber: updated.whatsappNumber,
    status: updated.status.toLowerCase() as Tenant['status'],
    plan: updated.plan.toLowerCase() as Tenant['plan'],
    address: updated.address,
    contactEmail: updated.contactEmail,
    contactPhone: updated.contactPhone,
    logoUrl: updated.logoUrl,
    welcomeMessage: updated.welcomeMessage,
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function getTenantStatsService(tenantId: string): Promise<TenantStats> {
  const prisma = getPrismaClient();
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });

  if (!tenant) throw new Error('Tenant not found');

  // Query tenant-specific statistics by switching search_path
  await prisma.$executeRawUnsafe(`SET search_path TO "${tenant.schemaName}", "public"`);

  const [totalBookings, todayBookings, totalDoctors, totalPatients, activeConversations] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.doctor.count(),
    prisma.patient.count(),
    prisma.conversationRecord.count({
      where: { status: { in: ['BOT', 'HANDOFF'] } },
    }),
  ]);

  return {
    tenantId,
    totalBookings,
    todayBookings,
    totalDoctors,
    totalPatients,
    activeConversations,
  };
}

/**
 * Provision a new PostgreSQL schema for a tenant with all required tenant tables.
 */
export async function provisionTenantSchema(schemaName: string): Promise<void> {
  const prisma = getPrismaClient();
  logger.info(`Provisioning database schema: ${schemaName}`);

  // Create isolated PostgreSQL schema
  await prisma.$executeRawUnsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
  await prisma.$executeRawUnsafe(`SET search_path TO "${schemaName}", "public"`);

  // Create per-tenant tables inside the new schema if they don't exist
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "${schemaName}".departments (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS "${schemaName}".doctors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      department_id TEXT NOT NULL REFERENCES "${schemaName}".departments(id),
      qualification TEXT,
      avatar_url TEXT,
      phone TEXT,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}
