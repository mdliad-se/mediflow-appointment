# MediFlow Appointment — Phased Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use spine-subagent-dev to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-tenant WhatsApp chatbot appointment booking system with admin dashboard for hospitals in Bangladesh.

**Architecture:** Monorepo with 3 packages (`backend/`, `frontend/`, `shared/`). Backend is Node.js + Express + TypeScript with Prisma ORM (schema-per-tenant PostgreSQL) + Redis. Frontend is React + Vite admin dashboard. WhatsApp integration via 360dialog with an adapter layer for provider-swapping.

**Tech Stack:** Node.js, TypeScript, Express, Prisma, PostgreSQL, Redis, React, Vite, Vitest, Zustand, React Router, Zod, bcrypt, JWT, Winston, node-cron

## Global Constraints

- Node.js ≥ 18, TypeScript strict mode everywhere
- camelCase (code), kebab-case (files), PascalCase (React components)
- ESLint + Prettier enforced
- Feature-based folder structure (not layer-based)
- TDD: write failing test → verify fail → implement → verify pass → commit
- Import boundaries: frontend ↮ backend, shared imports neither
- All API responses follow `{ success: boolean, data?: T, error?: string }` shape
- Danger paths (auth, tenant middleware, migrations, WhatsApp adapter, auth types) require full review

## Phasing Strategy

The design spec covers **6 independent subsystems**. Per Spine rules, each phase produces working, testable software on its own. Phases are ordered by dependency:

| Phase | Name | Depends On | Deliverable |
|---|---|---|---|
| **1** | Foundation & Monorepo Scaffold | — | Buildable monorepo, shared types, DB schema, Prisma client, Redis client, boot assertions, config validation |
| **2** | Auth & Multi-Tenancy | Phase 1 | JWT auth, 3-role RBAC, tenant resolver middleware, schema-per-tenant, super admin tenant CRUD |
| **3** | Core Business Logic | Phase 2 | Doctor CRUD, schedule/slot management, booking CRUD, patient records, FAQ management |
| **4** | WhatsApp Bot Engine | Phase 2-3 | Adapter layer, flow engine state machine, webhook handler, booking flow, check-booking flow, FAQ flow, human handoff trigger |
| **5** | Admin Dashboard (Frontend) | Phase 2-3 | React SPA — login, dashboard home, bookings page, doctors page, schedules page, holidays page, FAQs page, settings page, super admin tenant pages |
| **6** | Live Chat & Reminders | Phase 3-4 | Human handoff live chat in dashboard, conversation management, reminder scheduling (24hr + 2hr), reminder delivery via WhatsApp |

---

> [!IMPORTANT]
> **Review Required:** This plan breaks a large project into 6 phases. Each phase will get its own detailed sub-plan (saved to `docs/spine/plans/`) with exact file paths, code, tests, and commands. **Do you approve this phasing before I write the detailed Phase 1 plan?**

> [!NOTE]
> **Execution approach:** After approval, I'll write the detailed plan for Phase 1 and immediately begin execution using `spine-subagent-dev`. Each subsequent phase plan is written after the prior phase is complete and reviewed.

---

## Phase 1: Foundation & Monorepo Scaffold (Detailed)

### File Structure & Seams

