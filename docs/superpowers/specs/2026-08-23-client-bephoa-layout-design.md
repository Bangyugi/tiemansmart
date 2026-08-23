# Đặc Tả Thiết Kế: Tái Cấu Trúc Giao Diện Client Theo Bố Cục Bếp Hoa (bephoa.vn)

- **Ngày tạo:** 23/08/2026
- **Trạng thái:** Chờ phê duyệt (Pending Review)
- **Mục tiêu:** Nâng cấp toàn diện giao diện trang khách hàng (`src/app/(customer)/customer/page.tsx`) theo bố cục, thẩm mỹ và trải nghiệm e-commerce cao cấp chuẩn phong cách Bếp Hoa (`bephoa.vn`), đồng thời giữ nguyên 100% logic nghiệp vụ của Tiệm Ăn Smart.

---

## 1. Tổng Quan & Mục Tiêu

### 1.1 Vấn đề hiện tại
- Giao diện Client hiện tại đang dùng bố cục Dashboard dạng Sidebar cố định bên trái chiếm nhiều diện tích (`md:w-64`), làm hạn chế không gian hiển thị danh sách món ăn và thiếu trải nghiệm lướt chọn món (food catalog browsing) phong phú của một nền tảng đặt món chuyên nghiệp.

### 1.2 Giải pháp
- Tái cấu trúc trang Client thành mô hình **Full-width E-Commerce Food Storefront** chuẩn theo phong cách thương hiệu Bếp Hoa:
  - Header đa tầng: Dải thông báo trên cùng (`TopNotificationBar`), Header chính (`ClientHeader`) với chọn chi nhánh, hotline, widget giỏ hàng thời gian thực, tài khoản người dùng.
  - Thanh Menu chuyên mục (`CategoryMegaMenu`): Nút "Danh mục" mở Mega Menu đa cấp với icon sinh động, thanh điều hướng nhanh, ô tìm kiếm thông minh với gợi ý món và các tab nghiệp vụ Tiệm Ăn Smart.
  - Hero Slider (`HeroBannerSlider`): Trình diễn banner các món ăn nổi bật với hiệu ứng kính mờ nghệ thuật (`bg-blur`).
  - Lưới món ăn phân theo từng chuyên mục rõ ràng (`CategoryFoodSection`), sử dụng thẻ món ăn đứng (`VerticalFoodCard`) với huy hiệu giảm giá/bán chạy, calo, giá bán nổi bật và nút thêm giỏ hàng nhanh.
  - Giỏ hàng dạng Drawer trượt mượt mà (`CartDrawer`) tích hợp kiểm tra hạn mức công nợ và xác nhận đặt món.
  - Giữ nguyên toàn bộ logic nghiệp vụ: Giờ chốt đơn 10:00 AM, Đặt trước thực đơn tuần, Lịch sử đơn hàng, Quản lý công nợ & Trợ lý AI Chatbot/AI Gợi ý.

---

## 2. Kiến Trúc Thành Phần (Component Architecture)

```
src/
├── app/(customer)/customer/
│   └── page.tsx                    # Trang chính điều phối state & tabs
└── components/customer/
    ├── TopNotificationBar.tsx      # Thanh thông báo trên cùng (Dismissable)
    ├── ClientHeader.tsx            # Header chính (Logo, Location, Hotline, Mini Cart, User Profile)
    ├── CategoryMegaMenu.tsx        # Mega menu danh mục, quick links, search box, business tabs
    ├── HeroBannerSlider.tsx        # Carousel banner món ăn với hiệu ứng blur
    ├── CategoryFoodSection.tsx     # Phân vùng món ăn theo chuyên mục (Món Việt, Combo, Đồ uống...)
    ├── VerticalFoodCard.tsx        # Thẻ món ăn đứng chuẩn Bếp Hoa (Badges, Image, Price, Add-to-cart)
    ├── CartDrawer.tsx              # Giỏ hàng dạng Drawer trượt mượt mà
    ├── AIRecommendationBanner.tsx  # (Hiện có) Đề xuất món ăn thông minh từ Gemini AI
    └── FloatingChatbot.tsx         # (Hiện có) Trợ lý AI chatbot nổi góc màn hình
```

---

## 3. Đặc Tả Chi Tiết Từng Thành Phần

