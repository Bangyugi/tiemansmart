"use client";

import { useState } from "react";
import { 
  Receipt, 
  Search, 
  Phone, 
  MessageSquare, 
  X, 
  Check, 
  Send, 
  Building2, 
  Clock, 
  ChevronDown,
  AlertTriangle,
  Loader2
} from "lucide-react";

interface Order {
  id: string;
  customerName: string;
  company: string;
  dishName: string;
  price: number;
  status: "pending" | "preparing" | "delivering" | "delivered";
  time: string;
}

interface DebtUser {
  name: string;
  company: string;
  debt: number;
  phone: string;
}

export default function AdminOrderDispatcherPage() {
  const [filterCompany, setFilterCompany] = useState("all");
  const [successToast, setSuccessToast] = useState("");
  const [selectedDebtUser, setSelectedDebtUser] = useState<DebtUser | null>(null);
  const [sendingZalo, setSendingZalo] = useState(false);

  const [orders, setOrders] = useState<Order[]>([
    { id: "#ORD-092", customerName: "Nguyễn Văn A", company: "TechCorp Inc.", dishName: "Bento Gà Áp Chảo Teriyaki", price: 60000, status: "preparing", time: "11:45 AM" },
    { id: "#ORD-091", customerName: "Trần Thị B", company: "VNG Corporation", dishName: "Cơm Chay Ngũ Sắc Buddha Bowl", price: 80000, status: "delivering", time: "11:30 AM" },
    { id: "#ORD-090", customerName: "Lê Văn C", company: "FPT Software", dishName: "Phở Bò Truyền Thống", price: 65000, status: "delivered", time: "11:15 AM" },
    { id: "#ORD-089", customerName: "Phạm Minh D", company: "TechCorp Inc.", dishName: "Cơm Tấm Sườn Bì Chả", price: 50000, status: "preparing", time: "11:50 AM" },
    { id: "#ORD-088", customerName: "Hoàng Văn E", company: "MISA", dishName: "Bento Cá Hồi Áp Chảo", price: 85000, status: "pending", time: "11:55 AM" }
  ]);

  const debtUsers: DebtUser[] = [
    { name: "Phan Văn Khánh", company: "Viettel Group", debt: 345000, phone: "0987654321" },
    { name: "Hoàng Thùy Linh", company: "VNG Corporation", debt: 320000, phone: "0912345678" },
    { name: "Trịnh Đình Quang", company: "TechCorp Inc.", debt: 305000, phone: "0905557788" },
    { name: "Lê Minh Quốc", company: "FPT Software", debt: 285000, phone: "0933445566" }
  ];

  const handleStatusChange = (orderId: string, newStatus: Order["status"]) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    
    const statusLabels = {
      pending: "Chờ xác nhận",
      preparing: "Đang chuẩn bị",
      delivering: "Đang giao hàng",
      delivered: "Đã giao hàng"
    };
    
    showToast(`Đã cập nhật đơn hàng ${orderId} sang trạng thái "${statusLabels[newStatus]}"`);
  };

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast("");
    }, 3000);
  };

  const handleSendZaloReminder = () => {
    if (!selectedDebtUser) return;
    setSendingZalo(true);
    
    // Simulate API request to Zalo Business Account
    setTimeout(() => {
      setSendingZalo(false);
      setSelectedDebtUser(null);
      showToast(`Đã gửi tin nhắn nhắc nợ Zalo thành công tới ${selectedDebtUser.name}!`);
    }, 1500);
  };

  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const filteredOrders = filterCompany === "all" 
    ? orders 
    : orders.filter(o => o.company.toLowerCase().includes(filterCompany.toLowerCase()));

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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Điều phối đơn hàng</h2>
          <p className="text-xs text-on-surface-variant mt-1">Quản lý trạng thái bếp, vận chuyển đơn hàng và xử lý công nợ thời gian thực.</p>
        </div>
        
        {/* Company filter */}
        <div className="relative w-full md:w-56">
          <select 
            value={filterCompany}
            onChange={(e) => setFilterCompany(e.target.value)}
            className="w-full appearance-none bg-white border border-outline-variant/35 text-on-surface font-semibold text-xs rounded-xl py-2.5 pl-4 pr-10 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-sm"
          >
            <option value="all">Tất cả doanh nghiệp</option>
            <option value="TechCorp">TechCorp Inc.</option>
            <option value="VNG">VNG Corporation</option>
            <option value="FPT">FPT Software</option>
            <option value="MISA">MISA</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-outline">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* LAYOUT BODY: ACTIVE ORDERS (Left) + DEBT RECOVERY (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* MAIN ACTIVE ORDERS TABLE (Span 8) */}
        <div className="lg:col-span-8 bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm flex flex-col">
          <div className="p-5 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-lowest">
            <h3 className="text-sm font-bold text-on-surface">Danh sách đơn hàng hoạt động</h3>
            
            {/* Live Indicator */}
            <span className="flex items-center gap-1.5 text-primary font-bold text-[10px] uppercase bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Hệ thống Live
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/20 text-outline font-bold text-[10px] uppercase tracking-wider bg-surface-container-low/40">
                  <th className="p-4">Mã đơn</th>
                  <th className="p-4">Khách hàng</th>
                  <th className="p-4">Doanh nghiệp</th>
                  <th className="p-4">Món ăn</th>
                  <th className="p-4">Trạng thái bếp</th>
                  <th className="p-4 text-right">Giờ đặt</th>
                </tr>
              </thead>
              <tbody className="text-xs text-on-surface">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="border-b border-outline-variant/20 hover:bg-surface-container-low/30 transition-colors">
                      <td className="p-4 font-bold text-primary">{ord.id}</td>
                      <td className="p-4 font-semibold">{ord.customerName}</td>
                      <td className="p-4 text-on-surface-variant font-medium">{ord.company}</td>
                      <td className="p-4 font-medium">{ord.dishName}</td>
                      <td className="p-4">
                        <div className="relative w-36">
                          <select
                            value={ord.status}
                            onChange={(e) => handleStatusChange(ord.id, e.target.value as Order["status"])}
                            className={`w-full appearance-none bg-transparent border rounded-lg py-1 px-2.5 font-bold text-[10px] focus:outline-none focus:ring-1 focus:ring-primary transition-all cursor-pointer ${
                              ord.status === "pending" ? "text-slate-700 bg-slate-50 border-slate-200" :
                              ord.status === "preparing" ? "text-orange-700 bg-orange-50 border-orange-200" :
                              ord.status === "delivering" ? "text-blue-700 bg-blue-50 border-blue-200" :
                              "text-primary bg-primary/10 border-primary/20"
                            }`}
                          >
                            <option value="pending">Chờ xác nhận</option>
                            <option value="preparing">Đang chuẩn bị</option>
                            <option value="delivering">Đang giao hàng</option>
                            <option value="delivered">Đã giao hàng</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-outline-variant">
                            <ChevronDown className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-right text-on-surface-variant font-medium">{ord.time}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-outline">Không tìm thấy đơn hàng nào của doanh nghiệp này.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT DEBT RECOVERY SIDEBAR (Span 4) */}
        <aside className="lg:col-span-4 bg-white border border-outline-variant/20 rounded-2xl p-5 shadow-sm flex flex-col h-full">
          <div className="pb-3.5 border-b border-outline-variant/20">
            <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5 text-error-custom">
              <AlertTriangle className="w-4.5 h-4.5" />
              Công nợ quá hạn mức
            </h3>
            <p className="text-[10px] text-outline font-medium mt-1 leading-normal">Hạn mức tối đa của mỗi nhân viên là 300,000đ. Cần gửi tin nhắn nhắc nợ hoặc liên hệ.</p>
          </div>

          <div className="flex-1 mt-4 space-y-3.5">
            {debtUsers.map((item, idx) => {
              const isOverLimit = item.debt >= 300000;
              return (
                <div 
                  key={idx} 
                  className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                    isOverLimit 
                      ? "bg-error-container/10 border-error-custom/25" 
                      : "bg-surface-container-low/40 border-outline-variant/20"
                  }`}
                >
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-on-surface truncate">{item.name}</h4>
                    <p className="text-[9px] text-outline font-semibold truncate mt-0.5">{item.company}</p>
                    <p className={`text-xs font-black mt-1 ${isOverLimit ? "text-error-custom" : "text-primary"}`}>
                      {formatPrice(item.debt)}đ
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <a 
                      href={`tel:${item.phone}`}
                      className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
                      title="Gọi điện"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    
                    <button 
                      onClick={() => setSelectedDebtUser(item)}
                      className="w-8 h-8 rounded-full bg-primary/5 hover:bg-primary/10 text-primary flex items-center justify-center transition-colors"
                      title="Zalo nhắc nợ"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

      </div>

      {/* SIMULATED ZALO MESSAGE MODAL */}
      {selectedDebtUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200 p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-surface-container overflow-hidden animate-in scale-in duration-250">
            {/* Header */}
            <div className="p-4 border-b border-surface-container flex justify-between items-center bg-surface-container-low">
              <span className="text-xs font-bold text-on-surface uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-primary" />
                Gửi tin nhắc nợ Zalo
              </span>
              <button 
                onClick={() => setSelectedDebtUser(null)}
                className="p-1 hover:bg-surface-container-high rounded-full text-on-surface-variant"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4">
              <div className="bg-surface-container-low/60 rounded-xl p-3 border border-outline-variant/15 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-outline">Người nhận:</span>
                  <span className="font-bold text-on-surface">{selectedDebtUser.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Doanh nghiệp:</span>
                  <span className="font-semibold text-on-surface">{selectedDebtUser.company}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-outline">Số nợ hiện tại:</span>
                  <span className="font-black text-error-custom">{formatPrice(selectedDebtUser.debt)}đ</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-outline uppercase">Nội dung tin nhắn mẫu Zalo:</label>
                <div className="w-full p-4 bg-blue-50/50 text-blue-900 border border-blue-100 rounded-xl text-xs leading-relaxed font-medium">
                  {`Chào ${selectedDebtUser.name}, Tiệm Ăn Smart xin nhắc bạn khoản nợ cơm trưa lũy kế hiện tại là ${formatPrice(selectedDebtUser.debt)}đ. Vui lòng thanh toán sớm để tiếp tục đặt cơm nhé!`}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-surface-container-low/40 border-t border-surface-container flex gap-3">
              <button 
                onClick={() => setSelectedDebtUser(null)}
                className="flex-1 py-2.5 rounded-xl border border-outline-variant/30 font-bold text-xs text-on-surface-variant hover:bg-surface-container-low transition-colors"
              >
                Hủy bỏ
              </button>
              <button 
                onClick={handleSendZaloReminder}
                disabled={sendingZalo}
                className="flex-1 py-2.5 bg-primary text-white rounded-xl font-bold text-xs shadow-lg shadow-primary/10 hover:brightness-105 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {sendingZalo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang gửi Zalo...
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Gửi tin nhắn mẫu
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
