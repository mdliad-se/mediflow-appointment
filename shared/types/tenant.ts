/**
 * Tenant (hospital/clinic/diagnostic center) types.
 */

export type TenantStatus = 'active' | 'inactive' | 'suspended';

export type TenantPlan = 'free' | 'basic' | 'pro';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  schemaName: string;
  whatsappNumber: string;
  status: TenantStatus;
  plan: TenantPlan;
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
  plan: TenantPlan;
  address?: string;
  contactEmail?: string;
  contactPhone?: string;
  welcomeMessage?: string;
}

export interface UpdateTenantRequest {
  name?: string;
  whatsappNumber?: string;
  status?: TenantStatus;
  plan?: TenantPlan;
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
