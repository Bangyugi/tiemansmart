# Thiết Kế Tính Năng: Duyệt & Xác Nhận Thanh Toán Công Nợ Cho Admin

- **Ngày tạo:** 2026-08-23
- **Trạng thái:** Đã thống nhất thiết kế (Approved)
- **Hệ thống:** Tiệm Ăn Smart

---

## 1. Bối Cảnh & Mục Tiêu

### Vấn đề hiện tại
Hiện tại, khi khách hàng bấm thanh toán qua VietQR trong ứng dụng, hệ thống lập tức trừ nợ `currentDebt` tự động mà chưa có bước kiểm tra, xác nhận tiền thực tế đã vào tài khoản ngân hàng của chủ tiệm/Admin hay chưa. Điều này có thể dẫn đến việc khách hàng gửi thông tin ảo hoặc sai số tiền mà vẫn được xóa nợ.

### Mục tiêu
Xây dựng luồng **Duyệt & Xác nhận thanh toán nợ 2 bước (Two-Step Debt Payment Flow)**:
1. **Khách hàng**: Gửi yêu cầu thanh toán kèm cú pháp chuyển khoản (trạng thái `PENDING`).
2. **Admin**: Xem danh sách các yêu cầu nạp/trả nợ chờ xử lý trên giao diện Quản trị, đối chiếu biến động số dư ngân hàng và thực hiện **Duyệt (Approve)** hoặc **Từ chối (Reject)**.
3. **Admin**: Có chức năng thu tiền mặt trực tiếp tại quầy và ghi nhận thanh toán ngay lập tức.

---

## 2. Thiết Kế Cơ Sở Dữ Liệu & Mô Hình Dữ Liệu

### 2.1 Prisma Schema (`prisma/schema.prisma`)

```prisma
enum PaymentRequestStatus {
  PENDING   // Chờ Admin kiểm tra và duyệt
  APPROVED  // Đã xác nhận nhận tiền thành công
  REJECTED  // Đã từ chối (chưa nhận được tiền / sai thông tin)
}

model PaymentRequest {
  id              String               @id @default(uuid())
  requestCode     String               @unique // Cú pháp: PAY-YYYYMMDD-XXXX
  userId          String
  user            User                 @relation("UserPaymentRequests", fields: [userId], references: [id])
  amount          Decimal              // Số tiền thanh toán
  transferContent String               // Cú pháp chuyển khoản đối chiếu: "TT <PHONE> <REQUEST_CODE>"
  note            String?              // Ghi chú thêm
  status          PaymentRequestStatus @default(PENDING)
  
  // Thông tin duyệt / từ chối
  approvedAt      DateTime?
  approvedById    String?
  approvedBy      User?                @relation("AdminApprovedRequests", fields: [approvedById], references: [id])
  
  rejectedReason  String?
  rejectedAt      DateTime?
  rejectedById    String?
  rejectedBy      User?                @relation("AdminRejectedRequests", fields: [rejectedById], references: [id])
  
  // Liên kết giao dịch nợ (sau khi duyệt)
  debtTransactionId String?            @unique
  debtTransaction   DebtTransaction?   @relation(fields: [debtTransactionId], references: [id])
  
  createdAt       DateTime             @default(now())
  updatedAt       DateTime             @updatedAt

  @@index([userId, status])
  @@index([status, createdAt])
}
```

Cập nhật các quan hệ trong model `User`:
```prisma
model User {
  // ...
  paymentRequests        PaymentRequest[] @relation("UserPaymentRequests")
  approvedPaymentRequests PaymentRequest[] @relation("AdminApprovedRequests")
  rejectedPaymentRequests PaymentRequest[] @relation("AdminRejectedRequests")
}
```

---

## 3. Server Actions & Backend API (`src/app/actions/payments.ts` hoặc `orders.ts`)

1. **`requestDebtPaymentAction(input: { amount: number; note?: string })`**:
   - Xác thực người dùng hiện tại.
   - Kiểm tra số tiền hợp lệ (> 0 và <= currentDebt).
   - Sinh mã yêu cầu `PAY-YYYYMMDD-XXXX`.
   - Tạo bản ghi `PaymentRequest` với `status = PENDING`.
   - Revalidate path `/customer`.

2. **`getAdminPaymentRequestsAction(filter?: { status?: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'; search?: string })`**:
   - Kiểm tra quyền Admin/Staff.
   - Lấy danh sách yêu cầu thanh toán kèm User (`fullName`, `phone`, `currentDebt`), Company (`name`), Admin người duyệt.
   - Trả về danh sách và đếm số lượng `pendingCount`.