| File | Responsibility | Seam (Interface) |
|---|---|---|
| `package.json` (root) | npm workspace config | `workspaces: ["backend", "frontend", "shared"]` |
| `tsconfig.base.json` | Shared TS compiler options | Extended by all packages |
| `shared/package.json` | Shared types package | `@mediflow/shared` |
| `shared/types/index.ts` | Re-export barrel | All types accessible via `@mediflow/shared/types` |
| `shared/types/auth.ts` | Auth types | `Role`, `JwtPayload`, `LoginRequest`, `LoginResponse` |
| `shared/types/tenant.ts` | Tenant types | `Tenant`, `CreateTenantRequest`, `TenantStatus` |
| `shared/types/doctor.ts` | Doctor types | `Doctor`, `Department`, `Schedule`, `TimeSlot` |
| `shared/types/booking.ts` | Booking types | `Booking`, `BookingStatus`, `CreateBookingRequest` |
| `shared/types/whatsapp.ts` | WhatsApp types | `ParsedMessage`, `MessageResult`, `TemplateMessage` |
| `shared/types/api.ts` | API response envelope | `ApiResponse<T>`, `PaginatedResponse<T>` |
| `shared/constants/index.ts` | Shared constants barrel | Re-exports |
| `shared/constants/roles.ts` | Role enum + guards | `ROLES`, `isRole()` |
| `shared/constants/booking-status.ts` | Booking status enum | `BOOKING_STATUS` |
| `backend/package.json` | Backend package | `@mediflow/backend` |
| `backend/tsconfig.json` | Backend TS config | Extends base, includes `src/` |
| `backend/src/server.ts` | Entry point | Calls `createApp()`, boot assertions, listen |
| `backend/src/app.ts` | Express app factory | `createApp(): Express` — middleware, routes |
| `backend/src/config/env.ts` | Environment config | `getConfig(): Config` — validated with Zod |
| `backend/src/lib/prisma.ts` | Prisma client singleton | `getPrismaClient(): PrismaClient` |
| `backend/src/lib/redis.ts` | Redis client singleton | `getRedisClient(): Redis` |
| `backend/src/lib/logger.ts` | Winston logger | `logger: Logger` |
| `backend/prisma/schema.prisma` | Database schema | All models (public + tenant template) |
| `frontend/package.json` | Frontend package | `@mediflow/frontend` |
| `frontend/tsconfig.json` | Frontend TS config | Extends base |
| `frontend/vite.config.ts` | Vite config | API proxy to backend |
| `frontend/index.html` | HTML entry | Standard Vite entry |
| `frontend/src/main.tsx` | React entry | Renders `<App />` |
| `frontend/src/App.tsx` | Root component | Placeholder with routing shell |
| `.eslintrc.cjs` (root) | ESLint config | Shared rules |
| `.prettierrc` (root) | Prettier config | Formatting rules |

---

### Task 1: Root Monorepo Scaffold

**Files:**
- Create: `package.json` (root)
- Create: `tsconfig.base.json`
- Create: `.eslintrc.cjs`
- Create: `.prettierrc`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `README.md`

**Interfaces:**
- Consumes: nothing (first task)
- Produces: npm workspace resolution for `backend`, `frontend`, `shared`

- [ ] **Step 1: Initialize root package.json with workspaces**

```json
{
  "name": "mediflow",
  "private": true,
  "workspaces": ["shared", "backend", "frontend"],
  "scripts": {
    "dev:backend": "npm run dev -w backend",
    "dev:frontend": "npm run dev -w frontend",
    "build": "npm run build -w shared && npm run build -w backend && npm run build -w frontend",
    "test": "npm run test -w backend && npm run test -w frontend",
    "lint": "eslint . --ext .ts,.tsx",
    "format": "prettier --write \"**/*.{ts,tsx,json,md}\""
  },
  "devDependencies": {
    "@typescript-eslint/eslint-plugin": "^7.0.0",
    "@typescript-eslint/parser": "^7.0.0",
    "eslint": "^8.57.0",
    "prettier": "^3.2.0",
    "typescript": "^5.4.0"
  }
}
```

- [ ] **Step 2: Create tsconfig.base.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src"
  }
}
```

- [ ] **Step 3: Create .eslintrc.cjs, .prettierrc, .gitignore, .env.example, README.md**
- [ ] **Step 4: Run `npm install` and verify workspace resolution**

Run: `npm install`
Expected: Clean install, `node_modules` created, workspaces linked

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold root monorepo with npm workspaces"
```

---

### Task 2: Shared Types Package

**Files:**
- Create: `shared/package.json`
- Create: `shared/tsconfig.json`
- Create: `shared/types/api.ts`
- Create: `shared/types/auth.ts`
- Create: `shared/types/tenant.ts`
- Create: `shared/types/doctor.ts`
- Create: `shared/types/booking.ts`
- Create: `shared/types/whatsapp.ts`
- Create: `shared/types/index.ts`
- Create: `shared/constants/roles.ts`
- Create: `shared/constants/booking-status.ts`
- Create: `shared/constants/index.ts`

**Interfaces:**
- Consumes: root workspace
- Produces: All shared types and constants used by backend + frontend

- [ ] **Step 1: Create shared/package.json and tsconfig.json**
- [ ] **Step 2: Define ApiResponse<T> and PaginatedResponse<T> in api.ts**

