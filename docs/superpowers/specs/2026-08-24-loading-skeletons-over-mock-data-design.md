# Thiết Kế: Thay Thế Mock Data Bằng Loading Skeletons Toàn Diện

## 1. Mục Tiêu
Loại bỏ hoàn toàn việc hiển thị dữ liệu giả định (mock data), các giá trị khởi tạo cứng (hardcoded defaults như tên "Alex", số điện thoại mẫu, thông báo giả) hoặc màn hình chớp tắt dữ liệu rỗng trong khi ứng dụng đang kết nối và nạp dữ liệu từ backend/database. Thay vào đó, xây dựng và hiển thị các thành phần **Skeleton Loading** (hiệu ứng shimmer/pulse với kích thước khớp chính xác với layout thực tế) nhằm nâng cao trải nghiệm người dùng, chống giật layout (Cumulative Layout Shift - CLS) và đảm bảo tính chuyên nghiệp.

---

## 2. Chi Tiết Các Vị Trí Cần Thay Đổi

### 2.1. Phía Khách Hàng (Customer Side)

#### 2.1.1. Trang Chính Khách Hàng (`src/app/(customer)/customer/page.tsx`)
- **Khởi tạo State**:
  - `profileName`: Khởi tạo `""` (thay vì `"Alex"`).
  - `profilePhone`: Khởi tạo `""` (thay vì `"0901234567"`).
  - `profileCompany`: Khởi tạo `""` (thay vì `"TechGlobal Solutions"`).
  - `notifications`: Khởi tạo `[]` (thay vì 2 thông báo mock cứng).
- **Thẻ Hạn mức & Công nợ (Allowance Card)**:
  - Khi `isLoadingProfile` là `true`: Hiển thị Skeleton Bento Card với thanh tiến độ và số tiền dạng pulse.
- **Thẻ Khóa Sổ Nhận Đơn (Cutoff Timer)**:
  - Khi `isLoadingCutoff` là `true`: Hiển thị Skeleton trạng thái khóa sổ thay vì số `00:00:00` hoặc text mặc định.
- **Tab Ví Công Nợ (`activeTab === 'wallet'`)**:
  - Khi `isLoadingProfile` hoặc `isLoadingTransactions`: Hiển thị Skeleton cho banner tổng nợ lũy kế cá nhân.

#### 2.1.2. Component Skeletons Mở Rộng (`src/components/skeletons/CustomerSkeletons.tsx`)
- Bổ sung các Skeleton components:
  - `AllowanceCardSkeleton`: Skeleton cho widget hạn mức nợ tuần của khách hàng.
  - `CutoffStatusSkeleton`: Skeleton cho widget đếm ngược giờ khóa sổ.
  - `WalletSummarySkeleton`: Skeleton cho thẻ tổng quan ví công nợ.
  - `DishCardSkeleton`: Skeleton cho thẻ món ăn đơn lẻ (dùng chung cho mọi grid).
  - `MetricCardSkeleton`: Skeleton cho thẻ KPI thống kê.

#### 2.1.3. Modal Quản Lý Khách Hàng (`src/components/customer/CustomerManagementViews.tsx`)
- **Tab Hạn Mức & Công Nợ**:
  - Khi `isLoadingTransactions` hoặc `isLoadingProfile`: Hiển thị 3 Skeleton Cards cho (Dư nợ hiện tại, Hạn mức khả dụng, Hạn mức tối đa) và thanh tiến độ.

#### 2.1.4. Phân Mục Món Ăn Bếp Hoa (`src/components/customer/CustomerCategoryFoodSections.tsx`)
- Nhận prop `isLoadingDishes` hoặc lấy từ `useCustomerStore`.
- Khi `isLoadingDishes` là `true`: Hiển thị lưới Skeleton Dish Cards thay vì hiển thị "Chưa có món trong danh mục này".

#### 2.1.5. Trang Hồ Sơ Khách Hàng (`src/app/(customer)/customer/profile/page.tsx`)
- **Tab Tài Chính & Dinh Dưỡng**:
  - Hiển thị Skeleton cho các thẻ chỉ số khi `isLoadingProfile` đang nạp dữ liệu.

---

### 2.2. Phía Quản Trị Viên (Admin Side)

#### 2.2.1. Trang Điều Phối Xuất Bếp (`src/app/(admin)/admin/order-dispatcher/page.tsx`)
- **3 Thẻ KPI chỉ số (Tổng suất, Tổng đơn, Doanh thu)**:
  - Khi `isLoadingSummary`: Hiển thị Skeleton Pulse thay vì hiển thị `...`.
- **Tab Bếp Nấu (Kitchen Prep)**:
  - Khi `isLoadingSummary`: Hiển thị lưới 6 thẻ Skeleton món ăn cần chuẩn bị.
- **Tab Đóng Gói (Packing & Delivery)**:
  - Khi `isLoadingSummary`: Hiển thị Skeleton nhóm doanh nghiệp và bảng đơn hàng.

#### 2.2.2. Trang Lập Thực Đơn (`src/app/(admin)/admin/menu-builder/page.tsx`)
- **Thư viện món ăn bên phải (Dish Library Sidebar)**:
  - Khi `loadingInitial` hoặc `isLoadingDishes`: Hiển thị danh sách 5-6 Skeleton items món ăn thư viện.

---

## 3. Kế Hoạch Kiểm Tra & Đánh Giá (Verification)
1. **Kiểm tra trạng thái nạp dữ liệu**:
   - Reload trang với mạng chậm hoặc kiểm tra vòng đời `isLoading` từ Zustand store.
   - Xác nhận không còn chữ "Alex", "TechGlobal Solutions" hay các thông báo giả định xuất hiện.
   - Xác nhận tất cả các widget chuyển đổi mượt mà từ Skeleton sang dữ liệu thật mà không gây giật layout.
2. **Kiểm tra tương tác**:
   - Chuyển đổi qua lại các tab (Shop, Orders, Wallet, Settings) trên customer side.
   - Chuyển đổi ngày và các tab (Kitchen, Packing) trên admin order dispatcher.
3. **Build test**:
   - Chạy lệnh kiểm tra type và build của Next.js để đảm bảo không có lỗi linter/typescript.
