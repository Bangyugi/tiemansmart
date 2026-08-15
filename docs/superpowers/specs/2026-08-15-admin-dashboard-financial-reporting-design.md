# Thiết Kế Kết Nối Dữ Liệu Thật: Admin Dashboard & Báo Cáo Tài Chính

> **Trạng thái:** Đã thống nhất & sẵn sàng lập kế hoạch (Spec Validated)  
> **Tác giả:** Pair Programming with Superpowers  
> **Mục tiêu:** Chuyển đổi toàn bộ dữ liệu tĩnh (mock data) trên trang Bảng điều khiển Quản trị (`/admin`) và trang Báo cáo Tài chính & Đối soát Công nợ (`/admin/financial-reporting`) sang dữ liệu thời gian thực từ PostgreSQL thông qua Prisma ORM và Next.js Server Actions.

---

## 1. Tổng Quan Kiến Trúc (Architecture Overview)

Hệ thống sử dụng mô hình Next.js 16 App Router với React 19 Client Components kết nối trực tiếp tới Server Actions có Session Guard SSR (`createClient()`).

```mermaid
graph TD
    subgraph UI Layer
        AdminDash["Admin Dashboard (/admin)"]
        FinReport["Financial Reporting (/admin/financial-reporting)"]
    end

    subgraph Server Actions Layer (src/app/actions/analytics.ts)
        DashMetricsAction["getAdminDashboardMetricsAction(period)"]
        FinReportAction["getAdminFinancialReportAction(monthYear)"]
        ExportCsvAction["exportCompanyReconciliationCsvAction(monthYear)"]
    end

    subgraph Database Layer (PostgreSQL / Prisma)
        T_Order[(Order & OrderItem)]
        T_User[(User & Debt)]
        T_Company[(Company)]
        T_Txn[(DebtTransaction)]
        T_Statement[(MonthlyStatement)]
    end

    AdminDash -->|period: today / week / month| DashMetricsAction
    FinReport -->|monthYear: YYYY-MM| FinReportAction
    FinReport -->|Download CSV| ExportCsvAction

    DashMetricsAction --> T_Order
    DashMetricsAction --> T_User
    DashMetricsAction --> T_Company

    FinReportAction --> T_Order
    FinReportAction --> T_Company
    FinReportAction --> T_User
    FinReportAction --> T_Txn

    ExportCsvAction --> T_Order
    ExportCsvAction --> T_Company
    ExportCsvAction --> T_User
```

---

## 2. Đặc Tả Dữ Liệu & Server Actions API

### 2.1. File: `src/app/actions/analytics.ts`

```typescript
import { OrderStatus, TransactionType, UserRole } from '@prisma/client';
import { ActionResult } from '@/types/api';

// ==========================================
// 1. Dashboard Metrics DTOs
// ==========================================
export type DashboardPeriod = 'today' | 'week' | 'month';

export interface DashboardMetricItem {
  value: number;
  formattedValue: string;
  changePercentage: number;
  isPositive: boolean;
  desc: string;
}

export interface AdminDashboardMetricsDto {
  period: DashboardPeriod;
  revenue: DashboardMetricItem;
  orders: DashboardMetricItem;
  customers: {
    activeUsers: number;
    partnerCompanies: number;
    changePercentage: number;
    isPositive: boolean;
    desc: string;
  };
  debts: {
    totalBadDebt: number;
    usersExceedingLimitCount: number;
    changePercentage: number;
    isPositive: boolean;
    desc: string;
  };
  recentOrders: {
    id: string;
    orderCode: string;
    customerName: string;
    companyName: string;
    dishSummary: string;
    totalAmount: number;
    status: OrderStatus;
    createdAt: Date;
  }[];
  badDebtUsers: {
    id: string;
    fullName: string;
    companyName: string;
    phone: string;
    currentDebt: number;
    debtLimit: number;
  }[];
}

// ==========================================
// 2. Financial Report DTOs
// ==========================================
export interface AdminFinancialReportDto {
  monthYear: string; // YYYY-MM
  kpis: {
    totalRevenue: number;
    revenueGrowth: number;
    activeCustomersCount: number;
    weeklyGrowthRate: number;
    avgOrderValue: number;
  };
  revenueChart: {
    label: string; // "T2", "T3" hoặc "Tuần 1", "Tuần 2"
    revenue: number;
  }[];
  orderTrendsChart: {
    label: string;
    orderCount: number;
  }[];
  companyReconciliations: {
    companyId: string;
    companyName: string;
    totalEmployees: number;
    monthlyRevenue: number;
    accruedDebt: number;
    reconciliationStatus: 'paid' | 'pending_reconciliation' | 'overdue';
  }[];
}
```

