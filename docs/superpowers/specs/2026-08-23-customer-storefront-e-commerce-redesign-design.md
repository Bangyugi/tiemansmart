# Thiết Kế Bố Cục Trang Khách Hàng (Customer Page) Phong Cách E-Commerce Ẩm Thực

- **Ngày tạo:** 2026-08-23
- **Chủ đề:** Tái cấu trúc giao diện trang Khách hàng (`/customer`) từ giao diện Dashboard có Sidebar sang Storefront E-Commerce ẩm thực hiện đại
- **Trạng thái:** Đã thống nhất thiết kế (Approved by User)

---

## 1. Mục Tiêu & Bối Cảnh

### 1.1. Vấn đề hiện tại
- Trang Khách hàng (`/customer`) trước đây được tổ chức theo bố cục **Dashboard quản trị** với Sidebar cố định bên trái, chiếm dụng nhiều diện tích và tạo cảm giác như một công cụ văn phòng nội bộ thay vì trải nghiệm mua sắm ẩm thực hấp dẫn, ngon miệng.

### 1.2. Mục tiêu tái thiết kế
- Chuyển đổi toàn diện bố cục sang **Storefront E-Commerce Ẩm thực Hiện đại** (chuẩn phong cách các thương hiệu F&B cao cấp như Bếp Hoa, Highlands, Baemin/ShopeeFood Storefront).
- Tối ưu không gian hiển thị món ăn, hình ảnh sắc nét, kích thích vị giác và thao tác chọn món nhanh chóng.
- Bảo toàn 100% các tính năng nghiệp vụ cốt lõi:
  1. Đặt món ăn theo thực đơn ngày với đồng hồ đếm ngược giờ chốt trưa (10:00 AM).
  2. Quản lý hạn mức & công nợ doanh nghiệp (Corporate Allowance & Debt).
  3. Lên kế hoạch đặt cơm theo tuần (Weekly Pre-ordering Plans).
  4. Quản lý lịch sử đơn hàng & hủy đơn linh hoạt trước giờ cut-off.
  5. Trợ lý AI gợi ý món ăn cá nhân hóa và Chatbot tư vấn dinh dưỡng thông minh.
  6. Thanh toán linh hoạt qua Ghi nợ tài khoản công ty hoặc Quét mã VietQR động.

---

## 2. Kiến Trúc Giao Diện & Cấu Trúc Component

Hệ thống giao diện được module hóa thành các component chuyên biệt đặt tại `src/components/customer/`:

```
src/
├── app/
│   └── (customer)/
│       └── customer/
│           └── page.tsx                         # Trang chính tổng hợp Storefront
└── components/
    └── customer/
        ├── CustomerTopAnnouncement.tsx          # Thanh thông báo cut-off giờ chốt đơn ghim đầu trang
        ├── CustomerHeaderBepHoa.tsx             # Header ẩm thực: Logo, Location, Search, Hotline, Cart, User Menu
        ├── CustomerMegaNavbar.tsx               # Thanh điều hướng danh mục món ăn & Live Search Suggestions
        ├── CustomerHeroBannerSlider.tsx         # Carousel Banner trượt giới thiệu combo & ưu đãi
        ├── CustomerCategoryFoodSections.tsx     # Lưới hiển thị món ăn phân theo từng danh mục
        ├── CustomerDishCard.tsx                 # Thẻ món ăn chuẩn e-commerce (ảnh lớn, calo, giá, nút thêm món)
        ├── CustomerDishDetailModal.tsx          # Modal xem chi tiết dinh dưỡng & nguyên liệu món ăn
        ├── CustomerCartDrawer.tsx               # Slide-over Drawer giỏ hàng bên phải kèm tùy chọn thanh toán
        ├── CustomerManagementViews.tsx          # Drawer quản trị cá nhân: Đơn hàng, Ví công nợ, Kế hoạch tuần
        ├── AIRecommendationBanner.tsx           # Banner gợi ý món ăn thông minh cá nhân hóa từ AI
        └── FloatingChatbot.tsx                  # Trợ lý AI Chatbot nổi hỗ trợ tư vấn & chọn món
```

---

## 3. Chi Tiết Từng Khối Giao Diện (Detailed UI Components)

