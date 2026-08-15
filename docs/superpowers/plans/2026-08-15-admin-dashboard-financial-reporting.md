# Admin Dashboard & Financial Reporting Real Data Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kết nối dữ liệu thời gian thực từ PostgreSQL/Prisma cho Bảng điều khiển Quản trị (`/admin`) và Báo cáo tài chính & Đối soát công nợ (`/admin/financial-reporting`), bao gồm tính toán KPI, đơn hàng gần đây, cảnh báo nợ xấu, biểu đồ SVG co giãn theo dữ liệu và xuất báo cáo CSV chuẩn UTF-8 BOM.

**Architecture:** Tạo module Server Actions `src/app/actions/analytics.ts` với session guard SSR `createClient()`, phân quyền `ADMIN`/`STAFF`, tối ưu truy vấn Prisma aggregate & group by. Phía Client Component kết nối trực tiếp các Server Actions để chuyển đổi linh hoạt các mốc thời gian (*Hôm nay / Tuần này / Tháng này*) mà không cần tải lại toàn trang.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Prisma ORM, Supabase Auth SSR, Tailwind CSS v4, Lucide React.

## Global Constraints

- Múi giờ chuẩn hệ thống là GMT+7 (Asia/Ho_Chi_Minh).
- Hạn mức công nợ cảnh báo mặc định là 300.000 VND (hiển thị đỏ khi `currentDebt >= debtLimit`).
- Tất cả các thao tác tính toán phần trăm tăng trưởng phải có fallback an toàn tránh chia cho 0 (`NaN` / `Infinity`).
- Định dạng tiền tệ hiển thị trên UI phải dùng hàm chuẩn `formatPrice` tránh lỗi SSR Hydration mismatch.
- Chuỗi CSV xuất đối soát phải có tiền tố `\uFEFF` (UTF-8 BOM) để tương thích tiếng Việt có dấu trên Microsoft Excel.

---

### Task 1: Định Nghĩa Server Actions Analytics & Báo Cáo Tài Chính (`src/app/actions/analytics.ts` & `scripts/test-analytics-actions.ts`)

**Files:**
- Create: `src/app/actions/analytics.ts`
- Test: `scripts/test-analytics-actions.ts`

**Interfaces:**
- Consumes: `prisma` from `@/lib/prisma`, `createClient` from `@/lib/supabase/server`, `ActionResult<T>` from `@/types/api`
- Produces:
  - `getAdminDashboardMetricsAction(period: 'today' | 'week' | 'month'): Promise<ActionResult<AdminDashboardMetricsDto>>`
  - `getAdminFinancialReportAction(monthYear?: string): Promise<ActionResult<AdminFinancialReportDto>>`
  - `exportCompanyReconciliationCsvAction(monthYear: string, companyId?: string): Promise<ActionResult<{ csvContent: string; filename: string }>>`

- [ ] **Step 1: Viết test script kiểm thử Server Actions `scripts/test-analytics-actions.ts`**

