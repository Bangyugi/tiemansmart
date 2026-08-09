"use client";

import { useState } from "react";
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
  Sparkles,
  ChevronRight,
  TrendingDown,
  ArrowRight
} from "lucide-react";

export default function AdminDashboardPage() {
  const [filterPeriod, setFilterPeriod] = useState("today");

  const stats = [
    { 
      title: "Doanh thu hôm nay", 
      value: "8.540.000đ", 
      change: "+14.8%", 
      isPositive: true,
      desc: "so với hôm qua", 
      icon: TrendingUp,
      color: "text-primary bg-primary/10"
    },
    { 
      title: "Đơn hàng hôm nay", 
      value: "142 đơn", 
      change: "+8.2%", 
      isPositive: true,
      desc: "chu kỳ đặt cơm trưa", 
      icon: ShoppingBag,
      color: "text-primary bg-primary/10"
    },
    { 
      title: "Người dùng đặt cơm", 
      value: "284 nhân sự", 
      change: "+4.1%", 
      isPositive: true,
      desc: "từ 8 doanh nghiệp đối tác", 
      icon: Users,
      color: "text-primary bg-primary/10"
    },
    { 
      title: "Nợ xấu cần đối soát", 
      value: "1.280.000đ", 
      change: "-5.4%", 
      isPositive: false, 
      desc: "khách hàng vượt hạn mức 300k", 
      icon: AlertTriangle,
      color: "text-primary bg-primary/10"
    }
  ];

  const recentOrders = [
    { id: "ORD-982", name: "Nguyễn Văn A", company: "TechCorp Inc.", dish: "Bento Gà Áp Chảo sốt Teriyaki", price: 60000, time: "10:42 AM", status: "preparing" },
    { id: "ORD-981", name: "Trần Thị B", company: "VNG Corporation", dish: "Salad Ức Gà Sốt Bơ Tỏi", price: 55000, time: "10:38 AM", status: "delivering" },
    { id: "ORD-980", name: "Phạm Minh C", company: "FPT Software", dish: "Thịt Bò Xào Tiêu Đen Gạo Lứt", price: 75000, time: "10:35 AM", status: "delivered" },
    { id: "ORD-979", name: "Lê Thị D", company: "TechCorp Inc.", dish: "Cơm Tấm Sườn Bì Chả", price: 50000, time: "10:30 AM", status: "pending" }
  ];

  const badDebts = [
    { name: "Phan Văn Khánh", company: "Viettel Group", debt: 345000, phone: "0987654321" },
    { name: "Hoàng Thùy Linh", company: "VNG Corporation", debt: 320000, phone: "0912345678" }
  ];

  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto pb-24 md:pb-8">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Bảng điều khiển Admin</h2>
          <p className="text-xs text-on-surface-variant mt-1">Real-time statistics for lunch services and debt recovery.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-surface-container-low border border-outline-variant/35 rounded-xl p-1.5 shadow-sm">
            <button 
              onClick={() => setFilterPeriod("today")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                filterPeriod === "today" ? "bg-white text-primary shadow-sm" : "text-outline hover:text-on-surface"
              }`}
            >
              Hôm nay
            </button>
            <button 
              onClick={() => setFilterPeriod("week")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                filterPeriod === "week" ? "bg-white text-primary shadow-sm" : "text-outline hover:text-on-surface"
              }`}
            >
              Tuần này
            </button>
          </div>
          
          <button className="flex items-center gap-1.5 bg-primary text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-primary/10 hover:brightness-105 transition-all">
            <Calendar className="w-4 h-4" />
            Lịch đặt cơm
          </button>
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
              </div>
            </div>
          );
        })}
      </div>

      {/* QUICK LINKS BENTO AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* QUICK MENU MANAGEMENT (LEFT SHIFT) */}
        <div className="lg:col-span-8 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-primary/5 rounded-bl-full -mr-12 -mt-12 pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-2 mb-2 text-primary">
              <Sparkles className="w-5 h-5 fill-primary/10" />
              <span className="text-xs font-bold uppercase tracking-wider">AI Optimizer Suite</span>
            </div>
            <h3 className="text-lg font-bold text-on-surface">Đề xuất và thiết kế thực đơn bằng AI</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-1 max-w-xl">
              Hệ thống đã phân tích hành vi và calo mong muốn của nhân viên hôm nay. Hãy sử dụng Menu Builder để tối ưu hóa và xuất bản thực đơn tự động chỉ với 1-click.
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
                Lập thực đơn AI
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>

            <Link 
              href="/admin/order-dispatcher"
              className="group p-4 bg-surface-container-low/60 hover:bg-primary/5 border border-outline-variant/20 hover:border-primary/20 rounded-xl transition-all flex flex-col justify-between min-h-[100px]"
            >
              <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors flex items-center gap-1">
                Điều phối đơn hàng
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
                Báo cáo & Thu nợ
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          </div>
        </div>

        {/* ALERTS / INSUFFICIENT ACTION ITEMS */}
        <div className="lg:col-span-4 bg-white border border-outline-variant/20 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant/20">
            <span className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5 text-error-custom">
              <AlertTriangle className="w-4.5 h-4.5" />
              Cảnh báo nợ khẩn cấp
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-error-container/20 text-error-custom rounded-md">
              {badDebts.length} nhân sự
            </span>
          </div>

          <div className="flex-1 mt-4 space-y-4">
            {badDebts.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center bg-error-container/5 hover:bg-error-container/10 p-3 rounded-xl border border-error-custom/10 transition-colors">
                <div>
                  <h4 className="text-xs font-bold text-on-surface">{item.name}</h4>
                  <p className="text-[10px] text-outline mt-0.5">{item.company}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-error-custom">{formatPrice(item.debt)}đ</p>
                  <p className="text-[9px] text-outline font-semibold mt-0.5">{item.phone}</p>
                </div>
              </div>
            ))}
          </div>

          <Link 
            href="/admin/order-dispatcher"
            className="mt-5 w-full bg-error-container/20 hover:bg-error-container/30 text-error-custom text-center py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
          >
            Mở bảng nhắc nợ ngay
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* BOTTOM GRID: RECENT ACTIVE ORDERS */}
      <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-lowest">
          <div>
            <h3 className="text-sm font-bold text-on-surface leading-tight">Đơn hàng mới nhất trong ngày</h3>
            <p className="text-[10px] text-outline font-medium">Cập nhật lúc 11:00 AM hôm nay</p>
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
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-right">Giờ đặt</th>
              </tr>
            </thead>
            <tbody className="text-xs text-on-surface">
              {recentOrders.map((ord) => (
                <tr key={ord.id} className="border-b border-outline-variant/20 hover:bg-surface-container-low/30 transition-colors">
                  <td className="p-4 font-bold text-primary">{ord.id}</td>
                  <td className="p-4 font-semibold">{ord.name}</td>
                  <td className="p-4 text-on-surface-variant font-medium">{ord.company}</td>
                  <td className="p-4 font-medium">{ord.dish}</td>
                  <td className="p-4">
                    <div className="flex justify-center">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        ord.status === "preparing" ? "bg-orange-50 text-orange-700 border-orange-200" :
                        ord.status === "delivering" ? "bg-blue-50 text-blue-700 border-blue-200" :
                        ord.status === "delivered" ? "bg-primary/10 text-primary border-primary/20" :
                        "bg-slate-100 text-slate-700 border-slate-200"
                      }`}>
                        {ord.status === "preparing" ? "Đang chuẩn bị" :
                         ord.status === "delivering" ? "Đang vận chuyển" :
                         ord.status === "delivered" ? "Đã giao" : "Chờ xác nhận"}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 text-right text-on-surface-variant font-medium">{ord.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