### 3.1. `CustomerTopAnnouncement.tsx`
- **Vị trí:** Ghim trên cùng của trang (Top bar).
- **Nội dung:** Thông báo giờ chốt đơn cơm trưa (`10:00 AM`), đồng hồ đếm ngược thời gian thực dạng `HH:MM:SS`.
- **Trạng thái:**
  - *Trước 10:00 AM:* Nền cam/đỏ nhẹ, đếm ngược thời gian còn lại để đặt món.
  - *Sau 10:00 AM:* Nền xám/đỏ cảnh báo "Hệ thống đã khóa sổ đặt cơm trưa hôm nay".

### 3.2. `CustomerHeaderBepHoa.tsx`
- **Logo & Thương hiệu:** Logo Tiệm Ăn Smart kèm phụ đề "Bếp Cơm Doanh Nghiệp Thông Minh".
- **Bộ chọn vị trí (Location Selector):** Dropdown hiển thị địa chỉ tòa nhà / văn phòng đối tác (VD: *Trụ sở Hà Nội - Cầu Giấy*).
- **Hotline Tiệm:** Nút liên hệ nhanh CSKH (`088.815.1618`) với icon điện thoại.
- **Widget Giỏ hàng (Cart Button):**
  - Hiển thị tổng số lượng món (`X món`) và tổng tiền (`Y đ`).
  - Có hiệu ứng nảy (bounce animation) khi người dùng thêm món ăn mới.
- **Menu Tài khoản (User Dropdown Menu):**
  - Tên nhân viên, Avatar, và số dư nợ hiện tại.
  - Menu truy cập nhanh các tính năng:
    - 📋 *Đơn cơm của tôi* -> Mở Management Drawer tab Orders.
    - 💳 *Ví & Hạn mức* -> Mở Management Drawer tab Wallet.
    - 📅 *Đặt trước thực đơn tuần* -> Mở Management Drawer tab Weekly Plans.
    - 🚪 *Đăng xuất* -> Thực hiện đăng xuất an toàn.

### 3.3. `CustomerMegaNavbar.tsx`
- **Danh mục món ăn:** Danh sách danh mục cuộn ngang (Sticky on scroll):
  - 🔥 Tất cả thực đơn
  - 🍱 Combo ăn trưa
  - 🥗 Món Việt Bếp Hoa
  - 🥑 Healthy & Ăn kiêng
  - 🥤 Đồ uống & Tráng miệng
- **Live Search Bar:** Ô tìm kiếm tức thì theo tên món / mô tả, có popup gợi ý món ăn khi gõ.

### 3.4. `CustomerHeroBannerSlider.tsx`
- **Carousel Banner:** Slider ảnh ẩm thực độ phân giải cao, tự động chuyển đổi slide với hiệu ứng làm mờ nền (blur reflection).
- Giới thiệu các chương trình ưu đãi, combo đặc sắc của nhà bếp.

### 3.5. `CustomerCategoryFoodSections.tsx` & `CustomerDishCard.tsx`
- **Phân nhóm theo danh mục:** Món ăn được nhóm rõ ràng theo từng phân loại (hoặc hiển thị toàn bộ theo bộ lọc).
- **Thẻ món ăn (`CustomerDishCard`):**
  - Tỷ lệ khung hình ảnh chuẩn 4:3 hoặc 16:9 với lớp phủ bóng đổ nhẹ.
  - Badge nhãn: `Best Seller`, `Ít calo`, `Hết suất`.
  - Tên món rõ ràng, mô tả thành phần món, số calo (kcal).
  - Giá tiền hiển thị to rõ (định dạng `35.000đ`).
  - Nút thêm món thông minh: Nút `+ Thêm` hoặc bộ tăng giảm số lượng `[-] [x] [+]` khi món đã có trong giỏ hàng.
  - Bấm vào thẻ để mở Modal xem chi tiết món ăn (`CustomerDishDetailModal`).

### 3.6. `CustomerCartDrawer.tsx` (Slide-over Cart)
- **Vị trí:** Ngăn kéo trượt từ mép phải màn hình với backdrop mờ nền.
- **Chi tiết giỏ hàng:** Danh sách món đã chọn (ảnh, tên, giá, số lượng, nút xóa).
- **Ghi chú đơn hàng:** Ô nhập text ghi chú cho bếp.
- **Kiểm soát hạn mức nợ:**
  - Hiển thị Dư nợ hiện tại và Hạn mức tối đa của nhân viên.
  - Cảnh báo trực quan nếu đơn hàng làm vượt quá hạn mức nợ cho phép.
