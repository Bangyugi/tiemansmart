# Kế Hoạch Triển Khai Giao Diện Khách Hàng Phong Cách Bếp Hoa

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi toàn diện giao diện trang Đặt món của khách hàng (`/customer`) sang phong cách E-commerce ẩm thực hiện đại theo chuẩn mẫu Bếp Hoa (`bephoa.vn`), bảo toàn 100% các tính năng nghiệp vụ (Công nợ công ty, Kế hoạch tuần, Đơn hàng, Chatbot AI, VietQR).

**Architecture:** Áp dụng kiến trúc Component hóa phân tách rõ ràng trách nhiệm. Các thành phần giao diện gồm Top Announcement, Bếp Hoa Main Header, Mega Navbar với Danh mục & Tìm kiếm gợi ý, Hero Banner Slider, Lưới món ăn phân theo danh mục (Category Food Grid), và các Slide-over Drawer quản lý (Giỏ hàng & Thanh toán, Lịch sử đơn hàng, Hạn mức & Công nợ, Kế hoạch tuần).

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Lucide React, Motion (Framer Motion).

## Global Constraints
- Bảo toàn đầy đủ tất cả Server Actions hiện có (`createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction`, `getWeeklyMenuPlansAction`, `getDishesAction`, `getCurrentUserProfile`).
- Giữ nguyên màu sắc và Design Token hệ thống, kết hợp các điểm nhấn thương hiệu Bếp Hoa (Đỏ ruby `#B5292F`, Xanh lá tự nhiên `#629050`, Nền kem ấm áp).
- Định dạng tiền tệ VND chuẩn deterministic (`formatPrice`) tránh lỗi Hydration Mismatch.

---

### Task 1: Top Notification Banner & Bếp Hoa Header Component

**Files:**
- Create: `src/components/customer/CustomerTopAnnouncement.tsx`
- Create: `src/components/customer/CustomerHeaderBepHoa.tsx`

**Interfaces:**
- `CustomerTopAnnouncement`: `timeRemaining: string`, `isLocked: boolean`
- `CustomerHeaderBepHoa`: `userProfile: UserProfile | null`, `cartCount: number`, `cartTotal: number`, `onOpenCart: () => void`, `onOpenOrders: () => void`, `onOpenWallet: () => void`, `onOpenPlans: () => void`, `onSignOut: () => Promise<void>`

- [ ] **Step 1: Viết Component `CustomerTopAnnouncement.tsx`**
  - Hiển thị thông báo thời gian chốt đơn trước 10:00 AM kèm đồng hồ đếm ngược sinh động.
  - Hỗ trợ nút đóng (dismiss) và lưu trạng thái vào localStorage/sessionStorage.

- [ ] **Step 2: Viết Component `CustomerHeaderBepHoa.tsx`**
  - Logo Tiệm Ăn Smart với phong cách ẩm thực Bếp Hoa.
  - Dropdown chọn Chi nhánh / Địa điểm văn phòng công ty.
  - Hotline gọi nhanh (`088.815.1618`).
  - Nút Giỏ Hàng thông minh: `Giỏ - X món - Y đ` có badge số lượng và hiệu ứng động.
  - Avatar người dùng tích hợp menu Popover: Đơn cơm của tôi, Hạn mức & Công nợ, Kế hoạch tuần, Cài đặt cá nhân, Đăng xuất.

- [ ] **Step 3: Kiểm thử tính độc lập của Header và Notification**
- [ ] **Step 4: Commit Task 1**

---

### Task 2: Mega Navigation & Live Search Bar Component

**Files:**
- Create: `src/components/customer/CustomerMegaNavbar.tsx`

**Interfaces:**
- `CustomerMegaNavbar`: `categories: { id: string; name: string; icon?: string; count?: number }[]`, `activeCategory: string`, `onSelectCategory: (catId: string) => void`, `searchQuery: string`, `onSearchChange: (q: string) => void`, `dishSuggestions: { id: string; name: string; price: number; imageUrl: string }[]`, `onSelectSuggestion: (dishId: string) => void`

- [ ] **Step 1: Xây dựng Dropdown Mega Menu đa tầng "Danh mục"**
  - Hỗ trợ menu cấp 1 (Danh mục chính) và menu cấp 2 (Danh mục con) khi hover / click.
- [ ] **Step 2: Xây dựng thanh cuộn ngang Quick Category Links**
  - Các danh mục nổi bật: `Ưu đãi hôm nay`, `Combo ăn trưa`, `Món Việt`, `Healthy & Ăn kiêng`, `Đồ uống`.
  - Hiệu ứng active pill nổi bật.
- [ ] **Step 3: Xây dựng ô Tìm kiếm Live Search có Suggestion Popover**
  - Gợi ý món ăn tức thì khi gõ từ khóa, click chuyển nhanh đến món ăn.
- [ ] **Step 4: Commit Task 2**

---

### Task 3: Hero Banner Slider Carousel Component

**Files:**
- Create: `src/components/customer/CustomerHeroBannerSlider.tsx`

