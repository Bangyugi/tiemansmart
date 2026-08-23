# Zustand State Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Triển khai thư viện Zustand để quản lý State toàn cục cho hệ thống (Khách hàng & Quản trị viên), loại bỏ việc reload trang khi cập nhật dữ liệu, đồng thời tự động lưu trữ Giỏ hàng vào LocalStorage.

**Architecture:** Tạo cấu trúc Modular Zustand Stores tại `src/stores/` (`useCartStore`, `useCustomerStore`, `useAdminStore`, `useUiStore`). Các Client Components kết nối trực tiếp với stores để phản ứng tức thời khi có thao tác đặt món, hủy đơn, thanh toán nợ hoặc chỉnh sửa thực đơn.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Zustand 5, TailwindCSS, Prisma / Supabase Server Actions.

## Global Constraints
- Next.js 16 App Router với React 19 Client Components (`"use client"`).
- Tránh lỗi Hydration Mismatch bằng cách quản lý cờ `hasHydrated` trong `useCartStore`.
- Giữ nguyên toàn bộ logic nghiệp vụ, UI animations (framer-motion / motion/react) và Toast notifications hiện tại.

---

### Task 1: Cài đặt Zustand và tạo `useCartStore` (Persist LocalStorage)

**Files:**
- Modify: `package.json`
- Create: `src/stores/useCartStore.ts`

**Interfaces:**
- Produces: `useCartStore` với các selector `getTotalItems()`, `getSubtotal()`, các actions `addItem()`, `updateQuantity()`, `removeItem()`, `clearCart()`, `setOrderNote()`.

- [ ] **Step 1: Cài đặt thư viện zustand**
  Chạy: `npm i zustand`
- [ ] **Step 2: Tạo file `src/stores/useCartStore.ts`**
  Định nghĩa store `useCartStore` sử dụng middleware `persist` với các thuộc tính `items`, `orderNote`, `hasHydrated`, và các action thêm/xóa/sửa số lượng món.
- [ ] **Step 3: Kiểm tra export và types của `useCartStore`**
  Đảm bảo TypeScript biên dịch không có lỗi type.

---

### Task 2: Tạo `useUiStore` và `useCustomerStore`

**Files:**
- Create: `src/stores/useUiStore.ts`
- Create: `src/stores/useCustomerStore.ts`

**Interfaces:**
- Consumes: `createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction`, `getDailyMenuAction`, `getCurrentUserProfile`, `requestDebtPaymentAction`.
- Produces: `useUiStore` (mở/đóng Drawer, Modal, Tabs), `useCustomerStore` (quản lý Profile, Dishes, Orders, Debt, Transactions, Actions checkout/cancel/pay).

- [ ] **Step 1: Tạo `src/stores/useUiStore.ts`**
  Quản lý `isCartOpen`, `activeManagementView`, `isAiChatOpen`, `searchQuery`, `categoryFilter`.
- [ ] **Step 2: Tạo `src/stores/useCustomerStore.ts`**
  Tích hợp các async actions:
  - `fetchInitialData()`: Gọi lấy Profile, Menu, Orders, DebtDetails, PaymentRequests.
  - `checkoutOrder(note?)`: Gọi `createOrderAction`, cập nhật `newDebt`, prepend order mới vào `orders`, tự động gọi `useCartStore.getState().clearCart()`.
  - `cancelOrder(orderId, orderCode)`: Gọi `cancelOrderAction`, cập nhật `newDebt`, đổi order status thành `CANCELLED`.
  - `submitPayment(amount, note)`: Gọi `requestDebtPaymentAction`, cập nhật `paymentRequests`.

---

### Task 3: Tạo `useAdminStore`

**Files:**
- Create: `src/stores/useAdminStore.ts`

**Interfaces:**
- Consumes: `getCategoriesAction`, `getDishesAction`, `getDailyMenuAction`, `publishDailyMenuAction`, `getAdminDailyOrderSummaryAction`.
- Produces: `useAdminStore` quản lý `categories`, `libraryDishes`, `dailyMenuDishes`, `orderSummary`, `selectedDate`, và các actions fetch/add/update/delete/publish.