```typescript
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

- [ ] **Step 3: Define auth types (Role, JwtPayload, LoginRequest, LoginResponse)**

```typescript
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
```

- [ ] **Step 4: Define tenant, doctor, booking, whatsapp types**
- [ ] **Step 5: Define constants (roles, booking-status) and barrel exports**
- [ ] **Step 6: Build shared package, verify it compiles**

Run: `npx tsc -p shared/tsconfig.json --noEmit`
Expected: No errors

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(shared): add shared types and constants package"
```

---

### Task 3: Backend Scaffold — Config, Logger, Prisma, Redis

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/src/config/env.ts`
- Create: `backend/src/lib/prisma.ts`
- Create: `backend/src/lib/redis.ts`
- Create: `backend/src/lib/logger.ts`
- Create: `backend/src/app.ts`
- Create: `backend/src/server.ts`
- Test: `backend/tests/config/env.test.ts`
- Test: `backend/tests/lib/prisma.test.ts`

**Interfaces:**
- Consumes: `@mediflow/shared` types
- Produces:
  - `getConfig(): Config` (validated env vars with Zod)
  - `getPrismaClient(): PrismaClient` (singleton)
  - `getRedisClient(): Redis` (singleton)
  - `logger: Logger` (Winston instance)
  - `createApp(): Express` (app factory)

- [ ] **Step 1: Write failing test for env config validation**

```typescript
import { describe, it, expect } from 'vitest';
import { getConfig } from '../../src/config/env.js';