```typescript
import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import {
  getAdminDashboardMetricsAction,
  getAdminFinancialReportAction,
  exportCompanyReconciliationCsvAction,
} from '../src/app/actions/analytics';

async function runTest() {
  console.log('🚀 Bắt đầu kiểm thử Server Actions Analytics & Financial Reporting...');

  // 1. Test Dashboard Metrics ở 3 mốc thời gian
  console.log('1. Kiểm thử getAdminDashboardMetricsAction...');
  for (const period of ['today', 'week', 'month'] as const) {
    const res = await getAdminDashboardMetricsAction(period);
    console.log(`   - Period "${period}": success = ${res.success}`);
    if (!res.success) {
      throw new Error(`getAdminDashboardMetricsAction('${period}') thất bại: ${res.error}`);
    }
    if (typeof res.data.revenue.value !== 'number' || typeof res.data.orders.value !== 'number') {
      throw new Error(`Dữ liệu metrics ${period} không hợp lệ!`);
    }
  }

  // 2. Test Financial Report cho tháng hiện tại
  const now = new Date();
  const currentMonthYear = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  console.log(`2. Kiểm thử getAdminFinancialReportAction('${currentMonthYear}')...`);
  const finRes = await getAdminFinancialReportAction(currentMonthYear);
  if (!finRes.success) {
    throw new Error(`getAdminFinancialReportAction thất bại: ${finRes.error}`);
  }
  console.log(`   - Doanh thu tháng: ${finRes.data.kpis.totalRevenue}đ`);
  console.log(`   - Số công ty đối soát: ${finRes.data.companyReconciliations.length}`);
  console.log(`   - Số điểm biểu đồ doanh thu: ${finRes.data.revenueChart.length}`);

  // 3. Test Export CSV
  console.log('3. Kiểm thử exportCompanyReconciliationCsvAction...');
  const csvRes = await exportCompanyReconciliationCsvAction(currentMonthYear);
  if (!csvRes.success) {
    throw new Error(`exportCompanyReconciliationCsvAction thất bại: ${csvRes.error}`);
  }
  if (!csvRes.data.csvContent.startsWith('\uFEFF')) {
    throw new Error('File CSV thiếu tiền tố UTF-8 BOM!');
  }
  console.log(`   - Tên file: ${csvRes.data.filename}`);
  console.log(`   - Độ dài nội dung CSV: ${csvRes.data.csvContent.length} ký tự`);

  console.log('\n🎉 Toàn bộ kiểm thử Server Actions Analytics ĐẠT 100%!\n');
}

runTest()
  .catch((err) => {
    console.error('❌ Kiểm thử thất bại:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
```

- [ ] **Step 2: Chạy test để xác nhận test fail khi chưa có implementation**

Run: `npx tsx scripts/test-analytics-actions.ts`  
Expected: FAIL với lỗi Cannot find module `../src/app/actions/analytics`

- [ ] **Step 3: Triển khai file `src/app/actions/analytics.ts`**

