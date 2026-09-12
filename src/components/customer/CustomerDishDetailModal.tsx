"use client";

import { useState } from "react";
import { X, Flame, Plus, Minus, Check, ShoppingBag, Sparkles, AlertCircle } from "lucide-react";
import { CustomerDishItem } from "@/stores/useCustomerStore";

interface CustomerDishDetailModalProps {
  dish: CustomerDishItem | null;
  isOpen: boolean;
  onClose: () => void;
  cartQuantity: number;
  onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  isLocked?: boolean;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerDishDetailModal({
  dish,
  isOpen,
  onClose,
  cartQuantity,
  onAddToCart,
  onUpdateQuantity,
  isLocked = false
}: CustomerDishDetailModalProps) {
  if (!isOpen || !dish) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col md:flex-row max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Big Dish Image */}
        <div className="w-full md:w-1/2 relative bg-stone-100 min-h-[220px] md:min-h-[380px]">
          <img
            src={dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
          {dish.calories > 0 && (
            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-amber-300 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-md">
              <Flame className="w-3.5 h-3.5 text-secondary fill-secondary" />
              <span>{dish.calories} kcal / khẩu phần</span>
            </div>
          )}
        </div>

        {/* Right: Details & Action */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-3">
            <span className="text-xs font-bold text-primary uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-md inline-block">
              {dish.categoryName || "Thực đơn hôm nay"}
            </span>

            <h2 className="text-xl font-extrabold text-stone-900 leading-snug">
              {dish.name}
            </h2>

            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-primary">
                {formatPrice(dish.price)}
              </span>
              <span className="text-sm font-bold text-primary">đ</span>
            </div>

            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pt-2 border-t border-stone-100">
              {dish.description || "Món ăn được chuẩn bị từ nguồn nguyên liệu tươi ngon nhất trong ngày, tuân thủ nghiêm ngặt tiêu chuẩn vệ sinh an toàn thực phẩm của Tiệm Ăn Smart."}
            </p>

            {/* Nutrition facts pill grid */}
            <div className="bg-stone-50 rounded-2xl p-3 border border-stone-100 space-y-1.5">
              <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                Thành phần dinh dưỡng ước tính
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-white p-2 rounded-xl border border-stone-200/60">
                  <span className="text-[10px] text-stone-400 block font-medium">Chất đạm</span>
                  <strong className="text-stone-800 font-bold">~25g</strong>
                </div>
                <div className="bg-white p-2 rounded-xl border border-stone-200/60">
                  <span className="text-[10px] text-stone-400 block font-medium">Tinh bột</span>
                  <strong className="text-stone-800 font-bold">~45g</strong>
                </div>
                <div className="bg-white p-2 rounded-xl border border-stone-200/60">
                  <span className="text-[10px] text-stone-400 block font-medium">Chất xơ</span>
                  <strong className="text-stone-800 font-bold">~8g</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action */}
          <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between gap-3">
            {isLocked ? (
              <div className="w-full text-center py-2.5 bg-stone-100 text-stone-500 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                <span>Hệ thống đã khóa sổ nhận đơn hôm nay</span>
              </div>
            ) : cartQuantity > 0 ? (
              <div className="w-full flex items-center justify-between bg-stone-100 p-1.5 rounded-2xl">
                <div className="flex items-center gap-2 pl-2">
                  <span className="text-xs font-bold text-stone-700">Đã chọn:</span>
                  <span className="text-sm font-black text-primary">{cartQuantity} phần</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(dish.id, -1)}
                    className="w-8 h-8 rounded-xl bg-white hover:bg-emerald-50 hover:text-primary text-stone-700 font-bold flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(dish.id, 1)}
                    className="w-8 h-8 rounded-xl bg-primary text-white hover:brightness-110 font-bold flex items-center justify-center shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => onAddToCart(dish, e)}
                className="w-full py-3 rounded-2xl bg-primary hover:brightness-105 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/25 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Thêm vào giỏ hàng • {formatPrice(dish.price)}đ</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
