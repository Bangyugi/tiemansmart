"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  ArrowUpRight, 
  Calendar, 
  Plus, 
  Clock, 
  Wand2, 
  ChevronRight, 
  ArrowRight,
  RefreshCw,
  Phone,
  Loader2,
  ChefHat
} from "lucide-react";
import { getAdminDashboardMetricsAction, AdminDashboardMetricsDto, DashboardPeriod } from "@/app/actions/analytics";
import { SmartKitchenInsightsWidget } from "@/components/admin/SmartKitchenInsightsWidget";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const metricsCache: Record<string, { data: AdminDashboardMetricsDto; timestamp: number }> = {};
const METRICS_CACHE_TTL = 60 * 1000;

export default function AdminDashboardPage() {
  const [filterPeriod, setFilterPeriod] = useState<DashboardPeriod>("today");
  const [metrics, setMetrics] = useState<AdminDashboardMetricsDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadMetrics = async (period: DashboardPeriod, isSilent = false, isManualRefresh = false) => {
    const cached = metricsCache[period];
    const now = Date.now();
    if (!isManualRefresh && cached && now - cached.timestamp < METRICS_CACHE_TTL) {
      setMetrics(cached.data);
      setIsLoading(false);
      return;
    }

    if (isManualRefresh) {
      setIsRefreshing(true);
    } else if (!isSilent) {
      setIsLoading(true);
    }

    try {
      const res = await getAdminDashboardMetricsAction(period);
      if (res.success && res.data) {
        metricsCache[period] = { data: res.data, timestamp: Date.now() };
        setMetrics(res.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu Admin Dashboard:", error);
    } finally {
      if (!isSilent) setIsLoading(false);
      if (isManualRefresh) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadMetrics(filterPeriod);
  }, [filterPeriod]);

  // Live Sync ngầm khi focus lại trang hoặc định kỳ 15 giây
  useEffect(() => {
    const handleSync = () => {
      if (document.visibilityState === "visible") {
        loadMetrics(filterPeriod, true, false);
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
  }, [filterPeriod]);

  const stats = [
    { 
      title: filterPeriod === "today" ? "Doanh thu hôm nay" : filterPeriod === "week" ? "Doanh thu 7 ngày" : "Doanh thu tháng này", 
      value: metrics?.revenue.formattedValue || "0đ", 
      change: `${metrics?.revenue.isPositive ? "+" : "-"}${metrics?.revenue.changePercentage ?? 0}%`, 
      isPositive: metrics?.revenue.isPositive ?? true,
      desc: metrics?.revenue.desc || "so với kỳ trước", 
      icon: TrendingUp,
      color: "text-primary bg-primary/10"
    },
    { 
      title: filterPeriod === "today" ? "Đơn hàng hôm nay" : filterPeriod === "week" ? "Đơn hàng 7 ngày" : "Đơn hàng tháng này", 
      value: metrics?.orders.formattedValue || "0 đơn", 
      change: `${metrics?.orders.isPositive ? "+" : "-"}${metrics?.orders.changePercentage ?? 0}%`, 
      isPositive: metrics?.orders.isPositive ?? true,
      desc: metrics?.orders.desc || "chu kỳ đặt cơm", 
      icon: ShoppingBag,
      color: "text-primary bg-primary/10"
    },
    { 
      title: "Người dùng đặt cơm", 
      value: `${metrics?.customers.activeUsers || 0} nhân sự`, 
      change: `${metrics?.customers.isPositive ? "+" : "-"}${metrics?.customers.changePercentage ?? 0}%`, 
      isPositive: metrics?.customers.isPositive ?? true,
      desc: metrics?.customers.desc || "từ các doanh nghiệp", 
      icon: Users,
      color: "text-primary bg-primary/10"
    },
    { 
      title: "Cảnh báo nợ xấu", 
      value: `${formatPrice(metrics?.debts.totalBadDebt || 0)}đ`, 
      change: `${metrics?.debts.usersExceedingLimitCount || 0} người`, 
      isPositive: (metrics?.debts.usersExceedingLimitCount || 0) === 0, 
      desc: "vượt hạn mức an toàn", 
      icon: AlertTriangle,
      color: (metrics?.debts.totalBadDebt || 0) > 0 ? "text-error-custom bg-error-container/20" : "text-primary bg-primary/10"
    }
  ];

  const formatOrderTime = (date: Date) => {
    try {
      const d = new Date(date);
      const hours = String(d.getHours()).padStart(2, "0");
      const minutes = String(d.getMinutes()).padStart(2, "0");
      return `${hours}:${minutes}`;
    } catch {
      return "--:--";
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "PREPARING":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-orange-50 text-orange-700 border border-orange-200">
            Đang chuẩn bị
          </span>
        );
      case "DELIVERING":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            Đang vận chuyển
          </span>
        );
      case "DELIVERED":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-primary/10 text-primary border border-primary/20">
            Đã giao
          </span>
        );
      case "CANCELLED":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
            Đã hủy
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
            Chờ xác nhận
          </span>
        );
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Bảng điều khiển Quản trị</h2>
          <p className="text-xs text-on-surface-variant mt-1">Dữ liệu thời gian thực cho chu kỳ cơm trưa và kiểm soát công nợ văn phòng.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Period Filter Buttons */}
          <div className="flex bg-surface-container-low border border-outline-variant/35 rounded-xl p-1 shadow-sm">
            <button 
              onClick={() => setFilterPeriod("today")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterPeriod === "today" ? "bg-white text-primary shadow-sm" : "text-outline hover:text-on-surface"
              }`}
            >
              Hôm nay
            </button>
            <button 
              onClick={() => setFilterPeriod("week")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterPeriod === "week" ? "bg-white text-primary shadow-sm" : "text-outline hover:text-on-surface"
              }`}
            >
              7 ngày
            </button>
            <button 
              onClick={() => setFilterPeriod("month")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterPeriod === "month" ? "bg-white text-primary shadow-sm" : "text-outline hover:text-on-surface"
              }`}
            >
              Tháng này
            </button>
          </div>
          
          {/* Refresh Button */}
          <button 
            onClick={() => loadMetrics(filterPeriod, true)}
            disabled={isRefreshing || isLoading}
            className="p-2.5 bg-surface-container-low hover:bg-surface-container border border-outline-variant/30 rounded-xl text-outline hover:text-primary transition-all disabled:opacity-50"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
          </button>

          {/* Quick Schedule Navigation */}
          <Link 
            href="/admin/order-dispatcher"
            className="flex items-center gap-1.5 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-primary/10 hover:brightness-105 transition-all"
          >
            <Calendar className="w-4 h-4" />
            Điều phối hôm nay
          </Link>
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 flex flex-col justify-between relative overflow-hidden">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-outline uppercase tracking-wider">{stat.title}</span>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              
              <div className="mt-4">
                {isLoading ? (
                  <div className="space-y-2">
                    <div className="h-7 w-28 bg-surface-container-high rounded animate-pulse" />
                    <div className="h-3 w-36 bg-surface-container-low rounded animate-pulse" />
                  </div>
                ) : (
                  <>
                    <h3 className="text-2xl font-black text-on-surface tracking-tight">{stat.value}</h3>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        stat.isPositive 
                          ? "bg-primary/10 text-primary" 
                          : "bg-error-container/20 text-error-custom"
                      }`}>
                        {stat.change}
                      </span>
                      <span className="text-[10px] text-outline font-medium">{stat.desc}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* AI SMART KITCHEN INSIGHTS WIDGET (Google Gemini Flash) */}
      <SmartKitchenInsightsWidget />

      {/* QUICK LINKS BENTO AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* QUICK MENU MANAGEMENT */}
        <div className="lg:col-span-8 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-primary/5 rounded-bl-full -mr-12 -mt-12 pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-2 mb-2 text-primary">
              <Wand2 className="w-5 h-5 fill-primary/10" />
              <span className="text-xs font-bold uppercase tracking-wider">Hệ Thống Vận Hành Thông Minh</span>
            </div>
            <h3 className="text-lg font-bold text-on-surface">Quản lý thực đơn, điều phối & đối soát công nợ</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-1 max-w-xl">
              Hệ thống tự động đồng bộ thực đơn theo ngày, tổng hợp số lượng suất ăn cần chuẩn bị cho nhà bếp và phân bổ giao hàng theo từng doanh nghiệp đối tác.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <Link 
              href="/admin/menu-builder"
              className="group p-4 bg-surface-container-low/60 hover:bg-primary/5 border border-outline-variant/20 hover:border-primary/20 rounded-xl transition-all flex flex-col justify-between min-h-[100px]"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors flex items-center gap-1">
                Lên thực đơn ngày
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>

            <Link 
              href="/admin/order-dispatcher"
              className="group p-4 bg-surface-container-low/60 hover:bg-primary/5 border border-outline-variant/20 hover:border-primary/20 rounded-xl transition-all flex flex-col justify-between min-h-[100px]"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                <ChefHat className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors flex items-center gap-1">
                Điều phối xuất bếp
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>

            <Link 
              href="/admin/financial-reporting"
              className="group p-4 bg-surface-container-low/60 hover:bg-primary/5 border border-outline-variant/20 hover:border-primary/20 rounded-xl transition-all flex flex-col justify-between min-h-[100px]"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors flex items-center gap-1">
                Báo cáo tài chính
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          </div>
        </div>

        {/* BAD DEBTS / WARNING LIST */}
        <div className="lg:col-span-4 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-error-custom">
              <AlertTriangle className="w-4.5 h-4.5" />
              Cảnh báo công nợ
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-error-container/20 text-error-custom rounded-md">
              {metrics?.badDebtUsers.length || 0} nhân sự
            </span>
          </div>

          <div className="flex-1 mt-4 space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                <div className="h-12 bg-surface-container-low rounded-xl animate-pulse" />
                <div className="h-12 bg-surface-container-low rounded-xl animate-pulse" />
              </div>
            ) : (metrics?.badDebtUsers.length || 0) === 0 ? (
              <div className="py-8 text-center text-outline text-xs">
                Không có khách hàng nào vượt hạn mức nợ!
              </div>
            ) : (
              metrics?.badDebtUsers.map((item) => (
                <div key={item.id} className="flex justify-between items-center bg-error-container/5 hover:bg-error-container/10 p-3 rounded-xl border border-error-custom/10 transition-colors">
                  <div>
                    <h4 className="text-xs font-bold text-on-surface">{item.fullName}</h4>
                    <p className="text-[10px] text-outline mt-0.5">{item.companyName}</p>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <p className="text-xs font-black text-error-custom">{formatPrice(item.currentDebt)}đ</p>
                      <p className="text-[9px] text-outline font-semibold mt-0.5">{item.phone}</p>
                    </div>
                    <a 
                      href={`tel:${item.phone}`}
                      className="w-7 h-7 rounded-lg bg-error-container/20 text-error-custom hover:bg-error-container/40 flex items-center justify-center transition-colors"
                      title={`Gọi ${item.fullName}`}
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>

          <Link 
            href="/admin/financial-reporting"
            className="mt-5 w-full bg-error-container/20 hover:bg-error-container/30 text-error-custom text-center py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
          >
            Mở bảng đối soát công nợ
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* BOTTOM GRID: RECENT ACTIVE ORDERS */}
      <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-lowest">
          <div>
            <h3 className="text-sm font-bold text-on-surface leading-tight">Đơn hàng mới nhất trong hệ thống</h3>
            <p className="text-[10px] text-outline font-medium">Danh sách 10 đơn hàng gần nhất được đặt</p>
          </div>
          
          <Link 
            href="/admin/order-dispatcher"
            className="text-xs font-bold text-primary hover:underline flex items-center gap-1 group"
          >
            Đến bảng điều phối
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/20 text-outline font-bold text-[10px] uppercase tracking-wider bg-surface-container-low/40">
                <th className="p-4">Mã đơn</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Doanh nghiệp</th>
                <th className="p-4">Món ăn</th>
                <th className="p-4 text-right">Tổng tiền</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-right">Giờ đặt</th>
              </tr>
            </thead>
            <tbody className="text-xs text-on-surface">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-outline-variant/15 animate-pulse">
                    <td className="p-4"><div className="h-4 w-16 bg-surface-container-high rounded" /></td>
                    <td className="p-4"><div className="h-4 w-28 bg-surface-container-high rounded" /></td>
                    <td className="p-4"><div className="h-4 w-32 bg-surface-container-high rounded" /></td>
                    <td className="p-4"><div className="h-4 w-40 bg-surface-container-high rounded" /></td>
                    <td className="p-4"><div className="h-4 w-20 bg-surface-container-high rounded ml-auto" /></td>
                    <td className="p-4"><div className="h-5 w-20 bg-surface-container-high rounded-full mx-auto" /></td>
                    <td className="p-4"><div className="h-4 w-12 bg-surface-container-high rounded ml-auto" /></td>
                  </tr>
                ))
              ) : (metrics?.recentOrders.length || 0) === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-outline">
                    Chưa có đơn hàng nào trong hệ thống.
                  </td>
                </tr>
              ) : (
                metrics?.recentOrders.map((ord) => (
                  <tr key={ord.id} className="border-b border-outline-variant/20 hover:bg-surface-container-low/30 transition-colors">
                    <td className="p-4 font-bold text-primary">{ord.orderCode}</td>
                    <td className="p-4 font-semibold">{ord.customerName}</td>
                    <td className="p-4 text-on-surface-variant font-medium">{ord.companyName}</td>
                    <td className="p-4 font-medium">{ord.dishSummary}</td>
                    <td className="p-4 text-right font-bold">{formatPrice(ord.totalAmount)}đ</td>
                    <td className="p-4 text-center">
                      {renderStatusBadge(ord.status)}
                    </td>
                    <td className="p-4 text-right text-on-surface-variant font-medium">
                      {formatOrderTime(ord.createdAt)}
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
