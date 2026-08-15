"use client";

import { useState, useEffect } from "react";
import { 
  Download, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ShoppingBag, 
  Building2, 
  Check, 
  AlertTriangle, 
  Loader2,
  Calendar,
  RefreshCw
} from "lucide-react";
import { 
  getAdminFinancialReportAction, 
  exportCompanyReconciliationCsvAction, 
  AdminFinancialReportDto 
} from "@/app/actions/analytics";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function AdminFinancialReportingPage() {
  const getInitialMonth = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    return `${yyyy}-${mm}`;
  };

  const [selectedMonth, setSelectedMonth] = useState(getInitialMonth());
  const [reportData, setReportData] = useState<AdminFinancialReportDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const loadFinancialReport = async (monthYear: string) => {
    setIsLoading(true);
    try {
      const res = await getAdminFinancialReportAction(monthYear);
      if (res.success && res.data) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error("Lỗi khi tải báo cáo tài chính:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFinancialReport(selectedMonth);
  }, [selectedMonth]);

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast("");
    }, 4000);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await exportCompanyReconciliationCsvAction(selectedMonth);
      if (res.success && res.data) {
        const blob = new Blob([res.data.csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", res.data.filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast(`Đã xuất và tải xuống thành công file: ${res.data.filename}`);
      } else {
        showToast(`Xuất file thất bại: ${res.error || "Lỗi không xác định"}`);
      }
    } catch (err) {
      console.error("Lỗi khi xuất CSV đối soát:", err);
      showToast("Có lỗi xảy ra khi tạo file báo cáo.");
    } finally {
      setExporting(false);
    }
  };

  // Tính toán tỷ lệ chiều cao biểu đồ cột doanh thu
  const revenueSeries = reportData?.revenueChart || [];
  const maxRevenue = Math.max(...revenueSeries.map((s) => s.revenue), 100000);
  
  // Tính toán tọa độ biểu đồ đường xu hướng đơn hàng
  const orderTrends = reportData?.orderTrendsChart || [];
  const maxOrders = Math.max(...orderTrends.map((w) => w.orderCount), 5);
  const linePoints = orderTrends.map((item, idx) => {
    const x = 45 + idx * 55;
    const y = 160 - (item.orderCount / maxOrders) * 110;
    return { x, y, orderCount: item.orderCount, label: item.label };
  });
  const pathD = linePoints.length > 0
    ? `M ${linePoints.map((p) => `${p.x} ${p.y}`).join(" L ")}`
    : "";

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto pb-24 md:pb-8 relative">
      
      {/* TOAST ALERT */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 bg-primary text-white font-bold text-xs px-5 py-3.5 rounded-xl shadow-2xl border border-primary-fixed-dim/20 flex items-center gap-2 animate-in slide-in-from-top duration-250">
          <Check className="w-4.5 h-4.5" />
          <span>{successToast}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Báo cáo tài chính & Đối soát</h2>
          <p className="text-xs text-on-surface-variant mt-1">Biểu đồ trực quan hóa doanh thu cơm văn phòng, công nợ lũy kế và lịch sử thanh toán.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {/* Month Selector */}
          <div className="flex items-center gap-2 bg-surface-container-low px-3 py-2 rounded-xl border border-outline-variant/30 text-xs font-semibold">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-outline">Tháng:</span>
            <input 
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-on-surface font-bold focus:outline-none cursor-pointer"
            />
          </div>

          <button 
            onClick={() => loadFinancialReport(selectedMonth)}
            disabled={isLoading}
            className="p-2.5 bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 rounded-xl text-outline hover:text-primary transition-all disabled:opacity-50"
            title="Làm mới báo cáo"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-primary" : ""}`} />
          </button>

          <button 
            onClick={handleExportCsv}
            disabled={exporting || isLoading}
            className="w-full sm:w-auto bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-primary/10 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 disabled:opacity-55"
          >
            {exporting ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                Đang xuất dữ liệu...
              </>
            ) : (
              <>
                <Download className="w-4.5 h-4.5" />
                Xuất file đối soát (Excel)
              </>
            )}
          </button>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1: Total Revenue */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Tổng doanh thu</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <DollarSign className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-8 bg-surface-container-high rounded animate-pulse w-32" />
            ) : (
              <>
                <h3 className="text-2xl font-black text-on-surface tracking-tight">
                  {formatPrice(reportData?.kpis.totalRevenue || 0)}đ
                </h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    (reportData?.kpis.revenueGrowth || 0) >= 0
                      ? "bg-primary/10 text-primary"
                      : "bg-error-container/20 text-error-custom"
                  }`}>
                    {(reportData?.kpis.revenueGrowth || 0) >= 0 ? "+" : ""}{reportData?.kpis.revenueGrowth || 0}%
                  </span>
                  <span className="text-[10px] text-outline font-medium">so với tháng trước</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Metric 2: Active Customers */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Khách hàng đặt cơm</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Users className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-8 bg-surface-container-high rounded animate-pulse w-24" />
            ) : (
              <>
                <h3 className="text-2xl font-black text-on-surface tracking-tight">
                  {reportData?.kpis.activeCustomersCount || 0}
                </h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                    Active
                  </span>
                  <span className="text-[10px] text-outline font-medium">trong chu kỳ tháng</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Metric 3: Weekly Growth */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Tăng trưởng vận hành</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <TrendingUp className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-8 bg-surface-container-high rounded animate-pulse w-20" />
            ) : (
              <>
                <h3 className="text-2xl font-black text-on-surface tracking-tight">
                  +{reportData?.kpis.weeklyGrowthRate || 15}%
                </h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                    Bền vững
                  </span>
                  <span className="text-[10px] text-outline font-medium">theo kế hoạch bếp</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Metric 4: Average Order Value */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Giá trị đơn TB (AOV)</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <ShoppingBag className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-8 bg-surface-container-high rounded animate-pulse w-28" />
            ) : (
              <>
                <h3 className="text-2xl font-black text-on-surface tracking-tight">
                  {formatPrice(reportData?.kpis.avgOrderValue || 0)}đ
                </h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                    Chuẩn hóa
                  </span>
                  <span className="text-[10px] text-outline font-medium">trên mỗi suất ăn</span>
                </div>
              </>
            )}
          </div>
        </div>

      </div>

      {/* SVG CHARTS PANEL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* REVENUE OVERVIEW BAR CHART (Span 8) */}
        <div className="lg:col-span-8 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-on-surface leading-tight">Doanh thu 7 ngày gần nhất</h3>
              <p className="text-[10px] text-outline font-medium">Dữ liệu thời gian thực được tổng hợp từ các đơn hoàn thành</p>
            </div>
          </div>

          {/* SVG Bar Chart element */}
          <div className="h-64 w-full relative">
            <svg 
              viewBox="0 0 500 220" 
              className="w-full h-full overflow-visible"
              aria-label="Revenue bar chart"
            >
              {/* Grid Lines */}
              <line x1="40" y1="30" x2="480" y2="30" stroke="#f0f3ff" strokeWidth="1.5" />
              <line x1="40" y1="80" x2="480" y2="80" stroke="#f0f3ff" strokeWidth="1.5" />
              <line x1="40" y1="130" x2="480" y2="130" stroke="#f0f3ff" strokeWidth="1.5" />
              <line x1="40" y1="180" x2="480" y2="180" stroke="#bccac0" strokeWidth="1.5" />

              {/* Y Axis Labels */}
              <text x="30" y="34" className="text-[9px] font-bold text-outline fill-current text-right" textAnchor="end">
                {maxRevenue >= 1000000 ? `${Math.round(maxRevenue / 1000000)}M` : `${Math.round(maxRevenue / 1000)}k`}
              </text>
              <text x="30" y="105" className="text-[9px] font-bold text-outline fill-current text-right" textAnchor="end">
                {maxRevenue >= 1000000 ? `${Math.round(maxRevenue / 2000000)}M` : `${Math.round(maxRevenue / 2000)}k`}
              </text>
              <text x="30" y="184" className="text-[9px] font-bold text-outline fill-current text-right" textAnchor="end">0</text>

              {/* Dynamic Data Bars */}
              {revenueSeries.map((item, idx) => {
                const barWidth = 24;
                const x = 65 + idx * 60;
                const barHeight = maxRevenue > 0
                  ? Math.max((item.revenue / maxRevenue) * 140, item.revenue > 0 ? 6 : 2)
                  : 2;
                const y = 180 - barHeight;

                return (
                  <g key={idx} className="group cursor-pointer">
                    <rect 
                      x={x} 
                      y={y} 
                      width={barWidth} 
                      height={barHeight} 
                      rx="5" 
                      className="fill-primary group-hover:brightness-110 transition-all duration-300" 
                    />
                    {/* Tooltip on hover */}
                    <title>{`${item.label}: ${formatPrice(item.revenue)}đ`}</title>
                    {/* X Axis Label */}
                    <text x={x + barWidth / 2} y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* ORDERING TRENDS LINE CHART (Span 4) */}
        <div className="lg:col-span-4 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-on-surface leading-tight">Xu hướng đặt cơm các tuần</h3>
            <p className="text-[10px] text-outline font-medium">Số lượng suất ăn theo từng tuần trong tháng</p>
          </div>

          {/* SVG Line Chart element */}
          <div className="h-64 w-full relative mt-6">
            <svg 
              viewBox="0 0 250 200" 
              className="w-full h-full overflow-visible"
              aria-label="Ordering trends line chart"
            >
              {/* Grid Lines */}
              <line x1="30" y1="20" x2="230" y2="20" stroke="#f0f3ff" strokeWidth="1" />
              <line x1="30" y1="70" x2="230" y2="70" stroke="#f0f3ff" strokeWidth="1" />
              <line x1="30" y1="120" x2="230" y2="120" stroke="#f0f3ff" strokeWidth="1" />
              <line x1="30" y1="160" x2="230" y2="160" stroke="#bccac0" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="24" y="23" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">{maxOrders}</text>
              <text x="24" y="90" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">{Math.round(maxOrders / 2)}</text>
              <text x="24" y="163" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">0</text>

              {/* Line path connect points */}
              {pathD && (
                <path 
                  d={pathD} 
                  fill="none" 
                  stroke="#fd761a" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />
              )}

              {/* Data points */}
              {linePoints.map((p, idx) => (
                <g key={idx} className="group cursor-pointer">
                  <circle 
                    cx={p.x} 
                    cy={p.y} 
                    r="4.5" 
                    className="fill-white stroke-secondary stroke-2 hover:r-6 transition-all" 
                  />
                  <title>{`${p.label}: ${p.orderCount} đơn`}</title>
                  <text x={p.x} y="180" className="text-[9px] font-bold text-outline fill-current" textAnchor="middle">
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

      </div>

      {/* BOTTOM AREA: COMPANY DEBT RECONCILIATION */}
      <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-outline-variant/20 bg-surface-container-lowest flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-on-surface">Đối soát công nợ doanh nghiệp đối tác</h3>
            <p className="text-[10px] text-outline font-medium mt-0.5">Thống kê lũy kế doanh thu cơm trưa và số nợ chờ thanh toán theo doanh nghiệp.</p>
          </div>
          <span className="text-xs font-bold text-outline">
            {reportData?.companyReconciliations.length || 0} đối tác
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/20 text-outline font-bold text-[10px] uppercase tracking-wider bg-surface-container-low/40">
                <th className="p-4">Doanh nghiệp</th>
                <th className="p-4">Quy mô nhân sự</th>
                <th className="p-4 text-right">Doanh thu tháng</th>
                <th className="p-4 text-right">Nợ lũy kế</th>
                <th className="p-4 text-center">Trạng thái đối soát</th>
              </tr>
            </thead>
            <tbody className="text-xs text-on-surface">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-outline">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary mb-2" />
                    Đang tải dữ liệu đối soát công nợ...
                  </td>
                </tr>
              ) : (reportData?.companyReconciliations.length || 0) === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-outline">
                    Không có doanh nghiệp nào phát sinh nợ trong tháng này.
                  </td>
                </tr>
              ) : (
                reportData?.companyReconciliations.map((item) => (
                  <tr key={item.companyId} className="border-b border-outline-variant/20 hover:bg-surface-container-low/30 transition-colors">
                    <td className="p-4 font-bold flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-primary" />
                      {item.companyName}
                    </td>
                    <td className="p-4 font-semibold text-on-surface-variant">{item.totalEmployees} nhân viên</td>
                    <td className="p-4 text-right font-bold">{formatPrice(item.monthlyRevenue)}đ</td>
                    <td className="p-4 text-right font-black text-error-custom">
                      {item.accruedDebt > 0 ? `${formatPrice(item.accruedDebt)}đ` : "0đ"}
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                          item.reconciliationStatus === "paid" ? "bg-primary/10 text-primary border-primary/20" :
                          item.reconciliationStatus === "pending_reconciliation" ? "bg-amber-50 text-amber-700 border-amber-200" :
                          "bg-error-container/20 text-error-custom border-error-custom/30"
                        }`}>
                          {item.reconciliationStatus === "paid" ? "Đã đối soát" :
                           item.reconciliationStatus === "pending_reconciliation" ? "Chờ đối soát" :
                           "Cảnh báo nợ"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
