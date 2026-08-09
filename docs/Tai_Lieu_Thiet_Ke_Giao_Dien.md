# TÀI LIỆU THIẾT KẾ GIAO DIỆN (UI/UX DESIGN DOCUMENT)
## HỆ THỐNG ĐẶT CƠM VĂN PHÒNG THÔNG MINH - TIỆM ĂN SMART

Tài liệu này đặc tả chi tiết ngôn ngữ thiết kế, hệ thống design tokens, cấu trúc layout và hướng dẫn chi tiết hiện thực hóa giao diện người dùng (UI/UX) cho dự án **Tiệm Ăn Smart**. Thiết kế được xây dựng dựa trên các tệp mẫu có sẵn tại thư mục [ui](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui), kết hợp triết lý thiết kế hiện đại, tinh tế và tối ưu hóa trải nghiệm người dùng (UX).

---

## 1. Định Hướng Phong Cách & Trải Nghiệm (Style & UX Direction)

Hệ thống hướng tới phong cách **Modern Minimalist (Tối giản hiện đại)** kết hợp với **Bento Grid Layout**, tạo nên một giao diện vừa mang tính công nghệ (SaaS dashboard chuyên nghiệp) vừa kích thích vị giác (E-commerce ẩm thực cao cấp).

### Triết lý "Smart Freshness" (Tự nhiên & Thông minh)
* **Sự thông thoáng (Whitespace):** Sử dụng các khoảng trắng rộng rãi để làm nổi bật hình ảnh món ăn chất lượng cao, giảm tải thông tin quá mức cho nhân viên văn phòng bận rộn.
* **Cảm giác vật lý nhẹ nhàng (Subtle Depth):** Sử dụng các đổ bóng cực mềm (Ultra-soft shadows) và hiệu ứng mờ kính (Glassmorphic surfaces) tạo cảm giác giao diện nổi, nhẹ nhàng và phản hồi xúc giác mượt mà.
* **Thân thiện & Gần gũi:** Bo góc lớn (`rounded-2xl` cho thẻ bento và `rounded-xl` cho nút) giúp giao diện trông mềm mại, giảm bớt sự khô khan của các phần mềm quản lý thông thường.

---

## 2. Hệ Thống Design Tokens (Bảng Màu, Typo & Spacing)

Dựa theo cấu hình tại [DESIGN.md](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/ti_m_n_smart/DESIGN.md), các thông số cốt lõi được định nghĩa chi tiết dưới đây để đồng bộ hóa giao diện giữa các trang.

### 2.1. Bảng Màu (Color Palette)
Hệ màu tuân thủ hệ thống Material 3 điều chỉnh theo tông màu xanh lục tự nhiên (Emerald) làm chủ đạo và cam ấm (Orange) làm điểm nhấn:

* **Primary (Màu chủ đạo):** `#006948` (Emerald/Xanh lá đậm) - đại diện cho nguyên liệu tươi ngon, sức khỏe và tính tự nhiên.
* **Secondary (Màu nhấn):** `#9d4300` / `#fd761a` (Orange/Cam ấm) - kích thích vị giác, được dùng cho các thông báo khẩn, đếm ngược thời gian hoặc nút thao tác quan trọng.
* **Background (Nền):** `#f9f9ff` (Slate-50) - tạo cảm giác sạch sẽ, cao cấp như một phòng trưng bày nghệ thuật.
* **Neutral (Chữ & Icon):** `#111c2d` (Slate-800) - màu tối sâu để tăng độ tương phản và đảm bảo tính dễ đọc.
* **Surface Containers (Khung chứa):**
  * `surface-container-lowest`: `#ffffff` (Trắng tinh khiết) - sử dụng cho các thẻ Bento nổi bật trên nền Slate-50.
  * `surface-container-low`: `#f0f3ff` (Xanh nhạt nhẹ) - sử dụng cho nền của các trường nhập liệu (Inputs) hoặc thanh điều hướng bên cạnh.

### 2.2. Kiểu Chữ (Typography)
Phông chữ chủ đạo là **Be Vietnam Pro** - hiện đại, hình học và thân thiện.

