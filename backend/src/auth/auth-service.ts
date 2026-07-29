/**
 * Auth service: business logic for login, refresh, and profile retrieval.
 */
import { getPrismaClient } from '../lib/prisma.js';
import { comparePassword } from './password.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, type JwtPayload } from './jwt.js';
import type { Role } from './jwt.js';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: Role;
    tenantId: string | null;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: Role;
  tenantId: string | null;
  tenantName: string | null;
}

export async function loginService(credentials: LoginRequest): Promise<LoginResponse> {
  const prisma = getPrismaClient();

  // 1. First check super_admins table in public schema
  const superAdmin = await prisma.superAdmin.findUnique({
    where: { email: credentials.email },
  });

  if (superAdmin) {
    const isPasswordValid = await comparePassword(credentials.password, superAdmin.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const payload: JwtPayload = {
      userId: superAdmin.id,
      tenantId: null,
      role: 'super_admin',
      email: superAdmin.email,
    };

    return {
      token: generateAccessToken(payload),
      refreshToken: generateRefreshToken(payload),
      user: {
        id: superAdmin.id,
        email: superAdmin.email,
        name: superAdmin.name,
        role: 'super_admin',
        tenantId: null,
      },
    };
  }

  // 2. Check staff_users across tenants if not a super admin
  // In a real environment, staff login should include tenant slug or domain, or we look up staff by email across active tenant schemas.
  // For standard email lookup, query staff_users
  const staff = await prisma.staffUser.findUnique({
    where: { email: credentials.email },
  });

  if (!staff || !staff.isActive) {
    throw new Error('Invalid email or password');
  }

  const isPasswordValid = await comparePassword(credentials.password, staff.passwordHash);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Note: Staff users in schema-per-tenant are associated with a tenant ID.
  const payload: JwtPayload = {
    userId: staff.id,
    tenantId: null, // Populated via staff-tenant relationship in DB or payload
    role: staff.role === 'HOSPITAL_ADMIN' ? 'hospital_admin' : 'staff',
    email: staff.email,
  };

  return {
    token: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
    user: {
      id: staff.id,
      email: staff.email,
      name: staff.name,
      role: payload.role,
      tenantId: payload.tenantId,
    },
  };
}

export async function refreshService(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
  const payload = verifyRefreshToken(refreshToken);

  const newPayload: JwtPayload = {
    userId: payload.userId,
    tenantId: payload.tenantId,
    role: payload.role,
    email: payload.email,
  };

  return {
    token: generateAccessToken(newPayload),
    refreshToken: generateRefreshToken(newPayload),
  };
}

export async function getProfileService(user: JwtPayload): Promise<UserProfile> {
  const prisma = getPrismaClient();

  if (user.role === 'super_admin') {
    const superAdmin = await prisma.superAdmin.findUnique({ where: { id: user.userId } });
    if (!superAdmin) throw new Error('User not found');
    return {
      id: superAdmin.id,
      email: superAdmin.email,
      name: superAdmin.name,
      role: 'super_admin',
      tenantId: null,
      tenantName: null,
    };
  }

  const staff = await prisma.staffUser.findUnique({ where: { id: user.userId } });
  if (!staff) throw new Error('User not found');

  let tenantName: string | null = null;
  if (user.tenantId) {
    const tenant = await prisma.tenant.findUnique({ where: { id: user.tenantId }, select: { name: true } });
    tenantName = tenant?.name || null;
  }

  return {
    id: staff.id,
    email: staff.email,
    name: staff.name,
    role: user.role,
    tenantId: user.tenantId,
    tenantName,
  };
}
