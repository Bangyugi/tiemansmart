# Đặc Tả Thiết Kế: Tái Cấu Trúc Giao Diện Trang Khách Hàng Chuẩn Phong Cách Tiệm Ăn Ẩm Thực

- **Ngày tạo:** 2026-08-29
- **Chủ đề:** Tái cấu trúc trang Khách hàng (`/customer`) thành website tiệm ăn/đặt món ẩm thực chuyên nghiệp, giữ nguyên bảng màu thương hiệu xanh ngọc lục bảo (`#006948`).
- **Trạng thái:** Đã thống nhất thiết kế (Approved by User)

---

## 1. Mục Tiêu & Bối Cảnh

### 1.1. Bối Cảnh
Trang Khách hàng (`/customer`) trước đây mang phong cách Dashboard quản trị (bố cục hộp thẻ bento, thẻ chào mừng doanh nghiệp, thanh nợ và đếm ngược chiếm nửa đầu màn hình), tạo cảm giác như một cổng thông tin SaaS hơn là một **tiệm ăn trực tuyến hấp dẫn, ngon mắt và tiện lợi**.

### 1.2. Mục Tiêu Thiết Kế
1. **Trải nghiệm ẩm thực thị giác lôi cuốn:** Đưa món ăn, hình ảnh ẩm thực chất lượng cao, các combo cơm trưa hấp dẫn và ưu đãi lên làm trung tâm của trang.
2. **Giữ nguyên nhận diện màu sắc thương hiệu:** Sử dụng màu xanh ngọc lục bảo (`#006948` - Primary Green) làm màu chủ đạo, kết hợp sắc cam hổ phách ấm áp cho các điểm nhấn ẩm thực và huy hiệu giảm giá.
3. **Bố cục Tab Navigation trực quan trên Header:** Giữ 4 tab nghiệp vụ chính:
   - 🍽️ **Thực đơn hôm nay:** Trưng bày món ăn, banner quảng bá, danh mục cuộn và lưới món ăn phong phú.
   - 📦 **Đơn cơm của tôi:** Lịch sử đơn hàng, theo dõi trạng thái, hủy đơn trước 10:00 sáng.
   - 💳 **Hạn mức & Ví nợ:** Hạn mức tuần, dư nợ hiện tại, sao kê giao dịch, quét mã VietQR gạch nợ.
   - 📅 **Kế hoạch tuần:** Lên thực đơn và đặt trước suất ăn từ Thứ 2 đến Thứ 6.
4. **Giỏ hàng trượt (Cart Drawer) tiện lợi:** Xem lại món đã chọn, ghi chú cho nhà bếp, chọn hình thức thanh toán (Ghi nợ tài khoản công ty / Quét VietQR) mà không làm gián đoạn việc lướt xem thực đơn.
5. **Thao tác nhanh trên thẻ món ăn:** Hỗ trợ nút tăng/giảm số lượng `[-] [x] [+]` trực tiếp trên card món ăn, xem chi tiết calo và thành phần dinh dưỡng trong modal.
6. **Bảo toàn 100% logic nghiệp vụ:** Đếm ngược chốt đơn lúc 10:00 AM, kiểm soát hạn mức nợ tuần, tự động đồng bộ ngầm và hỗ trợ Trợ lý AI ẩm thực.

---

## 2. Kiến Trúc & Cấu Trúc Component

### 2.1. Cấu Trúc Phân Tầng Component (`src/components/customer/`)

```mermaid
graph TD
    Page["src/app/(customer)/customer/page.tsx"]
    
    Announcement["CustomerTopAnnouncement\n(Cutoff countdown & Hotline)"]
    Header["CustomerHeader\n(Logo #006948, Location, Search, Cart Button, Avatar, Tabs Nav)"]
    
    Tab1["TAB 1: THỰC ĐƠN HÔM NAY"]
    Tab2["TAB 2: ĐƠN CƠM CỦA TÔI"]
    Tab3["TAB 3: HẠN MỨC & VÍ NỢ"]
    Tab4["TAB 4: KẾ HOẠCH TUẦN"]
    
    HeroSlider["CustomerHeroBannerSlider\n(Auto-slide, high-res food banners)"]
    CategorySections["CustomerCategoryFoodSections\n(Sticky category bar & Grouped food grids)"]
    DishCard["CustomerDishCard\n(Badges, Calories, Direct +/- quantity)"]
    DishDetail["CustomerDishDetailModal\n(Nutrition, ingredients, notes)"]
    
    CartDrawer["CustomerCartDrawer\n(Slide-over, note, Debt/VietQR checkout)"]
    ManagementViews["CustomerManagementViews\n(Reusable sub-views for Orders, Wallet, Plans)"]
    AIChat["FloatingChatbot\n(AI Assistant for menu recommendations)"]

    Page --> Announcement
    Page --> Header
    Page --> CartDrawer
    Page --> DishDetail
    Page --> AIChat
    
    Page --> Tab1
    Page --> Tab2
    Page --> Tab3
    Page --> Tab4
    
    Tab1 --> HeroSlider
    Tab1 --> CategorySections
    CategorySections --> DishCard
    
    Tab2 --> ManagementViews
    Tab3 --> ManagementViews
    Tab4 --> ManagementViews
```

