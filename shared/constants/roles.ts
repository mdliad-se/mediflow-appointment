/**
 * Role constants and type guards.
 */
import type { Role } from '../types/auth.js';

export const ROLES = {
  SUPER_ADMIN: 'super_admin' as const,
  HOSPITAL_ADMIN: 'hospital_admin' as const,
  STAFF: 'staff' as const,
} satisfies Record<string, Role>;

/** All valid roles in privilege order (highest first). */
export const ROLE_HIERARCHY: readonly Role[] = [
  ROLES.SUPER_ADMIN,
  ROLES.HOSPITAL_ADMIN,
  ROLES.STAFF,
] as const;

/** Type guard: is the string a valid Role? */
export function isRole(value: unknown): value is Role {
  return (
    typeof value === 'string' &&
    Object.values(ROLES).includes(value as Role)
  );
}

/** Does `role` have at least the privilege level of `requiredRole`? */
export function hasRolePrivilege(role: Role, requiredRole: Role): boolean {
  const roleIndex = ROLE_HIERARCHY.indexOf(role);
  const requiredIndex = ROLE_HIERARCHY.indexOf(requiredRole);
  return roleIndex !== -1 && requiredIndex !== -1 && roleIndex <= requiredIndex;
}
