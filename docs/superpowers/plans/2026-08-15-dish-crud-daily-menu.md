# Dish CRUD & Daily Menu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xây dựng hoàn chỉnh tính năng Quản lý món ăn (Thêm/Sửa/Xóa/Upload ảnh), Lên thực đơn theo ngày (Daily Menu Builder & Xuất bản), và Hiển thị thực đơn hôm nay cho Khách hàng.

**Architecture:** Sử dụng Next.js Server Actions (`src/app/actions/dishes.ts`, `src/app/actions/menu.ts`) kết hợp Prisma ORM (PostgreSQL) và Supabase Storage bucket `dishes`. Tích hợp giao diện Admin quản lý món qua Modal Form hiện đại và đồng bộ dữ liệu thời gian thực sang giao diện Khách hàng (`/customer`).

**Tech Stack:** Next.js 16 (App Router), TypeScript, Prisma ORM, PostgreSQL (Supabase), Supabase Storage, Lucide Icons, Tailwind CSS, Motion/React.

## Global Constraints

- Tuân thủ cấu trúc thư mục chuẩn của Next.js 16 và quy ước Server Actions (`'use server'`).
- Múi giờ chuẩn hóa: `Asia/Ho_Chi_Minh` (GMT+7) với định dạng ngày chuẩn `YYYY-MM-DD`.
- Kiểm tra quyền truy cập Role `ADMIN` cho tất cả các thao tác thay đổi dữ liệu món ăn và xuất bản thực đơn.
- Không dùng placeholder (TBD/TODO); code rõ ràng, kiểm tra lỗi kỹ lưỡng.

---

### Task 1: Server Actions for Category & Dish CRUD & Image Upload

**Files:**
- Create: `src/app/actions/dishes.ts`
- Create: `scripts/test-dish-actions.ts`

**Interfaces:**
- Consumes: Prisma client from `@/lib/prisma`, Supabase server clients from `@/lib/supabase/server` & `@/lib/supabase/admin`.
- Produces: `getCategoriesAction()`, `getDishesAction()`, `createDishAction()`, `updateDishAction()`, `deleteDishAction()`, `uploadDishImageAction()`.

- [ ] **Step 1: Create failing verification script `scripts/test-dish-actions.ts`**

```typescript
import { getCategoriesAction, getDishesAction, createDishAction, updateDishAction, deleteDishAction } from '../src/app/actions/dishes';

async function test() {
  console.log('Testing Dish Actions...');
  const categories = await getCategoriesAction();
  console.log('Categories count:', categories.length);
  if (categories.length === 0) throw new Error('No categories found');
}

test().catch(console.error);
```

- [ ] **Step 2: Run verification script to verify it fails (module not found)**

Run: `npx tsx scripts/test-dish-actions.ts`
Expected: FAIL with "Cannot find module '../src/app/actions/dishes'"

- [ ] **Step 3: Implement `src/app/actions/dishes.ts`**

Implement complete CRUD and Image Upload Server Actions with role validation and error handling:
- `getCategoriesAction()`: Returns `Category[]`.
- `getDishesAction(filter?: { search?: string; categoryId?: string })`: Returns dishes with their category.
- `createDishAction(payload)`: Validates input, creates `Dish` record.
- `updateDishAction(id, payload)`: Updates `Dish` record.
- `deleteDishAction(id)`: Checks if dish exists in `OrderItem`; if yes, sets `isAvailable = false`; if no, deletes record.
- `uploadDishImageAction(formData: FormData)`: Uploads file to Supabase Storage bucket `dishes` and returns public URL.

- [ ] **Step 4: Run verification script to verify it passes**

Run: `npx tsx scripts/test-dish-actions.ts`
Expected: PASS with categories count printed.

- [ ] **Step 5: Commit changes**

```bash
git add src/app/actions/dishes.ts scripts/test-dish-actions.ts
git commit -m "feat: add dish crud and image upload server actions"
```

---

### Task 2: Server Actions for Daily Menu Management

**Files:**
- Create: `src/app/actions/menu.ts`
- Create: `scripts/test-menu-actions.ts`

**Interfaces:**
- Consumes: Prisma client from `@/lib/prisma`, `getCurrentUserProfile` from `@/app/actions/auth`.
- Produces: `getDailyMenuAction(date: string)`, `publishDailyMenuAction(date: string, dishIds: string[])`.

- [ ] **Step 1: Create verification script `scripts/test-menu-actions.ts`**

```typescript
import { getDailyMenuAction } from '../src/app/actions/menu';

async function test() {
  console.log('Testing Daily Menu Actions...');
  const today = new Date().toISOString().split('T')[0];
  const menu = await getDailyMenuAction(today);
  console.log(`Menu items for ${today}:`, menu.length);
}

test().catch(console.error);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx scripts/test-menu-actions.ts`
Expected: FAIL with "Cannot find module '../src/app/actions/menu'"

