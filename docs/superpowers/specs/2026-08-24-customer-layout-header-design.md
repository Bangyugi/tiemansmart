# Thiết kế Tái Cấu Trúc Giao Diện Customer: Đưa Sidebar Lên Header & Tối Ưu Bố Cục

## 1. Tổng quan & Mục tiêu
- **Mục tiêu:** Loại bỏ hoàn toàn Sidebar cố định bên trái trên trang Customer (`/customer`), chuyển toàn bộ các tính năng điều hướng lên Header chính, đồng thời mở rộng không gian hiển thị nội dung món ăn/đơn hàng thành bố cục toàn màn hình căn giữa (`max-w-7xl`).
- **Lợi ích:** 
  - Tối ưu 100% diện tích cho thực đơn, hình ảnh món ăn trực quan và cuốn hút hơn.
  - Trải nghiệm liền mạch, hiện đại theo phong cách ứng dụng web chuẩn SaaS & Food Ordering chuyên nghiệp.
  - Hỗ trợ tốt cả Desktop và Mobile mà không bị vướng thanh sidebar chiếm diện tích.

---

## 2. Thiết Kế Chi Tiết Header Mới

### 2.1. Cấu trúc Thanh Header (Sticky Top Bar)
- **Vị trí:** `sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-sm`.
- **Phần bên trái (Brand & Logo):**
  - Icon mầm lá (`Leaf`) trong khối bo góc `bg-primary text-white`.
  - Tên thương hiệu: **TIỆM ĂN SMART** + nhãn phụ **Office Dining** (hoặc Bếp Hoa Doanh Nghiệp).
  - Tương tác: Nhấp vào logo sẽ đưa về tab `shop` (Mua sắm).

### 2.2. Phần ở giữa (Thanh Điều Hướng Tabs):
- 4 Tab điều hướng chính (hiển thị trên `lg:flex`):
  1. **Mua sắm suất ăn** (`shop`): Icon `ShoppingBag` — Màn hình duyệt món, chọn combo, thêm vào giỏ.
  2. **Thực đơn tuần** (`plans`): Icon `CalendarDays` / `CheckSquare` — Lên lịch & đặt trước các ngày trong tuần.
  3. **Đơn cơm của tôi** (`orders`): Icon `Receipt` / `History` — Theo dõi đơn hàng hôm nay và lịch sử đơn.
  4. **Hạn mức & Công nợ** (`wallet`): Icon `Wallet` — Quản lý hạn mức chi tiêu doanh nghiệp & nạp/thanh toán VietQR.
- **Trạng thái Active / Hover:** Tab đang chọn được tô nền nổi bật (`bg-primary text-white` hoặc `bg-stone-900 text-white`) với animation chuyển tab mềm mại; các tab còn lại có hiệu ứng hover tinh tế.

### 2.3. Phần bên phải (Tìm kiếm, Tiện ích & Tài khoản):
- **Ô Tìm Kiếm Nhanh (`Search Bar`):** Thanh tìm kiếm bo tròn (`rounded-full`) tìm kiếm theo tên món ăn, danh mục.
- **Chuông Thông Báo (`Bell`):** Có chấm đỏ báo tin mới (`animate-ping`) và popup xem thông báo nhanh.
- **Nút Giỏ Hàng (`Cart Button`):** Nổi bật với tone `primary`, hiển thị badge số lượng món (có hiệu ứng bounce nảy sinh động khi thêm món).
- **Avatar Người Dùng & Popover Menu:** 
  - Hiển thị avatar của khách hàng / tên viết tắt.
  - Khi click mở `UserProfilePopover`: Hiển thị thông tin doanh nghiệp, hạn mức nợ, link tới trang `/customer/profile` (Cài đặt & Profile), và nút `Đăng xuất` an toàn (`signOutAction`).

---

## 3. Tối Ưu Bố Cục Nội Dung Trang Chính (`Main Content`)

- **Loại bỏ:**
  - Loại bỏ thẻ `<nav className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 ...">` (Sidebar cũ).
  - Loại bỏ class căn lề `md:ml-64` trên thẻ `<main>`.
- **Cấu trúc mới của `<main>`:**
  - `w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col min-h-screen pb-24 md:pb-8 transition-all`.
- **Phân bổ không gian màn hình rộng:**
  - **Banner Chào & Trạng thái nợ:** Căn chỉnh cân đối, trực quan.
  - **Dải phân loại danh mục món (Category Filter Pills):** Dàn đều mượt mà, hỗ trợ cuộn ngang trên màn hình nhỏ.
  - **Lưới Món Ăn (Dish Grid):** Nâng cấp từ 2-3 cột lên `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6`, giúp hiển thị nhiều món hấp dẫn hơn trên màn hình lớn.

---

## 4. Trải Nghiệm Trên Điện Thoại (Mobile Responsive)

- **Header Mobile:** Tinh gọn hiển thị Logo, Chuông thông báo, Giỏ hàng và Avatar.
- **Mobile Bottom Navigation Bar:** Thanh công cụ gắn cố định dưới đáy màn hình (`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 py-2 px-3 flex justify-around items-center`):
  - 4 nút icon tương ứng với 4 tab (`Mua sắm`, `Thực đơn tuần`, `Đơn của tôi`, `Ví công nợ`) để người dùng dễ dàng chạm chuyển đổi bằng một ngón tay cái.

---

## 5. Kế hoạch Kiểm tra (Verification Plan)
- **Giao diện Desktop:**
  - Kiểm tra Header hiển thị đầy đủ Logo, 4 Tab, Tìm kiếm, Thông báo, Giỏ hàng, Avatar.
  - Nhấp chuyển đổi giữa 4 tab (`shop`, `plans`, `orders`, `wallet`) xem nội dung render mượt mà không bị giật lag.
  - Kiểm tra mở Popover Avatar -> truy cập Cài đặt & Đăng xuất hoạt động chính xác.
  - Kiểm tra bố cục Main Content trải đều `max-w-7xl`, không còn khoảng trống sidebar bên trái.
- **Giao diện Mobile / Responsive:**
  - Thu nhỏ màn hình kiểm tra Header mobile và thanh Bottom Navigation Bar.
  - Thử thêm món vào giỏ hàng trên mobile, kiểm tra Giỏ hàng drawer và popup thanh toán VietQR.
- **Kiểm tra Lint & Build:**
  - Đảm bảo TypeScript và Next.js không có lỗi type hoặc compile error.
