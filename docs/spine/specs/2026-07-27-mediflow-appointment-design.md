# MediFlow Appointment — Phase 1 Design Specification

**Date:** 2026-07-27  
**Status:** ✅ Approved (2026-07-28)  
**Product:** MediFlow Appointment (Phase 1 of MediFlow BD ecosystem)  
**Author:** Spine FRAME — grilled with Liad

---

## 1. Problem Statement

Hospitals, clinics, and diagnostic centers in Bangladesh waste staff time on repetitive phone-based appointment booking. Patients miss calls, calls go unanswered, and there's no digital record. MediFlow Appointment solves this with a WhatsApp chatbot that lets patients book appointments 24/7 — on a platform 50M+ Bangladeshis already use.

## 2. Scope

### In Scope (MVP)
- WhatsApp chatbot booking flow (select department → doctor → time slot → confirm → Booking ID)
- Multi-tenant architecture (one codebase, schema-per-tenant, configurable per hospital)
- Admin dashboard for hospital staff (view/manage bookings, doctors, slots)
- Automated WhatsApp reminders (24hr + 2hr before appointment)
- Human handoff system (bot escalates to staff via live chat in dashboard)
- FAQ responses (pre-configured per tenant)
- 3-role RBAC (Super Admin, Hospital Admin, Staff)
- Super Admin tenant management (onboard new clients)

### Explicitly Out of Scope (NOT in MVP)
- ❌ Payment integration
- ❌ Full AI/NLP (flow-based bot is enough for v1)
- ❌ Mobile app
- ❌ Complex analytics / dashboards
- ❌ Multi-language voice support
- ❌ Patient accounts / login
- ❌ Telemedicine features
- ❌ Prescription management

## 3. Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                     MONOREPO                             │
│                                                          │
│  ┌──────────┐  ┌───────────┐  ┌────────────────────┐    │
│  │  shared/  │  │ backend/  │  │     frontend/      │    │
│  │  types    │  │  Node.js  │  │   React + Vite     │    │
│  │  utils    │  │  Express  │  │   Admin Dashboard  │    │
│  └────┬─────┘  │  Prisma   │  └────────┬───────────┘    │
│       │        │  Redis    │           │                 │
│       │        └─────┬─────┘           │                 │
│       └──────────────┼─────────────────┘                 │
└──────────────────────┼───────────────────────────────────┘
                       │
          ┌────────────┼────────────────┐
          │            │                │
   ┌──────▼──────┐ ┌──▼──────────┐ ┌──▼───────┐
   │ PostgreSQL  │ │    Redis    │ │ 360dialog │
   │ (schema/    │ │ (sessions,  │ │ WhatsApp  │
   │  tenant)    │ │  cache,     │ │   API     │
   │             │ │  bot state) │ │           │
   └─────────────┘ └─────────────┘ └───────────┘
```

### 3.1 Multi-Tenancy: Schema-Per-Tenant

```
PostgreSQL Database: mediflow_db
├── public schema        → shared tables (tenants, super_admin_users)
├── tenant_clinic_abc    → clinic ABC's doctors, slots, bookings, staff, FAQs
├── tenant_hospital_xyz  → hospital XYZ's doctors, slots, bookings, staff, FAQs
└── tenant_diag_123      → diagnostic center 123's data
```

- Each tenant gets a dedicated PostgreSQL schema created on onboarding
- A `tenants` table in the `public` schema stores tenant metadata + schema name
- Prisma uses a middleware/extension to set `search_path` per request based on the incoming tenant context
- Redis keys are namespaced by tenant ID: `tenant:{id}:session:{sessionId}`

### 3.2 WhatsApp Adapter Layer

```typescript
// Abstraction — provider-agnostic
interface WhatsAppProvider {
  sendTextMessage(to: string, body: string): Promise<MessageResult>
  sendTemplateMessage(to: string, template: TemplateMessage): Promise<MessageResult>
  handleWebhook(payload: unknown): ParsedMessage
}

