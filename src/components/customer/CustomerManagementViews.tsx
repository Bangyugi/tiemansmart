"use client";

import { useState } from "react";
import { 
  X, 
  Receipt, 
  Wallet, 
  CalendarDays, 
  CheckCircle2, 
  Clock, 
  Ban, 
  Loader2, 
  CreditCard, 
  QrCode, 
  ChevronRight, 
  AlertCircle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar,
  Utensils,
  Copy,
  Check
} from "lucide-react";
import { CustomerOrderDto, CustomerDebtDetailsDto } from "@/app/actions/orders";
import { WeeklyDayPlanDto } from "@/app/actions/menu";
import { toast } from "@/lib/toast";
import { BANK_CONFIG } from "@/lib/bankConfig";
import { useCustomerStore } from "@/stores/useCustomerStore";
import { useUiStore, ManagementViewType } from "@/stores/useUiStore";

interface CustomerManagementViewsProps {
  activeView?: ManagementViewType;
  onClose?: () => void;
  orders?: CustomerOrderDto[];
  isLoadingOrders?: boolean;
  onCancelOrder?: (orderId: string, orderCode: string) => Promise<void>;
  cancellingOrderId?: string | null;
  isLocked?: boolean;
  currentDebt?: number;
  debtLimit?: number;
  transactions?: CustomerDebtDetailsDto["transactions"];
  isLoadingTransactions?: boolean;
  onSubmitPayment?: (amount: number, note?: string) => Promise<void>;
  weeklyPlans?: WeeklyDayPlanDto[];
  isLoadingWeeklyPlans?: boolean;
  onPreOrder?: (date: string, dishId: string, dishName: string) => Promise<void>;
  orderingPlanDate?: string | null;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerManagementViews({
  activeView: propActiveView,
  onClose: propOnClose,
  orders: propOrders,
  isLoadingOrders: propIsLoadingOrders,
  onCancelOrder: propOnCancelOrder,
  cancellingOrderId: propCancellingOrderId,
  isLocked = false,
  currentDebt: propCurrentDebt,
  debtLimit: propDebtLimit,
  transactions: propTransactions,
  isLoadingTransactions: propIsLoadingTransactions,
  onSubmitPayment: propOnSubmitPayment,
  weeklyPlans: propWeeklyPlans,
  isLoadingWeeklyPlans: propIsLoadingWeeklyPlans,
  onPreOrder: propOnPreOrder,
  orderingPlanDate: propOrderingPlanDate,
}: CustomerManagementViewsProps) {
  const storeActiveView = useUiStore((s) => s.activeManagementView);
  const storeSetActiveView = useUiStore((s) => s.setActiveManagementView);

  const storeOrders = useCustomerStore((s) => s.userOrders);
  const storeIsLoadingOrders = useCustomerStore((s) => s.isLoadingOrders);
  const storeCancelOrder = useCustomerStore((s) => s.cancelOrder);
  const storeCancellingOrderId = useCustomerStore((s) => s.cancellingOrderId);
  const storeCurrentDebt = useCustomerStore((s) => s.currentDebt);
  const storeDebtLimit = useCustomerStore((s) => s.debtLimit);
  const storeTransactions = useCustomerStore((s) => s.transactions);
  const storeIsLoadingTransactions = useCustomerStore((s) => s.isLoadingTransactions);
  const storeSubmitPayment = useCustomerStore((s) => s.submitDebtPayment);
  const storeWeeklyPlans = useCustomerStore((s) => s.weeklyPlans);
  const storeIsLoadingWeeklyPlans = useCustomerStore((s) => s.isLoadingWeeklyPlans);
  const storePreOrder = useCustomerStore((s) => s.preOrderWeeklyPlan);
  const storeOrderingPlanDate = useCustomerStore((s) => s.orderingPlanDate);

  const activeView = propActiveView !== undefined ? propActiveView : storeActiveView;
  const onClose = propOnClose || (() => storeSetActiveView(null));
  const orders = propOrders !== undefined ? propOrders : storeOrders;
  const isLoadingOrders = propIsLoadingOrders !== undefined ? propIsLoadingOrders : storeIsLoadingOrders;
  const cancellingOrderId = propCancellingOrderId !== undefined ? propCancellingOrderId : storeCancellingOrderId;
  const currentDebt = propCurrentDebt !== undefined ? propCurrentDebt : storeCurrentDebt;
  const debtLimit = propDebtLimit !== undefined ? propDebtLimit : storeDebtLimit;
  const transactions = propTransactions !== undefined ? propTransactions : storeTransactions;
  const isLoadingTransactions = propIsLoadingTransactions !== undefined ? propIsLoadingTransactions : storeIsLoadingTransactions;
  const weeklyPlans = propWeeklyPlans !== undefined ? propWeeklyPlans : storeWeeklyPlans;
  const isLoadingWeeklyPlans = propIsLoadingWeeklyPlans !== undefined ? propIsLoadingWeeklyPlans : storeIsLoadingWeeklyPlans;
  const orderingPlanDate = propOrderingPlanDate !== undefined ? propOrderingPlanDate : storeOrderingPlanDate;

  const [currentTab, setCurrentTab] = useState<"orders" | "wallet" | "plans">(
    activeView || "orders"
  );
  const [showPayModal, setShowPayModal] = useState(false);
  const [customPayAmount, setCustomPayAmount] = useState("");
  const [copiedBankInfo, setCopiedBankInfo] = useState(false);
  const [isSubmittingPay, setIsSubmittingPay] = useState(false);

  // Sync tab if activeView changes
  if (activeView && activeView !== currentTab) {
    setCurrentTab(activeView);
  }

  if (!activeView) return null;

  const remainingAllowance = Math.max(0, debtLimit - currentDebt);
  const debtUsagePercent = debtLimit > 0 ? Math.min(100, Math.round((currentDebt / debtLimit) * 100)) : 0;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBankInfo(true);
    toast.success("Đã sao chép", text);
    setTimeout(() => setCopiedBankInfo(false), 2000);
  };

