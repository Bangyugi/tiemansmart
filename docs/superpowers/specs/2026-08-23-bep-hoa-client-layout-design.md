# Thiết Kế Bố Cục Trang Khách Hàng (Customer Page) Phong Cách Bếp Hoa

- **Ngày tạo:** 2026-08-23
- **Chủ đề:** Tái cấu trúc giao diện trang Khách hàng (`/customer`) theo phong cách E-commerce ẩm thực Bếp Hoa (`bephoa.vn`)
- **Trạng thái:** Đã phê duyệt (Approved)

---

## 1. Mục Tiêu & Bối Cảnh
Tái thiết kế giao diện trang Khách hàng (`/customer`) của Tiệm Ăn Smart từ giao diện Dashboard có Sidebar cố định sang giao diện E-commerce ẩm thực hiện đại, giàu tính thẩm mỹ và trực quan theo chuẩn mẫu Bếp Hoa (`bephoa.vn`), đồng thời bảo toàn 100% các tính năng nghiệp vụ cốt lõi:
- Đặt món ăn theo thực đơn ngày và đếm ngược giờ chốt đơn (10:00 AM).
- Quản lý hạn mức & công nợ doanh nghiệp (Corporate Allowance & Debt).
- Lên kế hoạch đặt cơm theo tuần (Weekly Pre-ordering Plans).
- Theo dõi lịch sử đơn hàng & hủy đơn linh hoạt trước giờ cut-off.
- Trợ lý AI gợi ý món ăn cá nhân hóa và Chatbot thông minh.
- Thanh toán linh hoạt qua Quét mã VietQR động và Trừ vào công nợ tháng.

---

## 2. Kiến Trúc & Cấu Trúc Component

Hệ thống được chia thành các component chuyên biệt đặt tại `src/components/customer/`:

### 2.1. `CustomerTopAnnouncement.tsx`
- Banner thông báo chạy chữ hoặc thanh ghim đầu trang.
- Hiển thị thông báo cut-off giờ trưa (10:00 AM) + đồng hồ đếm ngược.
- Nút tắt/đóng banner có lưu trạng thái trong session.

### 2.2. `CustomerHeaderBepHoa.tsx`
- **Logo:** Biểu tượng Tiệm Ăn Smart với phong cách ẩm thực cao cấp.
- **Location Selector:** Dropdown chọn chi nhánh / tòa nhà / văn phòng đối tác.
- **Hotline Tiệm:** Hotline bấm gọi ngay (`088.815.1618`) với icon điện thoại.
- **Cart Widget:** Hiển thị số lượng món (`X món`) và tổng tiền (`Y đ`) cập nhật thời gian thực, có hiệu ứng nảy particle khi thêm món.
- **Quick Profile & Notifications:** Chuông thông báo và Avatar người dùng với Popover truy cập nhanh các tính năng: Đơn hàng của tôi, Hạn mức & Công nợ, Kế hoạch tuần, Cài đặt cá nhân, Đăng xuất.

### 2.3. `CustomerMegaNavbar.tsx`
- **Nút "Danh mục":** Mở Mega Menu đa tầng hiển thị toàn bộ phân loại món ăn (Món chính, Món phụ, Món chay, Đồ uống, Tráng miệng, Healthy,...).
- **Quick Links:** Thanh tag danh mục cuộn ngang (`Ưu đãi hôm nay`, `Combo ăn trưa`, `Món Việt`, `Healthy & Ăn kiêng`, `Đồ uống & Tráng miệng`).
- **Live Search Bar:** Ô tìm kiếm món ăn tích hợp gợi ý món ăn tức thì (auto-complete suggestions).

### 2.4. `CustomerHeroBannerSlider.tsx`
- Carousel banner quảng cáo tự động chuyển slide mượt mà.
- Hiệu ứng đổ bóng làm mờ nền phía sau banner (`background-blur reflection`) giống chuẩn Bếp Hoa.
- Banner giới thiệu combo trưa nổi bật, ưu đãi cho khối doanh nghiệp.

