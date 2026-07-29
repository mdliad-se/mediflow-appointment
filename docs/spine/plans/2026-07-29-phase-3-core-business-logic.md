# Phase 3: Core Business Logic — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use spine-subagent-dev to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement tenant-scoped business logic for Departments, Doctors, Schedules, Time Slots, Bookings, Patients, and FAQs.

**Architecture:** Express sub-routers protected by `authenticate`, `tenantResolver`, and `authorize`. Data operations executed via Prisma scoped to the tenant's PostgreSQL schema.

**Tech Stack:** Express, Prisma, Vitest, Zod

## Global Constraints

- TDD: write unit/integration tests → verify fail → implement → verify pass → commit
- All endpoints use `{ success, data?, error? }` response format
- All endpoints are scoped to tenant via `tenantResolver` (except super admin calls)

---

### Task 1: Department & Doctor Modules

**Files:**
- Create: `backend/src/doctor/doctor-service.ts`
- Create: `backend/src/doctor/doctor-router.ts`
- Test: `backend/tests/doctor/doctor.test.ts`

- [ ] **Step 1: Write tests for Department & Doctor CRUD**
- [ ] **Step 2: Implement Department & Doctor services**
- [ ] **Step 3: Implement Doctor router**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit**

---

### Task 2: Doctor Schedule & Time Slot Generator

**Files:**
- Create: `backend/src/doctor/schedule-service.ts`
- Create: `backend/src/doctor/slot-generator.ts`
- Modify: `backend/src/doctor/doctor-router.ts`
- Test: `backend/tests/doctor/schedule.test.ts`

- [ ] **Step 1: Write tests for slot generation logic**
- [ ] **Step 2: Implement weekly schedule management & time slot generator algorithm**
- [ ] **Step 3: Expose schedule & slot endpoints**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit**

---

### Task 3: Booking & Patient Management

**Files:**
- Create: `backend/src/booking/booking-service.ts`
- Create: `backend/src/booking/booking-router.ts`
- Test: `backend/tests/booking/booking.test.ts`

- [ ] **Step 1: Write tests for booking creation, rescheduling, and cancellation**
- [ ] **Step 2: Implement Booking service with slot status updates and patient auto-registration**
- [ ] **Step 3: Implement Booking router**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit**

---

### Task 4: FAQ Management Module

**Files:**
- Create: `backend/src/faq/faq-service.ts`
- Create: `backend/src/faq/faq-router.ts`
- Test: `backend/tests/faq/faq.test.ts`

- [ ] **Step 1: Write tests for FAQ CRUD**
- [ ] **Step 2: Implement FAQ service and router**
- [ ] **Step 3: Verify tests pass**
- [ ] **Step 4: Commit**

---

### Task 5: App Integration & Full Verification

**Files:**
- Modify: `backend/src/app.ts` — Mount routers: `/api/doctors`, `/api/bookings`, `/api/faqs`

- [ ] **Step 1: Mount routers in Express app**
- [ ] **Step 2: Run full test suite & TypeScript compilation**
- [ ] **Step 3: Update Spine progress ledger and commit**
