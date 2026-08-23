"use client";

import React, { useState } from "react";
import { CustomerDebtDetailsDto } from "@/app/actions/orders";
import { TransactionType } from "@prisma/client";
import { Wallet, QrCode, ArrowUpRight, ArrowDownLeft, Copy, Check, X } from "lucide-react";
import { toast } from "@/lib/toast";

interface CustomerWalletTabProps {
  currentDebt: number;
  debtLimit: number;
  transactions: CustomerDebtDetailsDto["transactions"];
  isLoadingTransactions: boolean;
  onSubmitPayment: (amount: number, note?: string) => Promise<void>;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const formatDate = (date: Date | string) => {
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(date);
  }
};

export const CustomerWalletTab: React.FC<CustomerWalletTabProps> = ({
  currentDebt,
  debtLimit,
  transactions,
  isLoadingTransactions,
  onSubmitPayment,
}) => {
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(currentDebt || 50000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const remainingAllowance = Math.max(0, debtLimit - currentDebt);
  const debtPercentage = Math.min(100, Math.round((currentDebt / debtLimit) * 100));

  const copyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Đã sao chép!", "Nội dung chuyển khoản đã được lưu vào bộ nhớ tạm.");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmPayment = async () => {
    setIsSubmitting(true);
    try {
      await onSubmitPayment(paymentAmount || currentDebt, "Thanh toán công nợ qua VietQR");
      setShowQR(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Current Debt */}
        <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-outline-variant/30 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-on-surface-variant font-semibold">
            <span>Công nợ hiện tại</span>
            <Wallet className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-on-surface">
            {formatPrice(currentDebt)}đ
          </div>
          <p className="text-[11px] text-on-surface-variant leading-relaxed">
            Tổng tiền cơm đã đặt chờ quyết toán
          </p>
        </div>

        {/* Remaining Allowance */}
        <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-outline-variant/30 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-on-surface-variant font-semibold">
            <span>Hạn mức khả dụng</span>
            <span className="text-primary font-bold">{100 - debtPercentage}%</span>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-primary">
            {formatPrice(remainingAllowance)}đ
          </div>
          <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${100 - debtPercentage}%` }} />
          </div>
        </div>

        {/* Max Allowance & Action */}
        <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="text-xs text-primary font-bold uppercase tracking-wider">Hạn mức được cấp</div>
            <div className="text-xl sm:text-2xl font-extrabold text-on-surface mt-1">{formatPrice(debtLimit)}đ</div>
          </div>
          <button
            type="button"
            onClick={() => {
              setPaymentAmount(currentDebt > 0 ? currentDebt : 50000);
              setShowQR(true);
            }}
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary text-white text-xs font-bold shadow-xs hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>Thanh toán nợ qua VietQR</span>
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-outline-variant/30 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-on-surface">Lịch sử giao dịch & Biến động ví nợ</h3>
          <span className="text-xs text-on-surface-variant font-medium">Tự động cập nhật</span>
        </div>

        {isLoadingTransactions ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-surface-container rounded-xl" />
            ))}
          </div>
        ) : transactions && transactions.length > 0 ? (
          <div className="divide-y divide-outline-variant/20">
            {transactions.map((tx) => {
              const isPayment = tx.type === TransactionType.PAYMENT || tx.type === TransactionType.REFUND;
              return (
                <div key={tx.id} className="py-3.5 flex items-center justify-between text-xs gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isPayment ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"
                    }`}>
                      {isPayment ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-on-surface truncate">
                        {tx.note || (tx.type === TransactionType.ORDER ? `Đặt cơm #${tx.orderCode || ""}` : "Giao dịch thanh toán")}
                      </div>
                      <div className="text-[10px] text-on-surface-variant mt-0.5">{formatDate(tx.date)}</div>
                    </div>
                  </div>
                  <div className={`font-black text-sm shrink-0 ${isPayment ? "text-emerald-600" : "text-on-surface"}`}>
                    {isPayment ? "-" : "+"}{formatPrice(tx.amount)}đ
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-on-surface-variant">
            Chưa có lịch sử giao dịch nào
          </div>
        )}
      </div>

      {/* VietQR Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface rounded-3xl max-w-sm w-full p-6 border border-outline-variant/30 shadow-2xl space-y-4 text-center text-on-surface animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center pb-2 border-b border-outline-variant/20">
              <h4 className="text-base font-bold text-on-surface">Quét mã VietQR thanh toán</h4>
              <button
                type="button"
                onClick={() => setShowQR(false)}
                className="p-1 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-white rounded-2xl inline-block border border-slate-200 shadow-inner">
              <img
                src={`https://api.vietqr.io/image/970422-0987654321-compact.jpg?amount=${paymentAmount}&addInfo=TIEM%20AN%20SMART%20THANH%20TOAN`}
                alt="VietQR"
                className="w-48 h-48 mx-auto object-contain"
              />
            </div>

            <div className="text-xs text-on-surface-variant space-y-2 text-left bg-surface-container-low p-3 rounded-xl border border-outline-variant/20">
              <div className="flex justify-between">
                <span>Số tiền thanh toán:</span>
                <strong className="text-primary font-bold">{formatPrice(paymentAmount)}đ</strong>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="truncate">Nội dung: <strong>TIEM AN SMART THANH TOAN</strong></span>
                <button
                  type="button"
                  onClick={() => copyContent("TIEM AN SMART THANH TOAN")}
                  className="p-1 rounded bg-surface text-primary border border-primary/20 shrink-0 hover:bg-primary hover:text-white transition-colors"
                  title="Sao chép nội dung"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmPayment}
              className="w-full py-3 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 hover:bg-primary-hover transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? "Đang xử lý..." : "Tôi đã chuyển khoản thành công"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
