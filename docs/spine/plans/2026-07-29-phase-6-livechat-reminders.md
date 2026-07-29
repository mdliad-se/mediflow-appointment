# Phase 6: Live Chat & Reminders — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use spine-subagent-dev to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement human handoff live chat management in backend and dashboard, and automated WhatsApp appointment reminders using node-cron.

**Architecture:**
- **Live Chat:** Staff replies to escalated bot sessions from the dashboard → backend sends via WhatsApp Provider → saves conversation history to Prisma.
- **Reminders:** Cron job runs every 5 minutes → queries pending reminders due in 24h/2h → dispatches via WhatsApp Provider.

**Tech Stack:** Express, node-cron, Prisma, WhatsApp Provider, React

---

### Task 1: Conversation & Live Chat Router

**Files:**
- Create: `backend/src/conversation/conversation-service.ts`
- Create: `backend/src/conversation/conversation-router.ts`
- Test: `backend/tests/conversation/conversation.test.ts`

- [ ] **Step 1: Implement conversation list, message history, & staff reply logic**
- [ ] **Step 2: Implement `/api/conversations` router**
- [ ] **Step 3: Write tests for conversation endpoints**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit**

---

### Task 2: Automated Reminder Scheduler Service

**Files:**
- Create: `backend/src/reminder/reminder-scheduler.ts`
- Modify: `backend/src/server.ts` — Initialize cron worker

- [ ] **Step 1: Implement reminder scheduling & dispatch logic (24hr + 2hr pre-appointment)**
- [ ] **Step 2: Wire cron worker into backend startup in server.ts**
- [ ] **Step 3: Commit**

---

### Task 3: Live Chat Dashboard UI Component

**Files:**
- Create: `frontend/src/pages/LiveChat.tsx`
- Modify: `frontend/src/App.tsx` & `frontend/src/components/Layout.tsx`

- [ ] **Step 1: Build Live Chat interface for staff to reply to escalated patients**
- [ ] **Step 2: Add Live Chat route & navigation link**
- [ ] **Step 3: Run full build and test verification**
- [ ] **Step 4: Commit & record review receipt**
