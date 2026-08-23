"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Trash2, Plus, Minus, ShoppingBag, AlertTriangle, ArrowRight, Loader2, Wallet } from "lucide-react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CustomerCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  currentDebt: number;
  debtLimit: number;
  isLocked: boolean;
  isLoadingCheckout: boolean;
  orderNote: string;
  onOrderNoteChange: (note: string) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onRemoveItem: (dishId: string) => void;
  onClearCart?: () => void;
  onCheckout: () => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerCartDrawer: React.FC<CustomerCartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  currentDebt,
  debtLimit,
  isLocked,
  isLoadingCheckout,
  orderNote,
  onOrderNoteChange,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) => {
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const projectedDebt = currentDebt + cartSubtotal;
  const isDebtExceeded = projectedDebt > debtLimit;
  const debtPercentage = Math.min(100, Math.round((projectedDebt / debtLimit) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 32 }}
            className="relative w-full max-w-md bg-surface h-full shadow-2xl flex flex-col z-10 border-l border-outline-variant/30 text-on-surface"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-lowest">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-on-surface">Khay Đồ Ăn Của Bạn</h2>
                  <p className="text-[11px] text-on-surface-variant">{cart.length} món đã chọn</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {cart.length > 0 && onClearCart && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs text-on-surface-variant/70 hover:text-error-custom px-2 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Xóa hết
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-on-surface-variant">
                  <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-3">
                    <ShoppingBag className="w-8 h-8 opacity-30 text-primary" />
                  </div>
                  <p className="font-bold text-sm text-on-surface">Giỏ hàng của bạn đang trống</p>
                  <p className="text-xs text-on-surface-variant/70 mt-1 max-w-xs leading-relaxed">
                    Hãy dạo quanh thực đơn và chọn món ăn bạn yêu thích cho bữa trưa hôm nay.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/20 hover:border-primary/30 transition-colors"
                      >
                        <div className="w-12 h-12 rounded-xl bg-surface-container-high overflow-hidden shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs">🍱</div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-on-surface truncate">{item.name}</h4>
                          <p className="text-xs font-semibold text-primary mt-0.5">{formatPrice(item.price)}đ</p>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-1 bg-surface border border-outline-variant/30 rounded-xl p-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="w-6 h-6 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            disabled={isLocked}
                            className="w-6 h-6 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="text-on-surface-variant/60 hover:text-error-custom p-1.5 rounded-lg hover:bg-error-container/10 transition-colors cursor-pointer"
                          title="Xóa món"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Order Note Textarea */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-bold text-on-surface-variant flex items-center gap-1">
                      <span>Ghi chú cho bếp:</span>
                    </label>
                    <textarea
                      rows={2}
                      value={orderNote}
                      onChange={(e) => onOrderNoteChange(e.target.value)}
                      placeholder="Ví dụ: Ít cơm, không ớt, xin thêm nước sốt..."
                      className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {cart.length > 0 && (
              <div className="p-4 sm:p-5 border-t border-outline-variant/20 bg-surface-container-lowest space-y-4">
                
                {/* Debt Limit Visualizer */}
                <div className="p-3.5 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant font-medium flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-amber-500" /> Nợ dự kiến sau đặt:
                    </span>
                    <span className={`font-bold ${isDebtExceeded ? "text-error-custom" : "text-on-surface"}`}>
                      {formatPrice(projectedDebt)}đ / {formatPrice(debtLimit)}đ
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isDebtExceeded ? "bg-error-custom" : debtPercentage > 80 ? "bg-amber-500" : "bg-primary"
                      }`}
                      style={{ width: `${debtPercentage}%` }}
                    />
                  </div>

                  {isDebtExceeded && (
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-error-custom">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Vượt hạn mức nợ {formatPrice(debtLimit)}đ. Vui lòng thanh toán bớt nợ trước khi tiếp tục.</span>
                    </div>
                  )}
                </div>

                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-semibold text-on-surface-variant">Tổng tiền bữa trưa:</span>
                  <span className="text-lg sm:text-xl font-black text-primary">{formatPrice(cartSubtotal)}đ</span>
                </div>

                {/* Checkout CTA Button */}
                <button
                  type="button"
                  disabled={isLocked || isDebtExceeded || isLoadingCheckout}
                  onClick={onCheckout}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-white font-bold text-sm shadow-md shadow-primary/20 hover:bg-primary-hover active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoadingCheckout ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang gửi đơn tới bếp...</span>
                    </>
                  ) : isLocked ? (
                    <span>Hệ thống đã khóa sổ lúc 10:00 AM</span>
                  ) : isDebtExceeded ? (
                    <span>Hạn mức nợ không đủ</span>
                  ) : (
                    <>
                      <span>Xác nhận đặt cơm ({formatPrice(cartSubtotal)}đ)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
