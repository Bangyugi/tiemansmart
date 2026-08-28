# Kế Hoạch Triển Khai: Tái Cấu Trúc Trang Khách Hàng Chuẩn Phong Cách Tiệm Ăn Ẩm Thực

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tái cấu trúc hoàn chỉnh trang Khách hàng (`/customer`) từ dạng Dashboard sang trải nghiệm Tiệm Ăn Ẩm Thực trực tuyến ngon mắt, sinh động với Hero Banner, Lưới món ăn phân mục, Thao tác số lượng trực tiếp trên thẻ món, Giỏ hàng trượt và Tab Navigation 4 mục, bảo toàn 100% màu sắc thương hiệu xanh ngọc lục bảo (`#006948`).

**Architecture:** Tách biệt thành các component chuyên biệt trong `src/components/customer/`, kết nối đồng bộ thông qua Zustand Stores (`useCustomerStore`, `useCartStore`, `useUiStore`) và Server Actions hiện hữu. Trang `src/app/(customer)/customer/page.tsx` đóng vai trò là container điều phối luồng Tab và render các phân khu ẩm thực.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion (Framer Motion), Lucide React, Zustand.

## Global Constraints

- Màu chủ đạo tuyệt đối giữ nguyên: Xanh ngọc lục bảo `#006948` (`primary`), cam hổ phách (`secondary`), không sử dụng đỏ ngoại lai làm màu chủ đạo.
- Giữ nguyên 100% logic nghiệp vụ: Cutoff 10:00 AM, kiểm soát hạn mức nợ tuần, đặt trước kế hoạch tuần, thanh toán VietQR động, Chatbot AI.
- Zero hydration mismatch: Đảm bảo format giá tiền và thời gian deterministic giữa Server và Client.

---

### Task 1: Chuẩn Hóa Component Dải Thông Báo & Header Thương Hiệu (`CustomerTopAnnouncement` & `CustomerHeaderBepHoa`)

**Files:**
- Modify: `src/components/customer/CustomerTopAnnouncement.tsx`
- Modify: `src/components/customer/CustomerHeaderBepHoa.tsx`

**Interfaces:**
- `CustomerTopAnnouncementProps`: `{ isLocked?: boolean; timeRemaining?: string; hotline?: string; }`
- `CustomerHeaderBepHoaProps`: `{ activeTab: string; onChangeTab: (tab: string) => void; userProfile?: UserProfile | null; cartCount?: number; cartTotal?: number; onOpenCart?: () => void; }`

- [ ] **Step 1: Cập nhật `CustomerTopAnnouncement.tsx` với giao diện đếm ngược gọn gàng**
  - Màu nền xanh lục bảo `#006948` kết hợp chữ trắng & điểm nhấn cam hổ phách.
  - Hiển thị: ⏰ Giờ chốt đơn 10:00 AM | Đồng hồ đếm ngược `timeRemaining` | Hotline `088.815.1618`.
  - Hỗ trợ nút đóng thông báo lưu vào session state.

- [ ] **Step 2: Cập nhật `CustomerHeaderBepHoa.tsx` tích hợp Tab Navigation 4 mục**
  - Brand Logo: "Tiệm Ăn Smart - Office Dining" với biểu tượng lá xanh `#006948`.
  - Dropdown chọn cơ sở / điểm giao văn phòng.
  - Thanh tìm kiếm món ăn nhanh.
  - **4 Tab Navigation Pills:** `[🍽️ Thực đơn hôm nay]` `[📦 Đơn cơm của tôi]` `[💳 Hạn mức & Ví nợ]` `[📅 Kế hoạch tuần]`. Tab active hiển thị màu xanh `#006948` với shadow mềm mại.
  - Giỏ cơm hiển thị badge số lượng nảy hạt và tổng tiền.
  - User Avatar với Popover xem hồ sơ và công nợ.

- [ ] **Step 3: Commit Task 1**
  ```bash
  git add src/components/customer/CustomerTopAnnouncement.tsx src/components/customer/CustomerHeaderBepHoa.tsx
  git commit -m "feat(customer): update top announcement and brand header with tab navigation"
  ```

---

### Task 2: Hoàn Thiện Thẻ Món Ăn, Modal Chi Tiết & Banner Món Ngon (`CustomerDishCard`, `CustomerDishDetailModal`, `CustomerHeroBannerSlider`)