3. **`approvePaymentRequestAction(input: { requestId: string; note?: string })`**:
   - Kiểm tra quyền Admin.
   - Kiểm tra trạng thái yêu cầu có đang là `PENDING`.
   - Thực thi Prisma Transaction:
     1. Cập nhật `PaymentRequest`: `status = APPROVED`, `approvedAt = now()`, `approvedById = adminId`.
     2. Giảm số nợ của user: `currentDebt = max(0, currentDebt - amount)`.
     3. Tạo `DebtTransaction` với `type = PAYMENT`, `amount = +amount`, `note = 'Admin xác nhận chuyển khoản ngân hàng'`.
     4. Gắn `debtTransactionId` vào `PaymentRequest`.
     5. Ghi `AuditLog` hành động `APPROVE_PAYMENT`.
   - Revalidate `/customer`, `/admin`, `/admin/financial-reporting`.

4. **`rejectPaymentRequestAction(input: { requestId: string; reason: string })`**:
   - Kiểm tra quyền Admin.
   - Cập nhật `PaymentRequest`: `status = REJECTED`, `rejectedReason = reason`, `rejectedAt = now()`, `rejectedById = adminId`.
   - Không thay đổi số dư nợ của User.
   - Ghi `AuditLog` hành động `REJECT_PAYMENT`.
   - Revalidate `/customer`, `/admin`, `/admin/financial-reporting`.

5. **`adminDirectCashPaymentAction(input: { userId: string; amount: number; note?: string })`**:
   - Admin thu tiền mặt trực tiếp tại quán.
   - Tạo ngay `PaymentRequest` ở trạng thái `APPROVED`, giảm nợ `User.currentDebt` và tạo `DebtTransaction`.

---

## 4. Thiết Kế Giao Diện Người Dùng

### 4.1 Giao Diện Admin (`/admin/financial-reporting`)
- Thêm Tab chuyển đổi: **"Báo cáo & Đối soát Doanh nghiệp"** và **"Duyệt Thanh Toán Công Nợ"** (hiển thị Badge đỏ số lượng yêu cầu `PENDING`).
- Thanh tìm kiếm & bộ lọc: Tất cả, Chờ duyệt, Đã duyệt, Đã từ chối.
- Nút **"+ Thu tiền mặt tại quầy"** mở modal thu tiền trực tiếp.
- Bảng danh sách yêu cầu với giao diện trực quan, rõ ràng:
  - Thông tin khách hàng (Tên, SĐT, Doanh nghiệp).
  - Số tiền thanh toán & Dư nợ hiện tại.
  - Cú pháp chuyển khoản / Nội dung giao dịch.
  - Trạng thái & nút thao tác nhanh: **Duyệt** (Xanh) và **Từ chối** (Đỏ).
- **Modal xác nhận duyệt**: Xác nhận số tiền thực nhận và hiển thị dư nợ sau khi duyệt.
- **Modal từ chối**: Nhập lý do từ chối để phản hồi cho khách.

### 4.2 Giao Diện Khách Hàng (`CustomerManagementViews.tsx`)
- Trong Tab **Ví & Công nợ**:
  - Modal VietQR tạo cú pháp chuyển khoản chuẩn kèm mã yêu cầu.
  - Nút "Tôi đã chuyển khoản" kích hoạt gửi yêu cầu `PENDING`.
  - Danh sách lịch sử giao dịch hiển thị các trạng thái:
    - `⏳ Chờ Admin xác nhận (+150.000đ)`
    - `✅ Đã duyệt (+150.000đ)`
    - `❌ Bị từ chối (Lý do: ...)`

---

## 5. Kế Hoạch Kiểm Thử & Xác Minh (Verification)
1. **Kiểm thử Schema & Migration**: Chạy migration an toàn không làm mất dữ liệu hiện tại.
2. **Kiểm thử Luồng Khách hàng**: Khách tạo yêu cầu thanh toán ➔ Không bị trừ nợ ngay, xuất hiện yêu cầu `PENDING` trong lịch sử.
3. **Kiểm thử Luồng Admin Duyệt**: Admin bấm Duyệt ➔ Số nợ khách hàng giảm chính xác, trạng thái chuyển thành `APPROVED`, tạo `DebtTransaction`.
4. **Kiểm thử Luồng Admin Từ chối**: Admin từ chối kèm lý do ➔ Số nợ không đổi, trạng thái chuyển thành `REJECTED`, khách hàng đọc được lý do.
5. **Kiểm thử Thu tiền mặt tại quầy**: Admin nhập thu trực tiếp ➔ Nợ giảm ngay, log đầy đủ.