- [ ] **Step 3: Implement `src/app/actions/menu.ts`**

Implement:
- `getDailyMenuAction(date: string)`: Finds all `DailyMenuItem` where `date = date`, includes `dish` (with `category`).
- `publishDailyMenuAction(date: string, dishIds: string[])`: Transaction that removes obsolete items and creates new `DailyMenuItem` for the date, revalidates paths `/admin/menu-builder` and `/customer`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx scripts/test-menu-actions.ts`
Expected: PASS

- [ ] **Step 5: Commit changes**

```bash
git add src/app/actions/menu.ts scripts/test-menu-actions.ts
git commit -m "feat: add daily menu server actions"
```

---

### Task 3: Admin Menu Builder UI Enhancement (CRUD Modals & Daily Menu Sync)

**Files:**
- Modify: `src/app/(admin)/admin/menu-builder/page.tsx`
- Create: `src/components/admin/DishFormModal.tsx`
- Create: `src/components/admin/DeleteDishModal.tsx`

**Interfaces:**
- Consumes: `getCategoriesAction`, `getDishesAction`, `createDishAction`, `updateDishAction`, `deleteDishAction`, `uploadDishImageAction`, `getDailyMenuAction`, `publishDailyMenuAction`.
- Produces: Interactive Admin Menu Builder with full CRUD and Live Publishing capabilities.

- [ ] **Step 1: Create `src/components/admin/DishFormModal.tsx`**

Modal with fields:
- Dish Name, Category dropdown, Price (VND), Description.
- Nutrition (Calories, Protein, Carbs, Fat) & Tags.
- Image input: Dual-tab (Enter URL OR Upload image file with instant preview).
- Form submission state, error handling, toast notification.

- [ ] **Step 2: Create `src/components/admin/DeleteDishModal.tsx`**

Modal for confirming dish deletion with warning regarding order history.

- [ ] **Step 3: Update `src/app/(admin)/admin/menu-builder/page.tsx`**

- Fetch real dishes and categories from server actions on load.
- Dynamic date selector with standard `YYYY-MM-DD` mapping.
- Load menu for selected date from DB.
- Wire "+ Thêm món mới" button to open `DishFormModal`.
- Wire Edit button on dish cards to open `DishFormModal` in edit mode.
- Wire Delete button on dish cards to open `DeleteDishModal`.
- Wire "Đồng bộ & Xuất bản thực đơn" button to invoke `publishDailyMenuAction(selectedDate, dishIds)`.

- [ ] **Step 4: Verify Admin Menu Builder build and runtime behavior**

Run: `npm run build` or inspect page rendering.

- [ ] **Step 5: Commit changes**

```bash
git add src/app/(admin)/admin/menu-builder/page.tsx src/components/admin/DishFormModal.tsx src/components/admin/DeleteDishModal.tsx
git commit -m "feat: add dish form modal, delete modal and live daily menu builder"
```

---

### Task 4: Customer Menu Page Integration with Real Daily Menu

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `getDailyMenuAction` from `@/app/actions/menu`.
- Produces: Dynamic customer menu displaying today's published dishes with fallback Empty State.

- [ ] **Step 1: Update `src/app/(customer)/customer/page.tsx`**

- Fetch today's menu from `getDailyMenuAction(todayStr)`.
- Replace static `DISHES` array with dynamic database items.
- Extract dynamic categories and tags from today's dishes.
- Render polite Empty State when today's menu has not been published yet by Admin.
- Maintain existing cart state and order interactions seamlessly.

- [ ] **Step 2: Verify Customer page build and runtime behavior**

Run: `npm run build`

- [ ] **Step 3: Commit changes**

```bash
git add src/app/(customer)/customer/page.tsx
git commit -m "feat: integrate dynamic daily menu and empty state in customer view"
```

---

### Task 5: End-to-End Verification & Polish

**Files:**
- Modify: (Any bugfix or visual refinement files)

- [ ] **Step 1: Execute full TypeScript validation & build**

Run: `npm run build`
Expected: Build succeeds with 0 errors.

- [ ] **Step 2: Perform End-to-End integration test script**

Create `scripts/verify-full-flow.ts` to test:
1. Creating a new dish via action.
2. Publishing it to today's menu.
3. Querying today's customer menu and asserting dish presence.
4. Clean up test record.

- [ ] **Step 3: Run `scripts/verify-full-flow.ts`**

Run: `npx tsx scripts/verify-full-flow.ts`
Expected: All assertions pass.

- [ ] **Step 4: Commit and finalize**

```bash
git add .
git commit -m "feat: complete dish CRUD and daily menu publishing integration"
```
