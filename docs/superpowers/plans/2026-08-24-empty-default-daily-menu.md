# Empty Default Daily Menu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ensure daily menu starts completely empty for new and upcoming days in database and admin builder, allowing admin to build and publish custom menus manually or with AI.

**Architecture:** 
- Clear pre-populated `DailyMenuItem` database records from today onwards (`>= 2026-08-24`).
- Remove auto-seeding of daily menu in `prisma/seed.ts`.
- Enhance `/admin/menu-builder` to gracefully support 0-dish menus and publishing empty states.

**Tech Stack:** Next.js (App Router), Prisma, PostgreSQL (Supabase), TailwindCSS.

---

### Task 1: Clean up database records and update seed script

**Files:**
- Modify: `prisma/seed.ts:194-205`
- Database: Delete all `DailyMenuItem` rows where `date >= '2026-08-24'`

- [ ] **Step 1: Execute SQL cleanup for upcoming dates**
- [ ] **Step 2: Remove Step 5 from `prisma/seed.ts` so future seeds do not auto-fill daily menus**
- [ ] **Step 3: Verify with SQL query that count of `DailyMenuItem` for today and future is 0**

---

### Task 2: Update Admin Menu Builder UI & Actions

**Files:**
- Modify: `src/app/(admin)/admin/menu-builder/page.tsx`

- [ ] **Step 1: Ensure Publish button supports publishing empty states (0 dishes)**
- [ ] **Step 2: Ensure empty canvas displays clean, friendly call-to-action**
- [ ] **Step 3: Verify TypeScript and build checks**

---

### Task 3: Verification & Walkthrough

- [ ] **Step 1: Test admin menu builder loading across all 7 upcoming days (all 0 items)**
- [ ] **Step 2: Test adding items, AI suggestions, deleting items, and publishing**
- [ ] **Step 3: Test customer view with 0 items and with published items**
- [ ] **Step 4: Create walkthrough artifact**