### 3.1 `TopNotificationBar`
- **Chức năng:** Hiển thị thông báo khuyến mãi, chính sách giao hàng hoặc nhắc nhở giờ chốt đơn (10:00 AM).
- **Trạng thái:** Có thể đóng (`dismiss`) và lưu trạng thái vào `sessionStorage`.
- **Thẩm mỹ:** Nền đỏ mận / đỏ đô sang trọng (`bg-[#B5292F]` hoặc gradient), chữ trắng kem, icon loa thông báo và nút `✕`.

### 3.2 `ClientHeader`
- **Logo Tiệm Ăn Smart:** Typography hiện đại kết hợp biểu tượng ẩm thực.
- **Chọn Chi nhánh / Khu vực (`address-store`):**
  - Dropdown chọn địa điểm giao hàng (ví dụ: Hà Nội, Hồ Chí Minh, Tòa nhà đối tác) với icon vị trí pin đỏ.
- **Hotline Widget (`bh-home-contact`):**
  - "HOTLINE: 088.815.1618" dạng liên kết `tel:` bấm gọi ngay.
- **Mini Cart Widget (`bh-cart-total`):**
  - Hiển thị badge: `Giỏ [X] món - [Tổng tiền]đ`.
  - Tích hợp tooltip hoạt họa trượt xuống: *"Đã thêm món ăn vào giỏ hàng"* (tự động ẩn sau 2.5s khi khách hàng thêm món).
- **User Profile:**
  - Avatar người dùng, tích hợp `UserProfilePopover` xem thông tin cá nhân, số dư hạn mức, đổi mật khẩu và đăng xuất.

### 3.3 `CategoryMegaMenu`
- **Nút "Danh mục" (`src-web`):**
  - Click/Hover mở ra Mega Menu đa cấp hiển thị toàn bộ danh mục phân cấp với biểu tượng ẩm thực đặc trưng.
- **Quick Links (`list-menu-fix`):**
  - Danh mục nhanh: *Ưu đãi hôm nay, Món Việt, Combo ăn trưa, Món Healthy, Đồ uống & Tráng miệng*.
- **Search Box:**
  - Ô tìm kiếm với icon kính lúp, hỗ trợ dropdown gợi ý từ khóa và kết quả món ăn nhanh (`searchSuggestionList`).
- **Nút Điều Hướng Nghiệp Vụ:**
  - Tab chuyển đổi nhanh: *Đặt món hôm nay (`shop`)*, *Thực đơn tuần (`plans`)*, *Đơn của tôi (`orders`)*, *Hạn mức & Ví (`wallet`)*.

### 3.4 `HeroBannerSlider`
- **Banner Slider:**
  - Tự động chuyển đổi slide banner món ngon, combo khuyến mãi và sự kiện ẩm thực.
  - Hiệu ứng ảnh nền mờ nghệ thuật (`bg-blur`) cùng ảnh chính sắc nét theo phong cách Bếp Hoa.
  - Hỗ trợ swipe touch trên Mobile và dots navigation.

### 3.5 `CategoryFoodSection` & `VerticalFoodCard`
- **`CategoryFoodSection`:**
  - Tiêu đề từng nhóm danh mục (ví dụ: `🍱 COMBO ĂN TRƯA CÔNG SỞ`, `🥗 MÓN VIỆT BẾP HOA`, `⚡ DEAL HỜI GIÁ SHOCK`).
  - Hiển thị số lượng món hoặc nút "Xem tất cả" / Bộ đếm giờ vàng.
- **`VerticalFoodCard` (Thẻ món ăn đứng):**
  - **Hình ảnh:** Tỉ lệ chuẩn 1:1 hoặc 4:3, bo góc sắc nét, hiệu ứng hover zoom mượt.
  - **Badge góc:** Thẻ giảm giá (ví dụ: `-30%`) hoặc thẻ "Bán chạy" / "Món mới".
  - **Tiêu đề món:** Font chữ đậm nét, giới hạn 2 dòng tránh vỡ layout.
  - **Dinh dưỡng & Calo:** Hiển thị calo (ví dụ: `🔥 450 kcal`) và tag món.
  - **Khu vực giá:** Giá bán nổi bật màu đỏ đô (`45.000đ`) kèm giá gốc gạch ngang (`60.000đ`).
  - **Nút Thêm Giỏ Hàng (`+` / `Đặt món`):** Bấm thêm ngay vào giỏ hàng với micro-animation nảy nhẹ và đồng bộ giỏ hàng trên header.

