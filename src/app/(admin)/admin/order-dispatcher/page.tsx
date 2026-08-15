"use client";

import { useState, useEffect } from "react";
import { 
  ChefHat, 
  Truck, 
  Calendar, 
  Building2, 
  ShoppingBag, 
  Users, 
  Check, 
  AlertCircle, 
  Phone, 
  RefreshCw, 
  Loader2, 
  Search,
  DollarSign,
  PackageCheck
} from "lucide-react";
import { getAdminDailyOrderSummaryAction, AdminDailyOrderSummaryDto } from "@/app/actions/orders";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function AdminOrderDispatcherPage() {
  const getTodayStr = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [activeTab, setActiveTab] = useState<"kitchen" | "packing">("kitchen");
  const [summaryData, setSummaryData] = useState<AdminDailyOrderSummaryDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterCompany, setFilterCompany] = useState("all");
  const [searchDish, setSearchDish] = useState("");

  const loadDailySummary = async (date: string) => {
    setIsLoading(true);
    try {
      const res = await getAdminDailyOrderSummaryAction(date);
      if (res.success) {
        setSummaryData(res.data);
      } else {
        setSummaryData(null);
      }
    } catch (err) {
      console.error("Error loading daily order summary:", err);
      setSummaryData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDailySummary(selectedDate);
  }, [selectedDate]);

  // Lọc theo món ăn (Tab Kitchen)
  const filteredDishes = (summaryData?.dishesSummary || []).filter((d) =>
    d.dishName.toLowerCase().includes(searchDish.toLowerCase()) ||
    d.categoryName.toLowerCase().includes(searchDish.toLowerCase())
  );

  // Lọc theo công ty (Tab Packing)
  const filteredCompanies = (summaryData?.companiesSummary || []).filter((c) =>
    filterCompany === "all" ? true : c.companyId === filterCompany
  );

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto pb-24 md:pb-8 relative">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-on-surface">Tổng Hợp & Điều Phối Xuất Bếp</h2>
              <p className="text-xs text-on-surface-variant">Thống kê số suất cần nấu và phân bổ đóng gói hàng loạt cho shipper giao theo doanh nghiệp.</p>
            </div>
          </div>
        </div>
        
        {/* Controls: Date Picker & Refresh */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-surface-container-low px-3 py-2 rounded-xl border border-outline-variant/30 text-xs font-semibold">
            <Calendar className="w-4 h-4 text-primary" />
            <span className="text-outline">Ngày phục vụ:</span>
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent text-on-surface font-bold focus:outline-none cursor-pointer"
            />
          </div>

          <button
            onClick={() => loadDailySummary(selectedDate)}
            disabled={isLoading}
            className="p-2.5 bg-surface-container-high hover:bg-surface-container-highest rounded-xl text-on-surface-variant hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Metric 1: Total Portions */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-outline uppercase tracking-wider">Tổng Suất Cơm Cần Nấu</span>
            <h3 className="text-2xl font-black text-on-surface mt-0.5">
              {isLoading ? "..." : `${summaryData?.totalPortions || 0} suất`}
            </h3>
          </div>
        </div>

        {/* Metric 2: Total Orders */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-outline uppercase tracking-wider">Tổng Số Đơn Hàng</span>
            <h3 className="text-2xl font-black text-on-surface mt-0.5">
              {isLoading ? "..." : `${summaryData?.totalOrders || 0} đơn`}
            </h3>
          </div>
        </div>

        {/* Metric 3: Total Revenue */}
        <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-outline uppercase tracking-wider">Tổng Doanh Thu Ngày</span>
            <h3 className="text-2xl font-black text-primary mt-0.5">
              {isLoading ? "..." : `${formatPrice(summaryData?.totalRevenue || 0)}đ`}
            </h3>
          </div>
        </div>

      </div>

      {/* VIEW MODE TABS */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-outline-variant/20 pb-2">
        
        {/* Switcher */}
        <div className="flex gap-2 bg-surface-container-low p-1.5 rounded-xl border border-outline-variant/20 w-fit">
          <button
            onClick={() => setActiveTab("kitchen")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "kitchen"
                ? "bg-white text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>Thống kê Bếp Nấu (Theo món)</span>
          </button>

          <button
            onClick={() => setActiveTab("packing")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              activeTab === "packing"
                ? "bg-white text-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Đóng Gói & Giao Hàng (Theo công ty)</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center gap-3">
          {activeTab === "kitchen" ? (
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
              <input
                type="text"
                placeholder="Tìm món ăn..."
                value={searchDish}
                onChange={(e) => setSearchDish(e.target.value)}
                className="w-full bg-white border border-outline-variant/30 rounded-xl py-2 pl-9 pr-3 text-xs text-on-surface focus:outline-none focus:border-primary font-medium"
              />
            </div>
          ) : (
            <select
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
              className="bg-white border border-outline-variant/30 rounded-xl py-2 px-3 text-xs text-on-surface font-semibold focus:outline-none focus:border-primary"
            >
              <option value="all">Tất cả doanh nghiệp ({summaryData?.companiesSummary?.length || 0})</option>
              {summaryData?.companiesSummary.map((comp) => (
                <option key={comp.companyId} value={comp.companyId}>
                  {comp.companyName} ({comp.totalPortions} suất)
                </option>
              ))}
            </select>
          )}
        </div>

      </div>

      {/* TAB CONTENT 1: KITCHEN PREP SUMMARY */}
      {activeTab === "kitchen" && (
        <div className="space-y-4">
          <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-outline-variant/15 bg-surface-container-low/40 flex justify-between items-center">
              <h3 className="text-sm font-bold text-on-surface">Bảng Số Lượng Món Cần Chuẩn Bị Cho Nhà Bếp</h3>
              <span className="text-xs text-outline font-semibold">
                Ngày: <strong>{selectedDate}</strong>
              </span>
            </div>

            {isLoading ? (
              <div className="p-16 text-center text-outline flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span>Đang tổng hợp dữ liệu nhà bếp...</span>
              </div>
            ) : filteredDishes.length === 0 ? (
              <div className="p-16 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2">
                <ChefHat className="w-12 h-12 text-outline/30" />
                <p className="text-sm font-bold">Chưa có suất ăn nào được đặt cho ngày {selectedDate}.</p>
                <p className="text-xs text-outline">Các đơn hàng mới của khách sẽ tự động cập nhật tại đây.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                {filteredDishes.map((dish) => (
                  <div 
                    key={dish.dishId}
                    className="bento-card p-4 rounded-xl border border-outline-variant/20 bg-surface-container-low/30 hover:bg-white hover:shadow-md transition-all flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {dish.imageUrl ? (
                        <img 
                          src={dish.imageUrl} 
                          alt={dish.dishName} 
                          className="w-14 h-14 rounded-xl object-cover border border-outline-variant/20 shrink-0" 
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <ChefHat className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-outline uppercase tracking-wider block truncate">
                          {dish.categoryName}
                        </span>
                        <h4 className="text-sm font-bold text-on-surface truncate mt-0.5">{dish.dishName}</h4>
                        <p className="text-xs font-semibold text-primary mt-0.5">{formatPrice(dish.price)}đ</p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right bg-primary/10 border border-primary/20 px-3.5 py-2 rounded-xl">
                      <span className="text-[10px] font-black text-primary uppercase block">Cần nấu</span>
                      <span className="text-xl font-black text-primary tabular-nums">
                        {dish.totalQuantity} <span className="text-xs font-bold">suất</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: PACKING & DELIVERY SUMMARY */}
      {activeTab === "packing" && (
        <div className="space-y-5">
          {isLoading ? (
            <div className="p-16 text-center text-outline flex items-center justify-center gap-2 bg-white rounded-2xl border border-outline-variant/20">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span>Đang phân nhóm dữ liệu đóng gói...</span>
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="p-16 text-center text-on-surface-variant flex flex-col items-center justify-center gap-2 bg-white rounded-2xl border border-outline-variant/20">
              <Building2 className="w-12 h-12 text-outline/30" />
              <p className="text-sm font-bold">Chưa có đơn hàng nào cho doanh nghiệp trong ngày {selectedDate}.</p>
            </div>
          ) : (
            filteredCompanies.map((comp) => (
              <div 
                key={comp.companyId} 
                className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm"
              >
                {/* Company Header */}
                <div className="p-5 border-b border-outline-variant/15 bg-surface-container-low/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-primary" />
                      <h3 className="text-base font-bold text-on-surface">{comp.companyName}</h3>
                    </div>
                    <p className="text-xs text-outline mt-1 font-medium">📍 Địa chỉ nhận hàng: {comp.address}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="bg-primary text-white text-xs font-black px-4 py-1.5 rounded-xl shadow-sm">
                      Tổng: {comp.totalPortions} suất ăn
                    </span>
                  </div>
                </div>

                {/* Orders table for this company */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant/15 text-outline font-bold text-[10px] uppercase tracking-wider bg-slate-50/50">
                        <th className="p-3.5 pl-5">Mã đơn</th>
                        <th className="p-3.5">Khách hàng</th>
                        <th className="p-3.5">Số điện thoại</th>
                        <th className="p-3.5">Các món đặt</th>
                        <th className="p-3.5">Ghi chú bếp</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs text-on-surface divide-y divide-outline-variant/10">
                      {comp.orders.map((ord) => (
                        <tr key={ord.orderId} className="hover:bg-surface-container-low/30 transition-colors">
                          <td className="p-3.5 pl-5 font-mono font-bold text-primary">{ord.orderCode}</td>
                          <td className="p-3.5 font-bold text-on-surface">{ord.customerName}</td>
                          <td className="p-3.5 font-medium text-outline flex items-center gap-1.5 mt-0.5">
                            <Phone className="w-3 h-3 text-primary" />
                            <span>{ord.customerPhone}</span>
                          </td>
                          <td className="p-3.5">
                            <div className="space-y-1">
                              {ord.items.map((item, i) => (
                                <div key={i} className="font-semibold flex items-center gap-1">
                                  <span>• {item.dishName}</span>
                                  <span className="text-[11px] text-primary font-bold">(x{item.quantity})</span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-3.5 text-on-surface-variant">
                            {ord.note ? (
                              <span className="italic text-amber-800 bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                                {ord.note}
                              </span>
                            ) : (
                              <span className="text-outline text-[11px]">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}