| Token | Kích thước | Trọng lượng | Line Height | Ứng dụng |
| :--- | :--- | :--- | :--- | :--- |
| `display-lg` | 48px | Bold (700) | 56px | Tiêu đề lớn trang chủ/marketing |
| `headline-lg` | 32px | SemiBold (600) | 40px | Tiêu đề trang, tên phần chính trên desktop |
| `headline-lg-mobile`| 24px | SemiBold (600) | 32px | Tiêu đề trang trên thiết bị di động |
| `headline-md` | 24px | SemiBold (600) | 32px | Tiêu đề các khối bento lớn |
| `body-lg` | 18px | Regular (400) | 28px | Mô tả phụ hoặc slogan giới thiệu |
| `body-md` | 16px | Regular (400) | 24px | Nội dung chính, mô tả món ăn |
| `label-md` | 14px | Medium (500) | 20px | Chữ trong Nút, nhãn trường nhập liệu |
| `label-sm` | 12px | SemiBold (600) | 16px | Badge dinh dưỡng, nhãn phụ |

### 2.3. Khối Bo Góc & Đổ Bóng (Shapes & Elevation)
* **Bento Cards (Thẻ Bento):** Bo góc `rounded-2xl` (16px / 1rem). Đổ bóng đặc trưng:
  ```css
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04);
  ```
* **Interactive Elements (Nút, Input):** Bo góc `rounded-xl` (12px / 0.75rem).
* **Thanh điều hướng đầu trang (Navigation Header):** Áp dụng hiệu ứng **Glassmorphism**:
  ```css
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(188, 202, 192, 0.2); /* outline-variant opacity 20% */
  ```

---

## 3. Phân Tích Thiết Kế Chi Tiết Từng Phân Hệ (Screen-by-Screen UX)

Thư mục [ui](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui) chứa mã nguồn mẫu cho từng màn hình cụ thể. Dưới đây là phân tích chi tiết bố cục và hành vi người dùng đối với từng màn hình.

### 3.1. Phân Hệ Xác Thực: Đăng Nhập & Đăng Ký (Desktop & Mobile)
*Mã nguồn tham khảo:* [login_desktop/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/login_desktop/code.html) và [register_desktop/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/register_desktop/code.html)

#### Bố cục màn hình Desktop (Mô hình Chia đôi màn hình - Split Screen)
1. **Bên trái (Visual & Brand - 50% độ rộng):**
   * **Hình nền:** Ảnh cận cảnh chất lượng cao của một hộp cơm văn phòng tươi ngon (Salmon bowl/Veggie bowl), tràn viền với hiệu ứng chuyển động zoom nhẹ khi rê chuột (`hover:scale-105 transition-duration-1000`).
   * **Lớp phủ màu (Overlay):** Gradient mượt từ xanh lục đậm chuyển dần sang trong suốt (`bg-gradient-to-t from-primary/80 via-primary/20 to-transparent`).
   * **Thông điệp:** Sử dụng font `display-lg` màu trắng với hiệu ứng chuyển động trôi lơ lửng (`animate-float` dao động dọc 10px).
2. **Bên phải (Authentication Form - 50% độ rộng):**
   * Nền trắng tinh khiết (`bg-surface-container-lowest`).
   * Các trường nhập liệu được thiết kế tối giản: Nền xám nhạt (`bg-surface-container-low`), không viền thô cứng, chỉ hiển thị viền xanh lục đậm khi người dùng bấm vào (`focus:border-primary focus:ring-1 focus:ring-primary`).
   * Tích hợp biểu tượng trực quan phía trước trường nhập (`person` cho Email, `lock` cho Mật khẩu) cùng nút bật/tắt hiển thị mật khẩu (`visibility` eye icon) tinh tế ở phía cuối.
   * **Form Đăng ký (Register):** Hỗ trợ dropdown chọn Doanh nghiệp đối tác thiết kế gọn gàng, nút đăng ký nổi bật và luồng liên kết chuyển đổi giữa Đăng nhập / Đăng ký mượt mà.

---

### 3.2. Bảng Điều Khiển Khách Hàng (User Dashboard)
*Mã nguồn tham khảo:* [user_dashboard_desktop/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/user_dashboard_desktop/code.html) và [user_dashboard_mobile/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/user_dashboard_mobile/code.html)