### 3.6 `CartDrawer`
- **Vị trí:** Slide-over drawer trượt từ cạnh phải màn hình với backdrop mờ.
- **Nội dung:**
  - Danh sách các món trong giỏ (ảnh nhỏ, tên món, đơn giá, bộ tăng giảm số lượng `+ / -`, nút xóa).
  - Tóm tắt thanh toán: Tạm tính, phí giao hàng, tổng tiền.
  - Widget trạng thái Hạn mức công nợ (Allowance & Debt balance) giúp nhân viên biết rõ số dư khả dụng.
  - Cảnh báo thời gian chốt đơn (10:00 AM Cut-off time).
  - Nút **"Xác nhận đặt đơn"** kích hoạt Server Action `createOrderAction`.

---

## 4. Quản Lý Trạng Thái & Luồng Dữ Liệu (Data Flow)

1. **Khởi tạo dữ liệu (Data Fetching):**
   - Tải danh sách món ăn từ CSDL qua `getDishesAction()`.
   - Tải đề xuất AI cá nhân qua `getPersonalizedRecommendationsAction()`.
   - Tải thông tin người dùng và số dư công nợ qua `getCurrentUserProfile()` và `getCustomerDebtDetailsAction()`.
   - Tải thực đơn tuần qua `getWeeklyMenuPlansAction()`.
2. **Giỏ hàng (Cart State):**
   - Lưu trữ trong component state kết hợp `localStorage` để không bị mất khi F5 tải lại trang.
   - Đồng bộ hiển thị tức thì trên cả Mini Cart (Header), Cart Drawer, và Tooltip thông báo.
3. **Phân loại danh mục (Category Categorization):**
   - Tự động gom nhóm các món ăn theo trường `category` hoặc `categoryName` để hiển thị thành từng Section riêng biệt trên trang chủ.
4. **Tìm kiếm & Lọc:**
   - Hỗ trợ tìm kiếm theo tên món, mô tả hoặc lọc nhanh theo tag / category.

---

## 5. Hướng Dẫn Phong Cách Thẩm Mỹ (Design Tokens & Aesthetics)

| Thành phần | Mã màu / Phong cách |
| :--- | :--- |
| **Màu thương hiệu chính (Primary Brand)** | Đỏ đô Bếp Hoa `#B5292F` |
| **Màu điểm nhấn phụ (Secondary / Success)** | Xanh lá tươi `#629050` (icon giỏ hàng, nút chốt) |
| **Màu viền & Nền ấm (Warm Accent)** | Vàng kem `#FFE6CE`, `#FFF8F0` |
| **Nền trang (Background)** | Màu kem nhạt / Trắng sứ sáng sủa, sạch sẽ |
| **Bóng đổ (Shadows)** | Soft ambient shadow (`box-shadow: 0 4px 20px rgba(0,0,0,0.06)`) |
| **Typography** | Sans-serif hiện đại, font rõ ràng, phân cấp thị giác mạnh |

---

## 6. Kế Hoạch Xác Minh & Kiểm Thử (Verification Plan)

### 6.1 Kiểm tra giao diện & Responsive
- Kiểm tra hiển thị chuẩn xác trên cả 3 kích thước: Desktop (>= 1280px), Tablet (768px - 1024px), Mobile (< 768px).
- Kiểm tra tính mượt mà của Hero Slider, Mega Menu dropdown và Cart Drawer.

### 6.2 Kiểm tra logic nghiệp vụ
- **Thêm món vào giỏ:** Kiểm tra tooltip hoạt họa thông báo trên Header và số lượng giỏ nhảy chính xác.
- **Chốt đơn hàng:** Kiểm tra việc trừ hạn mức công nợ và tạo bản ghi `Order` trong CSDL.
- **Chuyển tab:** Đảm bảo tab *Thực đơn tuần*, *Đơn của tôi*, *Hạn mức* hoạt động trơn tru.
- **TypeScript & Build:** Chạy `npx tsc --noEmit` và `npm run build` để đảm bảo 0 lỗi biên dịch.
