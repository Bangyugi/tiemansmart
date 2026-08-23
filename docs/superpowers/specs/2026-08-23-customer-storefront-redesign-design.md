# Thiết Kế Kỹ Thuật: Tái Cấu Trúc Giao Diện Khách Hàng (Customer Storefront Redesign)

> **Trạng thái:** Đã thống nhất & sẵn sàng triển khai (Spec Validated)  
> **Tác giả:** Pair Programming with Superpowers  
> **Mục tiêu:** Chuyển đổi toàn diện trang Khách Hàng (`/customer`) từ giao diện dạng Dashboard/Admin sang giao diện **Storefront Ứng Dụng Đặt Món Hiện Đại (Consumer Food Ordering App)**:
> 1. 🚀 **Xóa bỏ Sidebar cố định:** Mở rộng 100% không gian hiển thị, loại bỏ cảm giác trang web quản trị nội bộ.
> 2. 🌟 **Top Navigation Bar Hiện Đại:** Tích hợp nhận diện thương hiệu, Tab chuyển đổi trạng thái (Hôm nay / Đặt trước tuần / Lịch sử đơn / Ví & Hạn mức), Badge nợ tức thì, Giỏ hàng nổi bật và User Profile.
> 3. 🍱 **Trải nghiệm Mua Sắm Trực Quan (Appetizing Catalog):** Thanh danh mục món cuộn ngang (Chips), thẻ món ăn bắt mắt với hình ảnh chất lượng cao, nhãn Calo/Dinh dưỡng, nút thêm vào giỏ / bộ đếm số lượng trực tiếp.
> 4. 🛒 **Giỏ Hàng Drawer Sang Trọng:** Giỏ hàng trượt từ mép phải (Slide-over Cart Drawer) với thước đo hạn mức nợ trực quan (Debt Limit Visualizer) và thanh toán tự động mượt mà.
> 5. 🧩 **Tách Module Thành Các Component Độc Lập:** Chia nhỏ file `customer/page.tsx` (gần 2000 dòng) thành các component tái sử dụng, dễ bảo trì và mở rộng.

---

## 1. Tổng Quan Kiến Trúc & Bố Cục Mới (New Layout Architecture)

```mermaid
graph TD
    subgraph Root Layout [src/app/(customer)/customer/page.tsx]
        TopNav["CustomerTopNavbar\n(Brand, Tabs: Shop/Plans/Orders/Wallet, Debt Badge, Cart Button, Profile)"]
        
        subgraph Dynamic Tab Views
            ShopTab["Shop View (Thực đơn hôm nay)\n- CustomerHeroBanner (10:00 AM Cutoff Countdown + AI Recom)\n- CustomerCategoryFilter (Search & Category Chips)\n- CustomerDishGrid & CustomerDishCard"]
            PlansTab["Plans View (Thực đơn tuần)\n- CustomerWeeklyPlansTab (Calendar Grid & Pre-order)"]
            OrdersTab["Orders View (Đơn cơm của tôi)\n- CustomerOrdersTab (Status Timeline & Cancel before 10 AM)"]
            WalletTab["Wallet View (Hạn mức & Công nợ)\n- CustomerWalletTab (Debt Progress, History, QR Payment)"]
        end

        CartDrawer["CustomerCartDrawer\n(Slide-over Cart, Notes, Debt Limit Visualizer, Instant Checkout)"]
        FloatingAI["FloatingChatbot\n(AI Food Concierge)"]
    end

    TopNav -->|Active Tab Switch| DynamicTabViews
    TopNav -->|Open Drawer| CartDrawer
    ShopTab -->|Add Item| CartDrawer
    DynamicTabViews -->|Shared State / Server Actions| BackendActions["Server Actions (orders.ts, menu.ts, dishes.ts, auth.ts, ai.ts)"]
```

---

## 2. Chi Tiết Thành Phần & Trải Nghiệm Người Dùng (Component Details)