---

## 3. Chi Tiết Thiết Kế Giao Diện Từng Phân Khu

### 3.1. Dải Thông Báo & Đếm Ngược Khóa Sổ (`CustomerTopAnnouncement.tsx`)
- **Vị trí:** Ghim trên cùng của trang (Top bar).
- **Màu sắc:** Nền xanh ngọc đậm kết hợp chữ trắng/vàng cam, tinh tế và không chiếm diện tích.
- **Nội dung:**
  - `⏰ Giờ nhận đặt cơm: Trước 10:00 sáng mỗi ngày`
  - Đồng hồ đếm ngược thời gian thực (`Còn lại: 01:23:45`).
  - Hotline đặt món nhanh: `📞 088.815.1618`.
  - Nút ẩn/hiện thông báo.

### 3.2. Header Thương Hiệu & Tab Navigation (`CustomerHeader.tsx` / `CustomerHeaderBepHoa.tsx`)
- **Thương hiệu:** Logo chiếc lá xanh Tiệm Ăn Smart (`#006948`) + Slogan *"Office Dining"*.
- **Dropdown Điểm Giao:** Chọn tòa nhà / cơ sở văn phòng (Keangnam, FPT Tower, Lotte Center,...).
- **Thanh Tìm Kiếm Nhanh:** Ô tìm kiếm món ăn bo tròn với gợi ý món tức thì khi gõ phím.
- **Hệ Thống Tab Navigation:**
  - `[🍽️ Thực đơn hôm nay]`
  - `[📦 Đơn cơm của tôi]`
  - `[💳 Hạn mức & Ví nợ]`
  - `[📅 Kế hoạch tuần]`
  - Tab đang active có nền xanh ngọc lục bảo `#006948`, chữ trắng và hiệu ứng đổ bóng êm ái.
- **Nút Giỏ Cơm:** Hiển thị số lượng món dạng badge nảy hạt và tổng tiền tạm tính (`X món • Y.000đ`).
- **Menu Hồ Sơ:** Avatar người dùng với Popover truy cập nhanh hồ sơ cá nhân và số dư nợ.

### 3.3. Banner Quảng Bá Ẩm Thực (`CustomerHeroBannerSlider.tsx`)
- Hiển thị đầu tab "Thực đơn hôm nay".
- Tự động chuyển slide mỗi 5 giây, dừng khi rê chuột.
- Hình ảnh món ăn độ nét cao với hiệu ứng bóng mờ phản chiếu tone xanh thương hiệu (`#006948`).
- Slide mẫu:
  1. *Combo Cơm Trưa Văn Phòng Đủ Chất:* Đầy đủ đạm, rau xanh & canh tươi bổ dưỡng.
  2. *Món Việt Đậm Đà Hương Vị Quê Nhà:* Sườn nướng mật ong, cá kho tộ, canh chua cá lăng.
  3. *Thực Đơn Healthy & Eat Clean:* Salad ức gà sốt mè rang, cá hồi bơ tỏi - Tính sẵn calo từng món.

### 3.4. Danh Mục & Lưới Món Ăn Phân Mục (`CustomerCategoryFoodSections.tsx` & `CustomerDishCard.tsx`)
- **Thanh Danh Mục Cố Định:** Cuộn ngang mượt mà với các danh mục:
  - 🌟 Tất cả món
  - 🔥 Ưu đãi & Bán chạy
  - 🍱 Combo cơm trưa
  - 🍲 Món Việt đậm đà
  - 🥗 Healthy & Salad
  - 🥬 Món chay thanh tịnh
  - 🍹 Đồ uống & Tráng miệng
