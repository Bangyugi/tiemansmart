# Admin Payment Confirmation & Debt Approval Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a secure two-step debt payment confirmation flow allowing customers to submit VietQR payment requests and Admin to verify, approve (deducting debt and writing to ledger), reject, or record direct cash payments in `/admin/financial-reporting`.

**Architecture:** 
- Add `PaymentRequest` model and `PaymentRequestStatus` enum in Prisma to decouple pending transfer requests from the immutable `DebtTransaction` financial ledger.
- Create modular Server Actions in `src/app/actions/payments.ts` for submitting, fetching, approving (via atomic Prisma transaction), rejecting, and direct cash collecting.
- Update `CustomerManagementViews.tsx` to handle `PENDING` states gracefully in the Customer Wallet.
- Build `AdminPaymentRequestsTable.tsx` and integrate it into `/admin/financial-reporting/page.tsx` with tabs, search, badges, and approval/rejection modals.

**Tech Stack:** Next.js 15 (App Router), Prisma ORM, PostgreSQL (Supabase), Tailwind CSS, Lucide Icons, TypeScript.

## Global Constraints

- Use server actions with `'use server'` and handle auth via `createClient()` from `@/lib/supabase/server`.
- Atomic updates: All financial deductions, ledger creations, and status changes MUST execute within `prisma.$transaction`.
- Path revalidation: Revalidate `/customer`, `/admin`, and `/admin/financial-reporting` upon state changes.
- UI styling: Match the existing modern, rounded, clean design system with Lucide icons and Vietnamese localization.

---

### Task 1: Prisma Schema Update & Database Migration

**Files:**
- Modify: `prisma/schema.prisma`

**Interfaces:**
- Produces: `PaymentRequestStatus` enum (`PENDING`, `APPROVED`, `REJECTED`), `PaymentRequest` model in Prisma Client.

- [ ] **Step 1: Add PaymentRequestStatus enum and PaymentRequest model to prisma/schema.prisma**

Add the enum and model definition to `prisma/schema.prisma`:
```prisma
enum PaymentRequestStatus {
  PENDING   // Chờ Admin kiểm tra và duyệt
  APPROVED  // Đã xác nhận nhận tiền thành công
  REJECTED  // Đã từ chối (chưa nhận được tiền / sai thông tin)
}

model PaymentRequest {
  id                String               @id @default(uuid())
  requestCode       String               @unique // Cú pháp: PAY-YYYYMMDD-XXXX
  userId            String
  user              User                 @relation("UserPaymentRequests", fields: [userId], references: [id])
  amount            Decimal              // Số tiền thanh toán
  transferContent   String               // Cú pháp chuyển khoản đối chiếu: "TT <PHONE> <REQUEST_CODE>"
  note              String?              // Ghi chú thêm
  status            PaymentRequestStatus @default(PENDING)
  
  // Thông tin duyệt / từ chối
  approvedAt        DateTime?
  approvedById      String?
  approvedBy        User?                @relation("AdminApprovedRequests", fields: [approvedById], references: [id])
  
  rejectedReason    String?
  rejectedAt        DateTime?
  rejectedById      String?
  rejectedBy        User?                @relation("AdminRejectedRequests", fields: [rejectedById], references: [id])
  
  // Liên kết giao dịch nợ (sau khi duyệt)
  debtTransactionId String?              @unique
  debtTransaction   DebtTransaction?     @relation(fields: [debtTransactionId], references: [id])
  
  createdAt         DateTime             @default(now())
  updatedAt         DateTime             @updatedAt

  @@index([userId, status])
  @@index([status, createdAt])
}
```

Update `model User` in `prisma/schema.prisma` to include inverse relations:
```prisma
  paymentRequests         PaymentRequest[]  @relation("UserPaymentRequests")
  approvedPaymentRequests PaymentRequest[]  @relation("AdminApprovedRequests")
  rejectedPaymentRequests PaymentRequest[]  @relation("AdminRejectedRequests")
```

Update `model DebtTransaction` in `prisma/schema.prisma` to include:
```prisma
  paymentRequest PaymentRequest?
```

- [ ] **Step 2: Run Prisma db push and generate client**

Run:
```powershell
npx prisma db push
npx prisma generate
```
Verify output shows database schema updated successfully and Prisma client generated.

---

### Task 2: Payment Server Actions (`src/app/actions/payments.ts`)

**Files:**
- Create: `src/app/actions/payments.ts`

**Interfaces:**
- Produces:
  - `requestDebtPaymentAction(input: { amount: number; note?: string })`
  - `getAdminPaymentRequestsAction(filter?: { status?: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'; search?: string })`
  - `approvePaymentRequestAction(input: { requestId: string; note?: string })`
  - `rejectPaymentRequestAction(input: { requestId: string; reason: string })`
  - `adminDirectCashPaymentAction(input: { userId: string; amount: number; note?: string })`
  - `getCustomerPaymentRequestsAction()`
  - Types: `PaymentRequestDto`, `AdminPaymentRequestsSummaryDto`

- [ ] **Step 1: Write `src/app/actions/payments.ts` with all required actions and validation**

Implement:
```typescript
'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { ActionResult } from '@/types/api';
import { PaymentRequestStatus, TransactionType, UserStatus, UserRole } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export interface PaymentRequestDto {
  id: string;
  requestCode: string;
  userId: string;
  userName: string;
  userPhone: string;
  companyName: string;
  currentDebt: number;
  amount: number;
  transferContent: string;
  note?: string | null;
  status: PaymentRequestStatus;
  approvedAt?: Date | null;
  approvedByName?: string | null;
  rejectedReason?: string | null;
  rejectedAt?: Date | null;
  createdAt: Date;
}

export interface AdminPaymentRequestsSummaryDto {
  requests: PaymentRequestDto[];
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
}
```

