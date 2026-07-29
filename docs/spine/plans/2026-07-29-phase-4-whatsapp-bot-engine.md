# Phase 4: WhatsApp Bot Engine — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use spine-subagent-dev to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-tenant WhatsApp chatbot flow engine using an adapter pattern for WhatsApp API providers (360dialog) and Redis for state machine storage.

**Architecture:** 
`WhatsApp Webhook -> Adapter (parse payload) -> Flow Engine (Redis state) -> Step Handlers (Query DB via Prisma) -> Adapter (send reply)`

**Tech Stack:** Express, Redis (ioredis), Prisma, Vitest

## Global Constraints

- Provider abstraction interface so 360dialog can be swapped with Meta Cloud API or Twilio
- Bot session state stored in Redis namespaced by tenant and phone number: `tenant:{id}:session:{phone}`
- Flow step handlers for: GREETING, SELECT_DEPT, SELECT_DOCTOR, SELECT_SLOT, CONFIRM, CHECK_BOOKING, FAQ, HANDOFF

---

### Task 1: WhatsApp Adapter Abstraction & 360dialog Provider

**Files:**
- Create: `backend/src/whatsapp/provider.interface.ts`
- Create: `backend/src/whatsapp/dialog360-provider.ts`
- Create: `backend/src/whatsapp/mock-provider.ts`
- Test: `backend/tests/whatsapp/adapter.test.ts`

- [ ] **Step 1: Define WhatsAppProvider interface**
- [ ] **Step 2: Implement MockProvider & Dialog360Provider**
- [ ] **Step 3: Write tests for provider message parsing & sending**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit**

---

### Task 2: Bot Flow Engine & State Machine

**Files:**
- Create: `backend/src/bot/session-store.ts`
- Create: `backend/src/bot/flow-engine.ts`
- Create: `backend/src/bot/handlers/booking-flow.ts`
- Test: `backend/tests/bot/flow-engine.test.ts`

- [ ] **Step 1: Implement Redis session store for BotSession**
- [ ] **Step 2: Implement flow engine state transition router**
- [ ] **Step 3: Implement booking flow step handlers**
- [ ] **Step 4: Write unit tests for state machine transitions**
- [ ] **Step 5: Verify tests pass**
- [ ] **Step 6: Commit**

---

### Task 3: WhatsApp Webhook Router & Integration

**Files:**
- Create: `backend/src/whatsapp/webhook-router.ts`
- Modify: `backend/src/app.ts` — Mount `/api/webhook/whatsapp`

- [ ] **Step 1: Create webhook verification & message handler router**
- [ ] **Step 2: Mount webhook router in Express app**
- [ ] **Step 3: Test webhook handling end-to-end with mock payloads**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit & update Spine ledger**
