# Kế Hoạch Triển Khai: Tái Cấu Trúc Trang Khách Hàng (Customer Landing Page Redesign)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi toàn diện trang `/customer` từ giao diện dashboard sidebar cũ sang bố cục Landing Page F&B hiện đại, giàu tính thẩm mỹ, tối ưu trải nghiệm đặt món và bảo toàn 100% logic nghiệp vụ/dữ liệu backend.

**Architecture:** Sử dụng kiến trúc module hoá với các component chuyên trách tại `src/components/customer/` (`CustomerTopAnnouncement`, `CustomerHeaderBepHoa`, `CustomerMegaNavbar`, `CustomerHeroBannerSlider`, `CustomerCategoryFoodSections`, `CustomerDishDetailModal`, `CustomerCartDrawer`, `CustomerManagementViews`, `FloatingChatbot`). `src/app/(customer)/customer/page.tsx` đóng vai trò controller điều phối state và server actions.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion (framer-motion), Lucide React, Server Actions (Prisma DB).

## Global Constraints
- Bảo toàn 100% logic và kiểu dữ liệu hiện có (`CustomerDishItem`, `CustomerOrderDto`, `CustomerDebtDetailsDto`, `UserProfile`, `WeeklyDayPlanDto`).
- Loại bỏ hoàn toàn Sidebar cố định 64px (`w-64 fixed left-0`) và chuyển sang Top Navigation + Cart Slide-over Drawer + Management Slide-over.
- Không gây lỗi Hydration Mismatch (`formatPrice` nhất quán, thời gian đồng bộ client/server).

---

### Task 1: Chuẩn hoá và Tối ưu hoá các Component Khách hàng (`src/components/customer/*`)

**Files:**
- Modify: `src/components/customer/CustomerHeaderBepHoa.tsx`
- Modify: `src/components/customer/CustomerMegaNavbar.tsx`
- Modify: `src/components/customer/CustomerHeroBannerSlider.tsx`
- Modify: `src/components/customer/CustomerCategoryFoodSections.tsx`
- Modify: `src/components/customer/CustomerCartDrawer.tsx`
- Modify: `src/components/customer/CustomerManagementViews.tsx`
- Modify: `src/components/customer/CustomerTopAnnouncement.tsx`

**Interfaces:**
- Consumes: `CustomerDishItem`, `UserProfile`, `CustomerOrderDto`, `CustomerDebtDetailsDto`, `WeeklyDayPlanDto` từ `@/app/actions/*`
- Produces: Các component UI độc lập, nhận props và callbacks chuẩn xác, không có type error.

- [ ] **Step 1: Kiểm tra và hoàn thiện props/handlers trong `CustomerHeaderBepHoa.tsx` và `CustomerMegaNavbar.tsx`**
  - Đảm bảo header có đủ nút mở Đơn hàng, Ví công nợ, Thực đơn tuần, Giỏ hàng, Avatar Popover và thanh tìm kiếm live-search.

- [ ] **Step 2: Kiểm tra và tối ưu `CustomerCartDrawer.tsx` & `CustomerManagementViews.tsx`**
  - Đảm bảo Drawer hiển thị chuẩn tính toán công nợ, ghi chú món, VietQR modal, và danh sách đơn hàng / kế hoạch tuần.

- [ ] **Step 3: Kiểm tra và tối ưu `CustomerCategoryFoodSections.tsx` & `CustomerDishCard.tsx`**
  - Đảm bảo lưới món ăn hiển thị responsive, có badge calo, nút stepper `[-] [qty] [+]`, và trigger modal chi tiết món.

- [ ] **Step 4: Chạy kiểm tra TypeScript type check**
  ```bash
  npx tsc --noEmit
  ```

- [ ] **Step 5: Commit task 1**
  ```bash
  git add src/components/customer/
  git commit -m "feat(customer): standardize and refine customer components"
  ```

---

