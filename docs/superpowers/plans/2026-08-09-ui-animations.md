# UI Animations & Layout Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Install `motion` (Framer Motion), create `PageTransition` wrapper & `template.tsx` route transitions, add micro-interactions to buttons/cards/modals, and fix UI layout & responsive spacing issues across Auth, Customer, and Admin pages.

**Architecture:** Next.js 16 App Router `template.tsx` wrapper with Framer Motion `motion.div` for global page transitions; Tailwind CSS v4 styling for UI polish; `AnimatePresence` for cart/modal drawers.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, `motion` (Framer Motion), Lucide React.

## Global Constraints
- Framework: Next.js 16.2.10 (App Router), React 19.2.4.
- Styling: Tailwind CSS v4 using `@theme` tokens in `src/app/globals.css`.
- Components: Must use `"use client"` directive for interactive Framer Motion components.
- Encoding: UTF-8, Markdown with GitHub alerts support.

---

### Task 1: Install Motion Dependency & Create PageTransition Component

**Files:**
- Modify: `package.json`
- Create: `src/components/PageTransition.tsx`

**Interfaces:**
- Produces: `PageTransition` component (`export default function PageTransition({ children }: { children: React.ReactNode })`)

- [ ] **Step 1: Install `motion` package**

Run: `npm install motion`

- [ ] **Step 2: Create `PageTransition.tsx`**

Create `src/components/PageTransition.tsx` with the following code:
```tsx
"use client";

import { motion } from "motion/react";

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export default function PageTransition({ children, className = "" }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json src/components/PageTransition.tsx
git commit -m "feat: install motion and create PageTransition component"
```

---

### Task 2: Implement Route Transition `template.tsx` Files

**Files:**
- Create: `src/app/template.tsx`
- Create: `src/app/(auth)/template.tsx`
- Create: `src/app/(customer)/template.tsx`
- Create: `src/app/(admin)/template.tsx`

**Interfaces:**
- Consumes: `PageTransition` from `src/components/PageTransition.tsx`

- [ ] **Step 1: Create root `template.tsx`**

Create `src/app/template.tsx`:
```tsx
import PageTransition from "@/components/PageTransition";

export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
```

- [ ] **Step 2: Create `(auth)/template.tsx`**

Create `src/app/(auth)/template.tsx`:
```tsx
import PageTransition from "@/components/PageTransition";

export default function AuthTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
```

- [ ] **Step 3: Create `(customer)/template.tsx`**

Create `src/app/(customer)/template.tsx`:
```tsx
import PageTransition from "@/components/PageTransition";

export default function CustomerTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
```

- [ ] **Step 4: Create `(admin)/template.tsx`**

Create `src/app/(admin)/template.tsx`:
```tsx
import PageTransition from "@/components/PageTransition";

export default function AdminTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
```

- [ ] **Step 5: Commit**

```bash
git add src/app/template.tsx src/app/\(auth\)/template.tsx src/app/\(customer\)/template.tsx src/app/\(admin\)/template.tsx
git commit -m "feat: add Next.js App Router template.tsx route transition wrappers"
```

---

### Task 3: Add Micro-Interactions & AnimatePresence to Customer Page (`/customer`)

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `motion`, `AnimatePresence` from `motion/react`

- [ ] **Step 1: Import Motion in `customer/page.tsx`**

In `src/app/(customer)/customer/page.tsx`, import `motion` and `AnimatePresence`:
```tsx
import { motion, AnimatePresence } from "motion/react";
```

- [ ] **Step 2: Add `motion.div` micro-interactions to Dish Cards and Buttons**

Wrap food card elements and cart action buttons with `motion.div` / `motion.button` supplying `whileHover={{ y: -3 }}` and `whileTap={{ scale: 0.97 }}`.

- [ ] **Step 3: Wrap Cart Drawer & AI Chat in `AnimatePresence`**

Wrap Cart Drawer overlay/modal and AI Chatbox with `AnimatePresence` and `motion.div` for smooth slide-in (`x: "100%" -> 0`) and fade-in (`opacity: 0 -> 1`).

- [ ] **Step 4: Fix Mobile Bottom Padding (`pb-28`)**

Ensure main content container has `pb-28 md:pb-8` so the fixed mobile bottom bar never overlaps items.

- [ ] **Step 5: Commit**

```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "feat: enhance customer page micro-interactions, modal drawers, and responsive padding"
```

---

### Task 4: Add Micro-Interactions & Layout Polish to Admin Pages (`/admin/*`)

**Files:**
- Modify: `src/app/(admin)/admin/layout.tsx`
- Modify: `src/app/(admin)/admin/page.tsx`
- Modify: `src/app/(admin)/admin/menu-builder/page.tsx`
- Modify: `src/app/(admin)/admin/order-dispatcher/page.tsx`
- Modify: `src/app/(admin)/admin/financial-reporting/page.tsx`

- [ ] **Step 1: Enhance `AdminLayout` Sidebar & Mobile Nav**

In `src/app/(admin)/admin/layout.tsx`, add `motion.div` hover & active effects to menu links.

- [ ] **Step 2: Add `motion.div` card hover effects across Admin sub-pages**

In `/admin/page.tsx`, `/menu-builder/page.tsx`, `/order-dispatcher/page.tsx`, `/financial-reporting/page.tsx`, wrap key stat widgets and Bento cards with `motion.div` `whileHover={{ y: -2 }}`.

- [ ] **Step 3: Commit**

```bash
git add src/app/\(admin\)/admin/
git commit -m "feat: add micro-interactions and layout polish across admin portal pages"
```

---

### Task 5: Add Entrance Animations to Auth Pages (`/login`, `/register`)

**Files:**
- Modify: `src/app/(auth)/login/page.tsx`
- Modify: `src/app/(auth)/register/page.tsx`

- [ ] **Step 1: Add entrance animations to `/login`**

Wrap Hero visual section with `motion.div` (`initial={{ x: -20, opacity: 0 }}`) and Form container with `motion.div` (`initial={{ x: 20, opacity: 0 }}`).

- [ ] **Step 2: Add entrance animations to `/register`**

Apply matching entrance animations to `/register`.

- [ ] **Step 3: Commit**

```bash
git add src/app/\(auth\)/login/page.tsx src/app/\(auth\)/register/page.tsx
git commit -m "feat: add split-screen entrance animations to login and register pages"
```

---

### Task 6: Build Verification & Sanity Check

**Files:**
- None (Build & Test)

- [ ] **Step 1: Run `npm run build`**

Run: `npm run build`
Expected: Build passes with zero compilation or TypeScript errors.

- [ ] **Step 2: Commit plan completion**

```bash
git add docs/superpowers/plans/2026-08-09-ui-animations.md
git commit -m "docs: finalize implementation plan for UI animations and layout audit"
```