#### A. Giao diện Máy tính (Desktop Layout)
Sử dụng bố cục 3 cột chính trực quan:
```
+--------------------------------------------------------------------------------+
| Sidebar Nav  | Top Header (Search Bar, Notification Icon, Avatar)              |
| (Dashboard,  |-----------------------------------------------------------------|
|  Meal Plans, | Bento Row 1:                                                    |
|  Orders,     | [ Welcome Card (6col) ] [ Wallet (3col) ] [ Countdown (3col) ]   |
|  Settings)   |-----------------------------------------------------------------|
|              | Bento Row 2:                                                    |
|              | [ Today's Picks (8col - Grid of dishes) ] [ AI Assistant (4col) ]|
+--------------------------------------------------------------------------------+
```

1. **Thanh điều hướng bên (Sidebar Navigation):**
   * Rộng 64 (16rem/256px), cố định bên trái (`fixed left-0 top-0 h-screen`).
   * Nền màu dịu (`bg-surface-container-low`), ngăn cách nhẹ bằng đường viền mờ.
   * Các liên kết menu có trạng thái kích hoạt (Active) nổi bật với nền màu xanh lục nhạt (`bg-primary-container` text `on-primary-container`), font chữ đậm, đồng thời hỗ trợ hiệu ứng trượt nhẹ sang phải khi nhấn (`active:translate-x-1 transition-all`).
2. **Bento Card Row 1 (Khối thông tin động):**
   * **Welcome Card (6 cột):** Chào hỏi người dùng kèm lời nhắc thân thiện. Sử dụng dải màu gradient nhẹ làm nền và biểu tượng hạt mầm (`eco`) lớn ẩn dưới dạng watermark mờ ở góc phải.
   * **Allowance Widget (3 cột):** Theo dõi hạn mức chi tiêu/nợ tuần. Hiển thị dưới dạng thanh tiến trình trực quan (`progress bar` màu xanh lục thể hiện phần trăm đã dùng trên tổng số tiền nợ tối đa).
   * **Cut-off Countdown (3 cột - Khóa sổ):** Sử dụng màu nhấn cam ấm (`secondary-container/10` kết hợp viền cam nhẹ). Số đếm ngược giờ và phút hiển thị dạng chữ số đồng đều (`tabular-nums`) để tránh hiện tượng rung chữ khi nhảy giây. Lời nhắc đặt món trước 10:00 sáng được hiển thị trang trọng.