### Task 2: Tái Cấu Trúc Controller `src/app/(customer)/customer/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: Server Actions `getCurrentUserProfile`, `getDailyMenuAction`, `createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction`, `signOutAction`.
- Produces: Trang `/customer` hoàn chỉnh với bố cục landing page, tích hợp đầy đủ state và hiệu ứng.

- [ ] **Step 1: Thay thế bố cục sidebar cũ bằng cấu trúc Landing Page F&B**
  - Header: `CustomerTopAnnouncement` + `CustomerHeaderBepHoa` + `CustomerMegaNavbar` (Sticky).
  - Main Body: `CustomerHeroBannerSlider` + `AIRecommendationBanner` (nếu có gợi ý) + `CustomerCategoryFoodSections`.
  - Drawers & Modals: `CustomerCartDrawer` + `CustomerManagementViews` (Orders, Wallet, Weekly Plans) + `CustomerDishDetailModal`.
  - Floating Elements: `FloatingChatbot` (Trợ lý AI dinh dưỡng).
  - Footer: Thông tin thương hiệu Tiệm Ăn Smart, giờ giao hàng và liên hệ.

- [ ] **Step 2: Kết nối toàn bộ event handlers và server actions**
  - Tải dữ liệu ban đầu: Menu hôm nay, thông tin hồ sơ, đơn hàng gần đây, công nợ.
  - Quản lý giỏ hàng: Thêm món, tăng/giảm số lượng, hiệu ứng hạt bay particle.
  - Đặt hàng: Gọi `createOrderAction` và cập nhật state công nợ/đơn hàng.
  - Huỷ đơn: Gọi `cancelOrderAction` trước giờ cut-off.

- [ ] **Step 3: Kiểm tra hiển thị và phản hồi trên trang**
  ```bash
  npx tsc --noEmit
  ```

- [ ] **Step 4: Commit task 2**
  ```bash
  git add src/app/\(customer\)/customer/page.tsx
  git commit -m "feat(customer): transform customer page into modern food landing page"
  ```

---

### Task 3: Bổ sung Footer F&B và Tối ưu Thẩm Mỹ Toàn Trang

**Files:**
- Modify/Create: `src/components/customer/CustomerFooter.tsx`
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Produces: Footer F&B chuẩn chỉnh, liên kết thông tin hỗ trợ và giờ giao nhận.

- [ ] **Step 1: Tạo component `CustomerFooter.tsx` mang phong cách ẩm thực cao cấp**
  - Thông tin thương hiệu, quy chuẩn an toàn thực phẩm, thời gian chốt đơn (10:00 AM), giờ giao hàng (11:15 - 11:45 AM), hotline hỗ trợ.

- [ ] **Step 2: Tích hợp vào cuối trang `CustomerPage`**

- [ ] **Step 3: Commit task 3**
  ```bash
  git add src/components/customer/CustomerFooter.tsx src/app/\(customer\)/customer/page.tsx
  git commit -m "feat(customer): add premium customer footer"
  ```

---

### Task 4: Kiểm Thử Toàn Diện & Xác Minh Hoàn Tất

**Files:**
- Verify toàn bộ ứng dụng

- [ ] **Step 1: Chạy Type Check & Next.js Build**
  ```bash
  npm run build
  ```

- [ ] **Step 2: Kiểm tra các luồng nghiệp vụ chính**
  - Đăng nhập tài khoản khách hàng $\rightarrow$ Truy cập `/customer`.
  - Xem danh mục, tìm kiếm món ăn.
  - Thêm món vào giỏ hàng $\rightarrow$ Mở Slide-over Cart $\rightarrow$ Đặt đơn.
  - Mở Đơn cơm của tôi $\rightarrow$ Xem trạng thái và thử huỷ đơn.
  - Mở Hạn mức & Công nợ $\rightarrow$ Xem sao kê và mở QR thanh toán.
  - Mở Thực đơn tuần $\rightarrow$ Xem lịch món các ngày.
  - Mở Trợ lý AI $\rightarrow$ Trò chuyện tư vấn calo.

- [ ] **Step 3: Commit hoàn thành**
  ```bash
  git commit -am "chore(customer): finalize landing page redesign"
  ```