  const handleCancelOrder = async (orderId: string, orderCode: string) => {
    if (propOnCancelOrder) {
      await propOnCancelOrder(orderId, orderCode);
    } else {
      const res = await storeCancelOrder(orderId, orderCode);
      if (res.success) {
        toast.success("Hủy đơn thành công!", `Đơn hàng #${orderCode} đã được hủy và hoàn lại ví nợ.`);
      } else {
        toast.error("Không thể hủy đơn!", res.error);
      }
    }
  };

  const handlePreOrder = async (date: string, dishId: string, dishName: string) => {
    if (propOnPreOrder) {
      await propOnPreOrder(date, dishId, dishName);
    } else {
      const res = await storePreOrder(date, dishId, dishName);
      if (res.success) {
        toast.success("Đặt món thành công!", `Đã đặt trước suất ăn cho ngày ${date}`);
      } else {
        toast.error("Không thể đặt trước!", res.error);
      }
    }
  };

  const handleConfirmPayment = async () => {
    const amount = Number(customPayAmount.replace(/\D/g, "")) || currentDebt;
    if (amount <= 0) {
      toast.error("Số tiền không hợp lệ", "Vui lòng nhập số tiền lớn hơn 0đ");
      return;
    }

    setIsSubmittingPay(true);
    try {
      if (propOnSubmitPayment) {
        await propOnSubmitPayment(amount, "Thanh toán công nợ qua VietQR");
      } else {
        const res = await storeSubmitPayment(amount, "Thanh toán công nợ qua VietQR");
        if (res.success) {
          toast.success("Đã gửi yêu cầu thanh toán!", "Hệ thống sẽ kiểm tra và đối soát giao dịch của bạn.");
        } else {
          toast.error("Lỗi gửi yêu cầu!", res.error);
        }
      }
      setShowPayModal(false);
      setCustomPayAmount("");
    } finally {
      setIsSubmittingPay(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Main Dialog Container */}
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* TOP HEADER */}
        <div className="px-6 py-4 border-b border-stone-200/80 flex items-center justify-between bg-stone-50/70">
          {/* TAB BUTTONS */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCurrentTab("orders")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                currentTab === "orders"
                  ? "bg-[#B5292F] text-white shadow-sm"
                  : "bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200/80"
              }`}
            >
              <Receipt className="w-4 h-4" />
              <span>Đơn cơm của tôi</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab("wallet")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                currentTab === "wallet"
                  ? "bg-[#B5292F] text-white shadow-sm"
                  : "bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200/80"
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Hạn mức & Công nợ</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab("plans")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                currentTab === "plans"
                  ? "bg-[#B5292F] text-white shadow-sm"
                  : "bg-white text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200/80"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Kế hoạch tuần</span>
            </button>
          </div>

          {/* CLOSE BUTTON */}
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TAB CONTENTS */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          
          {/* TAB 1: MY ORDERS */}
          {currentTab === "orders" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <h3 className="font-extrabold text-base text-stone-900">
                  Lịch sử & Đơn cơm gần đây
                </h3>
                <span className="text-xs text-stone-400 font-bold">
                  {orders.length} đơn hàng
                </span>
              </div>

              {isLoadingOrders ? (
                <div className="text-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#B5292F] mx-auto mb-2" />
                  <p className="text-xs text-stone-500 font-bold">Đang tải danh sách đơn cơm...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-16 bg-stone-50 rounded-2xl border border-stone-100 p-6 space-y-2">
                  <Receipt className="w-10 h-10 text-stone-300 mx-auto" />
                  <p className="text-sm font-bold text-stone-700">Chưa có đơn cơm nào</p>
                  <p className="text-xs text-stone-400 max-w-xs mx-auto">
                    Bạn chưa đặt suất ăn nào. Hãy chọn món ngon từ thực đơn hôm nay nhé!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const isPending = order.status === "PENDING";
                    const isDelivered = order.status === "DELIVERED";
                    const isCancelled = order.status === "CANCELLED";

                    return (
                      <div
                        key={order.id}
                        className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-sm text-stone-900 bg-stone-100 px-2.5 py-1 rounded-lg">
                              #{order.orderCode}
                            </span>
                            <span className="text-xs text-stone-400 font-medium">
                              Ngày ăn: <strong className="text-stone-700">{order.date}</strong>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {isPending && (
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold border border-amber-200 flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Đang chuẩn bị
                              </span>
                            )}
                            {isDelivered && (
                              <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-[#629050] text-[11px] font-bold border border-green-200 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Đã giao thành công
                              </span>
                            )}
                            {isCancelled && (
                              <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-500 text-[11px] font-bold flex items-center gap-1">
                                <Ban className="w-3 h-3" /> Đã hủy
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="divide-y divide-stone-100 bg-stone-50/60 rounded-xl p-3">
                          {order.items.map((item) => (
                            <div key={item.id} className="py-1.5 flex items-center justify-between text-xs">
                              <span className="font-semibold text-stone-800">
                                {item.quantity}x {item.dishName}
                              </span>
                              <span className="font-black text-stone-700">
                                {formatPrice(item.price * item.quantity)}đ
                              </span>
                            </div>
                          ))}
                          {order.note && (
                            <div className="pt-2 text-[11px] text-stone-500 italic">
                              Ghi chú: {order.note}
                            </div>
                          )}
                        </div>

                        {/* Footer & Actions */}
                        <div className="flex items-center justify-between pt-1">
                          <div>
                            <span className="text-xs text-stone-500">Tổng tiền: </span>
                            <span className="text-base font-black text-[#B5292F]">
                              {formatPrice(order.totalAmount)}đ
                            </span>
                          </div>

                          {isPending && !isLocked && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order.id, order.orderCode)}
                              disabled={cancellingOrderId === order.id}
                              className="px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                            >
                              {cancellingOrderId === order.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Ban className="w-3.5 h-3.5" />
                              )}
                              <span>Hủy đơn</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WALLET & CORPORATE DEBT */}
          {currentTab === "wallet" && (
            <div className="space-y-6">
              {/* Summary Cards */}
              {isLoadingTransactions ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
                  <div className="p-4 rounded-2xl bg-stone-100/80 border border-stone-200 space-y-2">
                    <div className="h-3.5 w-24 bg-stone-200 rounded-md" />
                    <div className="h-7 w-32 bg-stone-300 rounded-lg" />
                    <div className="h-3 w-36 bg-stone-200 rounded-md" />
                  </div>
                  <div className="p-4 rounded-2xl bg-stone-100/80 border border-stone-200 space-y-2">
                    <div className="h-3.5 w-28 bg-stone-200 rounded-md" />
                    <div className="h-7 w-32 bg-stone-300 rounded-lg" />
                    <div className="h-3 w-32 bg-stone-200 rounded-md" />
                  </div>
                  <div className="p-4 rounded-2xl bg-stone-100/80 border border-stone-200 space-y-2">
                    <div className="h-3.5 w-24 bg-stone-200 rounded-md" />
                    <div className="h-7 w-32 bg-stone-300 rounded-lg" />
                    <div className="h-3 w-40 bg-stone-200 rounded-md" />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-red-50/80 border border-red-100 flex flex-col justify-between">
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
                      Dư nợ hiện tại
                    </span>
                    <div className="mt-2">
                      <span className="text-2xl font-black text-[#B5292F]">
                        {formatPrice(currentDebt)}
                      </span>
                      <span className="text-xs font-bold text-[#B5292F]">đ</span>
                    </div>
                    <span className="text-[11px] text-stone-500 mt-1">Cần thanh toán vào kỳ chốt</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-100 flex flex-col justify-between">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                      Hạn mức khả dụng
                    </span>
                    <div className="mt-2">
                      <span className="text-2xl font-black text-blue-800">
                        {formatPrice(remainingAllowance)}
                      </span>
                      <span className="text-xs font-bold text-blue-800">đ</span>
                    </div>
                    <span className="text-[11px] text-stone-500 mt-1">Có thể tiếp tục đặt món</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-stone-100/80 border border-stone-200 flex flex-col justify-between">
                    <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">
                      Hạn mức tối đa
                    </span>
                    <div className="mt-2">
                      <span className="text-2xl font-black text-stone-800">
                        {formatPrice(debtLimit)}
                      </span>
                      <span className="text-xs font-bold text-stone-800">đ</span>
                    </div>
                    <span className="text-[11px] text-stone-500 mt-1">Hạn mức được cấp theo công ty</span>
                  </div>
                </div>
              )}

              {/* Progress bar */}
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/70 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-stone-700">
                  <span>Mức độ sử dụng hạn mức công nợ:</span>
                  <span className="font-mono text-[#B5292F]">{debtUsagePercent}%</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      debtUsagePercent > 80 ? "bg-red-600" : debtUsagePercent > 50 ? "bg-amber-500" : "bg-[#629050]"
                    }`}
                    style={{ width: `${debtUsagePercent}%` }}
                  />
                </div>
              </div>

