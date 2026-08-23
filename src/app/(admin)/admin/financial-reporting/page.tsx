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
  RefreshCw
} from "lucide-react";
import {
  getAdminFinancialReportAction,
  exportCompanyReconciliationCsvAction,
  AdminFinancialReportDto
} from "@/app/actions/analytics";
import { AdminPaymentRequestsTable } from "@/components/admin/AdminPaymentRequestsTable";
import { BarChart3, CreditCard } from "lucide-react";
import MonthPicker from "@/components/ui/MonthPicker";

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

  const [activeMainTab, setActiveMainTab] = useState<"overview" | "payments">("overview");
  const [selectedMonth, setSelectedMonth] = useState(getInitialMonth());
  const [reportData, setReportData] = useState<AdminFinancialReportDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const loadFinancialReport = async (monthYear: string, isSilent = false) => {
    if (!isSilent && !reportData) setIsLoading(true);
    try {
      const res = await getAdminFinancialReportAction(monthYear);
      if (res.success && res.data) {
        setReportData(res.data);
      }
    } catch (err) {
      console.error("Lỗi khi tải báo cáo tài chính:", err);
    } finally {
      if (!isSilent) setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFinancialReport(selectedMonth);
  }, [selectedMonth]);

  // Live Sync ngầm khi focus lại trang hoặc định kỳ 15 giây
  useEffect(() => {
    const handleSync = () => {
      if (document.visibilityState === "visible") {
        loadFinancialReport(selectedMonth, true);
      }
    };

    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleSync);

    const syncTimer = setInterval(handleSync, 15000);

    return () => {
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
      clearInterval(syncTimer);
    };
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
      if (res.success) {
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

      {successToast && (
        <div className="fixed top-6 right-6 z-50 bg-primary text-white font-bold text-xs px-5 py-3.5 rounded-xl shadow-2xl border border-primary-fixed-dim/20 flex items-center gap-2 animate-in slide-in-from-top duration-250">
          <Check className="w-4.5 h-4.5" />
          <span>{successToast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Báo Cáo Tài Chính & Quản Lý Thanh Toán</h2>
          <p className="text-xs text-on-surface-variant mt-1">Trực quan hóa doanh thu cơm trưa, công nợ lũy kế và duyệt thanh toán chuyển khoản VietQR.</p>
        </div>

        {activeMainTab === "overview" && (
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <MonthPicker
              value={selectedMonth}
              onChange={(monthStr) => setSelectedMonth(monthStr)}
              label="Tháng:"
              showQuickNav={true}
            />

            <button
              onClick={() => loadFinancialReport(selectedMonth)}
              disabled={isLoading}
              className="p-2.5 bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 rounded-xl text-outline hover:text-primary transition-all disabled:opacity-50 h-[46px] w-[46px] flex items-center justify-center cursor-pointer"
              title="Làm mới báo cáo"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-primary" : ""}`} />
            </button>

            <button
              onClick={handleExportCsv}
              disabled={exporting || isLoading}
              className="w-full sm:w-auto bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-primary/10 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 disabled:opacity-55 cursor-pointer"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  Đang xuất dữ liệu...
                </>
              ) : (
                <>
                  <Download className="w-4.5 h-4.5" />
                  Xuất file
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-outline-variant/20 pb-2">
        <button
          type="button"
          onClick={() => setActiveMainTab("overview")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeMainTab === "overview"
            ? "bg-primary text-white shadow-sm"
            : "bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
            }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Doanh Thu & Đối Soát Doanh Nghiệp</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMainTab("payments")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeMainTab === "payments"
            ? "bg-primary text-white shadow-sm"
            : "bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200"
            }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Duyệt Thanh Toán Công Nợ</span>
        </button>
      </div>

      {activeMainTab === "overview" ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className={`inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-md ${(reportData?.kpis.revenueGrowth || 0) >= 0
                        ? "bg-primary/10 text-primary"
                        : "bg-error-container/20 text-error-custom"
                        }`}>
                        {(reportData?.kpis.revenueGrowth || 0) >= 0 ? "+" : ""}{reportData?.kpis.revenueGrowth || 0}%
                      </span>
                      <span className="text-[10px] text-outline">so với tháng trước</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">Khách đặt cơm</span>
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
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-primary/10 text-primary">
                        +{(reportData?.kpis.weeklyGrowthRate || 0)}%
                      </span>
                      <span className="text-[10px] text-outline">nhân sự đặt ăn tuần này</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">Giá trị TB / Suất</span>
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
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[10px] text-outline font-medium">Bao gồm cơm trưa & đồ uống</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">Tổng nợ lũy kế</span>
                <span className="w-8 h-8 rounded-lg bg-error-container/20 text-error-custom flex items-center justify-center">
                  <AlertTriangle className="w-4.5 h-4.5" />
                </span>
              </div>
              <div className="mt-4">
                {isLoading ? (
                  <div className="h-8 bg-surface-container-high rounded animate-pulse w-32" />
                ) : (
                  <>
                    <h3 className="text-2xl font-black text-error-custom tracking-tight">
                      {formatPrice(
                        (reportData?.companyReconciliations || []).reduce((acc, curr) => acc + curr.accruedDebt, 0)
                      )}đ
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[10px] text-outline font-medium">Từ các đối tác doanh nghiệp</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bento-card bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-on-surface">Doanh thu theo chu kỳ (Tháng {selectedMonth})</h3>
                  <p className="text-[11px] text-outline">Thống kê doanh thu bán cơm trưa từng đợt.</p>
                </div>
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>

              {isLoading ? (
                <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-outline-variant/20 animate-pulse">
                  {[40, 65, 30, 85, 55, 75].map((h, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <div style={{ height: `${h}%` }} className="w-full max-w-[36px] bg-surface-container-high rounded-t-lg" />
                      <div className="h-3 w-8 bg-surface-container-high rounded" />
                    </div>
                  ))}
                </div>
              ) : revenueSeries.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-outline text-xs">
                  Chưa có dữ liệu doanh thu trong tháng này.
                </div>
              ) : (
                <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-outline-variant/20">
                  {revenueSeries.map((item, idx) => {
                    const heightPercent = Math.max(8, Math.round((item.revenue / maxRevenue) * 100));
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                        <div className="relative w-full flex justify-center">
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className="w-full max-w-[36px] bg-primary group-hover:bg-primary-container rounded-t-lg transition-all duration-300 relative"
                          >
                            <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white text-[10px] py-1 px-2 rounded font-bold whitespace-nowrap pointer-events-none transition-opacity z-20 shadow-lg">
                              {formatPrice(item.revenue)}đ
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] text-outline font-semibold truncate w-full text-center">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bento-card bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-on-surface">Xu hướng số lượng đơn cơm trưa</h3>
                  <p className="text-[11px] text-outline">Số lượng đơn hàng phục vụ các ngày gần nhất.</p>
                </div>
                <ShoppingBag className="w-5 h-5 text-primary" />
              </div>

              {isLoading ? (
                <div className="h-48 bg-surface-container-low/50 rounded-xl p-4 flex flex-col justify-between animate-pulse">
                  <div className="flex justify-between">
                    <div className="h-3 w-20 bg-surface-container-high rounded" />
                    <div className="h-3 w-20 bg-surface-container-high rounded" />
                  </div>
                  <div className="h-20 w-full bg-gradient-to-t from-primary/10 to-transparent rounded-lg" />
                  <div className="flex justify-between">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-2.5 w-8 bg-surface-container-high rounded" />
                    ))}
                  </div>
                </div>
              ) : orderTrends.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-outline text-xs">
                  Chưa có dữ liệu đơn hàng trong tháng này.
                </div>
              ) : (
                <div className="h-48 relative flex items-center justify-center overflow-hidden">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 350 180">
                    <defs>
                      <linearGradient id="gradientOrders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#146E3C" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#146E3C" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    {linePoints.length > 0 && (
                      <path
                        d={`${pathD} L ${linePoints[linePoints.length - 1].x} 160 L ${linePoints[0].x} 160 Z`}
                        fill="url(#gradientOrders)"
                      />
                    )}
                    {linePoints.length > 0 && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#146E3C"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    )}
                    {linePoints.map((p, idx) => (
                      <g key={idx} className="group cursor-pointer">
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="5"
                          className="fill-white stroke-primary stroke-[3px] group-hover:scale-125 transition-transform"
                        />
                        <text
                          x={p.x}
                          y={p.y - 10}
                          textAnchor="middle"
                          className="text-[10px] font-bold fill-primary opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {p.orderCount} đơn
                        </text>
                        <text
                          x={p.x}
                          y={175}
                          textAnchor="middle"
                          className="text-[9px] font-semibold fill-outline"
                        >
                          {p.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low/30">
              <div>
                <h3 className="font-bold text-sm text-on-surface">Bảng Đối Soát Công Nợ Doanh Nghiệp (Tháng {selectedMonth})</h3>
                <p className="text-xs text-on-surface-variant">Chi tiết tổng nợ tích lũy và trạng thái thanh toán của từng doanh nghiệp đối tác.</p>
              </div>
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
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-outline-variant/15 animate-pulse">
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded bg-surface-container-high" />
                            <div className="h-4 w-36 bg-surface-container-high rounded" />
                          </div>
                        </td>
                        <td className="p-4"><div className="h-4 w-20 bg-surface-container-high rounded" /></td>
                        <td className="p-4"><div className="h-4 w-24 bg-surface-container-high rounded ml-auto" /></td>
                        <td className="p-4"><div className="h-4 w-20 bg-surface-container-high rounded ml-auto" /></td>
                        <td className="p-4"><div className="h-5 w-20 bg-surface-container-high rounded-full mx-auto" /></td>
                      </tr>
                    ))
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
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${item.reconciliationStatus === "paid" ? "bg-primary/10 text-primary border-primary/20" :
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
        </>
      ) : (
        /* TAB 2: DEBT PAYMENT APPROVAL TABLE */
        <AdminPaymentRequestsTable />
      )}

    </div>
  );
}
