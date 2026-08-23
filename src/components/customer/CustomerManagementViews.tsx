"use client";

import { useState } from "react";
import { 
  X, 
  History, 
  Wallet, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Copy, 
  QrCode, 
  Check, 
  ArrowRight,
  Loader2,
  Trash2,
  Sparkles
} from "lucide-react";
import { CustomerOrderDto, CustomerDebtDetailsDto } from "@/app/actions/orders";
import { WeeklyDayPlanDto } from "@/app/actions/menu";
import { toast } from "@/lib/toast";

interface CustomerManagementViewsProps {
  activeView: "orders" | "wallet" | "plans" | null;
  onClose: () => void;
  // Orders Props
  orders: CustomerOrderDto[];
  isLoadingOrders?: boolean;
  onCancelOrder: (orderId: string, orderCode: string) => Promise<void>;
  cancellingOrderId?: string | null;
  isLocked?: boolean;
  // Wallet Props
  currentDebt: number;
  debtLimit: number;
  transactions: CustomerDebtDetailsDto["transactions"];
  isLoadingTransactions?: boolean;
  onSubmitPayment: (amount: number, note?: string) => Promise<void>;
  // Plans Props
  weeklyPlans: WeeklyDayPlanDto[];
  isLoadingWeeklyPlans?: boolean;
  onPreOrder: (date: string, dishId: string, dishName: string) => Promise<void>;
  orderingPlanDate?: string | null;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerManagementViews({
  activeView,
  onClose,
  orders,
  isLoadingOrders = false,
  onCancelOrder,
  cancellingOrderId,
  isLocked = false,
  currentDebt,
  debtLimit,
  transactions,
  isLoadingTransactions = false,
  onSubmitPayment,
  weeklyPlans,
  isLoadingWeeklyPlans = false,
  onPreOrder,
  orderingPlanDate
}: CustomerManagementViewsProps) {
  // Wallet payment modal state
  const [showPayDebtModal, setShowPayDebtModal] = useState(false);
  const [payAmount, setPayAmount] = useState<number>(currentDebt > 0 ? currentDebt : 50000);
  const [isSubmittingPay, setIsSubmittingPay] = useState(false);

  // Selected dish per plan date
  const [selectedPlanDish, setSelectedPlanDish] = useState<Record<string, string>>({});

  if (!activeView) return null;

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold flex items-center gap-1">
            <Clock className="w-3 h-3" /> Đang chuẩn bị
          </span>
        );
      case "CONFIRMED":
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Bếp đã nhận
          </span>
        );
      case "DELIVERED":
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Đã giao xong
          </span>
        );
      case "CANCELLED":
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-500 border border-stone-200 text-[11px] font-bold flex items-center gap-1">
            <XCircle className="w-3 h-3" /> Đã hủy
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[11px] font-bold">
            {status}
          </span>
        );
    }
  };

  const handlePayDebtSubmit = async () => {
    if (payAmount <= 0) {
      toast.error("Lỗi số tiền", "Số tiền thanh toán phải lớn hơn 0đ");
      return;
    }
    setIsSubmittingPay(true);
    try {
      await onSubmitPayment(payAmount, "Thanh toán công nợ ăn trưa");
      setShowPayDebtModal(false);
    } finally {
      setIsSubmittingPay(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal / Dialog Container */}
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* HEADER */}
        <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/90">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B5292F] text-white flex items-center justify-center shadow-md">
              {activeView === "orders" && <History className="w-5 h-5" />}
              {activeView === "wallet" && <Wallet className="w-5 h-5" />}
              {activeView === "plans" && <Calendar className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-stone-900 leading-tight">
                {activeView === "orders" && "Đơn Cơm Của Tôi"}
                {activeView === "wallet" && "Hạn Mức & Công Nợ Doanh Nghiệp"}
                {activeView === "plans" && "Kế Hoạch Thực Đơn Theo Tuần"}
              </h3>
              <p className="text-xs text-stone-500 font-medium">
                {activeView === "orders" && "Theo dõi trạng thái và lịch sử đặt bữa trưa"}
                {activeView === "wallet" && "Kiểm tra số dư, hạn mức và lịch sử thanh toán"}
                {activeView === "plans" && "Lên trước thực đơn cho các ngày trong tuần"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CONTENT VIEW BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          
          {/* VIEW 1: MY ORDERS */}
          {activeView === "orders" && (
            <div className="space-y-4">
              {isLoadingOrders ? (
                <div className="py-16 text-center space-y-2">
                  <Loader2 className="w-8 h-8 animate-spin text-[#B5292F] mx-auto" />
                  <p className="text-xs text-stone-500">Đang tải danh sách đơn hàng...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="py-16 text-center space-y-2 bg-stone-50 rounded-2xl border border-stone-200/60">
                  <History className="w-10 h-10 text-stone-300 mx-auto" />
                  <h4 className="font-bold text-stone-700 text-sm">Bạn chưa có đơn cơm nào</h4>
                  <p className="text-xs text-stone-500">Hãy chọn món ngon trong thực đơn hôm nay nhé!</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div 
                    key={order.id}
                    className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm hover:shadow-md transition-all space-y-3"
                  >
                    {/* Order Meta */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-[#B5292F] bg-red-50 px-2 py-0.5 rounded">
                          #{order.orderCode}
                        </span>
                        <span className="text-xs text-stone-500">
                          {new Date(order.createdAt).toLocaleString("vi-VN")}
                        </span>
                      </div>
                      <div>
                        {renderStatusBadge(order.status)}
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs">
                          <span className="text-stone-800 font-semibold">
                            {item.quantity}x {item.dishName}
                          </span>
                          <span className="text-stone-600 font-medium">
                            {formatPrice(item.price * item.quantity)}đ
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Note if any */}
                    {order.note && (
                      <p className="text-[11px] text-stone-500 bg-stone-50 p-2 rounded-lg italic">
                        &ldquo;{order.note}&rdquo;
                      </p>
                    )}

                    {/* Order Total & Actions */}
                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-stone-500">Tổng cộng:</span>
                        <strong className="text-sm font-black text-[#B5292F]">
                          {formatPrice(order.totalAmount)}đ
                        </strong>
                      </div>

                      {order.status === "PENDING" && (
                        <button
                          type="button"
                          disabled={isLocked || cancellingOrderId === order.id}
                          onClick={() => onCancelOrder(order.id, order.orderCode)}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1 ${
                            isLocked 
                              ? "border-stone-200 text-stone-400 bg-stone-50 cursor-not-allowed"
                              : "border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 cursor-pointer"
                          }`}
                        >
                          {cancellingOrderId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Hủy đơn</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* VIEW 2: WALLET & DEBT */}
          {activeView === "wallet" && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                  <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
                    Hạn mức tháng
                  </span>
                  <strong className="text-lg font-black text-stone-900 mt-1 block">
                    {formatPrice(debtLimit)}đ
                  </strong>
                </div>

                <div className="p-4 rounded-2xl bg-red-50/80 border border-red-200">
                  <span className="text-[11px] font-bold text-[#B5292F] uppercase tracking-wider block">
                    Dư nợ hiện tại
                  </span>
                  <strong className="text-lg font-black text-[#B5292F] mt-1 block">
                    {formatPrice(currentDebt)}đ
                  </strong>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200">
                  <span className="text-[11px] font-bold text-[#629050] uppercase tracking-wider block">
                    Hạn mức còn lại
                  </span>
                  <strong className="text-lg font-black text-[#629050] mt-1 block">
                    {formatPrice(Math.max(0, debtLimit - currentDebt))}đ
                  </strong>
                </div>
              </div>

              {/* Pay Debt Action Button */}
              {currentDebt > 0 && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-red-500/10 to-amber-500/10 border border-red-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div>
                    <h4 className="font-extrabold text-xs sm:text-sm text-stone-900">
                      Thanh toán công nợ ăn trưa
                    </h4>
                    <p className="text-xs text-stone-600 mt-0.5">
                      Thanh toán nhanh qua Quét mã QR VietQR hoặc chuyển khoản kế toán.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPayDebtModal(true)}
                    className="px-4 py-2 bg-[#B5292F] hover:bg-[#9E2227] text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0 cursor-pointer"
                  >
                    Thanh toán ngay &rarr;
                  </button>
                </div>
              )}

              {/* Transactions History */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-sm text-stone-900">
                  Lịch sử phát sinh & Thanh toán
                </h4>

                {isLoadingTransactions ? (
                  <div className="py-12 text-center text-xs text-stone-500">
                    <Loader2 className="w-6 h-6 animate-spin text-[#B5292F] mx-auto mb-2" />
                    Đang tải biến động ví...
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-stone-400 bg-stone-50 rounded-xl">
                    Chưa có giao dịch công nợ nào
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100 bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden">
                    {transactions.map((tx) => (
                      <div key={tx.id} className="p-3.5 flex items-center justify-between text-xs">
                        <div className="flex flex-col">
                          <span className="font-bold text-stone-800">
                            {tx.type === "ORDER" ? "Ghi nợ bữa trưa" 
                              : tx.type === "PAYMENT" ? "Thanh toán công nợ" 
                              : tx.type === "REFUND" ? "Hoàn nợ đơn hủy" 
                              : "Điều chỉnh công nợ"}
                          </span>
                          <span className="text-[11px] text-stone-500 mt-0.5">
                            {new Date(tx.date).toLocaleString("vi-VN")} {tx.note ? `• ${tx.note}` : ""}
                          </span>
                        </div>
                        <strong className={`font-mono font-bold ${
                          tx.type === "ORDER" ? "text-red-600" : "text-emerald-600"
                        }`}>
                          {tx.type === "ORDER" ? `+${formatPrice(tx.amount)}đ` : `-${formatPrice(tx.amount)}đ`}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 3: WEEKLY PLANS */}
          {activeView === "plans" && (
            <div className="space-y-4">
              {isLoadingWeeklyPlans ? (
                <div className="py-16 text-center space-y-2">
                  <Loader2 className="w-8 h-8 animate-spin text-[#B5292F] mx-auto" />
                  <p className="text-xs text-stone-500">Đang tải kế hoạch thực đơn tuần...</p>
                </div>
              ) : weeklyPlans.length === 0 ? (
                <div className="py-16 text-center space-y-2 bg-stone-50 rounded-2xl border border-stone-200/60">
                  <Calendar className="w-10 h-10 text-stone-300 mx-auto" />
                  <h4 className="font-bold text-stone-700 text-sm">Chưa có kế hoạch tuần nào được công bố</h4>
                  <p className="text-xs text-stone-500">Nhà bếp đang chuẩn bị menu cho tuần tới, vui lòng quay lại sau nhé!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {weeklyPlans.map((plan) => {
                    const selectedDishId = selectedPlanDish[plan.date] || plan.items[0]?.id;
                    const activeDish = plan.items.find(i => i.id === selectedDishId) || plan.items[0];

                    return (
                      <div 
                        key={plan.date}
                        className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm flex flex-col justify-between space-y-3"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                          <div>
                            <span className="font-extrabold text-sm text-stone-900">{plan.dayLabel}</span>
                            <span className="text-xs text-stone-500 block">{plan.dateLabel || plan.date}</span>
                          </div>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-[#629050]">
                            {plan.items.length} món sẵn sàng
                          </span>
                        </div>

                        {/* Dish Selector for that day */}
                        {plan.items.length > 0 ? (
                          <div className="space-y-2">
                            <select
                              value={selectedDishId}
                              onChange={(e) => setSelectedPlanDish({ ...selectedPlanDish, [plan.date]: e.target.value })}
                              className="w-full text-xs font-bold p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-stone-800 focus:outline-none focus:border-[#B5292F]"
                            >
                              {plan.items.map((item) => (
                                <option key={item.id} value={item.id}>
                                  {item.name} • {formatPrice(item.price)}đ
                                </option>
                              ))}
                            </select>

                            {activeDish && (
                              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-stone-50 border border-stone-100">
                                <img
                                  src={activeDish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80"}
                                  alt={activeDish.name}
                                  className="w-12 h-12 rounded-lg object-cover"
                                />
                                <div className="flex-1 min-w-0">
                                  <span className="font-bold text-xs text-stone-800 truncate block">
                                    {activeDish.name}
                                  </span>
                                  <span className="text-[11px] font-black text-[#B5292F]">
                                    {formatPrice(activeDish.price)}đ
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-stone-400 italic">Chưa có món cho ngày này</p>
                        )}

                        <button
                          type="button"
                          disabled={!activeDish || orderingPlanDate === plan.date}
                          onClick={() => {
                            if (activeDish) {
                              onPreOrder(plan.date, activeDish.id, activeDish.name);
                            }
                          }}
                          className="w-full py-2 bg-stone-900 hover:bg-[#B5292F] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-stone-200 disabled:text-stone-400"
                        >
                          {orderingPlanDate === plan.date ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>Đặt trước cho {plan.dayLabel}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* POPUP PAY DEBT VIETQR */}
      {showPayDebtModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-stone-200 space-y-4 text-center animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <h3 className="font-extrabold text-stone-900 text-base">Thanh Toán Công Nợ</h3>
              <button 
                type="button" 
                onClick={() => setShowPayDebtModal(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-left">
              <label className="text-xs font-bold text-stone-700 block">Số tiền muốn thanh toán (VNĐ)</label>
              <input
                type="number"
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-stone-300 font-mono font-bold text-sm text-[#B5292F] focus:outline-none focus:border-[#B5292F]"
              />
            </div>

            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 inline-block shadow-inner">
              <img 
                src={`https://img.vietqr.io/image/MB-0888151618-compact2.png?amount=${payAmount}&addInfo=THANH%20TOAN%20CONG%20NO&accountName=TIEM%20AN%20SMART`} 
                alt="VietQR Debt" 
                className="w-48 h-48 object-contain mx-auto rounded-xl"
              />
            </div>

            <button
              type="button"
              disabled={isSubmittingPay}
              onClick={handlePayDebtSubmit}
              className="w-full py-3 bg-[#629050] hover:bg-[#527a43] text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {isSubmittingPay ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>Đã chuyển tiền - Cập nhật công nợ</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
