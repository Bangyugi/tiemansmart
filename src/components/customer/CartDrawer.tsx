"use client";

import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Clock, 
  AlertTriangle, 
  Wallet, 
  ArrowRight, 
  Loader2 
} from "lucide-react";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
  isOrdering: boolean;
  currentDebt: number;
  debtLimit: number;
  isLocked: boolean;
  timeRemaining: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  isOrdering,
  currentDebt,
  debtLimit,
  isLocked,
  timeRemaining
}: CartDrawerProps) {
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const isOverLimit = currentDebt + totalAmount > debtLimit;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 transition-opacity"
          />

          {/* Drawer Content */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#B5292F]" />
                <h3 className="font-extrabold text-base text-stone-900">
                  Giỏ Hàng Của Bạn ({cart.reduce((sum, i) => sum + i.quantity, 0)})
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-stone-200 rounded-full text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cut-off reminder bar */}
            <div className={`px-4 py-2 text-xs flex items-center justify-between font-medium ${
              isLocked ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"
            }`}>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{isLocked ? "Đã hết giờ đặt cơm trưa hôm nay" : `Chốt đơn lúc 10:00 AM (${timeRemaining})`}</span>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-4 divide-y divide-stone-100">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-red-50 text-[#B5292F] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="text-sm font-bold text-stone-700">Giỏ hàng của bạn đang trống</p>
                  <p className="text-xs text-stone-400 max-w-xs mx-auto">
                    Hãy lựa chọn các món ăn thơm ngon từ thực đơn để chuẩn bị bữa trưa nhé!
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="py-3 flex items-center gap-3">
                    <img
                      src={item.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&auto=format&fit=crop&q=80"}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-stone-900 truncate">{item.name}</h4>
                      <span className="text-xs font-extrabold text-[#B5292F] block mt-0.5">
                        {formatPrice(item.price)}đ
                      </span>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-2 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Xóa món"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-stone-200 bg-stone-50 space-y-3">
                {/* Allowance Widget */}
                <div className="p-2.5 rounded-xl bg-white border border-stone-200/80 space-y-1">
                  <div className="flex justify-between text-xs font-medium text-stone-600">
                    <span className="flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5 text-stone-500" />
                      Công nợ hiện tại:
                    </span>
                    <span className="font-bold text-stone-900">{formatPrice(currentDebt)}đ / {formatPrice(debtLimit)}đ</span>
                  </div>
                  {isOverLimit && (
                    <div className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Đơn hàng vượt quá hạn mức cho phép!</span>
                    </div>
                  )}
                </div>

                {/* Total Price */}
                <div className="flex justify-between items-center text-sm font-bold text-stone-900">
                  <span>Tổng thanh toán:</span>
                  <span className="text-lg font-black text-[#B5292F]">{formatPrice(totalAmount)}đ</span>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={onCheckout}
                  disabled={isOrdering || isLocked || isOverLimit}
                  className={`w-full py-3 px-4 rounded-xl text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                    isOrdering || isLocked || isOverLimit
                      ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                      : "bg-[#B5292F] hover:bg-[#991f24] active:scale-98 cursor-pointer"
                  }`}
                >
                  {isOrdering ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xử lý đơn hàng...</span>
                    </>
                  ) : (
                    <>
                      <span>Xác nhận đặt đơn</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
