# Thiết Kế Bố Cục Landing Page Trang Khách Hàng (Customer Page Redesign)

- **Ngày tạo:** 2026-08-23
- **Chủ đề:** Tái cấu trúc trang Khách hàng (`/customer`) từ giao diện Dashboard Admin sang Landing Page F&B chuẩn Food Delivery hiện đại.
- **Trạng thái:** Đã phê duyệt qua Brainstorming (Approved)

---

## 1. Mục Tiêu & Bối Cảnh
Trang Khách hàng (`/customer`) hiện tại của Tiệm Ăn Smart còn sử dụng Sidebar cố định bên trái phong cách web dashboard / quản trị viên. Mục tiêu là tái cấu trúc toàn diện bố cục thành **Landing Page F&B hiện đại, giàu tính thẩm mỹ và lôi cuốn người dùng** như các ứng dụng đặt món cao cấp (GrabFood, ShopeeFood, Chowbus, Bếp Hoa), đồng thời giữ nguyên 100% logic và các tính năng nghiệp vụ đã xây dựng:
- Đặt món theo thực đơn ngày và đếm ngược giờ chốt đơn (10:00 AM cut-off).
- Danh mục món ăn phân loại trực quan (Món chính, Món chay, Canh & Rau, Đồ uống, Healthy).
- Giỏ hàng trượt mượt mà (Slide-over Cart Drawer) kèm thanh đo hạn mức công nợ trực quan (Debt Limit Meter).
- Phân hệ quản lý tiện lợi dạng Slide-over View / Modal: `Đơn cơm của tôi`, `Hạn mức & Công nợ`, `Kế hoạch tuần`.
- Trợ lý dinh dưỡng AI (Floating Assistant Chatbot) tư vấn thực đơn và phân tích calo.

---

## 2. Kiến Trúc Giao Diện & Bố Cục (Layout Architecture)

### 2.1. Top Announcement & Countdown Bar (`CustomerTopAnnouncement.tsx`)
- Thanh thông báo ghim mỏng đầu trang với màu sắc thương hiệu ấm áp.
- Hiển thị thời gian chốt đơn cơm trưa (10:00 AM) và đồng hồ đếm ngược real-time.
- Trạng thái đếm ngược: 🟢 Đang mở đặt $\rightarrow$ 🟡 Sắp hết giờ (<30p) $\rightarrow$ 🔴 Đã khóa đơn.

### 2.2. Top Navigation Bar Toàn Diện (`CustomerHeaderBepHoa.tsx`)
- **Logo & Thương hiệu:** Logo Tiệm Ăn Smart với phong cách ẩm thực cao cấp.
- **Chọn địa điểm:** Dropdown chọn văn phòng / chi nhánh giao cơm.
- **Hotline & Trợ giúp:** Hotline gọi nhanh cho bếp.
- **Action Hub:**
  - Nút Giỏ hàng nổi bật kèm số lượng món và tổng tiền, hiệu ứng nảy particle khi thêm món.
  - Chuông thông báo trạng thái đơn hàng và công nợ.
  - Popover hồ sơ người dùng: Avatar, Tên nhân viên, Công ty, Lối tắt đến Lịch sử đơn hàng, Công nợ, Đổi mật khẩu và Đăng xuất.

### 2.3. Mega Navbar & Category Pills (`CustomerMegaNavbar.tsx`)
- Thanh danh mục dính (Sticky) khi cuộn trang, giúp người dùng lọc món ăn tức thì mà không cần cuộn ngược lên đầu.
- Ô tìm kiếm món ăn thông minh (Live-Search) kèm dropdown gợi ý tự động.
- Nút Mega Menu mở bảng phân loại món ăn nhiều tầng.

### 2.4. Hero Banner Showcase (`CustomerHeroBannerSlider.tsx`)
- Carousel ảnh món ăn nổi bật chuyển slide mượt mà, hiệu ứng gradient & blur reflection.
- Khẩu hiệu kích thích vị giác và giới thiệu combo ưu đãi trưa doanh nghiệp.

### 2.5. Lưới Món Ăn Phong Cách F&B (`CustomerCategoryFoodSections.tsx`, `CustomerDishCard.tsx`, `CustomerDishDetailModal.tsx`)
- Phân chia danh sách món ăn theo từng danh mục món chính, món chay, canh, đồ uống.
- Thẻ món ăn (Dish Card):
  - Ảnh món sắc nét với badge calo, chay, món bán chạy.
  - Tên món, mô tả hấp dẫn, giá tiền VNĐ chuẩn định dạng.
  - Nút thêm nhanh hoặc bộ tăng giảm số lượng `[-] [Số lượng] [+]`.
  - Hiệu ứng hạt bay (Flying particle animation) khi thêm món.
