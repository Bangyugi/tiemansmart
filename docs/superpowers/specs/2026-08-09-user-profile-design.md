# Thiết Kế Giao Diện Trang Profile Người Dùng & Thẻ Công Nợ Smart (Bento Card Layout)

**Ngày tạo**: 09-08-2026  
**Dự án**: Tiệm Ăn Smart  
**Tác giả**: Antigravity AI  

---

## 1. Tổng Quan & Mục Tiêu

Trang **Profile Người Dùng (`/customer/profile`)** là trang quản lý tài khoản cá nhân dành cho Khách hàng (Nhân viên văn phòng đối tác). Trang được thiết kế theo phong cách **Bento Grid Layout**, áp dụng thiết kế hiện đại Glassmorphism, hiệu ứng chuyển động mượt mà (Framer Motion) và đồng nhất với Design System chủ đạo của Tiệm Ăn Smart (`#006948` primary green, `#9d4300` orange accent).

### Mục tiêu chính:
- **Hiển thị tổng quan cá nhân & doanh nghiệp**: Họ tên, avatar, email, số điện thoại, công ty đối tác, địa chỉ giao hàng tận bàn/tầng.
- **Thẻ Quản lý Công Nợ Smart (Smart Credit Dashboard)**: Trực quan hóa hạn mức nợ cá nhân, số nợ hiện tại, tiến trình sử dụng hạn mức, hỗ trợ thanh toán nhanh & xem lịch sử giao dịch.
- **Tùy chỉnh khẩu vị AI**: Cho phép chọn các Chip Tags về chế độ ăn (Low-Carb, Vegan, Keto, dị ứng...) để hệ thống AI gợi ý món ăn chuẩn xác.
- **Bảo mật & Cài đặt**: Đổi mật khẩu an toàn và đăng xuất tài khoản.

---

## 2. Kiến Trúc & Định Tuyến (Routing & Architecture)

- **Route Path**: `src/app/(customer)/customer/profile/page.tsx`
- **Layout**: Sử dụng chung layout khách hàng `src/app/(customer)/template.tsx` để có hiệu ứng chuyển trang `PageTransition`.
- **Server Actions**: `src/app/actions/profile.ts`
- **Phân quyền Access Control**: Kiểm tra người dùng đã đăng nhập chưa thông qua Supabase Auth + Middleware. Chuyển hướng về `/login` nếu chưa đăng nhập.

---

## 3. Chi Tiết Thành Phần Giao Diện (Bento Grid Components)

Màn hình được chia làm lưới 12 cột responsive:

### 3.1. Banner & Thẻ Tổng Quan Hero Profile (Card 1 - 12 Columns)
- **Gradient Background**: Tông màu `#006948` kết hợp lớp phủ mờ Glassmorphism (`backdrop-blur-md`).
- **Avatar Neon Glow**: Avatar hình tròn 96px có viền mạ sáng, nút camera thay đổi ảnh đại diện.
- **Badge thông tin**:
  - Trạng thái tài khoản: Badge xanh lá `Hoạt động` (`ACTIVE`).
  - Tên Doanh nghiệp: Icon tòa nhà + Tên công ty đối tác (VD: *FPT Software*).
  - Vai trò: Khách hàng thân thiết (`CUSTOMER`).

### 3.2. Thẻ Quản Lý Công Nợ Smart Credit (Card 2 - 6 Columns Desktop / 12 Columns Mobile)
- **Progress Bar Hạn Mức Nợ**:
  - Tính phần trăm: `(currentDebt / debtLimit) * 100%`.
  - Đổi màu động: Xanh lá (`<50%`), Cam tươi (`50-80%`), Đỏ cảnh báo (`>80%`).
- **Chỉ số công nợ**:
  - Nợ hiện tại (VND): Định dạng `formatPrice` (VD: `150.000 đ`).
  - Hạn mức nợ còn lại (VND).
- **Nút tương tác**:
  - Nút *"Thanh toán nợ ngay"*: Hiển thị Modal/Drawer với mã QR VietQR tự động điền số nợ & nội dung chuyển khoản.
  - Nút *"Lịch sử giao dịch"*: Xem nhanh danh sách biến động nợ từ các đơn hàng đã đặt.

### 3.3. Thẻ Thông Tin Cá Nhân & Vị Trí Giao Hàng (Card 3 - 6 Columns Desktop / 12 Columns Mobile)
- **Các trường dữ liệu (Inline Editable)**:
  - Họ và tên (`fullName`).
  - Số điện thoại (`phone` - bắt buộc chuẩn SĐT Việt Nam).
  - Email (Chỉ đọc `readOnly` vì gắn liền với Auth ID).
  - Vị trí/Số tầng/Bàn làm việc (Lưu vào ghi chú nhận hàng mặc định).
- **Nút hành động**: *"Lưu thông tin"* có hiệu ứng loading spinner mượt khi gửi request.

### 3.4. Thẻ Khẩu Vị & Ghi Chú Ăn Uống AI (Card 4 - 6 Columns Desktop / 12 Columns Mobile)
- **Chip Selector cho chế độ ăn**:
  - `Món Chay`, `Low-Carb`, `Giàu Đạm (Protein)`, `Keto`, `Ít Calo`.
- **Chip Selector cho ghi chú khẩu vị**:
  - `Không hành`, `Không cay`, `Dị ứng hải sản`, `Dị ứng đậu nành`, `Ít đường`.
- Lưu dữ liệu sở thích vào cột `preferences` của bảng User hoặc metadata để AI Engine gợi ý món ăn trên trang chủ.

### 3.5. Thẻ Bảo Mật & Đổi Mật Khẩu (Card 5 - 6 Columns Desktop / 12 Columns Mobile)
- Accordion / Form Đổi mật khẩu:
  - Mật khẩu hiện tại.
  - Mật khẩu mới (> 6 ký tự).
  - Xác nhận mật khẩu mới.
- Nút **Đăng xuất tài khoản** (`signOutAction`) với màu đỏ Tertiary nổi bật.

---

## 4. Luồng Dữ Liệu & Server Actions

### 4.1. `getUserProfile()`
- Fetch dữ liệu từ Prisma DB: `prisma.user.findUnique({ where: { id }, include: { company: true } })`.
- Trả về thông tin user đầy đủ + số dư công nợ.

### 4.2. `updateUserProfile(payload)`
- Validate dữ liệu đầu vào (Họ tên không trống, SĐT đúng 10 số).
- Cập nhật Prisma DB: `fullName`, `phone`.
- Đổi thông tin tên hiển thị trong Supabase User Metadata.

### 4.3. `changePassword(currentPassword, newPassword)`
- Gọi Supabase Auth `supabase.auth.updateUser({ password: newPassword })`.

---

## 5. Kế Hoạch Đảm Bảo Chất Lượng & Kiểm Thử (Verification Plan)

1. **Giao diện**:
   - Kiểm tra hiển thị responsive ở Mobile (375px), Tablet (768px) và Desktop (1280px).
   - Kiểm tra hiệu ứng Hover bento card, progress bar nợ, chip tags.
2. **Chức năng**:
   - Thay đổi thông tin cá nhân và kiểm tra dữ liệu trong Prisma DB.
   - Thử nghiệm thanh toán công nợ và xem hạn mức nợ thay đổi chính xác.
   - Thử nghiệm đổi mật khẩu và đăng xuất.
