"use client";

import React, { useState } from "react";
import { 
  X, 
  ClipboardList, 
  Wallet, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Copy, 
  Check, 
  QrCode, 
  Loader2, 
  TrendingDown,
  TrendingUp,
  Sparkles
} from "lucide-react";
import { CustomerOrderDto, CustomerDebtDetailsDto } from "@/app/actions/orders";
import { WeeklyDayPlanDto } from "@/app/actions/menu";
import { toast } from "@/lib/toast";

interface CustomerManagementViewsProps {
  activeView: "orders" | "wallet" | "plans" | null;
  onClose: () => void;
  orders: CustomerOrderDto[];
  isLoadingOrders: boolean;
  onCancelOrder: (orderId: string, orderCode: string) => Promise<void>;
  cancellingOrderId: string | null;
  isLocked: boolean;
  currentDebt: number;
  debtLimit: number;
  transactions: CustomerDebtDetailsDto["transactions"];
  isLoadingTransactions: boolean;
  onSubmitPayment: (amount: number, note?: string) => Promise<void>;
  weeklyPlans: WeeklyDayPlanDto[];
  isLoadingWeeklyPlans: boolean;
  onPreOrder: (date: string, dishId: string, dishName: string) => Promise<void>;
  orderingPlanDate: string | null;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const getStatusText = (status: string) => {
  switch (status) {
    case "PENDING":
      return "Chờ nhận đơn";
    case "PREPARING":
      return "Bếp đang nấu";
    case "DELIVERING":
      return "Đang giao cơm";
    case "DELIVERED":
      return "Đã nhận cơm";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status;
  }
};

const getTransactionTypeText = (type: string) => {
  switch (type) {
    case "ORDER":
      return "Đặt cơm (ghi nợ)";
    case "PAYMENT":
      return "Thanh toán nợ VietQR";
    case "REFUND":
      return "Hoàn tiền hủy đơn";
    case "ADJUSTMENT":
      return "Điều chỉnh hạn mức";
    default:
      return type;
  }
};

export const CustomerManagementViews: React.FC<CustomerManagementViewsProps> = ({
  activeView,
  onClose,
  orders,
  isLoadingOrders,
  onCancelOrder,
  cancellingOrderId,
  isLocked,
  currentDebt,
  debtLimit,
  transactions,
  isLoadingTransactions,
  onSubmitPayment,
  weeklyPlans,
  isLoadingWeeklyPlans,
  onPreOrder,
  orderingPlanDate,
}) => {
  const [currentTab, setCurrentTab] = useState<"orders" | "wallet" | "plans">(activeView || "orders");
  const [payAmount, setPayAmount] = useState<number>(currentDebt > 0 ? currentDebt : 50000);
  const [showQRModal, setShowQRModal] = useState(false);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (activeView) {
      setCurrentTab(activeView);
    }
  }, [activeView]);

  React.useEffect(() => {
    if (currentDebt > 0) {
      setPayAmount(currentDebt);
    }
  }, [currentDebt]);

  if (!activeView) return null;

  const debtPercent = Math.min(Math.round((currentDebt / (debtLimit || 1)) * 100), 100);

  const bankConfig = {
    bankId: "MB",
    accountNo: "0888151618",
    accountName: "TIEM AN SMART",
    template: "compact2"
  };

  const paymentContent = `TAS TRA NO ${Math.floor(1000 + Math.random() * 9000)}`;
  const qrUrl = `https://img.vietqr.io/image/${bankConfig.bankId}-${bankConfig.accountNo}-${bankConfig.template}.png?amount=${payAmount}&addInfo=${encodeURIComponent(paymentContent)}&accountName=${encodeURIComponent(bankConfig.accountName)}`;

  const handleCopy = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Đã sao chép!", "Đã lưu nội dung chuyển khoản vào clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info("Nội dung", text);
    }
  };

  const handleConfirmPay = async () => {
    setIsSubmittingPayment(true);
    try {
      await onSubmitPayment(payAmount, paymentContent);
      setShowQRModal(false);
      toast.success("Thanh toán thành công!", `Đã ghi nhận giao dịch ${formatPrice(payAmount)}đ.`);
    } catch (err: any) {
      toast.error("Lỗi thanh toán!", err.message || "Không thể hoàn tất thanh toán.");
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Slide-over Panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-xl bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-stone-200">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-stone-200 bg-[#FAF7F2] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#B5292F]/10 text-[#B5292F]">
                {currentTab === "orders" && <ClipboardList className="w-5 h-5" />}
                {currentTab === "wallet" && <Wallet className="w-5 h-5" />}
                {currentTab === "plans" && <Calendar className="w-5 h-5" />}
              </span>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900 font-serif">
                  {currentTab === "orders" && "Đơn Cơm Của Tôi"}
                  {currentTab === "wallet" && "Hạn Mức & Ví Công Nợ"}
                  {currentTab === "plans" && "Kế Hoạch Thực Đơn Tuần"}
                </h2>
                <p className="text-xs text-stone-500">Quản trị tài khoản cá nhân tại Tiệm Ăn Smart</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-stone-200 px-4 bg-stone-50 gap-2">
            <button
              onClick={() => setCurrentTab("orders")}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === "orders"
                  ? "border-[#B5292F] text-[#B5292F]"
                  : "border-transparent text-stone-600 hover:text-stone-900"
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Đơn của tôi</span>
            </button>

            <button
              onClick={() => setCurrentTab("wallet")}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === "wallet"
                  ? "border-[#B5292F] text-[#B5292F]"
                  : "border-transparent text-stone-600 hover:text-stone-900"
              }`}
            >
              <Wallet className="w-4 h-4" />
              <span>Ví nợ & Hạn mức</span>
            </button>

            <button
              onClick={() => setCurrentTab("plans")}
              className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === "plans"
                  ? "border-[#B5292F] text-[#B5292F]"
                  : "border-transparent text-stone-600 hover:text-stone-900"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Thực đơn tuần</span>
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {/* TAB 1: ORDERS */}
            {currentTab === "orders" && (
              <div className="space-y-4">
                {isLoadingOrders ? (
                  <div className="flex flex-col items-center justify-center py-16 text-stone-400 gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-[#B5292F]" />
                    <span className="text-xs">Đang tải danh sách đơn cơm...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-16 text-stone-500">
                    <ClipboardList className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                    <p className="text-sm font-bold text-stone-700">Chưa có đơn cơm nào</p>
                    <p className="text-xs text-stone-400 mt-1">Các món bạn đặt sẽ được hiển thị và theo dõi tại đây.</p>
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-[#FAF7F2] rounded-2xl border border-stone-200/80 p-4 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between border-b border-stone-200/60 pb-2.5">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Mã đơn</span>
                          <p className="text-xs font-mono font-bold text-stone-800">#{order.orderCode}</p>
                        </div>
                        <div className="text-right">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            order.status === "DELIVERED"
                              ? "bg-emerald-100 text-emerald-800"
                              : order.status === "CANCELLED"
                              ? "bg-stone-200 text-stone-600"
                              : "bg-amber-100 text-amber-900"
                          }`}>
                            {order.status === "DELIVERED" && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                            {order.status === "CANCELLED" && <XCircle className="w-3 h-3 text-stone-500" />}
                            {order.status !== "DELIVERED" && order.status !== "CANCELLED" && <Clock className="w-3 h-3 text-amber-700 animate-spin" />}
                            <span>{getStatusText(order.status)}</span>
                          </span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-stone-700">
                            <span>
                              {item.dishName} <strong className="text-stone-900">x{item.quantity}</strong>
                            </span>
                            <span className="font-semibold text-stone-900">{formatPrice(item.price * item.quantity)}đ</span>
                          </div>
                        ))}
                      </div>

                      {order.note && (
                        <p className="text-[11px] text-stone-500 bg-white p-2 rounded-lg border border-stone-200/40 italic">
                          📝 Ghi chú: {order.note}
                        </p>
                      )}

                      {/* Total & Action */}
                      <div className="flex items-center justify-between pt-2 border-t border-stone-200/60 text-xs">
                        <div>
                          <span className="text-stone-500">Tổng tiền:</span>
                          <strong className="text-sm font-extrabold text-[#B5292F] ml-1.5">
                            {formatPrice(order.totalAmount)}đ
                          </strong>
                        </div>

                        {order.status !== "CANCELLED" && order.status !== "DELIVERED" && !isLocked && (
                          <button
                            type="button"
                            disabled={cancellingOrderId === order.id}
                            onClick={() => onCancelOrder(order.id, order.orderCode)}
                            className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {cancellingOrderId === order.id ? (
                              <span className="flex items-center gap-1">
                                <Loader2 className="w-3 h-3 animate-spin" /> Đang hủy...
                              </span>
                            ) : (
                              "Hủy đơn"
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 2: WALLET */}
            {currentTab === "wallet" && (
              <div className="space-y-5">
                {/* Credit Card Banner */}
                <div className="bg-gradient-to-br from-stone-900 via-stone-800 to-[#B5292F] text-white p-5 rounded-3xl shadow-lg relative overflow-hidden">
                  <div className="relative z-10 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-300">
                        Hạn Mức Công Nợ Doanh Nghiệp
                      </span>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                    </div>

                    <div>
                      <span className="text-xs text-stone-300 block">Dư nợ hiện tại</span>
                      <p className="text-2xl sm:text-3xl font-black text-amber-300 tracking-tight">
                        {formatPrice(currentDebt)}đ
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-stone-300">
                        <span>Đã sử dụng {debtPercent}%</span>
                        <span>Hạn mức: {formatPrice(debtLimit)}đ</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            debtPercent > 80 ? "bg-red-400" : "bg-amber-400"
                          }`}
                          style={{ width: `${debtPercent}%` }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => setShowQRModal(true)}
                      className="w-full py-2.5 bg-white text-stone-950 hover:bg-amber-300 transition-colors rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>Thanh toán trả nợ ngay qua VietQR</span>
                    </button>
                  </div>
                </div>

                {/* Transaction history */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Lịch Sử Giao Dịch Gần Đây
                  </h3>

                  {isLoadingTransactions ? (
                    <div className="text-center py-8 text-stone-400">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#B5292F]" />
                    </div>
                  ) : transactions.length === 0 ? (
                    <p className="text-xs text-stone-400 text-center py-6">Chưa có phát sinh giao dịch nào.</p>
                  ) : (
                    transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="bg-[#FAF7F2] p-3 rounded-2xl border border-stone-200/70 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            tx.type === "PAYMENT" || tx.type === "REFUND"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}>
                            {tx.type === "PAYMENT" || tx.type === "REFUND" ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                          </span>
                          <div>
                            <p className="font-bold text-stone-800">{tx.note || getTransactionTypeText(tx.type)}</p>
                            <p className="text-[10px] text-stone-400">{new Date(tx.date).toLocaleDateString("vi-VN")}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`font-black ${
                            tx.type === "PAYMENT" || tx.type === "REFUND" ? "text-emerald-600" : "text-[#B5292F]"
                          }`}>
                            {tx.type === "PAYMENT" || tx.type === "REFUND" ? "-" : "+"}{formatPrice(tx.amount)}đ
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: WEEKLY PLANS */}
            {currentTab === "plans" && (
              <div className="space-y-4">
                <div className="bg-[#FAF7F2] p-3.5 rounded-2xl border border-stone-200 text-xs text-stone-600 leading-relaxed">
                  💡 <strong>Đặt trước suất ăn:</strong> Lên lịch trước cho các bữa ăn trong tuần giúp bạn chủ động thời gian và không lo hết món yêu thích.
                </div>

                {isLoadingWeeklyPlans ? (
                  <div className="text-center py-12 text-stone-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#B5292F]" />
                  </div>
                ) : weeklyPlans.length === 0 ? (
                  <p className="text-xs text-stone-400 text-center py-8">Chưa có kế hoạch thực đơn tuần nào được công bố.</p>
                ) : (
                  weeklyPlans.map((day) => (
                    <div
                      key={day.date}
                      className="bg-white rounded-2xl border border-stone-200/90 p-4 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#B5292F]">
                            {day.dayLabel}
                          </span>
                          <h4 className="text-xs font-bold text-stone-900">{day.dateLabel || day.date}</h4>
                        </div>
                        {day.userOrder && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            Đã đặt: {day.userOrder.dishName}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        {(!day.items || day.items.length === 0) ? (
                          <p className="text-xs text-stone-400 italic py-2">Chưa có món cho ngày này</p>
                        ) : (
                          day.items.map((dish) => (
                            <div
                              key={dish.id}
                              className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#FAF7F2] border border-stone-200/60"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <img
                                  src={dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80"}
                                  alt={dish.name}
                                  className="w-9 h-9 rounded-lg object-cover bg-stone-200 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-stone-800 truncate">{dish.name}</p>
                                  <p className="text-[11px] font-semibold text-[#B5292F]">{formatPrice(dish.price)}đ</p>
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={orderingPlanDate === day.date}
                                onClick={() => onPreOrder(day.date, dish.id, dish.name)}
                                className="px-3 py-1 rounded-lg bg-[#B5292F] text-white hover:bg-[#9E1B21] text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                              >
                                {orderingPlanDate === day.date ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  "Đặt trước"
                                )}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* QR MODAL FOR WALLET PAYMENT */}
      {showQRModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl border border-stone-100 text-center animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-2 border-b border-stone-100">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-500">Quét mã VietQR trả nợ</span>
              <button onClick={() => setShowQRModal(false)} className="text-stone-400 hover:text-stone-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-[#FAF7F2] rounded-2xl inline-block border border-stone-200">
              <img src={qrUrl} alt="VietQR" className="w-48 h-48 mx-auto object-contain" />
            </div>

            <div className="text-xs text-left bg-stone-50 p-3 rounded-xl space-y-1.5 border border-stone-200">
              <div className="flex justify-between">
                <span className="text-stone-500">Số tiền:</span>
                <strong className="text-[#B5292F]">{formatPrice(payAmount)}đ</strong>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-stone-500 truncate">Nội dung: <strong>{paymentContent}</strong></span>
                <button
                  onClick={() => handleCopy(paymentContent)}
                  className="p-1 rounded bg-white border border-stone-200 text-stone-600 hover:text-[#B5292F] cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            </div>

            <button
              onClick={handleConfirmPay}
              disabled={isSubmittingPayment}
              className="w-full py-3 rounded-xl bg-[#B5292F] text-white text-xs font-black hover:bg-[#9E1B21] transition-all cursor-pointer disabled:opacity-50 shadow-md shadow-[#B5292F]/20"
            >
              {isSubmittingPayment ? "Đang xử lý..." : "Tôi đã chuyển khoản thành công"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