**Files:**
- Modify: `src/components/customer/CustomerDishCard.tsx`
- Modify: `src/components/customer/CustomerDishDetailModal.tsx`
- Modify: `src/components/customer/CustomerHeroBannerSlider.tsx`

**Interfaces:**
- `CustomerDishCard`: `{ dish: CustomerDishItem; cartQuantity: number; onAddToCart: (dish, e) => void; onUpdateQuantity: (id, delta) => void; onOpenDetail: (dish) => void; isLocked: boolean; }`
- `CustomerDishDetailModal`: `{ dish: CustomerDishItem | null; isOpen: boolean; onClose: () => void; onAddToCart: (dish, qty) => void; }`

- [ ] **Step 1: Nâng cấp `CustomerDishCard.tsx` chuẩn phong cách ẩm thực**
  - Ảnh món ăn tỉ lệ 4:3 sắc nét với hiệu ứng zoom nhẹ.
  - Badges: Giảm giá `-20%`, `Bán chạy` (vàng cam), `Healthy` (xanh lá), `🔥 Calo`.
  - Giá tiền niêm yết bằng phông chữ đậm màu xanh `#006948`.
  - Nút thêm thông minh: Chuyển đổi linh hoạt giữa `"Thêm vào giỏ"` và bộ điều khiển `[-] [Số lượng] [+]` ngay trên thẻ.
  - Nút "Xem chi tiết" mở Modal.

- [ ] **Step 2: Nâng cấp `CustomerDishDetailModal.tsx`**
  - Hiển thị ảnh lớn món ăn, thông tin calo, hàm lượng dinh dưỡng (Protein, Fat, Carbs), mô tả chi tiết từ đầu bếp.
  - Ô nhập ghi chú riêng và nút thêm số lượng vào giỏ hàng.

- [ ] **Step 3: Chuẩn hóa màu sắc `CustomerHeroBannerSlider.tsx`**
  - Sử dụng ánh sáng nền phản chiếu và badge tone xanh lục bảo `#006948` + cam hổ phách.
  - Slide tự động giới thiệu combo cơm trưa doanh nghiệp và thực đơn eat clean.

- [ ] **Step 4: Commit Task 2**
  ```bash
  git add src/components/customer/CustomerDishCard.tsx src/components/customer/CustomerDishDetailModal.tsx src/components/customer/CustomerHeroBannerSlider.tsx
  git commit -m "feat(customer): enhance dish card, detail modal and appetizing hero banner slider"
  ```

---

### Task 3: Cấu Trúc Lưới Món Ăn Phân Mục & Thanh Danh Mục Cuộn (`CustomerCategoryFoodSections`)

**Files:**
- Modify: `src/components/customer/CustomerCategoryFoodSections.tsx`

**Interfaces:**
- `CustomerCategoryFoodSectionsProps`: `{ dishes: CustomerDishItem[]; isLoadingDishes: boolean; activeCategory: string; searchQuery: string; cart: CartItem[]; onAddToCart: (d, e) => void; onUpdateQuantity: (id, delta) => void; isLocked: boolean; }`

- [ ] **Step 1: Cập nhật thanh danh mục ẩm thực Sticky cuộn ngang**
  - Danh mục: 🌟 *Tất cả*, 🔥 *Ưu đãi & Bán chạy*, 🍱 *Combo cơm trưa*, 🍲 *Món Việt đậm đà*, 🥗 *Healthy & Salad*, 🥬 *Món chay thanh tịnh*, 🍹 *Đồ uống & Tráng miệng*.
  - Nút danh mục active sử dụng màu xanh `#006948` chữ trắng.

- [ ] **Step 2: Xây dựng các Section món ăn phân nhóm**
  - Nhóm món ăn theo từng danh mục với tiêu đề sinh động và lời dẫn hấp dẫn.
  - Render lưới responsive (1 cột trên mobile, 2-3 cột trên tablet, 4 cột trên desktop).
  - Tích hợp Modal xem chi tiết món ăn khi click vào ảnh/thẻ.

- [ ] **Step 3: Commit Task 3**
  ```bash
  git add src/components/customer/CustomerCategoryFoodSections.tsx
  git commit -m "feat(customer): implement categorized food sections and sticky category filter"
  ```

---