**Interfaces:**
- `CustomerHeroBannerSlider`: `banners?: { id: string; imageUrl: string; title: string; link?: string }[]`

- [ ] **Step 1: Xây dựng Banner Carousel tự động chuyển slide**
  - Banner đồ họa chất lượng cao giới thiệu thực đơn ngày và ưu đãi doanh nghiệp.
  - Hiệu ứng làm mờ phản chiếu nền (`background-blur reflection`) chuẩn phong cách Bếp Hoa.
  - Các nút chuyển slide (Prev / Next) và thanh chấm tròn Pagination.
- [ ] **Step 2: Commit Task 3**

---

### Task 4: Lưới Món Ăn Phân Theo Danh Mục (Category Food Sections)

**Files:**
- Create: `src/components/customer/CustomerCategoryFoodSections.tsx`
- Create: `src/components/customer/CustomerDishCard.tsx`
- Create: `src/components/customer/CustomerDishDetailModal.tsx`

**Interfaces:**
- `CustomerDishCard`: `dish: CustomerDishItem`, `cartQuantity: number`, `onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void`, `onUpdateQuantity: (dishId: string, delta: number) => void`, `onOpenDetail: (dish: CustomerDishItem) => void`, `isLocked: boolean`
- `CustomerCategoryFoodSections`: `dishes: CustomerDishItem[]`, `activeCategory: string`, `searchQuery: string`, `cart: CartItem[]`, `onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void`, `onUpdateQuantity: (dishId: string, delta: number) => void`, `isLocked: boolean`

- [ ] **Step 1: Viết Card Món Ăn phong cách Bếp Hoa (`CustomerDishCard.tsx`)**
  - Ảnh món ăn sắc nét với Watermark Frame & Badge giảm giá / Bán chạy.
  - Tên món, mô tả, calo, giá niêm yết và giá bán.
  - Bộ nút tăng giảm số lượng (+/-) hoặc nút Thêm vào giỏ hàng.
- [ ] **Step 2: Viết Modal Xem Chi Tiết Món Ăn (`CustomerDishDetailModal.tsx`)**
  - Xem ảnh lớn, thông tin dinh dưỡng (Calories, Protein, Carbs, Fat), mô tả thành phần.
- [ ] **Step 3: Tổ chức Grid món ăn phân theo từng danh mục**
  - Gom nhóm món ăn theo từng danh mục có tiêu đề section và icon bắt mắt.
- [ ] **Step 4: Commit Task 4**

---

### Task 5: Slide-over Drawers Tiện Ích & Tích Hợp Toàn Diện Trang `/customer`

**Files:**
- Create: `src/components/customer/CustomerCartDrawer.tsx`
- Create: `src/components/customer/CustomerManagementViews.tsx`
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- `CustomerCartDrawer`: Giỏ hàng slide-over bên phải, ghi chú đơn hàng, tính tổng, phương thức thanh toán VietQR / Công nợ.
- `CustomerManagementViews`: Modal/Drawer xem Đơn hàng của tôi, Hạn mức & Công nợ, Kế hoạch tuần.

- [ ] **Step 1: Viết `CustomerCartDrawer.tsx`**
  - Danh sách món trong giỏ, tăng/giảm/xóa món.
  - Tổng kết đơn hàng và popup quét mã VietQR / Trừ công nợ công ty.
- [ ] **Step 2: Viết `CustomerManagementViews.tsx`**
  - Tab "Đơn cơm của tôi": Lịch sử đơn hàng, trạng thái, hủy đơn.
  - Tab "Hạn mức & Công nợ": Dư nợ, hạn mức còn lại, sao kê lịch sử.
  - Tab "Kế hoạch tuần": Chọn món cho từng ngày trong tuần.
- [ ] **Step 3: Tái cấu trúc `src/app/(customer)/customer/page.tsx`**
  - Tích hợp tất cả các component Bếp Hoa mới.
  - Loại bỏ Sidebar cố định bên trái, biến toàn bộ layout thành Full-width E-commerce responsive.
  - Giữ nguyên Floating Chatbot và AI Recommendation Banner.
- [ ] **Step 4: Commit Task 5**

---

### Task 6: Kiểm Thử Toàn Diện & Tối Ưu Hóa (Verification)

**Files:**
- Test verification via TypeScript build and browser testing.

- [ ] **Step 1: Chạy Typecheck & Build Next.js**
  - Run: `npm run build` hoặc `npx tsc --noEmit`
- [ ] **Step 2: Kiểm thử tương tác người dùng**
  - Thêm món vào giỏ, kiểm tra hiệu ứng nảy icon và tổng tiền ở Header.
  - Đổi danh mục, tìm kiếm món ăn theo gợi ý.
  - Đặt đơn hàng thành công và kiểm tra hiển thị trong mục "Đơn cơm của tôi".
  - Kiểm tra xem sao kê công nợ và kế hoạch tuần.
- [ ] **Step 3: Commit Hoàn Tất**
