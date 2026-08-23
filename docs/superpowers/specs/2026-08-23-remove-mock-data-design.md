# Thiết Kế Loại Bỏ Toàn Bộ Mock Data & Sử Dụng Dữ Liệu Thực Từ Database

- **Ngày thực hiện:** 2026-08-23
- **Chủ đề:** Xóa sạch mock data, default state giả lập (Alex, TechGlobal, Salad Bơ, Bitexco...) và kết nối 100% dữ liệu động từ Database Supabase / PostgreSQL.

---

## 1. Các Vị Trí Cần Loại Bỏ Mock Data & Chuẩn Hóa

### A. Trang Khách Hàng (`src/app/(customer)/customer/page.tsx`)
1. **Thông tin người dùng ban đầu:**
   - *Hiện tại:* `profileName = "Alex"`, `profilePhone = "0901234567"`, `profileCompany = "TechGlobal Solutions"`.
   - *Khắc phục:* Khởi tạo giá trị rỗng `""`, hiển thị Skeleton khi `isLoadingProfile = true`, chỉ hiển thị thông tin thực từ `getCurrentUserProfile()`.
2. **Hệ thống thông báo (Notifications):**
   - *Hiện tại:* Hardcoded mock: `[{ text: "Đơn hàng Salad Bơ...", time: "10 phút trước" }, ...]`.
   - *Khắc phục:* Tự động sinh thông báo động (Dynamic Notifications) dựa trên:
     - Trạng thái các đơn hàng thực tế từ `userOrders` (ví dụ: "Đơn hàng #TAS-xxx đang được chuẩn bị / đang giao").
     - Tình trạng công nợ thực tế (`currentDebt` / `debtLimit`).
     - Thông báo chào mừng mặc định nếu tài khoản mới chưa phát sinh đơn.
3. **Thực đơn món ăn hôm nay:**
   - *Hiện tại:* Nếu ngày hôm nay chưa có bản ghi `dailyMenuItem` thì danh sách bị trống.
   - *Khắc phục:* Đồng bộ nạp toàn bộ danh sách 20 món ăn thật từ DB vào thực đơn hôm nay và tuần này; cơ chế fallback lấy danh sách `Dish` active từ DB.

### B. Trang Hồ Sơ Khách Hàng (`src/app/(customer)/customer/profile/page.tsx`)
1. **Địa chỉ & Vị trí làm việc:**
   - *Hiện tại:* Hardcoded default: `"Tòa nhà Bitexco Financial Tower"`, `"Tầng 8, Phòng 802"`, `"Bàn 12 - Khu R&D"`.
   - *Khắc phục:* Thay bằng giá trị rỗng `""`, tải trực tiếp từ `userProfile.companyAddress` và thông tin công ty từ DB.
2. **Khẩu vị & Ghi chú nhà bếp:**
   - *Hiện tại:* Hardcoded default: `["Tôm/Hải sản", "Đậu nành"]`, `"Nước sốt để riêng, cơm bớt ngọt, không dùng mì chính (MSG)."`.
   - *Khắc phục:* Mặc định rỗng `[]` và `""`, tải chính xác từ bảng `UserPreference` trong Database.

### C. Đồng Bộ Thực Đơn Hôm Nay & Tuần Này Trong Database
- Xuất bản toàn bộ 20 món ăn thật vào bảng `dailyMenuItem` cho ngày hôm nay và các ngày trong tuần.

---

## 2. Kế Hoạch Xác Thực (Verification)
1. Kiểm tra không còn bất kỳ chuỗi mock nào ("Alex", "TechGlobal", "Salad Bơ", "Bitexco") trong source code.
2. Kiểm tra type check `tsc --noEmit` hoàn toàn không có lỗi.
3. Chạy script đồng bộ thực đơn thực tế và kiểm tra dữ liệu trả về từ Server Actions.
