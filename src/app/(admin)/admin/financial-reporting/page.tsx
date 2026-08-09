"use client";

import { useState } from "react";
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ShoppingBag, 
  Building2, 
  Check, 
  AlertTriangle, 
  ArrowUpRight, 
  TrendingDown,
  Loader2
} from "lucide-react";

interface CompanyDebt {
  companyName: string;
  totalEmployees: number;
  monthlyRevenue: number;
  accruedDebt: number;
  status: "paid" | "pending_reconciliation" | "overdue";
}

export default function AdminFinancialReportingPage() {
  const [exporting, setExporting] = useState(false);
  const [successToast, setSuccessToast] = useState("");
  const [selectedChartPeriod, setSelectedChartPeriod] = useState("week");

  const companyDebts: CompanyDebt[] = [
    { companyName: "TechCorp Inc.", totalEmployees: 120, monthlyRevenue: 45000000, accruedDebt: 8500000, status: "pending_reconciliation" },
    { companyName: "VNG Corporation", totalEmployees: 250, monthlyRevenue: 62000000, accruedDebt: 12400000, status: "overdue" },
    { companyName: "FPT Software", totalEmployees: 410, monthlyRevenue: 85000000, accruedDebt: 0, status: "paid" },
    { companyName: "MISA JS Company", totalEmployees: 95, monthlyRevenue: 28000000, accruedDebt: 3100000, status: "pending_reconciliation" }
  ];

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      showToast("Xuất và tải xuống báo cáo đối soát tài chính Q3 thành công (Excel)!");
    }, 1500);
  };

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast("");
    }, 3000);
  };

  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Báo cáo tài chính & Đối soát</h2>
          <p className="text-xs text-on-surface-variant mt-1">Biểu đồ trực quan hóa doanh thu cơm văn phòng, công nợ lũy kế và lịch sử thanh toán.</p>
        </div>
        
        <button 
          onClick={handleExport}
          disabled={exporting}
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
              Xuất báo cáo tháng này
            </>
          )}
        </button>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Metric 1 */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Tổng doanh thu</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <DollarSign className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-on-surface tracking-tight">142.500.000đ</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                +12.5%
              </span>
              <span className="text-[10px] text-outline font-medium">so với tháng trước</span>
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Khách hàng active</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Users className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-on-surface tracking-tight">2.450</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                +5.2%
              </span>
              <span className="text-[10px] text-outline font-medium">quy mô văn phòng</span>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Tăng trưởng tuần</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <TrendingUp className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-on-surface tracking-tight">18%</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                Bền vững
              </span>
              <span className="text-[10px] text-outline font-medium">theo kế hoạch bếp</span>
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-outline uppercase tracking-wider">Đơn hàng TB</span>
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <ShoppingBag className="w-4.5 h-4.5" />
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-on-surface tracking-tight">58.000đ</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-error-container/20 text-error-custom">
                -1.2%
              </span>
              <span className="text-[10px] text-outline font-medium">dao động theo combo</span>
            </div>
          </div>
        </div>

      </div>

      {/* SVG CHARTS PANEL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* REVENUE OVERVIEW BAR CHART (Span 8) */}
        <div className="lg:col-span-8 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-on-surface leading-tight">Doanh thu tuần</h3>
              <p className="text-[10px] text-outline font-medium">Đơn vị: Triệu Đồng (M VND)</p>
            </div>
            
            <div className="flex bg-surface-container-low border border-outline-variant/35 rounded-xl p-1 shadow-sm">
              <button 
                onClick={() => setSelectedChartPeriod("week")}
                className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-colors ${
                  selectedChartPeriod === "week" ? "bg-white text-primary shadow-sm" : "text-outline"
                }`}
              >
                Tuần này
              </button>
              <button 
                onClick={() => setSelectedChartPeriod("month")}
                className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-colors ${
                  selectedChartPeriod === "month" ? "bg-white text-primary shadow-sm" : "text-outline"
                }`}
              >
                Tháng này
              </button>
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
              <text x="30" y="34" className="text-[10px] font-bold text-outline fill-current text-right" textAnchor="end">30M</text>
              <text x="30" y="84" className="text-[10px] font-bold text-outline fill-current text-right" textAnchor="end">20M</text>
              <text x="30" y="134" className="text-[10px] font-bold text-outline fill-current text-right" textAnchor="end">10M</text>
              <text x="30" y="184" className="text-[10px] font-bold text-outline fill-current text-right" textAnchor="end">0</text>

              {/* Data Bars */}
              {/* T2: 12M -> height = 12/30 * 150 = 60, y = 180 - 60 = 120 */}
              <rect x="65" y="120" width="22" height="60" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />
              {/* T3: 19M -> height = 19/30 * 150 = 95, y = 180 - 95 = 85 */}
              <rect x="125" y="85" width="22" height="95" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />
              {/* T4: 15M -> height = 75, y = 105 */}
              <rect x="185" y="105" width="22" height="75" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />
              {/* T5: 22M -> height = 110, y = 70 */}
              <rect x="245" y="70" width="22" height="110" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />
              {/* T6: 28M -> height = 140, y = 40 */}
              <rect x="305" y="40" width="22" height="140" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />
              {/* T7: 14M -> height = 70, y = 110 */}
              <rect x="365" y="110" width="22" height="70" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />
              {/* CN: 10M -> height = 50, y = 130 */}
              <rect x="425" y="130" width="22" height="50" rx="4" className="fill-primary hover:opacity-90 transition-opacity" />

              {/* X Axis Labels */}
              <text x="76" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">T2</text>
              <text x="136" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">T3</text>
              <text x="196" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">T4</text>
              <text x="256" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">T5</text>
              <text x="316" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">T6</text>
              <text x="376" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">T7</text>
              <text x="436" y="202" className="text-[10px] font-bold text-outline fill-current" textAnchor="middle">CN</text>
            </svg>
          </div>
        </div>

        {/* ORDERING TRENDS LINE CHART (Span 4) */}
        <div className="lg:col-span-4 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm">
          <div>
            <h3 className="text-sm font-bold text-on-surface leading-tight">Xu hướng đặt cơm</h3>
            <p className="text-[10px] text-outline font-medium">Đơn vị: Đơn hàng mỗi tuần</p>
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
              <text x="24" y="23" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">600</text>
              <text x="24" y="73" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">400</text>
              <text x="24" y="123" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">200</text>
              <text x="24" y="163" className="text-[9px] font-bold text-outline fill-current" textAnchor="end">0</text>

              {/* Line path connect points */}
              {/* W1: 450 -> y = 160 - (450/600 * 140) = 55. X = 55 */}
              {/* W2: 480 -> y = 160 - (480/600 * 140) = 48. X = 110 */}
              {/* W3: 420 -> y = 160 - (420/600 * 140) = 62. X = 165 */}
              {/* W4: 510 -> y = 160 - (510/600 * 140) = 41. X = 220 */}
              <path 
                d="M 55 55 L 110 48 L 165 62 L 220 41" 
                fill="none" 
                stroke="#fd761a" 
                strokeWidth="2.5" 
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data points */}
              <circle cx="55" cy="55" r="4.5" className="fill-white stroke-secondary stroke-2 hover:r-6 cursor-pointer transition-all" />
              <circle cx="110" cy="48" r="4.5" className="fill-white stroke-secondary stroke-2 hover:r-6 cursor-pointer transition-all" />
              <circle cx="165" cy="62" r="4.5" className="fill-white stroke-secondary stroke-2 hover:r-6 cursor-pointer transition-all" />
              <circle cx="220" cy="41" r="4.5" className="fill-white stroke-secondary stroke-2 hover:r-6 cursor-pointer transition-all" />

              {/* X Axis Labels */}
              <text x="55" y="180" className="text-[9px] font-bold text-outline fill-current" textAnchor="middle">Tuần 1</text>
              <text x="110" y="180" className="text-[9px] font-bold text-outline fill-current" textAnchor="middle">Tuần 2</text>
              <text x="165" y="180" className="text-[9px] font-bold text-outline fill-current" textAnchor="middle">Tuần 3</text>
              <text x="220" y="180" className="text-[9px] font-bold text-outline fill-current" textAnchor="middle">Tuần 4</text>
            </svg>
          </div>
        </div>

      </div>

      {/* BOTTOM AREA: COMPANY DEBT RECONCILIATION */}
      <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-outline-variant/20 bg-surface-container-lowest">
          <h3 className="text-sm font-bold text-on-surface">Đối soát công nợ doanh nghiệp đối tác</h3>
          <p className="text-[10px] text-outline font-medium mt-0.5">Thống kê lũy kế doanh thu cơm trưa và số nợ chờ thanh toán theo doanh nghiệp.</p>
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
              {companyDebts.map((item, idx) => (
                <tr key={idx} className="border-b border-outline-variant/20 hover:bg-surface-container-low/30 transition-colors">
                  <td className="p-4 font-bold flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" />
                    {item.companyName}
                  </td>
                  <td className="p-4 font-semibold text-on-surface-variant">{item.totalEmployees} nhân viên</td>
                  <td className="p-4 text-right font-bold">{formatPrice(item.monthlyRevenue)}đ</td>
                  <td className="p-4 text-right font-black text-error-custom">
                    {item.accruedDebt > 0 ? `${formatPrice(item.accruedDebt)}đ` : "—"}
                  </td>
                  <td className="p-4">
                    <div className="flex justify-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                        item.status === "paid" ? "bg-primary/10 text-primary border-primary/20" :
                        item.status === "pending_reconciliation" ? "bg-orange-50 text-orange-700 border-orange-200" :
                        "bg-error-container/20 text-error-custom border-error-custom/30 animate-pulse"
                      }`}>
                        {item.status === "paid" ? "Đã đối soát" :
                         item.status === "pending_reconciliation" ? "Chờ đối soát" :
                         "Cảnh báo nợ"}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