### 2.2. Chi Tiết Server Actions:

1. **`getAdminDashboardMetricsAction(period: DashboardPeriod)`**:
   - **Xác thực**: Kiểm tra session Supabase `createClient()` và đối soát `role IN ['ADMIN', 'STAFF']`.
   - **Tính toán khoảng thời gian**:
     - `today`: Từ 00:00:00 đến 23:59:59 hôm nay (múi giờ GMT+7). So sánh với hôm qua.
     - `week`: 7 ngày gần nhất so với 7 ngày liền trước.
     - `month`: Từ ngày 1 của tháng hiện tại so với tháng trước.
   - **Doanh thu**: `SUM(Order.totalAmount)` với `status != CANCELLED`.
   - **Số đơn**: `COUNT(Order.id)` với `status != CANCELLED`.
   - **Người dùng đặt cơm**: `COUNT(DISTINCT Order.userId)` và `COUNT(DISTINCT Order.companyId)`.
   - **Cảnh báo nợ**: Truy vấn danh sách người dùng có `currentDebt >= debtLimit` (mặc định >= 300.000đ).
   - **Đơn hàng gần đây**: Lấy 10 đơn mới nhất kèm tên khách hàng, tên công ty và snapshot món ăn.

2. **`getAdminFinancialReportAction(monthYear?: string)`**:
   - Mặc định lấy tháng hiện tại (`YYYY-MM`).
   - Tổng hợp doanh thu, số đơn, AOV (Average Order Value = `totalRevenue / totalOrders`).
   - Nhóm dữ liệu biểu đồ SVG theo chu kỳ (7 ngày gần nhất hoặc 4 tuần trong tháng).
   - Tổng hợp công nợ đối soát theo từng doanh nghiệp `Company`:
     - `totalEmployees`: Số lượng nhân viên công ty (`_count.users`).
     - `monthlyRevenue`: Tổng tiền các đơn thành công trong tháng của công ty.
     - `accruedDebt`: Tổng số dư nợ hiện tại của toàn bộ nhân viên công ty (`SUM(User.currentDebt)`).
     - `reconciliationStatus`: 
       - `paid` nếu `accruedDebt === 0`.
       - `pending_reconciliation` nếu `0 < accruedDebt <= 5.000.000đ` và không có user vi phạm hạn mức.
       - `overdue` nếu `accruedDebt > 5.000.000đ` hoặc có nhân sự bị khóa/vượt nợ.

3. **`exportCompanyReconciliationCsvAction(monthYear: string, companyId?: string)`**:
   - Truy vấn chi tiết toàn bộ đơn hàng trong tháng.
   - Tạo chuỗi CSV có tiền tố `\uFEFF` (UTF-8 BOM) để Microsoft Excel hiển thị đầy đủ tiếng Việt có dấu.
   - Các cột:
     `Mã Đơn, Doanh Nghiệp, Khách Hàng, Số Điện Thoại, Ngày Đặt, Danh Sách Món, Tổng Tiền (VND), Trạng Thái Đơn, Nợ Hiện Tại (VND)`.

---

## 3. Thiết Kế Giao Diện & Tương Tác Người Dùng (UI / UX)

