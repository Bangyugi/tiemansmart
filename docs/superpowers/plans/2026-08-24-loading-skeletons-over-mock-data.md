# Kế Hoạch Triển Khai: Thay Thế Mock Data Bằng Loading Skeletons Toàn Diện

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay thế toàn bộ dữ liệu mẫu (mock data), các giá trị khởi tạo cứng (Alex, số điện thoại, thông báo giả) và trạng thái chớp tắt khi tải dữ liệu bằng các bộ Skeleton / Loading UI tương ứng.

**Architecture:** Bổ sung các Skeleton UI chuẩn mực trong `CustomerSkeletons.tsx` và tích hợp vào các trang/thành phần khách hàng (`/customer`, `CustomerManagementViews`, `CustomerCategoryFoodSections`, `/customer/profile`) cũng như trang quản trị (`/admin/order-dispatcher`, `/admin/menu-builder`).

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Lucide React, Zustand Stores (`useCustomerStore`, `useAdminStore`, `useUiStore`).

## Global Constraints
- Không làm thay đổi logic nghiệp vụ, gọi API hay lưu trữ cơ sở dữ liệu.
- Giữ nguyên các animation và cấu trúc Bento card của design system.
- Kiểm tra tính tương thích TypeScript, ESLint sau mỗi tác vụ.

---

### Task 1: Bổ sung bộ Skeleton Components dùng chung trong CustomerSkeletons.tsx

**Files:**
- Modify: `src/components/skeletons/CustomerSkeletons.tsx`

- [ ] **Step 1: Định nghĩa các Skeleton components bổ sung**
  - Thêm `AllowanceCardSkeleton`: cho widget hạn mức nợ tuần.
  - Thêm `CutoffStatusSkeleton`: cho widget đếm ngược giờ khóa sổ.
  - Thêm `WalletSummarySkeleton`: cho banner ví công nợ.
  - Thêm `DishCardSkeleton`: cho thẻ món ăn đơn lẻ dạng lưới.
  - Thêm `MetricCardSkeleton`: cho thẻ KPI dạng Bento.
  - Thêm `SidebarDishSkeleton`: cho danh sách món ăn trong thư viện admin.

- [ ] **Step 2: Kiểm tra biên dịch TypeScript**
  - Đảm bảo file export đầy đủ không có lỗi cú pháp.

- [ ] **Step 3: Commit**
  - `git add src/components/skeletons/CustomerSkeletons.tsx`
  - `git commit -m "feat(ui): add comprehensive skeleton components in CustomerSkeletons"`

---

### Task 2: Cập nhật Trang Khách Hàng (`/customer`) & Xóa Mock Initial States

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Xóa bỏ dữ liệu mock khởi tạo**
  - Thay đổi `profileName`, `profilePhone`, `profileCompany` khởi tạo thành rỗng `""`.
  - Thay đổi `notifications` khởi tạo thành `[]` rỗng thay vì mảng mock cứng.
- [ ] **Step 2: Gắn AllowanceCardSkeleton & CutoffStatusSkeleton**
  - Thẻ Hạn mức nợ: Khi `isLoadingProfile` là `true`, hiển thị `AllowanceCardSkeleton` thay vì render số liệu 0k / 300k.
  - Thẻ Khóa sổ: Khi `isLoadingCutoff` là `true`, hiển thị `CutoffStatusSkeleton`.
- [ ] **Step 3: Gắn WalletSummarySkeleton trong tab Ví công nợ**
  - Khi `isLoadingProfile` hoặc `isLoadingTransactions` là `true`, hiển thị `WalletSummarySkeleton`.
- [ ] **Step 4: Kiểm tra và Commit**
  - `git add src/app/(customer)/customer/page.tsx`
  - `git commit -m "feat(customer): replace mock data with skeletons on customer storefront"`

---

### Task 3: Cập nhật CustomerManagementViews & CustomerCategoryFoodSections

**Files:**
- Modify: `src/components/customer/CustomerManagementViews.tsx`
- Modify: `src/components/customer/CustomerCategoryFoodSections.tsx`

- [ ] **Step 1: CustomerManagementViews - Tab Wallet**
  - Hiển thị Skeleton cho 3 thẻ (Dư nợ, Khả dụng, Tối đa) khi `isLoadingTransactions` hoặc `isLoadingProfile`.
- [ ] **Step 2: CustomerCategoryFoodSections - Loading State**
  - Nhận `isLoadingDishes` (hoặc lấy từ `useCustomerStore`), hiển thị lưới `DishCardSkeleton` khi `isLoadingDishes` là `true`.
- [ ] **Step 3: Commit**
  - `git add src/components/customer/CustomerManagementViews.tsx src/components/customer/CustomerCategoryFoodSections.tsx`
  - `git commit -m "feat(customer): add skeletons to management views and category sections"`

---

### Task 4: Cập nhật Customer Profile Page (`/customer/profile`)

**Files:**
- Modify: `src/app/(customer)/customer/profile/page.tsx`

- [ ] **Step 1: Thêm Skeleton cho Tab Tài Chính & Dinh Dưỡng**
  - Hiển thị Skeleton cho 3 thẻ chỉ số suất ăn/calo/protein khi `isLoadingProfile` là `true`.
- [ ] **Step 2: Commit**
  - `git add src/app/(customer)/customer/profile/page.tsx`
  - `git commit -m "feat(profile): add skeletons for nutrition and financial stats"`

---

### Task 5: Cập nhật Admin Order Dispatcher & Menu Builder

**Files:**
- Modify: `src/app/(admin)/admin/order-dispatcher/page.tsx`
- Modify: `src/app/(admin)/admin/menu-builder/page.tsx`

- [ ] **Step 1: Admin Order Dispatcher**
  - KPI Metrics Row: Sử dụng Skeleton pulse khi `isLoadingSummary` là `true` (thay vì chữ `...`).
  - Tab Kitchen: Hiển thị lưới Skeleton card cho món ăn chuẩn bị khi `isLoadingSummary` là `true`.
  - Tab Packing: Hiển thị Skeleton table/card khi `isLoadingSummary` là `true`.
- [ ] **Step 2: Admin Menu Builder**
  - Dish Library Sidebar: Hiển thị `SidebarDishSkeleton` khi `isLoadingDishes` hoặc `loadingInitial` là `true`.
- [ ] **Step 3: Commit**
  - `git add src/app/(admin)/admin/order-dispatcher/page.tsx src/app/(admin)/admin/menu-builder/page.tsx`
  - `git commit -m "feat(admin): replace loading text with skeletons in dispatcher and menu builder"`

---

### Task 6: Kiểm Tra Toàn Diện (Verification)

**Files:**
- Verification only

- [ ] **Step 1: Chạy build & type check**
  - Chạy `npm run build` hoặc lệnh kiểm tra Next.js.
- [ ] **Step 2: Xác nhận hoàn tất**
  - Xác nhận không còn mock data flash khi chờ lấy dữ liệu.