// Implementation — swappable
class Dialog360Provider implements WhatsAppProvider { ... }
```

The adapter layer means we can swap 360dialog for Meta Cloud API or Twilio later without touching business logic.

## 4. Data Model (Core Entities)

### Public Schema (shared)

| Table | Purpose |
|---|---|
| `tenants` | Tenant registry — id, name, slug, schema_name, whatsapp_number, status, plan |
| `super_admins` | MediFlow team users — email, password_hash, role |

### Tenant Schema (per-tenant)

| Table | Purpose |
|---|---|
| `departments` | Hospital departments (Cardiology, ENT, etc.) |
| `doctors` | Doctor profiles — name, specialty, department, avatar |
| `schedules` | Doctor weekly schedule — day_of_week, start_time, end_time |
| `time_slots` | Available slots — doctor_id, date, start_time, end_time, status (available/booked/blocked) |
| `holidays` | Off-days and holidays |
| `bookings` | Patient bookings — booking_id, patient_phone, doctor_id, slot_id, status, notes |
| `patients` | Patient records (phone-based, no login) — phone, name, last_booking |
| `staff_users` | Hospital admin + staff — email, password_hash, role (hospital_admin/staff) |
| `faqs` | Pre-written FAQ entries — question pattern, answer |
| `conversations` | Chat history — patient_phone, messages[], status (bot/handoff/resolved) |
| `reminders` | Scheduled reminders — booking_id, type (24hr/2hr), status (pending/sent) |

## 5. Bot Conversation Flow (State Machine)

```
┌─────────────┐
│   START      │  Patient sends any message
└──────┬──────┘
       ▼
┌──────────────┐    ┌──────────────────────┐
│  GREETING    │───▶│  "Welcome to [Clinic]│
│              │    │   1. Book Appointment │
│              │    │   2. Check Booking    │
│              │    │   3. FAQ / Info       │
│              │    │   4. Talk to Staff"   │
└──────┬───────┘    └──────────────────────┘
       ▼
  ┌────┴────┬──────────┬──────────┐
  ▼         ▼          ▼          ▼
BOOK    CHECK_BOOKING  FAQ     HANDOFF
  │         │          │          │
  ▼         │          │          │
SELECT_DEPT │          │          ▼
  │         │          │     LIVE_CHAT
  ▼         │          │     (staff takes
SELECT_DR   │          │      over in
  │         ▼          ▼      dashboard)
  ▼      Show status  Show
SELECT_SLOT           answer
  │
  ▼
CONFIRM
  │
  ▼