3. **Bento Card Row 2 (Nội dung Đặt cơm & Trợ lý AI):**
   * **Danh sách món đề xuất (8 cột - Today's Picks):** Lưới các thẻ món ăn (`grid-cols-2`). Mỗi thẻ món ăn gồm ảnh đồ ăn bo góc tròn trên cùng, nhãn dán chế độ ăn (Ví dụ: "High Protein", "Keto" bằng các badge màu sắc nhẹ dịu), tên món và nút "Add to Cart" màu lục nổi bật. Rê chuột vào thẻ sẽ tự động phóng to nhẹ hình ảnh bên trong (`group-hover:scale-105 transition-transform`).
   * **Trợ lý Ảo AI (4 cột - AI Smart Assistant):** Thiết kế dạng khung Chatbox cố định chiều cao (600px).
     * Bong bóng hội thoại của AI có màu nền xám nhạt (`bg-surface-container-low`), bong bóng của người dùng có màu cam nổi bật (`bg-secondary`).
     * Hàng gợi ý nhanh (Quick Chips: "Low Calorie", "Vegetarian", "Quick Prep") bo tròn góc mềm mại (`rounded-full`) nằm ngay phía trên trường nhập câu hỏi, giúp người dùng bấm nhanh không cần gõ.
     * Nút gửi câu hỏi hình tròn màu cam với biểu tượng mũi tên hướng lên, tự động thay đổi độ mờ khi rê chuột.

#### B. Giao diện Điện thoại (Mobile Layout - Mobile Responsive)
Bố cục được tuyến tính hóa để đảm bảo vừa khít ngón tay cái thao tác một tay:
* Thanh Sidebar ẩn đi, thay thế bằng thanh tiêu đề nhỏ trên cùng (`sticky top-0`) có nút bấm Notification và biểu tượng menu.
* Khối hạn mức ví (`Weekly Allowance`) và thời gian khóa sổ (`Countdown`) được gom gọn, xếp chồng theo chiều dọc giúp tiết kiệm không gian.
* Phần món ăn hiển thị theo danh sách cuộn mượt mà. Nút "Thêm vào giỏ" được thiết kế lớn hơn để dễ chạm.

---

### 3.3. Phân Hệ Quản Trị: AI Menu Builder (Admin Portal)
*Mã nguồn tham khảo:* [admin_ai_menu_builder/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/admin_ai_menu_builder/code.html)

Giao diện quản lý thực đơn được hỗ trợ bởi trí tuệ nhân tạo (AI) giúp chủ tiệm lên menu tuần chỉ trong một nút bấm.
1. **Thanh trạng thái tuần (Weekly Calendar Bar):**
   * Thiết kế dạng thanh cuộn ngang chứa các ngày trong tuần (Thứ 2 -> Chủ nhật). Ngày hiện tại được tô sáng bằng màu xanh lá chủ đạo.
2. **Khu vực tạo menu bằng AI (AI Generation Box):**
   * Hộp nhập lệnh gợi ý bằng giọng nói hoặc văn bản ("Tạo menu cân bằng dinh dưỡng, nhiều cá cho Thứ Ba").
   * Đi kèm nút "Tạo thực đơn AI" có biểu tượng lấp lánh (`sparkles` / `smart_toy`) phát sáng nhẹ để biểu thị tính năng thông minh.
   * Khi đang xử lý, hệ thống kích hoạt hiệu ứng quét phát sáng (**Shimmer/Pulse skeleton state**) chạy qua các ô món ăn rỗng để người dùng thấy hệ thống đang phản hồi.
3. **Danh sách thực đơn hiện tại (Menu Grid):**
   * Giao diện dạng thẻ, dễ dàng bật tắt khả dụng (`Toggle Switch` cho trạng thái Còn món / Hết món), chỉnh sửa giá hoặc thêm thẻ nhãn ăn kiêng.

---

### 3.4. Phân Hệ Quản Trị: Điều Phối Đơn Hàng (Order Dispatcher)
*Mã nguồn tham khảo:* [admin_order_dispatcher/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/admin_order_dispatcher/code.html)

Giải quyết bài toán vận chuyển thủ công bằng cách tự động gom đơn hàng theo từng Doanh nghiệp/Tòa nhà đối tác.
1. **Thống kê nhanh đầu trang (Quick Stats Widgets):**
   * Hiển thị tổng số đơn đã đặt, số đơn đang chế biến, số đơn đang giao dưới dạng bento card nhỏ, giúp chủ tiệm nắm bắt tức thì hiệu suất bếp ăn.
2. **Bố cục gom đơn theo công ty (Kanban / Grouped Table Layout):**
   * Mỗi doanh nghiệp đối tác (Ví dụ: "FPT Software", "VNG Corporation") được gom thành một hàng hoặc khối bento riêng biệt.
   * Hiển thị danh sách tổng số suất ăn cần chuẩn bị (Ví dụ: "15 suất Grilled Salmon, 5 suất Veggie Bowl").
3. **Hành động nhanh (Quick Action Icons):**
   * Cạnh tên mỗi khách hàng và số điện thoại, hệ thống tích hợp hai nút bấm hành động nhanh màu sắc tươi sáng:
     * Nút **Call** (Gọi điện): Click để kích hoạt cuộc gọi trực tiếp.
     * Nút **Zalo Chat**: Sử dụng icon Zalo liên kết nhanh tới cửa sổ trò chuyện để nhắc nợ hoặc xác nhận đơn mà không cần sao chép số điện thoại thủ công.
   * Trạng thái đơn được cập nhật bằng nhãn dán màu sắc tương phản rõ rệt: Đang chuẩn bị (Cam nhạt), Đang giao (Xanh lam nhạt), Đã giao (Xanh lục nhạt).

---

### 3.5. Phân Hệ Quản Trị: Báo Cáo Tài Chỉ & Công Nợ (Financial Reporting)
*Mã nguồn tham khảo:* [financial_reporting_dashboard/code.html](file:///c:/Users/ADMIN/Desktop/tiemansmart/ui/financial_reporting_dashboard/code.html)

Quản lý doanh thu, xuất báo cáo đối soát cuối tháng cho các đại diện doanh nghiệp đối tác.
1. **Biểu đồ trực quan hóa dữ liệu (Recharts/Chart.js Integration):**
   * Biểu đồ đường (Line chart) biểu diễn doanh thu tuần/tháng với đường nét xanh lục uốn lượn mượt mà (`tension: 0.4`), kết hợp vùng bóng phủ mờ phía dưới tạo chiều sâu.
   * Biểu đồ cột (Bar chart) so sánh tỷ lệ đặt món giữa các doanh nghiệp đối tác để xác định thị trường tiềm năng.
2. **Bảng đối soát công nợ (Debt Reconciliation Table):**
   * Thiết kế tối giản, loại bỏ viền dọc thô, chỉ dùng viền ngang mờ (`border-b border-outline-variant/20`).
   * Sử dụng màu chữ Đỏ (`text-error`) đối với khách hàng đã vượt hạn mức nợ hoặc nợ xấu quá hạn để cảnh báo admin.
   * Cung cấp nút xuất báo cáo nhanh (**Export Excel / PDF**) màu sắc trang nhã, hỗ trợ đối soát công nợ tự động gửi qua email.

---

## 4. Trải Nghiệm Tương Tác & Vi Mô (Micro-interactions & UX Delight)

Để giao diện không bị nhàm chán và tạo cảm giác xịn xò khi dùng, lập trình viên cần triển khai các hiệu ứng tương tác nhỏ (Micro-interactions) sau:

* **Tương tác Nút (Button Ripple & Scale):** Khi người dùng di chuột vào các nút chính, độ sáng tăng nhẹ. Khi bấm (`active`), nút thu nhỏ nhẹ về mức `98%` để mô phỏng hành vi lún vật lý của nút bấm thực tế.
  * *Mã Tailwind:* `hover:brightness-105 active:scale-98 transition-all duration-200`
* **Hiệu ứng trượt menu (Sidebar Sliding):** Các mục menu khi được rê chuột vào sẽ trượt nhẹ sang phải 4px cùng sự xuất hiện của vạch xanh lá mỏng ở cạnh trái.
  * *Mã Tailwind:* `hover:translate-x-1 transition-transform duration-200`
* **Hiệu ứng lấp lánh AI (AI Pulse Glow):** Các biểu tượng hoặc thẻ được AI đề xuất (Ví dụ: thực đơn gợi ý riêng tư) sẽ có hiệu ứng viền phát sáng đổi màu nhẹ tuần hoàn (Pulse/Glow animation).
* **Trạng thái tải dữ liệu mượt mà (Shimmer Skeletons):** Thay vì sử dụng vòng tròn xoay tròn (loading spinner) gây nhàm chán, sử dụng các dải xám-trắng chuyển động lướt qua để tạo cảm giác hệ thống phản hồi cực nhanh.

---

## 5. Hướng Dẫn Kỹ Thuật Cho Nhà Phát Triển (Developer Guidelines)

Để chuyển đổi thiết kế này vào ứng dụng Next.js 14+ sử dụng **Tailwind CSS v4** và **Shadcn/ui**:

### 5.1. Đồng bộ Biến màu trong `globals.css`
Nhà phát triển cần khai báo các biến màu Material 3 tương ứng trong tệp CSS chính của dự án:
```css
@theme {
  --color-primary: #006948;
  --color-primary-container: #00855d;
  --color-on-primary-container: #f5fff7;
  
  --color-secondary: #9d4300;
  --color-secondary-container: #fd761a;
  
  --color-background: #f9f9ff;
  --color-surface: #f9f9ff;
  --color-surface-container: #e7eeff;
  --color-surface-container-low: #f0f3ff;
  --color-surface-container-lowest: #ffffff;
  
  --color-on-surface: #111c2d;
  --color-on-surface-variant: #3d4a42;
  --color-outline-variant: #bccac0;
  
  --color-error: #ba1a1a;
  
  --font-family-display: "Be Vietnam Pro", sans-serif;
}
```

### 5.2. Định nghĩa lớp phủ Bento CSS chung
Tạo lớp tiện ích tái sử dụng cho Bento Card để tránh lặp code:
```css
@utility bento-card {
  background-color: var(--color-surface-container-lowest);
  border-radius: var(--radius-2xl);
  padding: 1.5rem;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  border: 1px solid rgba(188, 202, 192, 0.1);
}

@utility bento-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.06);
}
```

### 5.3. Sử dụng Bộ Icon Thống nhất
* Sử dụng bộ icon của **Material Symbols Outlined** (đã được liên kết trong các mẫu thiết kế) hoặc chuyển đổi hoàn toàn sang **Lucide React** (dễ tùy biến stroke-width hơn trong React).
* Nếu dùng Lucide React, cấu hình mặc định là `size={20}` và `strokeWidth={1.5}` để giữ nét mảnh tinh tế giống như bản mẫu thiết kế.
