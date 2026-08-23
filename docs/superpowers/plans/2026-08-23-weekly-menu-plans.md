# Kế Hoạch Triển Khai Thực Đơn Tuần (Weekly Plans)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay thế dữ liệu tĩnh trong Tab Thực đơn Tuần (`/customer`) bằng dữ liệu thực đơn động từ CSDL `DailyMenuItem` và cho phép khách hàng đặt trước / quản lý đơn hàng cho các ngày trong tuần.

**Architecture:** Sử dụng Next.js Server Actions (`src/app/actions/menu.ts`) query `DailyMenuItem`, `Dish`, `Order` và `OrderItem` theo khoảng ngày. Kết nối Tab Kế hoạch Tuần trên Client gọi `createOrderAction` cho ngày tương lai và quản lý trạng thái đặt trước.

**Tech Stack:** Next.js 15, TypeScript, Prisma ORM, TailwindCSS, Lucide Icons, Framer Motion.

---

### Task 1: Bổ sung `getWeeklyMenuPlansAction` trong `src/app/actions/menu.ts`

**Files:**
- Modify: `src/app/actions/menu.ts`

- [ ] **Step 1: Định nghĩa interface `WeeklyDayPlanDto`**
- [ ] **Step 2: Cài đặt `getWeeklyMenuPlansAction`**
  - Tạo danh sách 7 ngày liên tiếp từ hôm nay.
  - Query `DailyMenuItem` cho các ngày này kèm `Dish` và `Category`.
  - Lấy session user và query `Order` (`status != CANCELLED`) cho các ngày này.
  - Ghép nối dữ liệu trả về mảng `WeeklyDayPlanDto`.

---

### Task 2: Cập nhật Tab Thực đơn Tuần tại `src/app/(customer)/customer/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Import `getWeeklyMenuPlansAction`, `WeeklyDayPlanDto`**
- [ ] **Step 2: Thay thế `weeklyPlans` mock bằng `weeklyDayPlans` từ DB**
- [ ] **Step 3: Render giao diện thẻ ngày kèm danh sách món và nút đặt trước thật**
- [ ] **Step 4: Kết nối nút đặt trước với `createOrderAction` và nút hủy đơn với `cancelOrderAction`**

---

### Task 3: Viết Test Script & Xác thực

**Files:**
- Create: `scripts/test-weekly-plans.ts`

- [ ] **Step 1: Viết script test `getWeeklyMenuPlansAction`**
- [ ] **Step 2: Chạy kiểm tra TypeScript `npx tsc --noEmit`**
- [ ] **Step 3: Chạy test script `npx tsx scripts/test-weekly-plans.ts`**
