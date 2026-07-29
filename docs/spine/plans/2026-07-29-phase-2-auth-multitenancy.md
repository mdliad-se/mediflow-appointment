# Phase 2: Auth & Multi-Tenancy — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use spine-subagent-dev to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add JWT authentication, 3-role RBAC, tenant resolver middleware, and super admin tenant CRUD with schema provisioning.

**Architecture:** Auth middleware chain: `tenantResolver → authenticate → authorize(roles)`. Super admins bypass tenant resolution. Hospital admins and staff are scoped to their tenant's schema.

**Tech Stack:** bcrypt, jsonwebtoken, Zod, Express middleware, Prisma raw SQL for schema provisioning

## Global Constraints

- TDD: write failing test → verify fail → implement → verify pass → commit
- All API responses use `{ success, data?, error? }` envelope
- Danger paths: `backend/src/auth/**`, `backend/src/middleware/tenant*.ts`, `shared/types/auth*.ts` — require full review
- Password hashing: bcrypt with 12 salt rounds
- JWT: 15min access token, 7d refresh token
- All route handlers are async, errors caught by global error handler

---

### Task 1: Auth Utility — Password Hashing & JWT

**Files:**
- Create: `backend/src/auth/password.ts`
- Create: `backend/src/auth/jwt.ts`
- Test: `backend/tests/auth/password.test.ts`
- Test: `backend/tests/auth/jwt.test.ts`

**Interfaces:**
- Consumes: `getConfig()` from `config/env.ts`
- Produces:
  - `hashPassword(plain: string): Promise<string>`
  - `comparePassword(plain: string, hash: string): Promise<boolean>`
  - `generateAccessToken(payload: JwtPayload): string`
  - `generateRefreshToken(payload: JwtPayload): string`
  - `verifyAccessToken(token: string): JwtPayload`
  - `verifyRefreshToken(token: string): JwtPayload`

- [ ] **Step 1: Write failing tests for password hashing**
- [ ] **Step 2: Implement password.ts**
- [ ] **Step 3: Write failing tests for JWT generation/verification**
- [ ] **Step 4: Implement jwt.ts**
- [ ] **Step 5: Run all tests, verify pass**
- [ ] **Step 6: Commit**

---

### Task 2: Auth Middleware — authenticate & authorize

**Files:**
- Create: `backend/src/middleware/authenticate.ts`
- Create: `backend/src/middleware/authorize.ts`
- Create: `backend/src/middleware/error-handler.ts`
- Test: `backend/tests/middleware/authenticate.test.ts`
- Test: `backend/tests/middleware/authorize.test.ts`

**Interfaces:**
- Consumes: `verifyAccessToken()` from `auth/jwt.ts`
- Produces:
  - `authenticate: RequestHandler` — extracts JWT from Authorization header, attaches `req.user`
  - `authorize(...roles: Role[]): RequestHandler` — checks `req.user.role` against allowed roles
  - Extended Express Request type with `user: JwtPayload` and `tenantId: string`

- [ ] **Step 1: Create Express type augmentation (req.user, req.tenantId)**
- [ ] **Step 2: Write failing tests for authenticate middleware**
- [ ] **Step 3: Implement authenticate middleware**
- [ ] **Step 4: Write failing tests for authorize middleware**
- [ ] **Step 5: Implement authorize middleware**
- [ ] **Step 6: Improve error-handler.ts with Zod error formatting**
- [ ] **Step 7: Run all tests, verify pass**
- [ ] **Step 8: Commit**

---

### Task 3: Tenant Resolver Middleware

**Files:**
- Create: `backend/src/middleware/tenant-resolver.ts`
- Test: `backend/tests/middleware/tenant-resolver.test.ts`

**Interfaces:**
- Consumes: `getPrismaClient()`, `req.user.tenantId`
- Produces:
  - `tenantResolver: RequestHandler` — looks up tenant by ID, sets Prisma search_path to tenant schema, attaches `req.tenantId`
  - `setTenantSchema(prisma: PrismaClient, schemaName: string): Promise<void>` — executes `SET search_path TO <schema>`

- [ ] **Step 1: Write failing tests for tenant resolver**
- [ ] **Step 2: Implement tenant-resolver.ts**
- [ ] **Step 3: Run all tests, verify pass**
- [ ] **Step 4: Commit**

---

### Task 4: Auth Routes — Login, Refresh, Me

**Files:**
- Create: `backend/src/auth/auth-router.ts`
- Create: `backend/src/auth/auth-service.ts`
- Modify: `backend/src/app.ts` — register auth routes
- Test: `backend/tests/auth/auth-router.test.ts`

**Interfaces:**
- Consumes: `hashPassword`, `comparePassword`, `generateAccessToken`, `generateRefreshToken`, `verifyRefreshToken`, `authenticate`
- Produces:
  - `POST /api/auth/login` — email+password → JWT tokens
  - `POST /api/auth/refresh` — refresh token → new JWT tokens
  - `GET /api/auth/me` — returns current user profile (requires auth)

- [ ] **Step 1: Write auth-service.ts (login, refresh, getProfile logic)**
- [ ] **Step 2: Write auth-router.ts with Zod request validation**
- [ ] **Step 3: Register auth routes in app.ts**
- [ ] **Step 4: Write integration tests for all 3 endpoints**
- [ ] **Step 5: Run all tests, verify pass**
- [ ] **Step 6: Commit**

---

### Task 5: Tenant CRUD — Super Admin Endpoints

**Files:**
- Create: `backend/src/tenant/tenant-router.ts`
- Create: `backend/src/tenant/tenant-service.ts`
- Modify: `backend/src/app.ts` — register tenant routes
- Test: `backend/tests/tenant/tenant-router.test.ts`

**Interfaces:**
- Consumes: `authenticate`, `authorize('super_admin')`, `getPrismaClient()`
- Produces:
  - `GET /api/admin/tenants` — list all tenants
  - `POST /api/admin/tenants` — create tenant + provision schema
  - `PATCH /api/admin/tenants/:id` — update tenant
  - `GET /api/admin/tenants/:id/stats` — tenant usage stats
  - `provisionTenantSchema(schemaName: string): Promise<void>` — creates PostgreSQL schema with all tenant tables

- [ ] **Step 1: Write tenant-service.ts (CRUD + schema provisioning)**
- [ ] **Step 2: Write tenant-router.ts with auth guards**
- [ ] **Step 3: Register tenant routes in app.ts**
- [ ] **Step 4: Write integration tests**
- [ ] **Step 5: Run all tests, verify pass**
- [ ] **Step 6: Commit**

---

### Task 6: Phase 2 Verification

- [ ] **Step 1: Run full test suite**
- [ ] **Step 2: Verify TypeScript compilation**
- [ ] **Step 3: Commit and update progress ledger**