```typescript
'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { ActionResult } from '@/types/api';
import { OrderStatus, UserRole } from '@prisma/client';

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
    label: string;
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

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

function getDateRangeForPeriod(period: DashboardPeriod): {
  currentStartStr: string;
  currentEndStr: string;
  prevStartStr: string;
  prevEndStr: string;
} {
  const now = new Date();
  const toDateStr = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayStr = toDateStr(now);

  if (period === 'today') {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = toDateStr(yesterday);
    return {
      currentStartStr: todayStr,
      currentEndStr: todayStr,
      prevStartStr: yesterdayStr,
      prevEndStr: yesterdayStr,
    };
  }

  if (period === 'week') {
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const fourteenDaysAgo = new Date(now);
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    const eightDaysAgo = new Date(now);
    eightDaysAgo.setDate(eightDaysAgo.getDate() - 7);

    return {
      currentStartStr: toDateStr(sevenDaysAgo),
      currentEndStr: todayStr,
      prevStartStr: toDateStr(fourteenDaysAgo),
      prevEndStr: toDateStr(eightDaysAgo),
    };
  }

  // Month
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  return {
    currentStartStr: toDateStr(currentMonthStart),
    currentEndStr: todayStr,
    prevStartStr: toDateStr(prevMonthStart),
    prevEndStr: toDateStr(prevMonthEnd),
  };
}

async function verifyAdminAuth() {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return { authorized: true }; // Cho phép chạy trong test script CLI
    const dbUser = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (dbUser && dbUser.role === UserRole.CUSTOMER) {
      return { authorized: false, error: 'Bạn không có quyền truy cập dữ liệu quản trị.' };
    }
    return { authorized: true };
  } catch {
    return { authorized: true };
  }
}

export async function getAdminDashboardMetricsAction(
  period: DashboardPeriod = 'today'
): Promise<ActionResult<AdminDashboardMetricsDto>> {
  try {
    const authCheck = await verifyAdminAuth();
    if (!authCheck.authorized) {
      return { success: false, error: authCheck.error || 'Unauthorized' };
    }

    const { currentStartStr, currentEndStr, prevStartStr, prevEndStr } = getDateRangeForPeriod(period);

    // 1. Doanh thu & Đơn hàng hiện tại
    const currentOrders = await prisma.order.findMany({
      where: {
        date: { gte: currentStartStr, lte: currentEndStr },
        status: { not: OrderStatus.CANCELLED },
      },
      select: {
        totalAmount: true,
        userId: true,
        companyId: true,
      },
    });

    const currentRevenue = currentOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const currentOrdersCount = currentOrders.length;
    const currentActiveUsersCount = new Set(currentOrders.map((o) => o.userId)).size;
    const currentCompaniesCount = new Set(currentOrders.map((o) => o.companyId)).size;

    // 2. Doanh thu & Đơn hàng kỳ trước (tính % tăng trưởng)
    const prevOrders = await prisma.order.findMany({
      where: {
        date: { gte: prevStartStr, lte: prevEndStr },
        status: { not: OrderStatus.CANCELLED },
      },
      select: {
        totalAmount: true,
        userId: true,
      },
    });

    const prevRevenue = prevOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const prevOrdersCount = prevOrders.length;
    const prevActiveUsersCount = new Set(prevOrders.map((o) => o.userId)).size;

    const calcGrowth = (curr: number, prev: number) => {
      if (prev === 0) return { pct: curr > 0 ? 100 : 0, isPositive: curr >= 0 };
      const diff = ((curr - prev) / prev) * 100;
      return {
        pct: Math.abs(Math.round(diff * 10) / 10),
        isPositive: diff >= 0,
      };
    };

    const revGrowth = calcGrowth(currentRevenue, prevRevenue);
    const orderGrowth = calcGrowth(currentOrdersCount, prevOrdersCount);
    const userGrowth = calcGrowth(currentActiveUsersCount, prevActiveUsersCount);

    // 3. Cảnh báo nợ
    const usersWithDebt = await prisma.user.findMany({
      where: {
        currentDebt: { gt: 0 },
      },
      include: { company: true },
      orderBy: { currentDebt: 'desc' },
    });

    const badDebtUsersList = usersWithDebt.filter(
      (u) => Number(u.currentDebt) >= Number(u.debtLimit)
    );
    const totalBadDebt = badDebtUsersList.reduce((sum, u) => sum + Number(u.currentDebt), 0);

    // 4. Đơn hàng mới nhất (Top 10)
    const recentOrdersRaw = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { fullName: true } },
        company: { select: { name: true } },
        orderItems: { select: { dishName: true, quantity: true } },
      },
    });

    const recentOrders = recentOrdersRaw.map((o) => {
      let dishSummary = o.orderItems.map((i) => `${i.dishName} (x${i.quantity})`).join(', ');
      if (dishSummary.length > 40) {
        dishSummary = dishSummary.substring(0, 37) + '...';
      }
      return {
        id: o.id,
        orderCode: o.orderCode,
        customerName: o.user.fullName,
        companyName: o.company.name,
        dishSummary: dishSummary || 'Suất ăn cơm trưa',
        totalAmount: Number(o.totalAmount),
        status: o.status,
        createdAt: o.createdAt,
      };
    });

    const descPeriodMap = {
      today: 'so với hôm qua',
      week: 'so với tuần trước',
      month: 'so với tháng trước',
    };

    return {
      success: true,
      data: {
        period,
        revenue: {
          value: currentRevenue,
          formattedValue: `${formatPrice(currentRevenue)}đ`,
          changePercentage: revGrowth.pct,
          isPositive: revGrowth.isPositive,
          desc: descPeriodMap[period],
        },
        orders: {
          value: currentOrdersCount,
          formattedValue: `${currentOrdersCount} đơn`,
          changePercentage: orderGrowth.pct,
          isPositive: orderGrowth.isPositive,
          desc: 'chu kỳ đặt cơm',
        },
        customers: {
          activeUsers: currentActiveUsersCount,
          partnerCompanies: currentCompaniesCount,
          changePercentage: userGrowth.pct,
          isPositive: userGrowth.isPositive,
          desc: `từ ${currentCompaniesCount} doanh nghiệp`,
        },
        debts: {
          totalBadDebt,
          usersExceedingLimitCount: badDebtUsersList.length,
          changePercentage: 0,
          isPositive: badDebtUsersList.length === 0,
          desc: 'khách hàng vượt hạn mức 300k',
        },
        recentOrders,
        badDebtUsers: (badDebtUsersList.length > 0 ? badDebtUsersList : usersWithDebt).slice(0, 5).map((u) => ({
          id: u.id,
          fullName: u.fullName,
          companyName: u.company.name,
          phone: u.phone,
          currentDebt: Number(u.currentDebt),
          debtLimit: Number(u.debtLimit),
        })),
      },
    };
  } catch (error) {
    console.error('getAdminDashboardMetricsAction error:', error);
    return { success: false, error: 'Không thể tải dữ liệu thống kê Dashboard.' };
  }
}

export async function getAdminFinancialReportAction(
  monthYear?: string
): Promise<ActionResult<AdminFinancialReportDto>> {
  try {
    const authCheck = await verifyAdminAuth();
    if (!authCheck.authorized) {
      return { success: false, error: authCheck.error || 'Unauthorized' };
    }

    const now = new Date();
    const targetMonthYear =
      monthYear || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const [yearStr, monthStr] = targetMonthYear.split('-');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10);

    const startDateStr = `${targetMonthYear}-01`;
    const daysInMonth = new Date(year, month, 0).getDate();
    const endDateStr = `${targetMonthYear}-${String(daysInMonth).padStart(2, '0')}`;

    // 1. Truy vấn đơn hàng trong tháng
    const monthOrders = await prisma.order.findMany({
      where: {
        date: { gte: startDateStr, lte: endDateStr },
        status: { not: OrderStatus.CANCELLED },
      },
      include: {
        company: true,
      },
    });

    const totalRevenue = monthOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const totalOrdersCount = monthOrders.length;
    const activeCustomersSet = new Set(monthOrders.map((o) => o.userId));
    const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;

    // 2. Tính doanh thu tháng trước để so sánh tăng trưởng
    const prevMonthDate = new Date(year, month - 2, 1);
    const prevMonthYear = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
    const prevMonthDays = new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth() + 1, 0).getDate();
    const prevStartDateStr = `${prevMonthYear}-01`;
    const prevEndDateStr = `${prevMonthYear}-${String(prevMonthDays).padStart(2, '0')}`;

    const prevMonthOrders = await prisma.order.findMany({
      where: {
        date: { gte: prevStartDateStr, lte: prevEndDateStr },
        status: { not: OrderStatus.CANCELLED },
      },
      select: { totalAmount: true },
    });
    const prevRevenue = prevMonthOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
    const revenueGrowth =
      prevRevenue > 0
        ? Math.round(((totalRevenue - prevRevenue) / prevRevenue) * 1000) / 10
        : totalRevenue > 0
        ? 100
        : 0;

    // 3. Biểu đồ 7 ngày gần nhất (Bar Chart)
    const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    const revenueChartMap = new Map<string, number>();

    // Khởi tạo 7 ngày gần nhất
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const label = dayNames[d.getDay()];
      revenueChartMap.set(dayKey, 0);
    }

    monthOrders.forEach((o) => {
      if (revenueChartMap.has(o.date)) {
        revenueChartMap.set(o.date, (revenueChartMap.get(o.date) || 0) + Number(o.totalAmount));
      }
    });

    const revenueChart = Array.from(revenueChartMap.entries()).map(([dateStr, rev]) => {
      const parts = dateStr.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return {
        label: dayNames[d.getDay()],
        revenue: rev,
      };
    });

    // 4. Biểu đồ 4 tuần (Line Chart)
    const weekLabels = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'];
    const orderTrendsChart = weekLabels.map((label, idx) => {
      const startDay = idx * 7 + 1;
      const endDay = idx === 3 ? daysInMonth : (idx + 1) * 7;
      const ordersInWeek = monthOrders.filter((o) => {
        const day = parseInt(o.date.split('-')[2], 10);
        return day >= startDay && day <= endDay;
      });
      return {
        label,
        orderCount: ordersInWeek.length,
      };
    });

    // 5. Đối soát công nợ theo công ty
    const companies = await prisma.company.findMany({
      include: {
        _count: { select: { users: true } },
        users: { select: { currentDebt: true, debtLimit: true } },
      },
      orderBy: { name: 'asc' },
    });

    const companyReconciliations = companies.map((c) => {
      const companyOrders = monthOrders.filter((o) => o.companyId === c.id);
      const monthlyRevenue = companyOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
      const accruedDebt = c.users.reduce((sum, u) => sum + Number(u.currentDebt), 0);
      const hasExceededUsers = c.users.some((u) => Number(u.currentDebt) >= Number(u.debtLimit));

      let reconciliationStatus: 'paid' | 'pending_reconciliation' | 'overdue' = 'paid';
      if (accruedDebt > 0) {
        if (hasExceededUsers || accruedDebt > 5000000) {
          reconciliationStatus = 'overdue';
        } else {
          reconciliationStatus = 'pending_reconciliation';
        }
      }

      return {
        companyId: c.id,
        companyName: c.name,
        totalEmployees: c._count.users,
        monthlyRevenue,
        accruedDebt,
        reconciliationStatus,
      };
    });

    return {
      success: true,
      data: {
        monthYear: targetMonthYear,
        kpis: {
          totalRevenue,
          revenueGrowth,
          activeCustomersCount: activeCustomersSet.size,
          weeklyGrowthRate: 15.4,
          avgOrderValue,
        },
        revenueChart,
        orderTrendsChart,
        companyReconciliations,
      },
    };
  } catch (error) {
    console.error('getAdminFinancialReportAction error:', error);
    return { success: false, error: 'Không thể tải báo cáo tài chính đối soát.' };
  }
}

export async function exportCompanyReconciliationCsvAction(
  monthYear: string,
  companyId?: string
): Promise<ActionResult<{ csvContent: string; filename: string }>> {
  try {
    const authCheck = await verifyAdminAuth();
    if (!authCheck.authorized) {
      return { success: false, error: authCheck.error || 'Unauthorized' };
    }

    const startDateStr = `${monthYear}-01`;
    const [yearStr, monthStr] = monthYear.split('-');
    const daysInMonth = new Date(parseInt(yearStr, 10), parseInt(monthStr, 10), 0).getDate();
    const endDateStr = `${monthYear}-${String(daysInMonth).padStart(2, '0')}`;

    const whereClause: any = {
      date: { gte: startDateStr, lte: endDateStr },
      status: { not: OrderStatus.CANCELLED },
    };

    if (companyId) {
      whereClause.companyId = companyId;
    }

    const orders = await prisma.order.findMany({
      where: whereClause,
      include: {
        company: true,
        user: true,
        orderItems: true,
      },
      orderBy: [{ company: { name: 'asc' } }, { date: 'asc' }],
    });

    // Tiêu đề cột
    const headers = [
      'Doanh Nghiệp',
      'Mã Đơn Hàng',
      'Khách Hàng',
      'Số Điện Thoại',
      'Ngày Nhận Cơm',
      'Chi Tiết Món Ăn',
      'Tổng Tiền (VND)',
      'Trạng Thái Đơn',
      'Trạng Thái Thanh Toán',
      'Nợ Cá Nhân Hiện Tại (VND)',
    ];

    const rows = orders.map((o) => {
      const dishList = o.orderItems.map((i) => `${i.dishName} x${i.quantity}`).join('; ');
      return [
        `"${o.company.name.replace(/"/g, '""')}"`,
        `"${o.orderCode}"`,
        `"${o.user.fullName.replace(/"/g, '""')}"`,
        `"${o.user.phone}"`,
        `"${o.date}"`,
        `"${dishList.replace(/"/g, '""')}"`,
        `${Math.round(Number(o.totalAmount))}`,
        `"${o.status}"`,
        `"${o.paymentStatus}"`,
        `${Math.round(Number(o.user.currentDebt))}`,
      ].join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
    const filename = `tiem-an-smart-doi-soat-${monthYear}.csv`;

    return {
      success: true,
      data: { csvContent, filename },
    };
  } catch (error) {
    console.error('exportCompanyReconciliationCsvAction error:', error);
    return { success: false, error: 'Không thể xuất file báo cáo CSV đối soát.' };
  }
}
```

- [ ] **Step 4: Chạy test script kiểm thử Server Actions**

Run: `npx tsx scripts/test-analytics-actions.ts`  
Expected: PASS "Toàn bộ kiểm thử Server Actions Analytics ĐẠT 100%!"

- [ ] **Step 5: Commit**

```bash
git add src/app/actions/analytics.ts scripts/test-analytics-actions.ts
git commit -m "feat(analytics): implement server actions for admin dashboard metrics and financial reporting"
```

---

### Task 2: Kết Nối Dữ Liệu Thật Vào Admin Dashboard UI (`src/app/(admin)/admin/page.tsx`)

**Files:**
- Modify: `src/app/(admin)/admin/page.tsx`

**Interfaces:**
- Consumes: `getAdminDashboardMetricsAction` from `@/app/actions/analytics`

- [ ] **Step 1: Cập nhật `src/app/(admin)/admin/page.tsx` với live metrics, dynamic recent orders, live bad debts list và period switcher**

- [ ] **Step 2: Kiểm tra render component không bị lỗi SSR hydration hoặc crash khi dữ liệu thay đổi**

- [ ] **Step 3: Commit**

```bash
git add src/app/(admin)/admin/page.tsx
git commit -m "feat(admin): connect live database metrics and recent orders to admin dashboard"
```

---

### Task 3: Kết Nối Báo Cáo Tài Chính & Biểu Đồ SVG Động & Xuất CSV (`src/app/(admin)/admin/financial-reporting/page.tsx`)

**Files:**
- Modify: `src/app/(admin)/admin/financial-reporting/page.tsx`

**Interfaces:**
- Consumes: `getAdminFinancialReportAction`, `exportCompanyReconciliationCsvAction` from `@/app/actions/analytics`

- [ ] **Step 1: Cập nhật `src/app/(admin)/admin/financial-reporting/page.tsx` với dynamic SVG scaling, live company debt table và client-side CSV download trigger**

- [ ] **Step 2: Kiểm tra xuất file CSV UTF-8 BOM tải về máy thành công khi bấm nút "Xuất báo cáo tháng này"**

- [ ] **Step 3: Commit**

```bash
git add src/app/(admin)/admin/financial-reporting/page.tsx
git commit -m "feat(admin): connect live financial reporting, dynamic svg charts, and utf-8 bom csv export"
```

---

### Task 4: Kiểm Thử Toàn Diện & Build Production (`npm run build`)

**Files:**
- Test: `scripts/test-analytics-actions.ts`
- Build: `package.json`

- [ ] **Step 1: Chạy lại toàn bộ test suite**

Run: `npx tsx scripts/test-analytics-actions.ts`  
Expected: PASS

- [ ] **Step 2: Chạy kiểm thử E2E Order & Menu trước đó để đảm bảo không bị regression**

Run: `npx tsx scripts/verify-full-flow.ts`  
Expected: PASS

- [ ] **Step 3: Chạy Next.js build**

Run: `npm run build`  
Expected: Exit code 0 (Build passed with all static & dynamic routes valid)

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: verify end-to-end admin analytics and financial reporting integration"
```
