# Thiết Kế Tính Năng Admin Chủ Động Khóa Sổ Nhận Đơn (Manual Cutoff Control)

## 1. Mục tiêu & Bối cảnh
- **Vấn đề**: Hiện tại hệ thống tự động khóa sổ nhận đơn giao trưa theo mốc cố định 10:00 AM. Tuy nhiên, nhà bếp có thể quá tải sớm hơn (ví dụ 9:15 AM, 9:30 AM) hoặc Admin cần chốt số lượng suất ăn để kịp sơ chế & giao hàng.
- **Mục tiêu**: Cho phép Admin chủ động bấm **"Khóa sổ nhận đơn"** hoặc **"Mở lại nhận đơn"** cho ngày phục vụ đang chọn (mặc định hôm nay) tại các trang quản trị: **Điều phối xuất bếp (Order Dispatcher)** và **Xây dựng thực đơn (Menu Builder)**. Trạng thái này lập tức được đồng bộ xuống cơ sở dữ liệu và giao diện Khách hàng (Customer) để chặn đặt mới / chặn hủy đơn khi đã khóa sổ.

## 2. Kiến trúc & Cơ chế hoạt động

### 2.1. Quản lý trạng thái Khóa sổ (Cutoff Status)
Trạng thái khóa sổ của một ngày $D$ (định dạng `YYYY-MM-DD`) được xác định bởi:
1. **Kiểm tra Override từ Admin (SystemSetting / DailyMenuItem.isCutOff)**:
   - Bản ghi `SystemSetting` với `id: "cutoff_status_" + date` mang giá trị `"LOCKED"` hoặc `"OPEN"`.
   - Đồng thời, cập nhật `DailyMenuItem.isCutOff = true/false` cho toàn bộ món của ngày đó.
2. **Kiểm tra Giờ chốt tự động (nếu chưa có Override thủ công)**:
   - Nếu $D < \text{hôm nay}$: Mặc định **Đã khóa sổ (LOCKED)**.
   - Nếu $D > \text{hôm nay}$: Mặc định **Đang nhận đơn đặt trước (OPEN)**.
   - Nếu $D == \text{hôm nay}$:
     - Nếu Admin đã gạt khóa thủ công -> **LOCKED**.
     - Nếu Admin chưa gạt khóa: Nếu giờ hiện tại $\ge 10:00\text{ AM}$ -> **LOCKED**; Nếu $< 10:00\text{ AM}$ -> **OPEN**.

### 2.2. Các Server Actions mới & cập nhật (`src/app/actions/menu.ts`, `src/app/actions/orders.ts`)
1. `getDailyCutoffStatusAction(date: string)`:
   - Trả về `{ isLocked: boolean; isManual: boolean; lockedAt?: string; message: string }`.
2. `toggleDailyCutoffAction(date: string, lock: boolean)`:
   - Yêu cầu quyền ADMIN.
   - Cập nhật `DailyMenuItem.isCutOff` của ngày tương ứng thành `lock`.
   - Lưu/cập nhật `SystemSetting` key `cutoff_status_${date}` = `lock ? "LOCKED" : "OPEN"`.
   - Ghi nhật ký vào `AuditLog`.
   - Revalidate các path: `/admin/order-dispatcher`, `/admin/menu-builder`, `/customer`.
3. Cập nhật `isAfterCutoffTime(date: string)` trong `src/app/actions/orders.ts`:
   - Kiểm tra `isDateLocked(date)`: ngăn chặn tạo đơn hàng mới (`createOrderAction`) và hủy đơn hàng (`cancelOrderAction`) nếu ngày đó đang ở trạng thái LOCKED.

### 2.3. Cập nhật Store (`src/stores/useAdminStore.ts`, `src/stores/useCustomerStore.ts`)
1. **`useAdminStore`**:
   - Thêm state: `isDateCutoff: boolean`, `isLoadingCutoff: boolean`.
   - Thêm action: `fetchCutoffStatus(date: string)`, `toggleCutoff(date: string, lock: boolean)`.
2. **`useCustomerStore`**:
   - Thêm state: `isTodayCutoff: boolean`, `cutoffMessage: string`.
   - Thêm action: `fetchCutoffStatus()`.

### 2.4. Giao diện người dùng (UI Components)
1. **Trang Điều phối xuất bếp (`src/app/(admin)/admin/order-dispatcher/page.tsx`)**:
   - Header hiển thị Badge trạng thái:
     - 🟢 **Đang nhận đơn** + Nút bấm 🔒 **Khóa sổ nhận đơn** (với popup xác nhận)
     - 🔴 **Đã khóa sổ** (Khóa lúc 09:30) + Nút bấm 🔓 **Mở lại nhận đơn**
2. **Trang Xây dựng thực đơn (`src/app/(admin)/admin/menu-builder/page.tsx`)**:
   - Thanh công cụ ngày có nút trạng thái khóa/mở tương tự.
3. **Giao diện Khách hàng (`src/app/(customer)/customer/page.tsx` & subcomponents)**:
   - `CustomerTopAnnouncement.tsx`: Hiển thị rõ trạng thái: "Hệ thống đã khóa sổ nhận đơn hôm nay (Chủ động khóa bởi nhà bếp / Sau 10:00 AM)".
   - `CustomerCartDrawer.tsx` & `CustomerDishDetailModal.tsx`: Vô hiệu hóa nút Đặt món / Thêm vào giỏ khi hôm nay đã khóa sổ.
   - Nút Hủy đơn trong trang Đơn hàng bị vô hiệu hóa khi đơn thuộc ngày đã khóa sổ.

## 3. Kế hoạch Kiểm thử & Xác minh
1. **Server Actions Test**:
   - Gọi `toggleDailyCutoffAction(today, true)` -> Xác nhận DB cập nhật `DailyMenuItem.isCutOff = true` và `SystemSetting`.
   - Thử `createOrderAction` khi đã khóa -> Trả về lỗi từ chối rõ ràng.
   - Gọi `toggleDailyCutoffAction(today, false)` -> Trạng thái mở lại, cho phép đặt hàng bình thường.
2. **UI Test (Admin & Customer)**:
   - Admin bấm "Khóa sổ nhận đơn" -> Nút chuyển sang "Đã khóa sổ / Mở lại".
   - Khách hàng xem trang chủ thấy thanh thông báo chuyển sang "Đã khóa sổ" và nút "Đặt món" chuyển thành "Đã khóa sổ hôm nay".