- **Thẻ Món Ăn (`CustomerDishCard`):**
  - Ảnh món ăn tỉ lệ 4:3 sắc nét với hiệu ứng zoom nhẹ khi hover.
  - Badges: `Giảm giá -20%`, `Bán chạy`, `Healthy`, `🔥 520 kcal`.
  - Tên món ăn, mô tả ngắn, giá niêm yết rõ ràng.
  - Nút thêm thông minh: Tự động đổi thành `[-] [Số lượng] [+]` nếu món đã có trong giỏ hàng.
  - Nút xem chi tiết món ăn mở modal.

### 3.5. Modal Chi Tiết Món Ăn (`CustomerDishDetailModal.tsx`)
- Hiển thị ảnh lớn, bảng hàm lượng dinh dưỡng (Calories, Protein, Fat, Carbs).
- Thành phần nguyên liệu tươi sạch và mô tả chi tiết từ đầu bếp.
- Bộ chọn số lượng và nút *"Thêm vào giỏ hàng"* trực tiếp.

### 3.6. Giỏ Hàng Trượt (`CustomerCartDrawer.tsx`)
- Drawer trượt mượt mà từ bên phải (Right Slide-over).
- Danh sách món ăn với ảnh nhỏ, tên, giá, nút tăng/giảm/xóa.
- Ô nhập ghi chú đơn hàng riêng cho nhà bếp.
- Tùy chọn thanh toán:
  - Ghi nợ tài khoản công ty (hiển thị hạn mức an toàn).
  - Quét mã VietQR chuyển khoản (hiển thị mã QR động có sẵn số tiền và nội dung).
- Nút *"Xác nhận đặt đơn"* với loading spinner & toast thông báo kết quả.

### 3.7. Các Tab Quản Trị Nghiệp Vụ (`CustomerManagementViews.tsx`)
- **Đơn cơm của tôi:** Danh sách đơn hàng trong ngày, trạng thái giao, nút hủy đơn trước 10:00 sáng.
- **Hạn mức & Ví nợ:** Hạn mức tuần, thanh đo công nợ an toàn, lịch sử giao dịch phát sinh nợ, nút thanh toán nợ VietQR.
- **Kế hoạch tuần:** Bảng thực đơn Thứ 2 - Thứ 6, cho phép chọn trước món ăn cho các ngày tới.

---

## 4. Quản Lý Trạng Thái (State Management)

Dự án tiếp tục sử dụng các Zustand Stores đã được chuẩn hóa:
- **`useCustomerStore`:** Quản lý `userProfile`, `todayDishes`, `cutoffStatus`, `userOrders`, `transactions`, `weeklyPlans`, và các hàm fetch/mutation data.
- **`useCartStore`:** Quản lý danh sách món trong giỏ (`items`), ghi chú (`orderNote`), tăng/giảm/xóa món, tính tổng tiền.
- **`useUiStore`:** Quản lý tab đang active, trạng thái mở `isCartOpen`, `activeManagementView`, `categoryFilter`, `searchQuery`.

---

## 5. Kế Hoạch Kiểm Thử & Xác Minh (Verification Plan)

### 5.1. Kiểm Tra Giao Diện & Trải Nghiệm (UI/UX)
- [ ] Giao diện Header, Banner Slider, Category Bar, và Food Cards hiển thị đúng tông màu xanh ngọc lục bảo `#006948` và cam ấm.
- [ ] Bố cục cân đối, mang lại cảm giác tiệm ăn ẩm thực ngon mắt và chuyên nghiệp.
- [ ] Responsive hoàn hảo trên Desktop (màn hình lớn), Tablet và Mobile.
- [ ] Tab Navigation chuyển đổi mượt mà giữa các tab mà không bị giật lag.

### 5.2. Kiểm Tra Luồng Nghiệp Vụ & Tương Tác
- [ ] Thêm món từ Card món ăn: Nút chuyển sang `[-] [x] [+]`, giỏ hàng cập nhật số lượng và tổng tiền tức thì.
- [ ] Bấm vào thẻ mở Modal chi tiết món ăn hoạt động tốt.
- [ ] Mở Cart Drawer: Xem danh sách món, sửa số lượng, nhập ghi chú đơn hàng.
- [ ] Đặt hàng thành công bằng hình thức Ghi nợ công ty hoặc Quét mã VietQR.
- [ ] Kiểm tra tính năng Hủy đơn hàng trước 10:00 AM và gạch nợ thành công.
- [ ] Kiểm tra tính năng Đặt trước kế hoạch tuần.

### 5.3. Kiểm Tra Kỹ Thuật (Build & Type Check)
- [ ] Chạy `npm run build` hoặc type check để đảm bảo 0 lỗi TypeScript và cú pháp.
