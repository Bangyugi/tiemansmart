# Customer Layout & Header Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the fixed left sidebar on the Customer page, integrate all 4 main navigation tabs and user actions into a sleek sticky Header, and expand the main content layout to full-width centered `max-w-7xl` with mobile bottom bar navigation.

**Architecture:** Refactor `src/app/(customer)/customer/page.tsx` by removing the fixed sidebar, restructuring the `<header>` component with active tab switcher pills, adjusting the `<main>` container, adding a fixed mobile bottom navigation bar, and expanding the food grid columns for widescreen responsiveness.

**Tech Stack:** Next.js (App Router), React, Tailwind CSS, Lucide Icons, Framer Motion (`motion/react`).

## Global Constraints
- Keep all existing tab switching states (`shop`, `plans`, `orders`, `wallet`), cart drawer, modals, and actions intact.
- Maintain deterministic currency formatting with `formatPrice`.
- Ensure flawless responsive behavior across Desktop, Tablet, and Mobile.

---

### Task 1: Refactor Customer Header & Remove Sidebar in `page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `activeTab`, `setActiveTab`, `userProfile`, `notifications`, `cart`, `searchQuery`, `setSearchQuery`
- Produces: Sticky top navbar with Brand Logo, 4 Navigation Tab Pills, Search Bar, Notification Dropdown, Bounce Cart Button, and User Profile Menu.

- [ ] **Step 1: Remove the fixed desktop sidebar navigation**
  Remove `<nav className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 ...">` and adjust `<main>` by removing `md:ml-64` and replacing with `w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6`.

- [ ] **Step 2: Build the new sticky header with 4-tab switcher**
  Replace the header with a modern 1-tier bar:
  - Left: Logo + "Tiệm Ăn Smart" + "Office Dining".
  - Center: Nav Pills for `shop` (Mua sắm suất ăn), `plans` (Thực đơn tuần), `orders` (Đơn cơm của tôi), `wallet` (Hạn mức & Công nợ) with dynamic active styles.
  - Right: Search bar (`hidden md:flex`), Notification button + popover, Cart button + bounce badge, and User Avatar with `UserProfilePopover`.

- [ ] **Step 3: Add the Mobile Bottom Navigation Bar**
  Add a bottom navigation bar fixed at bottom for mobile (`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 py-2 px-3 flex justify-around items-center`) with active indicators.

- [ ] **Step 4: Optimize dish grid and widescreen container spacing**
  Update the dish grid from `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` to `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`.

- [ ] **Step 5: Verify build & TypeScript compilation**
  Run `npx next build` or `npx tsc --noEmit` to verify that there are no syntax or type errors.

- [ ] **Step 6: Commit changes**
  Run:
  ```bash
  git add src/app/\(customer\)/customer/page.tsx
  git commit -m "feat: move customer sidebar navigation to header and expand main layout"
  ```