              {/* Quick Pay Action */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900 text-white">
                <div>
                  <h4 className="font-extrabold text-sm">Thanh toán công nợ tháng</h4>
                  <p className="text-xs text-stone-400 mt-0.5">
                    Quét mã VietQR chuyển khoản tức thì, hệ thống tự động hoàn nợ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPayModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#B5292F] hover:bg-[#9E2227] text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Quét QR Thanh Toán</span>
                </button>
              </div>

              {/* Transaction History */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-sm text-stone-900">
                  Lịch sử giao dịch & tiêu dùng
                </h4>

                {isLoadingTransactions ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[#B5292F] mx-auto" />
                  </div>
                ) : transactions.length === 0 ? (
                  <p className="text-xs text-stone-400 py-4 text-center">
                    Chưa có lịch sử giao dịch phát sinh.
                  </p>
                ) : (
                  <div className="border border-stone-200/90 rounded-2xl overflow-hidden divide-y divide-stone-100">
                    {transactions.map((tx) => {
                      const isOrder = tx.type === "ORDER";
                      const isPayment = tx.type === "PAYMENT";
                      const isRefund = tx.type === "REFUND";
                      return (
                        <div key={tx.id} className="p-3 sm:p-3.5 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                              isOrder ? "bg-red-50 text-[#B5292F]" : "bg-green-50 text-[#629050]"
                            }`}>
                              {isOrder ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                            </div>
                            <div>
                              <p className="font-bold text-stone-900">
                                {isOrder ? "Ghi nợ đơn cơm" : isPayment ? "Thanh toán công nợ" : isRefund ? "Hoàn nợ hủy đơn" : "Điều chỉnh hạn mức"}
                                {tx.orderCode && ` #${tx.orderCode}`}
                              </p>
                              <p className="text-[11px] text-stone-400">
                                {new Date(tx.date).toLocaleDateString("vi-VN")}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className={`font-black text-sm ${
                              isOrder ? "text-[#B5292F]" : "text-[#629050]"
                            }`}>
                              {isOrder ? `+${formatPrice(tx.amount)}đ` : `-${formatPrice(tx.amount)}đ`}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: WEEKLY PLANS */}
          {currentTab === "plans" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                <div>
                  <h3 className="font-extrabold text-base text-stone-900">
                    Kế hoạch đặt cơm theo tuần
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Lên sẵn thực đơn cho các ngày trong tuần để nhà bếp chuẩn bị nguyên liệu chu đáo
                  </p>
                </div>
              </div>

              {isLoadingWeeklyPlans ? (
                <div className="text-center py-16">
                  <Loader2 className="w-8 h-8 animate-spin text-[#B5292F] mx-auto mb-2" />
                  <p className="text-xs text-stone-500 font-bold">Đang tải kế hoạch tuần...</p>
                </div>
              ) : weeklyPlans.length === 0 ? (
                <p className="text-xs text-stone-400 py-8 text-center">
                  Chưa có thực đơn tuần mới được công bố.
                </p>
              ) : (
                <div className="space-y-4">
                  {weeklyPlans.map((plan) => (
                    <div
                      key={plan.date}
                      className={`rounded-2xl border p-4 transition-all ${
                        plan.isToday
                          ? "bg-red-50/40 border-[#B5292F]/40 shadow-sm"
                          : "bg-white border-stone-200/90"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-stone-900">
                            {plan.dayLabel} ({plan.dateLabel})
                          </span>
                          {plan.isToday && (
                            <span className="px-2 py-0.5 rounded-md bg-[#B5292F] text-white text-[10px] font-black uppercase">
                              Hôm nay
                            </span>
                          )}
                        </div>

                        {plan.userOrder && (
                          <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-[#629050] text-xs font-bold border border-green-200 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Đã đặt: {plan.userOrder.dishName}
                          </span>
                        )}
                      </div>

                      {/* Dishes for this day */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                        {plan.items.map((dishItem) => (
                          <div
                            key={dishItem.id}
                            className="bg-white p-2.5 rounded-xl border border-stone-200/70 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-stone-800 truncate">
                                {dishItem.name}
                              </p>
                              <p className="text-[11px] font-black text-[#B5292F]">
                                {formatPrice(dishItem.price)}đ
                              </p>
                            </div>

                            {!plan.userOrder && (
                              <button
                                type="button"
                                onClick={() => handlePreOrder(plan.date, dishItem.id, dishItem.name)}
                                disabled={orderingPlanDate === plan.date}
                                className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-[#B5292F] text-white text-[11px] font-bold transition-colors disabled:opacity-50 flex items-center gap-1 flex-shrink-0 cursor-pointer"
                              >
                                {orderingPlanDate === plan.date ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Utensils className="w-3 h-3" />
                                )}
                                <span>Đặt trước</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* VIETQR PAYMENT MODAL */}
      {showPayModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowPayModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl z-10 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-stone-900">
                Thanh toán dư nợ VietQR
              </h3>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* QR Mockup */}
            <div className="text-center p-4 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-3">
              <div className="w-44 h-44 mx-auto bg-white p-2 rounded-2xl border border-stone-200 shadow-sm flex items-center justify-center">
                <img
                  src={BANK_CONFIG.getQrUrl(currentDebt, "THANH TOAN CONG NO")}
                  alt="VietQR Payment"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="text-xs space-y-1">
                <div className="flex items-center justify-between text-stone-500">
                  <span>Ngân hàng:</span>
                  <strong className="text-stone-900 font-bold">{BANK_CONFIG.bankFullName}</strong>
                </div>
                <div className="flex items-center justify-between text-stone-500">
                  <span>Số tài khoản:</span>
                  <div className="flex items-center gap-1">
                    <strong className="text-stone-900 font-bold font-mono">{BANK_CONFIG.accountNo}</strong>
                    <button
                      type="button"
                      onClick={() => handleCopy(BANK_CONFIG.accountNo)}
                      className="p-1 text-stone-400 hover:text-stone-700"
                    >
                      {copiedBankInfo ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-stone-500">
                  <span>Chủ tài khoản:</span>
                  <strong className="text-stone-900 font-bold">{BANK_CONFIG.accountName}</strong>
                </div>
                <div className="flex items-center justify-between text-stone-500">
                  <span>Số tiền:</span>
                  <strong className="text-[#B5292F] font-black text-sm">{formatPrice(currentDebt)}đ</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmPayment}
              disabled={isSubmittingPay || currentDebt <= 0}
              className="w-full py-3 rounded-2xl bg-[#B5292F] hover:bg-[#9E2227] text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isSubmittingPay ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>Xác nhận đã chuyển khoản {formatPrice(currentDebt)}đ</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