### Task 4: Tích Hợp Giỏ Hàng Trượt & Các View Quản Trị Nghiệp Vụ (`CustomerCartDrawer` & `CustomerManagementViews`)

**Files:**
- Modify: `src/components/customer/CustomerCartDrawer.tsx`
- Modify: `src/components/customer/CustomerManagementViews.tsx`

**Interfaces:**
- `CustomerCartDrawerProps`: `{ isOpen: boolean; onClose: () => void; cart: CartItem[]; onCheckout: () => Promise<void>; currentDebt: number; debtLimit: number; isLocked: boolean; }`
- `CustomerManagementViewsProps`: `{ activeView: "orders" | "wallet" | "plans" | null; onClose: () => void; }`

- [ ] **Step 1: Tinh chỉnh `CustomerCartDrawer.tsx` theo chuẩn màu `#006948`**
  - Hiển thị danh sách món đã chọn với nút tăng/giảm/xóa.
  - Ô nhập ghi chú đơn hàng cho đầu bếp.
  - Tùy chọn thanh toán: Ghi nợ tài khoản công ty hoặc Quét mã VietQR chuyển khoản.
  - Nút đặt đơn màu xanh `#006948` với hiệu ứng loading và toast xác nhận.

- [ ] **Step 2: Đồng bộ giao diện `CustomerManagementViews.tsx`**
  - Tab "Đơn cơm của tôi": Lịch sử đơn hàng, trạng thái, nút hủy đơn trước 10:00 AM.
  - Tab "Hạn mức & Ví nợ": Thống kê công nợ, sao kê lịch sử, modal quét mã VietQR gạch nợ.
  - Tab "Kế hoạch tuần": Bảng lịch thực đơn từ Thứ 2 đến Thứ 6 và nút đặt trước.

- [ ] **Step 3: Commit Task 4**
  ```bash
  git add src/components/customer/CustomerCartDrawer.tsx src/components/customer/CustomerManagementViews.tsx
  git commit -m "feat(customer): polish cart drawer and management views with brand color palette"
  ```

---

### Task 5: Tái Cấu Trúc Toàn Diện Trang Khách Hàng (`src/app/(customer)/customer/page.tsx`)

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Tái cấu trúc `page.tsx` thành container điều phối chuyên nghiệp**
  - Tích hợp `CustomerTopAnnouncement`, `CustomerHeaderBepHoa`, `CustomerHeroBannerSlider`, `CustomerCategoryFoodSections`, `CustomerCartDrawer`, `CustomerManagementViews`, `FloatingChatbot`.
  - Điều khiển chuyển tab mượt mà giữa:
    - Tab 1: `shop` (Thực đơn hôm nay: Hero Slider + Category Sections)
    - Tab 2: `orders` (Lịch sử đơn cơm & Hủy đơn)
    - Tab 3: `wallet` (Hạn mức & Công nợ doanh nghiệp)
    - Tab 4: `plans` (Kế hoạch đặt cơm theo tuần)
  - Giữ nguyên cơ chế tự động đồng bộ ngầm (focus event + 15s interval).
  - Tối ưu hiệu ứng bay hạt (flying particle) và animation giỏ hàng nảy hạt.

- [ ] **Step 2: Commit Task 5**
  ```bash
  git add src/app/\(customer\)/customer/page.tsx
  git commit -m "feat(customer): assemble restaurant-style customer page with tabbed views"
  ```

---

### Task 6: Kiểm Thử Toàn Diện, Xác Minh & Type Check (Verification)

**Files:**
- Test: Chạy build và type check toàn dự án.

- [ ] **Step 1: Chạy Type Check & Next.js Build**
  ```bash
  npm run build
  ```
  Xác nhận không có lỗi TypeScript, JSX hay cảnh báo hydration mismatch.

- [ ] **Step 2: Kiểm tra chức năng người dùng**
  - Kiểm tra thêm món, đổi số lượng trực tiếp trên thẻ.
  - Kiểm tra mở giỏ hàng trượt, đặt đơn hàng.
  - Kiểm tra chuyển các Tab (Đơn hàng, Ví nợ, Kế hoạch tuần).
  - Kiểm tra Chatbot AI ẩm thực.

- [ ] **Step 3: Commit hoàn tất**
  ```bash
  git commit --allow-empty -m "chore(customer): verify and complete restaurant-style customer layout"
  ```
