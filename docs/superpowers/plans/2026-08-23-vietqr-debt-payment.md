# Cơ Chế Xác Nhận Thanh Toán Công Nợ VietQR (Dynamic VietQR Payment)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tích hợp mã QR thanh toán ngân hàng chuẩn VietQR động và cơ chế ghi nhận thanh toán nợ vào cơ sở dữ liệu cho hệ thống Tiệm Ăn Smart.

**Architecture:** Sử dụng URL VietQR QuickLink Napas 247 (`https://img.vietqr.io`) tạo mã QR động chứa số tiền nợ và nội dung định danh. Viết Server Action `submitDebtPaymentAction` (`src/app/actions/orders.ts`) thực thi giao dịch nguyên tử cập nhật số nợ `User.currentDebt` và tạo bản ghi `DebtTransaction (PAYMENT)`.

**Tech Stack:** Next.js 15, TypeScript, Prisma ORM, VietQR API, TailwindCSS, Lucide Icons, Framer Motion.

---

### Task 1: Thêm Server Action `submitDebtPaymentAction` trong `src/app/actions/orders.ts`

**Files:**
- Modify: `src/app/actions/orders.ts`

- [ ] **Step 1: Định nghĩa interface `SubmitDebtPaymentInput`**
- [ ] **Step 2: Cài đặt `submitDebtPaymentAction`**
  - Kiểm tra auth user session.
  - Validate `amount > 0`.
  - Thực thi Prisma `$transaction`:
    - Giảm `currentDebt` của `User`.
    - Tạo `DebtTransaction` với `type: TransactionType.PAYMENT`, `amount: +amount`.
  - `revalidatePath('/customer')`, `revalidatePath('/admin/financial-reporting')`, `revalidatePath('/admin')`.

---

### Task 2: Nâng cấp Modal Thanh toán VietQR tại `src/app/(customer)/customer/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Import `submitDebtPaymentAction` và icon `Copy`, `CheckCheck`**
- [ ] **Step 2: Thay thế ảnh QR vector tĩnh bằng ảnh VietQR động**
  - URL: `https://img.vietqr.io/image/MB-0901234567-compact2.png?amount=${amount}&addInfo=${encodedAddInfo}&accountName=TIEM%20AN%20SMART`
- [ ] **Step 3: Thêm nút copy STK và Nội dung chuyển khoản**
- [ ] **Step 4: Kết nối nút "Tôi đã chuyển khoản" với `submitDebtPaymentAction`**
  - Cập nhật state `currentDebt` và tự động gọi `loadDebtDetails()` để làm mới lịch sử giao dịch.

---

### Task 3: Cập nhật Tab Tài chính tại `src/app/(customer)/customer/profile/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/profile/page.tsx`

- [ ] **Step 1: Cập nhật nút "Thanh toán nợ ngay" điều hướng sang `/customer` để mở thanh toán**

---

### Task 4: Viết Test Script & Xác thực

**Files:**
- Create: `scripts/test-debt-payment.ts`

- [ ] **Step 1: Viết script test validation `submitDebtPaymentAction`**
- [ ] **Step 2: Chạy kiểm tra TypeScript `npx tsc --noEmit`**
- [ ] **Step 3: Chạy test script `npx tsx scripts/test-debt-payment.ts`**