describe('getConfig', () => {
  it('throws when DATABASE_URL is missing', () => {
    const original = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    expect(() => getConfig()).toThrow();
    process.env.DATABASE_URL = original;
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/config/env.test.ts`
Expected: FAIL — module not found

- [ ] **Step 3: Implement env.ts with Zod validation**

```typescript
import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  WHATSAPP_API_KEY: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Config = z.infer<typeof envSchema>;

let config: Config | null = null;

export function getConfig(): Config {
  if (!config) {
    config = envSchema.parse(process.env);
  }
  return config;
}
```

- [ ] **Step 4: Run test to verify it passes**
- [ ] **Step 5: Implement prisma.ts, redis.ts, logger.ts**
- [ ] **Step 6: Write tests for Prisma client singleton**
- [ ] **Step 7: Implement app.ts (Express factory) and server.ts (boot assertions)**

```typescript
// server.ts — boot assertions
async function boot() {
  const config = getConfig();
  logger.info('Booting MediFlow backend...');

  // Assert PostgreSQL connection
  const prisma = getPrismaClient();
  await prisma.$queryRaw`SELECT 1`;
  logger.info('✓ PostgreSQL connected');

  // Assert Redis connection
  const redis = getRedisClient();
  await redis.ping();
  logger.info('✓ Redis connected');

  // Assert WhatsApp API key present (validated by Zod already)
  logger.info('✓ WHATSAPP_API_KEY present');

  const app = createApp();
  app.listen(config.PORT, () => {
    logger.info(`MediFlow backend listening on port ${config.PORT}`);
  });
}

boot().catch((err) => {
  logger.error('Boot failed:', err);
  process.exit(1);
});
```

- [ ] **Step 8: Verify backend compiles**

Run: `npx tsc -p backend/tsconfig.json --noEmit`
Expected: No errors

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(backend): scaffold config, prisma, redis, logger, express app with boot assertions"
```

---

### Task 4: Prisma Schema & Migrations

**Files:**
- Create: `backend/prisma/schema.prisma`
- Create: migration files (auto-generated)
- Test: `backend/tests/prisma/schema.test.ts`

**Interfaces:**
- Consumes: `getPrismaClient()`
- Produces: Database schema matching Section 4 of the design spec (public + tenant schemas)

- [ ] **Step 1: Write Prisma schema for public tables (tenants, super_admins)**
- [ ] **Step 2: Write Prisma schema for tenant tables (departments, doctors, schedules, time_slots, holidays, bookings, patients, staff_users, faqs, conversations, reminders)**
- [ ] **Step 3: Generate and apply migration**

Run: `npx prisma migrate dev --name init`
Expected: Migration created and applied

- [ ] **Step 4: Write test to verify schema integrity**

```typescript
describe('Prisma schema', () => {
  it('can create and query a tenant in the public schema', async () => {
    const tenant = await prisma.tenant.create({
      data: { name: 'Test Clinic', slug: 'test-clinic', schemaName: 'tenant_test_clinic', whatsappNumber: '+8801700000000' }
    });
    expect(tenant.id).toBeDefined();
    expect(tenant.slug).toBe('test-clinic');
  });
});
```

- [ ] **Step 5: Run tests, verify pass**
- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(backend): add prisma schema and initial migration for public + tenant tables"
```

---

### Task 5: Frontend Scaffold

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/index.html`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/vite-env.d.ts`

**Interfaces:**
- Consumes: `@mediflow/shared` types
- Produces: Running Vite dev server with React, routing shell, API proxy configured

- [ ] **Step 1: Create frontend package.json with React + Vite dependencies**
- [ ] **Step 2: Create vite.config.ts with API proxy to backend**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

- [ ] **Step 3: Create index.html, main.tsx, App.tsx with routing shell**
- [ ] **Step 4: Verify dev server starts**

Run: `npm run dev -w frontend`
Expected: Vite dev server starts on port 5173

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat(frontend): scaffold react + vite with routing shell and api proxy"
```

---

### Task 6: Verify Full Monorepo

**Files:** None (verification only)

- [ ] **Step 1: Run full build**

Run: `npm run build`
Expected: All 3 packages build without errors

- [ ] **Step 2: Run full test suite**

Run: `npm run test`
Expected: All tests pass

- [ ] **Step 3: Verify `npm install` from clean state**

Run: `rm -rf node_modules && npm install`
Expected: Clean install, all workspaces linked

- [ ] **Step 4: Commit any fixes, tag phase 1 complete**

```bash
git add -A
git commit -m "chore: verify full monorepo build and test"
```

---

## Phase 2–6: Subsequent Plans

> [!NOTE]
> Phases 2–6 will each get their own detailed plan document in `docs/spine/plans/` after Phase 1 is complete and reviewed. This keeps plans focused and prevents stale details.

### Phase 2: Auth & Multi-Tenancy (Preview)
- JWT authentication middleware
- Password hashing with bcrypt
- 3-role RBAC guard (super_admin, hospital_admin, staff)
- Tenant resolver middleware (sets Prisma `search_path`)
- Super admin tenant CRUD + schema provisioning
- Login/refresh/me API endpoints

### Phase 3: Core Business Logic (Preview)
- Department CRUD
- Doctor CRUD + profile management
- Schedule management (weekly schedule, time slots)
- Holiday management
- Booking CRUD (create, reschedule, cancel, no-show)
- Patient records (phone-based, no login)
- FAQ management CRUD

### Phase 4: WhatsApp Bot Engine (Preview)
- WhatsApp adapter layer (360dialog provider)
- Flow engine state machine
- Webhook handler (incoming messages, verification)
- Bot states: GREETING → SELECT_DEPT → SELECT_DR → SELECT_SLOT → CONFIRM
- CHECK_BOOKING flow
- FAQ flow
- Human handoff trigger

### Phase 5: Admin Dashboard (Preview)
- Login page
- Dashboard home (today's stats)
- Bookings page (table, filters, actions)
- Doctors page (CRUD UI)
- Schedules page (weekly grid, slot management)
- Holidays page
- FAQs page
- Settings page
- Super admin: tenant list + detail pages

### Phase 6: Live Chat & Reminders (Preview)
- Live chat page (conversations flagged for handoff)
- Staff reply via WhatsApp API
- Conversation resolution
- Reminder scheduler (node-cron)
- 24hr + 2hr reminder delivery
- Reminder status tracking

---

## Open Questions

> [!IMPORTANT]
> 1. **PostgreSQL & Redis availability:** Do you have PostgreSQL and Redis running locally, or should I configure Docker Compose for local dev?
> 2. **360dialog account:** Do you have a 360dialog sandbox/test account, or should Phase 4 use a mock WhatsApp provider for now?
> 3. **Git branching:** Should each phase be a separate branch, or should we work on `main` for this greenfield project?

## Verification Plan

### Automated Tests
- `npm run test` — Vitest across backend and frontend after each phase
- Each task includes its own test cycle (TDD)

### Manual Verification
- Backend: API tested via REST client / curl after Phase 2-3
- Frontend: Browser verification after Phase 5
- Bot: WhatsApp testing on test number after Phase 4
- Full integration: End-to-end booking flow after Phase 6
