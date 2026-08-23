"use client";

import React from "react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";
import { Plus, Minus, Flame, Eye } from "lucide-react";

interface CustomerDishCardProps {
  dish: CustomerDishItem;
  quantity: number;
  onAddToCart: (dish: CustomerDishItem) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onQuickView?: (dish: CustomerDishItem) => void;
  isLocked: boolean;
}

export const CustomerDishCard: React.FC<CustomerDishCardProps> = ({
  dish,
  quantity,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
  isLocked,
}) => {
  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md hover:border-[#B5292F]/30 transition-all flex flex-col overflow-hidden group">
      
      {/* 1. DISH IMAGE */}
      <div 
        className="relative h-44 sm:h-48 w-full bg-stone-100 overflow-hidden cursor-pointer"
        onClick={() => onQuickView && onQuickView(dish)}
      >
        <img
          src={dish.imageUrl}
          alt={dish.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Calories Tag */}
        {dish.calories > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>{dish.calories} kcal</span>
          </div>
        )}

        {/* Quick View Button on Hover */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white/90 text-stone-800 text-[11px] font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 backdrop-blur-xs">
            <Eye className="w-3.5 h-3.5" /> Chi tiết
          </span>
        </div>
      </div>

      {/* 2. DISH CONTENT */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 
            onClick={() => onQuickView && onQuickView(dish)}
            className="font-bold text-stone-900 text-sm sm:text-base line-clamp-1 group-hover:text-[#B5292F] transition-colors cursor-pointer"
          >
            {dish.name}
          </h3>

          <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
            {dish.description || "Suất cơm thơm ngon, dinh dưỡng được đầu bếp Bếp Hoa chuẩn bị tỉ mỉ."}
          </p>
        </div>

        {/* 3. PRICE & ACTIONS */}
        <div className="mt-3.5 pt-3 border-t border-stone-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-stone-400 block font-medium">Giá phần ăn</span>
            <span className="text-sm sm:text-base font-extrabold text-[#B5292F]">
              {formatPrice(dish.price)}đ
            </span>
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-[#FAF7F2] border border-stone-200 rounded-xl p-1">
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onUpdateQuantity(dish.id, -1)}
                className="w-6 h-6 rounded-lg bg-white text-stone-700 hover:bg-[#B5292F] hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-bold text-stone-900 w-4 text-center">{quantity}</span>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onUpdateQuantity(dish.id, 1)}
                className="w-6 h-6 rounded-lg bg-[#B5292F] text-white hover:bg-[#9E1B21] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => onAddToCart(dish)}
              className="px-3 py-1.5 rounded-xl bg-[#B5292F] text-white hover:bg-[#9E1B21] text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs hover:shadow-sm cursor-pointer disabled:opacity-50 disabled:bg-stone-300"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm</span>
            </button>
          )}
        </div>

      </div>

    </div>
  );
};
