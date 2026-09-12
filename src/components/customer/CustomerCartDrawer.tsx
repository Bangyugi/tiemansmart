"use client";

import { useState } from "react";
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Wallet, 
  QrCode, 
  AlertTriangle, 
  Check, 
  Copy,
  Loader2,
  Utensils
} from "lucide-react";
import { toast } from "@/lib/toast";
import { BANK_CONFIG } from "@/lib/bankConfig";
import { useCartStore, CartItem } from "@/stores/useCartStore";
import { useCustomerStore } from "@/stores/useCustomerStore";
import { useUiStore } from "@/stores/useUiStore";

export type { CartItem };

interface CustomerCartDrawerProps {
  isOpen?: boolean;
  onClose?: () => void;
  cart?: CartItem[];
  onUpdateQuantity?: (dishId: string, delta: number) => void;
  onRemoveItem?: (dishId: string) => void;
  onClearCart?: () => void;
  orderNote?: string;
  onOrderNoteChange?: (note: string) => void;
  currentDebt?: number;
  debtLimit?: number;
  isLocked?: boolean;
  onCheckout?: () => Promise<unknown> | void;
  isLoadingCheckout?: boolean;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerCartDrawer({
  isOpen: propIsOpen,
  onClose: propOnClose,
  cart: propCart,
  onUpdateQuantity: propOnUpdateQuantity,
  onRemoveItem: propOnRemoveItem,
  onClearCart: propOnClearCart,
  orderNote: propOrderNote,
  onOrderNoteChange: propOnOrderNoteChange,
  currentDebt: propCurrentDebt,
  debtLimit: propDebtLimit,
  isLocked = false,
  onCheckout: propOnCheckout,
  isLoadingCheckout: propIsLoadingCheckout,
}: CustomerCartDrawerProps) {
  const storeIsOpen = useUiStore((s) => s.isCartOpen);
  const storeSetCartOpen = useUiStore((s) => s.setCartOpen);
  const storeCart = useCartStore((s) => s.items);
  const storeUpdateQuantity = useCartStore((s) => s.updateQuantity);
  const storeRemoveItem = useCartStore((s) => s.removeItem);
  const storeClearCart = useCartStore((s) => s.clearCart);
  const storeOrderNote = useCartStore((s) => s.orderNote);
  const storeSetOrderNote = useCartStore((s) => s.setOrderNote);

  const storeCurrentDebt = useCustomerStore((s) => s.currentDebt);
  const storeDebtLimit = useCustomerStore((s) => s.debtLimit);
  const storeCheckoutOrder = useCustomerStore((s) => s.checkoutOrder);

  const isOpen = propIsOpen !== undefined ? propIsOpen : storeIsOpen;
  const onClose = propOnClose || (() => storeSetCartOpen(false));
  const cart = propCart !== undefined ? propCart : storeCart;
  const onUpdateQuantity = propOnUpdateQuantity || storeUpdateQuantity;
  const onRemoveItem = propOnRemoveItem || storeRemoveItem;
  const onClearCart = propOnClearCart || storeClearCart;
  const orderNote = propOrderNote !== undefined ? propOrderNote : storeOrderNote;
  const onOrderNoteChange = propOnOrderNoteChange || storeSetOrderNote;
  const currentDebt = propCurrentDebt !== undefined ? propCurrentDebt : storeCurrentDebt;
  const debtLimit = propDebtLimit !== undefined ? propDebtLimit : storeDebtLimit;

  const [internalLoadingCheckout, setInternalLoadingCheckout] = useState(false);
  const isLoadingCheckout = propIsLoadingCheckout !== undefined ? propIsLoadingCheckout : internalLoadingCheckout;

  const [paymentMethod, setPaymentMethod] = useState<"DEBT" | "VIETQR">("DEBT");
  const [showQRModal, setShowQRModal] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const projectedDebt = currentDebt + cartSubtotal;
  const isDebtLimitExceeded = projectedDebt > debtLimit;

  const transferContent = `TAS COM ${Math.floor(1000 + Math.random() * 9000)}`;
  const qrUrl = BANK_CONFIG.getQrUrl(cartSubtotal, transferContent);

  const handleCopy = (text: string, fieldName: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      toast.success("Đã sao chép!", `Đã lưu ${fieldName} vào bộ nhớ tạm.`);
      setTimeout(() => setCopiedField(null), 2500);
    } catch {
      toast.info("Thông báo", `Nội dung: ${text}`);
    }
  };

