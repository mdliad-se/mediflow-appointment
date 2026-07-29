/**
 * Authentication and authorization types.
 */

export type Role = 'super_admin' | 'hospital_admin' | 'staff';

export interface JwtPayload {
  userId: string;
  tenantId: string | null; // null for super_admin
  role: Role;
  email: string;
}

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

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: Role;
  tenantId: string | null;
  tenantName: string | null;
}