BOOKING_CONFIRMED → Send Booking ID + details
```

Each state is a node in the flow engine. The engine:
1. Receives a WhatsApp message via webhook
2. Looks up the patient's current state from Redis (or defaults to START)
3. Processes the input against the current state's handler
4. Transitions to the next state
5. Sends the appropriate WhatsApp response
6. Saves the new state to Redis

### Bot State Storage (Redis)
```
tenant:{tenantId}:chat:{phoneNumber} → {
  state: "SELECT_DOCTOR",
  context: { departmentId: "cardio-01" },
  lastActivity: 1719475200,
  ttl: 3600  // session expires after 1hr of inactivity
}
```

## 6. Admin Dashboard — Pages & Features

| Page | Features |
|---|---|
| **Login** | Email + password → JWT |
| **Dashboard Home** | Today's bookings count, upcoming appointments, pending handoffs |
| **Bookings** | Table view: filter by date/doctor/status, reschedule, cancel, mark no-show |
| **Doctors** | CRUD doctors + specialties + departments |
| **Schedules** | Set weekly schedule per doctor, manage time slots, block dates |
| **Holidays** | Manage off-days and holidays |
| **Live Chat** | Conversations flagged for human handoff — staff replies through WhatsApp API |
| **FAQs** | Manage question-answer pairs per clinic |
| **Settings** | Clinic info, WhatsApp number, notification preferences |

**Super Admin only (additional pages):**

| Page | Features |
|---|---|
| **Tenants** | List all clients, onboard new tenant (creates schema, configures WhatsApp) |
| **Tenant Detail** | View tenant stats, edit plan, toggle status |

## 7. API Design (Key Endpoints)

### Auth
- `POST /api/auth/login` → JWT token
- `POST /api/auth/refresh` → refresh token
- `GET /api/auth/me` → current user profile

### Bookings (tenant-scoped)
- `GET /api/bookings` → list bookings (filterable)
- `GET /api/bookings/:id` → single booking detail
- `PATCH /api/bookings/:id` → reschedule/cancel/mark status
- `POST /api/bookings` → manual booking by staff

### Doctors (tenant-scoped)
- `GET /api/doctors` → list doctors
- `POST /api/doctors` → add doctor
- `PATCH /api/doctors/:id` → update doctor
- `DELETE /api/doctors/:id` → remove doctor

### Schedules (tenant-scoped)
- `GET /api/doctors/:id/schedule` → get weekly schedule
- `PUT /api/doctors/:id/schedule` → set weekly schedule
- `GET /api/doctors/:id/slots?date=YYYY-MM-DD` → available slots for a date
- `POST /api/doctors/:id/slots/block` → block specific slots

### Conversations (tenant-scoped)
- `GET /api/conversations` → list active conversations
- `GET /api/conversations/:id` → full message history
- `POST /api/conversations/:id/reply` → staff reply (sends via WhatsApp)
- `PATCH /api/conversations/:id/resolve` → mark resolved

### WhatsApp Webhook
- `POST /api/webhook/whatsapp` → incoming message handler
- `GET /api/webhook/whatsapp` → webhook verification

### Super Admin (public schema)
- `GET /api/admin/tenants` → list all tenants
- `POST /api/admin/tenants` → onboard new tenant
- `PATCH /api/admin/tenants/:id` → update tenant config
- `GET /api/admin/tenants/:id/stats` → tenant usage stats

## 8. Folder Structure

```
mediflow/
├── backend/
│   ├── src/
│   │   ├── auth/              # JWT, password hashing, guards
│   │   ├── booking/           # Booking CRUD + slot management
│   │   ├── bot/               # Flow engine, state machine, handlers
│   │   ├── conversation/      # Chat history, handoff logic
│   │   ├── doctor/            # Doctor + schedule management
│   │   ├── faq/               # FAQ management
│   │   ├── middleware/        # Tenant resolver, auth guard, error handler
│   │   ├── reminder/          # Scheduled reminder jobs (24hr, 2hr)
│   │   ├── tenant/            # Tenant CRUD, schema provisioning
│   │   ├── whatsapp/          # Adapter layer (360dialog provider)
│   │   ├── config/            # Environment config, validation
│   │   ├── lib/               # Prisma client, Redis client, logger
│   │   ├── app.ts             # Express app setup
│   │   └── server.ts          # Entry point, boot assertions
│   ├── prisma/
│   │   ├── schema.prisma      # Prisma schema
│   │   └── migrations/        # Migration files
│   ├── tests/                 # Vitest test files
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components (Dashboard, Bookings, etc.)
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API client functions
│   │   ├── store/             # State management (Zustand or Context)
│   │   ├── types/             # Frontend-specific types
│   │   ├── utils/             # Helpers, formatters
│   │   ├── App.tsx            # Root component + routing
│   │   └── main.tsx           # Entry point
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── shared/
│   ├── types/                 # Shared TypeScript interfaces (API contracts)
│   │   ├── auth.ts
│   │   ├── booking.ts
│   │   ├── doctor.ts
│   │   ├── tenant.ts
│   │   └── whatsapp.ts
│   ├── constants/             # Shared constants (booking statuses, roles)
│   └── package.json
├── .spine/                    # Spine methodology files
├── package.json               # Root workspace config
├── tsconfig.base.json         # Shared TS config
└── README.md
```

## 9. Key Technical Decisions (Summary)

| Decision | Choice | Rationale |
|---|---|---|
| Backend | Node.js + TypeScript | Async-native for webhooks, shared language with frontend |
| Frontend | React + Vite | SPA is perfect for admin dashboard, no SSR needed |
| Database | PostgreSQL + Redis | Reliable + fast session/state management |
| ORM | Prisma | Type-safe, schema-first, great DX |
| Multi-tenancy | Schema-per-tenant | Good isolation, clean offboarding, professional for hospitals |
| Bot engine | Custom flow engine | Full control, multi-tenant native, no vendor lock-in |
| WhatsApp API | 360dialog + adapter layer | Cheapest, with provider-swap capability |
| Auth | Email + password + JWT | Simple, no external dependencies |
| Human handoff | Custom in admin dashboard | One system for staff, no extra infra |
| Hosting | Render.com | Free tier for MVP, easy deployment |
| Test runner | Vitest | Fast, TS-native, matches Vite setup |
| Project structure | Monorepo | Shared types, one repo, one push |

## 10. Assumptions (High Confidence — Not Grilled)

- Express.js as the Node.js framework (standard, well-known, Liad likely familiar)
- Zustand for frontend state management (lightweight, simple)
- React Router for frontend routing (standard for React SPAs)
- bcrypt for password hashing (industry standard)
- node-cron for reminder scheduling (simple, no external job queue needed for MVP)
- Winston for logging (structured, configurable)
- Zod for request validation (TypeScript-native, works with Prisma)

## 11. Verification Plan

### Automated Tests
- `npm run test` — Vitest across backend and frontend
- Backend: Unit tests for flow engine state transitions, booking logic, tenant isolation
- Frontend: Component tests for key pages (Bookings, Doctors, Live Chat)
- Integration: Webhook handling end-to-end with mock WhatsApp payloads

### Manual Verification
- Bot flow tested via WhatsApp on a test number
- Admin dashboard manually tested in browser
- Tenant isolation verified by creating 2 test tenants and confirming data separation
- Reminder delivery verified on test bookings