Implement server actions with:
- Permission checks for admin/staff vs customer.
- Safe random code generator `PAY-YYYYMMDD-XXXX`.
- `prisma.$transaction` for `approvePaymentRequestAction` and `adminDirectCashPaymentAction` to ensure `User.currentDebt`, `DebtTransaction`, and `PaymentRequest` status update atomically.
- Proper path revalidation (`/customer`, `/admin`, `/admin/financial-reporting`).

- [ ] **Step 2: Verify compile & type checking**

Run `npx tsc --noEmit` to verify type signatures and schema integration.

---

### Task 3: Customer Wallet & Payment Modal Update

**Files:**
- Modify: `src/components/customer/CustomerManagementViews.tsx`
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `requestDebtPaymentAction`, `getCustomerPaymentRequestsAction` from `src/app/actions/payments.ts`.

- [ ] **Step 1: Update customer state and load payment requests in `customer/page.tsx`**

1. Import `requestDebtPaymentAction` and `getCustomerPaymentRequestsAction` in `src/app/(customer)/customer/page.tsx`.
2. Load pending customer payment requests alongside `getCustomerDebtDetailsAction`.
3. Pass `paymentRequests` and `onRequestPayment` callback to `CustomerManagementViews`.

- [ ] **Step 2: Update `CustomerManagementViews.tsx`**

1. When customer opens "Thanh toán công nợ", compute short reference code (e.g. `PAY-xxxx`).
2. Display QR code with exact memo syntax `TT [SĐT] [MÃ]`.
3. When customer clicks "Tôi đã chuyển khoản", call `requestDebtPaymentAction`.
4. Render pending payment requests in the transaction list with badge:
   - `⏳ Đang chờ Admin xác nhận (+150.000đ)` with notice: "Hệ thống đang kiểm tra giao dịch chuyển khoản".
   - Show rejected requests with red tag and reason.

---

### Task 4: Admin Payment Requests Component (`src/components/admin/AdminPaymentRequestsTable.tsx`)

**Files:**
- Create: `src/components/admin/AdminPaymentRequestsTable.tsx`
- Create: `src/components/admin/DirectCashPaymentModal.tsx`

**Interfaces:**
- Consumes: `getAdminPaymentRequestsAction`, `approvePaymentRequestAction`, `rejectPaymentRequestAction`, `adminDirectCashPaymentAction`.

- [ ] **Step 1: Create `DirectCashPaymentModal.tsx`**

Create modal to:
1. Search/select customer from active users.
2. Enter amount and note.
3. Submit cash payment directly via `adminDirectCashPaymentAction`.

- [ ] **Step 2: Create `AdminPaymentRequestsTable.tsx`**

Create component with:
1. Filter buttons: `Tất cả`, `Chờ duyệt` (with badge count), `Đã duyệt`, `Đã từ chối`.
2. Search input for customer name, phone, or request code.
3. "+ Thu tiền mặt trực tiếp" button opening `DirectCashPaymentModal`.
4. Responsive table rendering:
   - Request Code & Date
   - Customer info (Avatar, Full Name, Phone with 1-click call/copy, Company)
   - Amount & Customer current debt
   - Transfer memo / customer note
   - Status Badge
   - Actions:
     - `Duyệt` button (opens quick confirmation popup with expected remaining debt)
     - `Từ chối` button (opens rejection popup with reason dropdown + custom input)
5. Instant feedback with loading indicators and toast messages.

---

### Task 5: Integrate into Admin Financial Reporting Page (`/admin/financial-reporting/page.tsx`)

**Files:**
- Modify: `src/app/(admin)/admin/financial-reporting/page.tsx`

- [ ] **Step 1: Add Tab Navigation in `financial-reporting/page.tsx`**

Add top tab switch:
- Tab 1: **"Doanh thu & Đối soát"** (Current financial analytics and charts).
- Tab 2: **"Duyệt thanh toán công nợ"** (Renders `AdminPaymentRequestsTable` with dynamic pending badge counter).

- [ ] **Step 2: Sync data refresh on approve/reject**

Ensure switching tabs or performing approvals refreshes the financial data and badges smoothly.

---

### Task 6: End-to-End Verification & Edge Cases

**Files:**
- Verify: Full browser / API interaction.

- [ ] **Step 1: Verify customer request creation**
  - Customer with 150,000 VND debt submits 100,000 VND payment request.
  - Verify debt remains 150,000 VND and request shows "⏳ Đang chờ xác nhận".

- [ ] **Step 2: Verify Admin approval**
  - Admin opens `/admin/financial-reporting`, navigates to "Duyệt thanh toán công nợ".
  - Admin clicks "Duyệt" for the request.
  - Verify request status changes to `APPROVED`.
  - Verify customer debt drops to 50,000 VND and `DebtTransaction` is recorded.

- [ ] **Step 3: Verify Admin rejection**
  - Customer submits a test payment request.
  - Admin rejects with reason "Chưa thấy tiền về tài khoản Techcombank".
  - Verify customer debt is untouched and customer sees the rejection reason.

- [ ] **Step 4: Verify Admin direct cash payment**
  - Admin clicks "+ Thu tiền mặt trực tiếp" for a user.
  - Enters amount 50,000 VND.
  - Verify debt is deducted immediately and status is marked `APPROVED`.