  const executeCheckout = async () => {
    if (propOnCheckout) {
      await propOnCheckout();
      return;
    }

    setInternalLoadingCheckout(true);
    try {
      const itemsPayload = cart.map((c) => ({ dishId: c.id, quantity: c.quantity }));
      const res = await storeCheckoutOrder(itemsPayload, orderNote);
      if (res.success) {
        toast.success("Đặt cơm thành công!", `Mã đơn #${res.orderCode} đã được gửi trực tiếp tới nhà bếp.`);
        onClose();
      } else {
        toast.error("Không thể đặt cơm!", res.error);
      }
    } finally {
      setInternalLoadingCheckout(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (isLocked) {
      toast.warning("Hạn chót đặt cơm!", "Hệ thống đã khóa sổ nhận đơn hôm nay lúc 10:00 sáng.");
      return;
    }
    if (cart.length === 0) {
      toast.error("Giỏ hàng trống!", "Vui lòng chọn ít nhất một món ăn trước khi đặt đơn.");
      return;
    }
    if (paymentMethod === "DEBT" && isDebtLimitExceeded) {
      toast.error("Vượt hạn mức nợ!", `Tổng nợ mới vượt quá hạn mức ${formatPrice(debtLimit)}đ. Vui lòng thanh toán bớt nợ trước khi tiếp tục.`);
      return;
    }

    if (paymentMethod === "VIETQR") {
      setShowQRModal(true);
      return;
    }

    await executeCheckout();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[60] overflow-hidden">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col z-[60] animate-in slide-in-from-right duration-300">
            
            {/* 1. DRAWER HEADER */}
            <div className="p-4 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/90">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shadow-md shadow-primary/25">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-stone-900 leading-tight">
                    Giỏ Cơm Của Bạn
                  </h3>
                  <span className="text-xs text-stone-500 font-medium">
                    {cart.reduce((sum, item) => sum + item.quantity, 0)} suất ăn đã chọn
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs text-stone-400 hover:text-red-600 font-semibold px-2 py-1 transition-colors cursor-pointer"
                  >
                    Xóa tất cả
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 2. DRAWER BODY */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto text-primary">
                    <Utensils className="w-8 h-8" />
                  </div>
                  <h4 className="font-bold text-stone-800 text-sm">Giỏ cơm của bạn đang trống</h4>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto">
                    Hãy lựa chọn các món ăn thơm ngon, dinh dưỡng trong thực đơn hôm nay nhé!
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 px-4 py-2 bg-primary text-white text-xs font-bold rounded-xl shadow-md hover:brightness-105 transition-all cursor-pointer"
                  >
                    Khám phá thực đơn
                  </button>
                </div>
              ) : (
                <>
                  {/* Cart Items List */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div 
                        key={item.id}
                        className="flex items-center gap-3 p-3 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-stone-300 transition-colors"
                      >
                        <img 
                          src={item.imageUrl} 
                          alt={item.name} 
                          className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0" 
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-xs sm:text-sm text-stone-900 truncate">
                            {item.name}
                          </h4>
                          <span className="text-xs font-black text-primary block mt-0.5">
                            {formatPrice(item.price)}đ
                          </span>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-stone-200 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="w-6 h-6 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-primary text-stone-700 flex items-center justify-center font-bold transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-stone-900 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="w-6 h-6 rounded-lg bg-primary text-white hover:brightness-110 flex items-center justify-center font-bold transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Remove */}
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="p-1 text-stone-300 hover:text-red-500 transition-colors cursor-pointer"
                          title="Xóa món"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Order Note */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-bold text-stone-700 block">
                      Ghi chú cho nhà bếp (tùy chọn)
                    </label>
                    <textarea
                      rows={2}
                      value={orderNote}
                      onChange={(e) => onOrderNoteChange(e.target.value)}
                      placeholder="VD: Không lấy hành, nước sốt để riêng, ít cơm..."
                      className="w-full text-xs p-3 rounded-xl bg-stone-50 border border-stone-200 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
                    />
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <span className="text-xs font-bold text-stone-700 block">
                      Phương thức thanh toán
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("DEBT")}
                        className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                          paymentMethod === "DEBT"
                            ? "border-primary bg-emerald-50/60 ring-1 ring-primary"
                            : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Wallet className="w-4 h-4 text-primary" />
                          {paymentMethod === "DEBT" && <Check className="w-3.5 h-3.5 text-primary" />}
                        </div>
                        <span className="font-bold text-xs text-stone-900">Ghi nợ công ty</span>
                        <span className="text-[10px] text-stone-500 mt-0.5">Trừ vào công nợ tháng</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("VIETQR")}
                        className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                          paymentMethod === "VIETQR"
                            ? "border-primary bg-emerald-50/60 ring-1 ring-primary"
                            : "border-stone-200 bg-stone-50 hover:bg-stone-100"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <QrCode className="w-4 h-4 text-secondary" />
                          {paymentMethod === "VIETQR" && <Check className="w-3.5 h-3.5 text-primary" />}
                        </div>
                        <span className="font-bold text-xs text-stone-900">Quét VietQR</span>
                        <span className="text-[10px] text-stone-500 mt-0.5">Chuyển khoản ngay</span>
                      </button>
                    </div>
                  </div>

                  {/* Corporate Debt Status Card */}
                  <div className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                    isDebtLimitExceeded 
                      ? "bg-red-50 border-red-200 text-red-900" 
                      : "bg-emerald-50/70 border-emerald-200/80 text-emerald-900"
                  }`}>
                    <div className="flex items-center justify-between font-bold">
                      <span>Hạn mức cho phép:</span>
                      <span>{formatPrice(debtLimit)}đ</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-stone-600">Dư nợ hiện tại:</span>
                      <span className="font-semibold">{formatPrice(currentDebt)}đ</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-black/10 font-black">
                      <span>Dư nợ sau đơn này:</span>
                      <span className={isDebtLimitExceeded ? "text-red-600" : "text-emerald-700"}>
                        {formatPrice(projectedDebt)}đ
                      </span>
                    </div>
                    {isDebtLimitExceeded && (
                      <p className="text-[11px] text-red-600 font-bold pt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Vượt hạn mức nợ! Vui lòng thanh toán bớt nợ hoặc dùng VietQR.</span>
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* 3. DRAWER FOOTER */}
            {cart.length > 0 && (
              <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-50 space-y-3">
                <div className="flex items-center justify-between text-stone-600 text-xs">
                  <span>Tổng tiền món ({cart.reduce((s, i) => s + i.quantity, 0)} món):</span>
                  <span className="text-base font-black text-primary">
                    {formatPrice(cartSubtotal)}đ
                  </span>
                </div>

                <button
                  type="button"
                  disabled={isLocked || (paymentMethod === "DEBT" && isDebtLimitExceeded) || isLoadingCheckout}
                  onClick={handleConfirmOrder}
                  className={`w-full py-3.5 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-2 shadow-lg transition-all ${
                    isLocked || (paymentMethod === "DEBT" && isDebtLimitExceeded)
                      ? "bg-stone-300 cursor-not-allowed text-stone-500 shadow-none"
                      : "bg-primary hover:brightness-105 shadow-primary/25 hover:scale-[1.01] active:scale-98 cursor-pointer"
                  }`}
                >
                  {isLoadingCheckout ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang gửi đơn tới bếp...</span>
                    </>
                  ) : isLocked ? (
                    <span>Hệ thống đã khóa sổ nhận đơn hôm nay</span>
                  ) : paymentMethod === "VIETQR" ? (
                    <>
                      <QrCode className="w-4 h-4" />
                      <span>Xem mã VietQR & Đặt đơn</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Xác nhận đặt cơm • {formatPrice(cartSubtotal)}đ</span>
                    </>
                  )}
                </button>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* VIETQR POPUP MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-stone-200 space-y-4 text-center animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-stone-100">
              <h3 className="font-extrabold text-stone-900 text-base">Quét Mã VietQR Chuyển Khoản</h3>
              <button 
                type="button" 
                onClick={() => setShowQRModal(false)}
                className="p-1 rounded-full text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* QR Image */}
            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 inline-block shadow-inner">
              <img 
                src={qrUrl} 
                alt="VietQR Code" 
                className="w-52 h-52 object-contain mx-auto rounded-xl"
              />
            </div>

            {/* Transfer info */}
            <div className="space-y-1.5 text-xs text-left bg-stone-50 p-3.5 rounded-xl border border-stone-200/80">
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Ngân hàng:</span>
                <strong className="text-stone-900 font-bold">{BANK_CONFIG.bankFullName}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Số tài khoản:</span>
                <div className="flex items-center gap-1">
                  <strong className="text-stone-900 font-bold font-mono">{BANK_CONFIG.accountNo}</strong>
                  <button 
                    type="button" 
                    onClick={() => handleCopy(BANK_CONFIG.accountNo, "Số tài khoản")}
                    className="text-primary hover:brightness-110 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Chủ tài khoản:</span>
                <strong className="text-stone-900 font-bold">{BANK_CONFIG.accountName}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Số tiền:</span>
                <strong className="text-primary font-black">{formatPrice(cartSubtotal)}đ</strong>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-stone-500">Nội dung CK:</span>
                <div className="flex items-center gap-1">
                  <strong className="text-stone-900 font-bold font-mono">{transferContent}</strong>
                  <button 
                    type="button" 
                    onClick={() => handleCopy(transferContent, "Nội dung chuyển khoản")}
                    className="text-primary hover:brightness-110 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isLoadingCheckout}
              onClick={async () => {
                setShowQRModal(false);
                await executeCheckout();
              }}
              className="w-full py-3 bg-primary hover:brightness-105 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {isLoadingCheckout ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>Đã chuyển khoản - Gửi đơn ngay</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
