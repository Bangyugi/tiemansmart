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