- [ ] **Step 1: Tạo `src/stores/useAdminStore.ts`**
  Định nghĩa store quản lý dữ liệu Admin và các action bất đồng bộ.
- [ ] **Step 2: Kiểm tra type compatibility với các DTO hiện có**

---

### Task 4: Tích hợp Zustand vào giao diện Khách hàng (Customer Views & Page)

**Files:**
- Modify: `src/components/customer/CustomerHeaderBepHoa.tsx`
- Modify: `src/components/customer/CustomerCartDrawer.tsx`
- Modify: `src/components/customer/CustomerManagementViews.tsx`
- Modify: `src/components/customer/CustomerDishCard.tsx`
- Modify: `src/components/customer/CustomerCategoryFoodSections.tsx`
- Modify: `src/components/customer/FloatingChatbot.tsx`
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `useCartStore`, `useCustomerStore`, `useUiStore`.

- [ ] **Step 1: Cập nhật `CustomerHeaderBepHoa`**
  Đọc trực tiếp `userProfile`, `currentDebt` từ `useCustomerStore`, tổng số lượng món từ `useCartStore`, action mở Cart/Management views từ `useUiStore`.
- [ ] **Step 2: Cập nhật `CustomerCartDrawer`**
  Sử dụng `useCartStore` cho items, quantity, note; sử dụng `useCustomerStore` cho `currentDebt`, `debtLimit`, `checkoutOrder`; sử dụng `useUiStore` để mở/đóng.
- [ ] **Step 3: Cập nhật `CustomerManagementViews`**
  Đọc trực tiếp `orders`, `transactions`, `currentDebt`, `debtLimit`, `weeklyPlans`, `paymentRequests` và gọi trực tiếp `cancelOrder`, `submitPayment` từ `useCustomerStore`.
- [ ] **Step 4: Cập nhật `CustomerDishCard` & `CustomerCategoryFoodSections`**
  Gọi trực tiếp `addItem` từ `useCartStore`.
- [ ] **Step 5: Tối ưu và dọn dẹp `customer/page.tsx`**
  Loại bỏ các `useState` trùng lặp, dùng `useCustomerStore.fetchInitialData()` trong `useEffect`, loại bỏ prop drilling không cần thiết.

---

### Task 5: Tích hợp Zustand vào các trang Quản trị (Admin)

**Files:**
- Modify: `src/app/(admin)/admin/menu-builder/page.tsx`
- Modify: `src/app/(admin)/admin/order-dispatcher/page.tsx`
- Modify: `src/app/(admin)/admin/financial-reporting/page.tsx`

**Interfaces:**
- Consumes: `useAdminStore`.

- [ ] **Step 1: Cập nhật `AdminMenuBuilderPage`**
  Kết nối `useAdminStore` để quản lý thực đơn 7 ngày và danh mục món, cập nhật ngay sau khi thêm/sửa/xóa hoặc xuất bản.
- [ ] **Step 2: Cập nhật `AdminOrderDispatcherPage`**
  Kết nối `useAdminStore` cho việc xem tóm tắt xuất bếp & đóng gói theo ngày.
- [ ] **Step 3: Cập nhật `AdminFinancialReportingPage`**
  Kết nối `useAdminStore` cho bảng thanh toán công nợ và duyệt trực tiếp.

---

### Task 6: Kiểm thử toàn diện & Build Production

**Files:**
- Run build check

- [ ] **Step 1: Chạy `npm run build` để kiểm tra Type check và Build bundle**
- [ ] **Step 2: Kiểm tra chức năng thực tế:**
  - Giỏ hàng lưu vào LocalStorage và phục hồi khi F5.
  - Đặt hàng -> cập nhật nợ & danh sách đơn không cần reload.
  - Hủy đơn -> hoàn nợ & cập nhật trạng thái không cần reload.
  - Admin thêm món / xuất bản thực đơn hoạt động mượt mà.