### 2.1. `CustomerTopNavbar` (Thanh Điều Hướng Trên Cùng)
- **Vị trí**: Sticky top (cố định trên cùng với hiệu ứng `backdrop-blur` và đổ bóng nhẹ).
- **Trái**: Logo 🌿 *Tiệm Ăn Smart* + Subtitle *"Office Dining"*.
- **Giữa**: Nhóm Tab điều hướng dạng viên nang (Pills) với hiệu ứng chuyển động `motion/react`:
  - 🍱 *Món hôm nay* (`activeTab = "shop"`)
  - 📅 *Đặt trước tuần* (`activeTab = "plans"`)
  - 📜 *Lịch sử đơn* (`activeTab = "orders"`)
  - 💳 *Ví & Hạn mức* (`activeTab = "wallet"`)
- **Phải**:
  - Badge Ví nợ rút gọn: Hiển thị mức nợ hiện tại (vd: `Nợ: 120.000đ`), cảnh báo màu vàng khi gần hạn mức và đỏ khi vượt hạn mức.
  - Nút Giỏ hàng nổi bật: Badge số lượng món + Tổng tiền tạm tính, click để mở `CustomerCartDrawer`.
  - Nút Toggle AI Assistant.
  - Avatar người dùng mở `UserProfilePopover` (Thông tin, Đổi mật khẩu, Đăng xuất).

### 2.2. `CustomerHeroBanner` (Banner Thời Gian & Gợi Ý AI)
- **Bộ đếm ngược 10:00 AM**:
  - Đếm lùi thời gian đến hạn chót khóa sổ đặt cơm hôm nay.
  - Hiển thị nhãn trạng thái sinh động: 🟢 *Đang nhận đơn* (trước 10:00 AM) hoặc 🔴 *Đã khóa sổ* (sau 10:00 AM).
- **Tích hợp `AIRecommendationBanner`**:
  - Gợi ý món ăn cá nhân hóa dựa trên phân tích lịch sử dinh dưỡng của nhân viên.

### 2.3. `CustomerCategoryFilter` & `CustomerDishGrid` (Thực Đơn Món Ăn)
- **Bộ lọc danh mục (Pill Buttons)**:
  - Thanh cuộn ngang mượt mà: *Tất cả*, *Món Mặn / Đậm Đà*, *Healthy / Ít Calo*, *Thuần Chay*, *Nước & Tráng Miệng*...
  - Thanh tìm kiếm tức thì theo tên món và mô tả.
- **Thẻ món ăn (`CustomerDishCard`)**:
  - Tỉ lệ hình ảnh món chuẩn, sắc nét, có lớp phủ badge calo (`520 kcal`, `High Protein`, `Vegan`).
  - Tên món, mô tả ngắn gọn, giá tiền VNĐ định dạng chuẩn (ví dụ: `45.000đ`).
  - Nút tương tác:
    - Nếu món chưa có trong giỏ: Nút `+ Thêm vào giỏ` kèm hiệu ứng hạt bay (particle animation) vào giỏ hàng.
    - Nếu món đã có trong giỏ: Chuyển thành cụm tăng giảm số lượng `[ -  {qty}  + ]` trực tiếp trên card món.

### 2.4. `CustomerCartDrawer` (Giỏ Hàng Dạng Drawer Slide-over)
- Mở trượt từ bên phải với nền mờ backdrop.
- Danh sách món trong giỏ kèm hình ảnh thu nhỏ, tên, giá, số lượng, nút xóa.
- Ô nhập ghi chú nhanh cho bếp ăn (ví dụ: "Ít cơm", "Không hành").
- **Thước đo Hạn mức nợ (Debt Limit Progress Visualizer)**:
  - Nợ hiện tại: `currentDebt`
  - Đơn hiện tại: `cartSubtotal`
  - Dự kiến sau đặt: `projectedDebt = currentDebt + cartSubtotal`
  - Thanh Progress Bar biểu diễn trực quan tỉ lệ `%` so với `debtLimit` (300.000đ).
  - Cảnh báo rõ ràng nếu `projectedDebt > debtLimit` và vô hiệu hóa nút đặt nếu vượt trần.
- Nút **"Xác nhận đặt cơm"** lớn, hiển thị tổng tiền và trạng thái loading khi gọi `createOrderAction`.