### 3.1. Admin Dashboard (`src/app/(admin)/admin/page.tsx`)
- **Bộ lọc thời gian**: Các nút chọn "Hôm nay", "Tuần này", "Tháng này" cập nhật dữ liệu mượt mà qua React State và `getAdminDashboardMetricsAction(period)`.
- **Thẻ KPI Bento**: Hiển thị giá trị tiền tệ định dạng tiếng Việt chuẩn (`formatPrice`), tỷ lệ phần trăm tăng/giảm màu xanh/đỏ rõ ràng.
- **Danh sách đơn gần đây (Live Recent Orders)**:
  - Hiển thị badge trạng thái (PENDING, PREPARING, DELIVERED, CANCELLED).
  - Định dạng thời gian thân thiện (ví dụ: `10:42 AM`, `Hôm nay 10:42`).
- **Danh sách Cảnh báo nợ (Bad Debts)**:
  - Hiển thị danh sách khách hàng có nợ cao kèm nút gọi điện thoại nhanh `tel:...`.
- **Loading Skeleton**: Hiển thị khung xương mượt mà trong lúc fetch dữ liệu kỳ mới.

### 3.2. Báo Cáo Tài Chính (`src/app/(admin)/admin/financial-reporting/page.tsx`)
- **Biểu đồ SVG Cột Doanh Thu**:
  - Tự động co giãn chiều cao theo giá trị doanh thu thực tế lớn nhất trong kỳ `maxRevenue`.
  - Tự động hiển thị nhãn trục Y (0, 10M, 20M, 30M...) tương ứng.
  - Hover hiển thị tooltip chi tiết.
- **Biểu đồ SVG Đường Xu Hướng**:
  - Kết nối các điểm dữ liệu thực tế bằng đường cong gradient cam `stroke="#fd761a"`.
- **Bảng Đối Soát Doanh Nghiệp**:
  - Render danh sách công ty đối tác từ DB, hiển thị tổng nhân sự, doanh thu tháng và nợ lũy kế.
- **Nút Xuất Báo Cáo**:
  - Nút "Xuất báo cáo tháng này" có spinner loading `Loader2`, tạo Blob URL và tải file `.csv` ngay lập tức về máy người dùng.

---

## 4. Xử Lý Trường Hợp Biên & An Toàn Dữ Liệu (Edge Cases & Resilience)

1. **Chia cho 0 (Division by Zero)**:
   - Khi tính tỷ lệ tăng trưởng % nếu kỳ trước chưa có doanh thu (0đ), fallback an toàn `+100%` hoặc `0%`, không gây lỗi `NaN`/`Infinity`.
2. **Dữ liệu trống (Empty State)**:
   - Nếu ngày mới chưa có đơn hàng, Dashboard hiển thị `0đ`, `0 đơn`, biểu đồ SVG vẽ baseline phẳng và bảng hiển thị thông báo "Chưa có đơn hàng nào phát sinh".
3. **Định dạng tiền tệ nhất quán**:
   - Sử dụng hàm `formatPrice` deterministic để loại bỏ hoàn toàn lỗi React SSR Hydration mismatch.
4. **Bảo mật phân quyền**:
   - Chặn người dùng không có quyền `ADMIN` hoặc `STAFF`, trả về lỗi `{ success: false, error: 'Unauthorized' }`.

---

## 5. Kế Hoạch Kiểm Thử (Verification Plan)

### 5.1. Automated Test Script (`scripts/test-analytics-actions.ts`)
- [ ] Kiểm thử `getAdminDashboardMetricsAction` với các tham số `'today'`, `'week'`, `'month'` trả về dữ liệu đúng kiểu và không lỗi.
- [ ] Kiểm thử `getAdminFinancialReportAction` với tháng hiện tại trả về danh sách công ty và điểm dữ liệu biểu đồ hợp lệ.
- [ ] Kiểm thử `exportCompanyReconciliationCsvAction` trả về chuỗi CSV có chứa tiền tố UTF-8 BOM `\uFEFF` và các header bắt buộc.

### 5.2. Build & Type Checking
- [ ] Chạy `npm run build` để kiểm tra 100% tính toàn vẹn kiểu dữ liệu TypeScript và Next.js App Router rules.