- Modal Chi tiết món ăn: Phân tích thành phần dinh dưỡng, nguyên liệu và calo chi tiết khi bấm vào món.

### 2.6. Giỏ Hàng Trượt Slide-over & Thanh Toán (`CustomerCartDrawer.tsx`)
- Slide-over Drawer mở từ mép phải màn hình.
- Quản lý danh sách món, số lượng, ghi chú từng món cho đầu bếp.
- **Debt Limit Meter:** Hiển thị trực quan hạn mức công nợ được cấp, nợ hiện tại, tổng tiền đơn và số dư khả dụng còn lại.
- Hình thức thanh toán: Ghi nợ công ty hoặc Quét mã VietQR chuyển khoản trực tiếp.
- Xử lý đặt hàng qua Server Action `createOrderAction`.

### 2.7. Các Phân Hệ Quản Lý (Sub-views / Drawer) (`CustomerManagementViews.tsx`)
- **Đơn cơm của tôi:** Xem lịch sử đơn, trạng thái đơn theo thời gian thực, nút hủy đơn an toàn trước giờ chốt qua `cancelOrderAction`.
- **Hạn mức & Công nợ:** Sao kê chi tiết từng giao dịch (`getCustomerDebtDetailsAction`), biểu đồ hạn mức và modal nộp tiền thanh toán công nợ.
- **Kế hoạch đặt cơm tuần:** Lịch biểu Thứ 2 - Thứ 6 cho phép đặt trước suất ăn tương lai (`WeeklyDayPlanDto`).

### 2.8. Trợ Lý Dinh Dưỡng AI (`FloatingChatbot.tsx`)
- Nút bong bóng AI tinh tế góc phải màn hình.
- Tư vấn thực đơn eat clean, kiểm soát calo và tự động gợi ý thêm món vào giỏ hàng.

### 2.9. Footer Thương Hiệu F&B
- Giới thiệu quy chuẩn an toàn thực phẩm, thời gian đóng/mở đơn, quy định giao nhận và liên hệ hỗ trợ.

---

## 3. Luồng Dữ Liệu & Server Actions (Data Flow)
1. Khởi tạo trang `/customer`:
   - Fetch đồng thời `getCurrentUserProfile`, `getDailyMenuAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction`.
2. Tương tác người dùng:
   - Thêm món $\rightarrow$ Cập nhật state giỏ hàng + trigger animation giỏ hàng.
   - Mở Đơn hàng / Ví / Kế hoạch tuần $\rightarrow$ Mở `CustomerManagementViews` tương ứng.
   - Đặt hàng $\rightarrow$ Gọi `createOrderAction`, re-fetch công nợ và đơn hàng mới nhất, xóa giỏ hàng và hiển thị toast.
   - Hủy đơn $\rightarrow$ Gọi `cancelOrderAction`, hoàn lại công nợ và cập nhật trạng thái đơn hàng.

---

## 4. Kế Hoạch Xác Minh (Verification Plan)
1. **Kiểm tra Giao diện (Visual & Responsive):**
   - Loại bỏ hoàn toàn Sidebar Dashboard cũ, hiển thị Full-width Landing Page cao cấp.
   - Top Header, Banner Slider, Category Navbar, Dish Cards và Footer hiển thị đẹp mắt và responsive trên Mobile, Tablet, Desktop.
2. **Kiểm tra Chức năng Đặt Món:**
   - Thêm/bớt số lượng món, mở Cart Drawer, kiểm tra tính toán tiền và hạn mức nợ.
   - Đặt đơn hàng thành công và hiển thị trong danh sách Đơn của tôi.
3. **Kiểm tra Phân hệ Quản lý & AI:**
   - Mở và tương tác với view Đơn cơm của tôi, Hạn mức & Công nợ, Kế hoạch tuần.
   - Kiểm tra tương tác với Trợ lý AI Floating Chatbot.
4. **Kiểm tra TypeScript & Next.js Build:**
   - Chạy build/typecheck để đảm bảo không phát sinh bất kỳ lỗi cú pháp hoặc hydration mismatch nào.