### 2.5. Đồng Bộ Giao Diện Các Tab Khác
- **`CustomerWeeklyPlansTab`**: Thực đơn tuần dạng lưới ngày (Thứ 2 ➔ Thứ 6), hiển thị các món theo ngày và nút đặt trước (`handlePreOrder`).
- **`CustomerOrdersTab`**: Danh sách đơn hàng cá nhân với Timeline trạng thái (Chờ xác nhận, Đang nấu, Đã giao, Đã hủy) và nút Hủy đơn hoàn tiền trước 10:00 AM (`handleCancelOrder`).
- **`CustomerWalletTab`**: Thống kê công nợ, hạn mức, lịch sử phát sinh nợ/thanh toán, nút mở Modal quét VietQR nạp/thanh toán công nợ (`submitDebtPaymentAction`).

---

## 3. Danh Sách Tệp Thay Đổi & Tạo Mới (File Changes)

| Loại thay đổi | Đường dẫn tệp | Mô tả |
| :--- | :--- | :--- |
| **NEW** | `src/components/customer/CustomerTopNavbar.tsx` | Header cố định trên cùng, logo, các tab, badge ví, nút giỏ hàng & avatar |
| **NEW** | `src/components/customer/CustomerHeroBanner.tsx` | Banner đếm ngược 10:00 AM và tích hợp gợi ý AI |
| **NEW** | `src/components/customer/CustomerCategoryFilter.tsx` | Bộ lọc danh mục dạng pills ngang và ô tìm kiếm |
| **NEW** | `src/components/customer/CustomerDishCard.tsx` | Card hiển thị món ăn chuẩn e-commerce, hỗ trợ nút thêm / tăng giảm nhanh |
| **NEW** | `src/components/customer/CustomerDishGrid.tsx` | Lưới danh sách món ăn, xử lý trạng thái loading skeleton và empty |
| **NEW** | `src/components/customer/CustomerCartDrawer.tsx` | Drawer giỏ hàng trượt từ mép phải, thanh đo hạn mức nợ và nút thanh toán |
| **NEW** | `src/components/customer/CustomerWeeklyPlansTab.tsx` | Giao diện đặt trước thực đơn tuần dạng thẻ ngày |
| **NEW** | `src/components/customer/CustomerOrdersTab.tsx` | Giao diện quản lý đơn hàng của tôi kèm timeline trạng thái |
| **NEW** | `src/components/customer/CustomerWalletTab.tsx` | Giao diện quản lý ví công nợ, hạn mức và thanh toán VietQR |
| **MODIFY** | `src/app/(customer)/customer/page.tsx` | Tái cấu trúc thành Controller gọn gàng, kết nối state và các component con |

---

## 4. Kế Hoạch Kiểm Thử & Xác Nhận (Verification Plan)

1. **Kiểm tra Giao diện & Trải nghiệm (UI/UX)**:
   - Header top nav hiển thị chuẩn xác, không còn sidebar dashboard chiếm diện tích.
   - Chuyển đổi qua lại giữa 4 Tab (`shop`, `plans`, `orders`, `wallet`) mượt mà, không bị giật layout.
   - Thao tác thêm món, tăng/giảm số lượng trên Card món ăn phản hồi tức thì vào Drawer giỏ hàng.
   - Drawer giỏ hàng đóng/mở trơn tru với animation slide-over.

2. **Kiểm tra Nghiệp vụ & Server Actions**:
   - Thao tác đặt đơn (`createOrderAction`) hoạt động chính xác, tự động cập nhật nợ mới và làm mới danh sách đơn.
   - Thao tác hủy đơn (`cancelOrderAction`) trước 10:00 AM hoàn lại nợ chính xác.
   - Thao tác đặt trước tuần (`handlePreOrder`) hoạt động ổn định.
   - Thanh toán nợ qua VietQR modal ghi nhận giao dịch thành công.

3. **Kiểm tra TypeScript & Build**:
   - Chạy `npx tsc --noEmit` hoặc test suites để đảm bảo 0 lỗi kiểu dữ liệu.