- **Phương thức thanh toán:**
  1. *Đặt nợ công ty (Corporate Allowance):* Tự động cộng dồn vào công nợ tháng.
  2. *Quét mã VietQR:* Hiển thị mã QR ngân hàng động điền sẵn số tiền và nội dung chuyển khoản.

### 3.7. `CustomerManagementViews.tsx` (Slide-over Management Drawer)
- Ngăn kéo quản trị trượt từ mép phải khi người dùng bấm vào các mục trong Menu User:
  - **Đơn cơm của tôi (Orders Tab):** Xem danh sách đơn hàng trong ngày và lịch sử, trạng thái đơn (`Đang nấu`, `Đang giao`, `Đã nhận`), hỗ trợ hủy đơn trước 10:00 AM kèm hoàn nợ tự động.
  - **Ví & Hạn mức (Wallet Tab):** Thẻ thông tin hạn mức tín dụng, lịch sử giao dịch tiêu dùng, nút thanh toán công nợ qua VietQR.
  - **Kế hoạch đặt cơm tuần (Weekly Plans Tab):** Thực đơn các ngày trong tuần (Thứ 2 - Thứ 6), hỗ trợ đặt trước từng ngày.

### 3.8. `FloatingChatbot.tsx` & `AIRecommendationBanner.tsx`
- Giữ nguyên tính năng trợ lý AI thông minh, tư vấn món theo calo/sở thích và gợi ý món cá nhân hóa.

---

## 4. Luồng Dữ Liệu & Server Actions

1. Khi tải trang `/customer`:
   - `getCurrentUserProfile()`: Lấy thông tin tài khoản, hạn mức & dư nợ hiện tại.
   - `getDishesAction()`: Lấy danh sách món ăn trong ngày.
   - `getPersonalizedRecommendationsAction()`: Lấy danh sách món gợi ý từ AI.
   - `getCustomerOrdersAction()`: Lấy danh sách đơn hàng của người dùng.
   - `getCustomerDebtDetailsAction()`: Lấy chi tiết lịch sử giao dịch và nợ.
   - `getWeeklyMenuPlansAction()`: Lấy kế hoạch thực đơn theo tuần.
2. Thao tác người dùng:
   - Thêm/bớt món: Cập nhật state `cart`, kích hoạt hiệu ứng nảy giỏ hàng.
   - Lọc/Tìm kiếm: Lọc danh sách món tức thì ở client.
   - Đặt hàng: Gọi `createOrderAction()`, reset giỏ hàng, cập nhật nợ mới và làm mới danh sách đơn.
   - Hủy đơn: Gọi `cancelOrderAction()`, hoàn lại công nợ.
   - Đặt trước theo tuần: Gọi `createOrderAction()` cho ngày tương ứng trong kế hoạch tuần.
   - Thanh toán nợ: Gọi `submitDebtPaymentAction()` để ghi nhận giao dịch nợ.

---

## 5. Kế Hoạch Xác Minh & Kiểm Thử

1. **Giao diện & Trải nghiệm (UI/UX):**
   - Đảm bảo không còn thanh Sidebar cố định dạng Dashboard.
   - Header, Banner Slider, Category Navbar, Food Grid, Cart Drawer hiển thị mượt mà trên Desktop, Tablet và Mobile.
2. **Luồng nghiệp vụ Đặt món & Giỏ hàng:**
   - Thao tác thêm món, tăng giảm số lượng, mở Drawer giỏ hàng và đặt đơn thành công.
   - Kiểm tra hiển thị VietQR khi chọn thanh toán chuyển khoản.
3. **Luồng Quản trị Cá nhân:**
   - Mở Đơn hàng, Ví nợ, Kế hoạch tuần từ Menu Header hoạt động chính xác.
   - Thử nghiệm tính năng hủy đơn trước giờ chốt đơn.
4. **Kiểm tra mã nguồn & Build:**
   - Chạy TypeScript type-check và Next.js build để đảm bảo 0 lỗi biên dịch.
