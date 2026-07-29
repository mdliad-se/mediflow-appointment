# Phase 5: Admin Dashboard (Frontend) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use spine-subagent-dev to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the React + Vite admin dashboard for hospital staff, admins, and super admins.

**Architecture:** Single Page Application (SPA) using React, React Router, Zustand for auth state, and Vanilla CSS design system.

**Tech Stack:** React 18, Vite, React Router v6, Zustand, Vanilla CSS

---

### Task 1: Auth Store & API Client Infrastructure

**Files:**
- Create: `frontend/src/services/api.ts`
- Create: `frontend/src/store/useAuthStore.ts`
- Test: `frontend/src/store/useAuthStore.test.ts`

- [ ] **Step 1: Create Axios/Fetch API client wrapper with JWT token auto-injection**
- [ ] **Step 2: Create Zustand Auth Store (login, logout, session restore)**
- [ ] **Step 3: Write tests for Auth Store**
- [ ] **Step 4: Verify tests pass**
- [ ] **Step 5: Commit**

---

### Task 2: Design System, Layout & Navigation

**Files:**
- Modify: `frontend/src/index.css`
- Create: `frontend/src/components/Layout.tsx`
- Create: `frontend/src/components/Sidebar.tsx`
- Create: `frontend/src/components/Header.tsx`

- [ ] **Step 1: Define modern CSS variables & design tokens in index.css**
- [ ] **Step 2: Build Layout, Sidebar, and Header components**
- [ ] **Step 3: Verify responsive layout shell**
- [ ] **Step 4: Commit**

---

### Task 3: Auth Pages (Login) & Protected Routes

**Files:**
- Create: `frontend/src/pages/Login.tsx`
- Create: `frontend/src/components/ProtectedRoute.tsx`
- Modify: `frontend/src/App.tsx`

- [ ] **Step 1: Build Login page with email/password form**
- [ ] **Step 2: Build ProtectedRoute guard checking role privileges**
- [ ] **Step 3: Update App.tsx routing**
- [ ] **Step 4: Commit**

---

### Task 4: Dashboard Home & Bookings Pages

**Files:**
- Create: `frontend/src/pages/DashboardHome.tsx`
- Create: `frontend/src/pages/Bookings.tsx`

- [ ] **Step 1: Build Dashboard Home (today's stats, upcoming appointments)**
- [ ] **Step 2: Build Bookings Page (filterable table, status badges, reschedule/cancel actions)**
- [ ] **Step 3: Mount routes in App.tsx**
- [ ] **Step 4: Commit**

---

### Task 5: Doctors, Schedules, FAQs & Super Admin Tenant Pages

**Files:**
- Create: `frontend/src/pages/Doctors.tsx`
- Create: `frontend/src/pages/Faqs.tsx`
- Create: `frontend/src/pages/SuperAdminTenants.tsx`

- [ ] **Step 1: Build Doctors management page (Doctor cards & schedule modal)**
- [ ] **Step 2: Build FAQs management page**
- [ ] **Step 3: Build Super Admin Tenant Onboarding & Management page**
- [ ] **Step 4: Verify full frontend build (`npm run build -w frontend`)**
- [ ] **Step 5: Commit & update Spine ledger**