### 2.5. `CustomerCategoryFoodSections.tsx`
- Hiển thị danh sách món ăn phân theo từng danh mục dạng lưới (Grid 2 - 4 cột responsive).
- **Card món ăn (`food-card vertical`):**
  - Ảnh món ăn sắc nét với Watermark Frame & Badge giảm giá / Bán chạy.
  - Tên món ăn, mô tả ngắn, lượng calo.
  - Giá gốc (gạch ngang) và giá ưu đãi thực tế.
  - Nút thêm vào giỏ hàng nhanh hoặc bộ tăng giảm số lượng.
  - Nút xem chi tiết món ăn trong modal dinh dưỡng.

### 2.6. `CustomerCartDrawer.tsx` & `CustomerCheckoutModal.tsx`
- Slide-over Drawer giỏ hàng bên phải, hiển thị danh sách món đã chọn.
- Ghi chú đơn hàng cho từng món hoặc cả đơn.
- Lựa chọn hình thức thanh toán:
  1. *Ghi nợ tài khoản công ty* (nếu còn hạn mức).
  2. *Quét mã VietQR chuyển khoản* (hiển thị mã QR động có sẵn nội dung và số tiền).

### 2.7. `CustomerManagementViews.tsx` (Drawer / Tabs)
- **Đơn cơm của tôi (My Orders):** Quản lý đơn đang giao, đã hoàn thành, hủy đơn trước giờ cut-off.
- **Hạn mức & Công nợ (Corporate Wallet):** Thống kê hạn mức, dư nợ hiện tại, lịch sử tiêu dùng, nút thanh toán công nợ.
- **Kế hoạch đặt cơm tuần (Weekly Meal Plans):** Lên thực đơn trước cho từng ngày trong tuần.

### 2.8. `FloatingChatbot.tsx` & `AIRecommendationBanner.tsx`
- Giữ nguyên và tích hợp hài hòa vào bố cục mới để hỗ trợ nhân viên tư vấn món ăn thông minh.

---

## 3. Luồng Dữ Liệu & Tương Tác (Data Flow)
1. Khách hàng truy cập `/customer`, hệ thống tự động fetch:
   - Hồ sơ người dùng (`getCurrentUserProfile`).
   - Danh sách món ăn trong ngày (`getDishesAction` / `getDailyMenuAction`).
   - Gợi ý món ăn AI (`getPersonalizedRecommendationsAction`).
   - Đơn hàng gần nhất và số dư công nợ (`getCustomerOrdersAction`, `getCustomerDebtDetailsAction`).
2. Khi người dùng thao tác:
   - Thêm món: Cập nhật state giỏ hàng + trigger animation nảy icon giỏ hàng + bay particle.
   - Lọc danh mục / Tìm kiếm: Cập nhật tức thì danh sách hiển thị không tải lại trang.
   - Mở Đơn hàng / Ví công nợ / Kế hoạch tuần: Mở Slide-over View mượt mà.
   - Đặt hàng: Gọi Server Action `createOrderAction`, cập nhật giỏ hàng và làm mới danh sách đơn hàng.

---

## 4. Kế Hoạch Kiểm Thử & Xác Minh
1. **Kiểm tra hiển thị giao diện:**
   - Responsive hoàn hảo trên cả Desktop (Màn hình lớn), Tablet và Mobile.
   - Header, Banner Slider, Mega Menu, Lưới món ăn hoạt động trơn tru.
2. **Kiểm tra tính năng đặt món & giỏ hàng:**
   - Thêm/bớt số lượng, tính tổng tiền, mở drawer giỏ hàng.
   - Đặt hàng thành công bằng cả 2 phương thức: Ghi nợ công ty và VietQR.
3. **Kiểm tra các tính năng quản trị cá nhân:**
   - Xem và hủy đơn hàng trước giờ chốt đơn.
   - Xem sao kê công nợ và hạn mức.
   - Đặt trước theo kế hoạch tuần.
   - Tương tác với Chatbot AI.
4. **Kiểm tra Build & Type Check:**
   - Chạy `npm run build` hoặc type check để đảm bảo không có lỗi TypeScript / JSX.
