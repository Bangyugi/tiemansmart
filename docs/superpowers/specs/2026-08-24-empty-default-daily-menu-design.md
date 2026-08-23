# Thiết Kế: Thực Đơn Mặc Định Cho Ngày Mới & Các Ngày Tiếp Theo Luôn Rỗng

## 1. Mục tiêu & Bối cảnh
Hiện tại trong hệ thống, thực đơn hàng ngày (Daily Menu) đang bị gán tự động hoặc được tạo sẵn hàng loạt món cho các ngày trong tuần (thông qua seed/sync scripts). Người dùng yêu cầu:
- Thực đơn cho ngày mới (hôm nay) và các ngày tiếp theo mặc định phải là **rỗng** (0 món).
- Quản trị viên (Admin) sẽ hoàn toàn chủ động:
  - Chọn ngày trên lịch làm việc.
  - Tự chọn thêm món ăn từ Thư viện món hoặc dùng nút **"AI gợi ý món"** để AI đề xuất nhanh.
  - Nhấn nút **"Lên menu & Xuất bản"** để lưu thực đơn chính thức cho ngày đó lên hệ thống.

---

## 2. Chi tiết Giải pháp Kỹ thuật

### A. Dọn dẹp & Chuẩn hóa Dữ liệu (Database & Seed Scripts)
1. **Dọn dẹp `DailyMenuItem` hiện có**:
   - Thực thi xóa toàn bộ các bản ghi `DailyMenuItem` từ ngày hôm nay trở đi (`date >= CURDATE()`) để đưa toàn bộ lịch tuần về trạng thái rỗng.
2. **Cập nhật `prisma/seed.ts`**:
   - Loại bỏ đoạn code tự động tạo `DailyMenuItem` cho ngày hôm nay khi chạy seed.
   - Seed script chỉ nạp: Cài đặt hệ thống, Công ty, Danh mục món, và Thư viện món ăn chuẩn (`Dish`).
3. **Cập nhật `scripts/sync-live-menu.ts`**:
   - Điều chỉnh hoặc loại bỏ việc tự động gán toàn bộ món vào thực đơn 7 ngày tới.

### B. Tinh chỉnh Giao diện & Luồng làm việc Admin (`/admin/menu-builder`)
1. **Trạng thái Mặc định & Trực quan**:
   - Mặc định khi chọn bất kỳ ngày nào chưa xuất bản, Canvas thực đơn ngày sẽ hiển thị thông báo rỗng thân thiện:
     * "Thực đơn [Thứ X, DD/MM] chưa có món nào. Bạn hãy bấm '+' từ Thư viện bên phải hoặc bấm 'AI gợi ý món'."
2. **Thao tác Thêm / Xóa / Tối ưu AI**:
   - Thêm từng món từ Thư viện vào ngày bằng icon `+`.
   - Xóa từng món bằng icon Thùng rác.
   - Nút "Xóa tất cả món ngày này" để xóa nhanh toàn bộ món đang có trên canvas.
   - Nút "AI gợi ý món" gợi ý thông minh 4 món từ thư viện vào ngày.
3. **Nút "Lên menu & Xuất bản"**:
   - Luôn hiển thị rõ ràng. Khi admin có món hoặc muốn xóa sạch ngày đó (0 món), bấm Xuất bản sẽ gọi `publishDailyMenuAction(date, dishIds)` đồng bộ chính xác dữ liệu vào database.

### C. Trải nghiệm Khách hàng (`/customer`)
- Khi ngày hôm nay chưa được Admin xuất bản món (0 món), giao diện khách hàng hiển thị thông báo đầu bếp đang chuẩn bị thực đơn, không phát sinh lỗi hoặc gián đoạn giao diện.

---

## 3. Kế hoạch Kiểm thử & Xác nhận
1. **Kiểm tra Database**: Xác nhận bảng `DailyMenuItem` cho các ngày hiện tại và tương lai đã được reset về 0 bản ghi.
2. **Kiểm tra Admin Menu Builder**:
   - Truy cập `/admin/menu-builder`.
   - Chọn các ngày từ Hôm nay đến 6 ngày tiếp theo: Tất cả đều hiển thị 0 món (rỗng).
   - Thêm 2-3 món từ thư viện vào một ngày -> Bấm "Lên menu & Xuất bản".
   - Chuyển sang ngày khác rồi quay lại ngày vừa xuất bản: Dữ liệu hiển thị đúng các món đã lưu.
   - Thử chức năng "Xóa tất cả món ngày này" và Xuất bản: Thực đơn được cập nhật về 0 món.
3. **Kiểm tra Customer Page**:
   - Mở `/customer`: Hiển thị đúng các món đã được Admin xuất bản của ngày hôm nay, hoặc thông báo chờ xuất bản nếu ngày đó rỗng.
