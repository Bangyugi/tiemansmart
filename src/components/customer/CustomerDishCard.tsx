"use client";

import React from "react";
import { Plus, Minus, Flame, Leaf } from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

interface CustomerDishCardProps {
  dish: CustomerDishItem;
  quantityInCart: number;
  isLocked: boolean;
  onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onQuickView?: (dish: CustomerDishItem) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerDishCard: React.FC<CustomerDishCardProps> = ({
  dish,
  quantityInCart,
  isLocked,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
}) => {
  return (
    <div className="group flex flex-col bg-surface rounded-2xl border border-outline-variant/30 overflow-hidden shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-300">
      
      {/* Image & Badges Container */}
      <div 
        className="relative w-full h-44 sm:h-48 bg-surface-container-high overflow-hidden cursor-pointer"
        onClick={() => onQuickView && onQuickView(dish)}
      >
        {dish.imageUrl ? (
          <img
            src={dish.imageUrl}
            alt={dish.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant/40 gap-2">
            <span className="text-3xl">🍱</span>
            <span className="text-xs">Tiệm Ăn Smart</span>
          </div>
        )}

        {/* Nutritional & Tag Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {dish.calories > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-900/80 text-white backdrop-blur-xs">
              <Flame className="w-3 h-3 text-amber-400" />
              {dish.calories} kcal
            </span>
          )}
          {dish.tags?.some((t) => t.toLowerCase().includes("chay")) && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-600/90 text-white backdrop-blur-xs">
              <Leaf className="w-3 h-3" />
              Chay
            </span>
          )}
        </div>

        {/* Category Pill */}
        {dish.categoryName && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-surface/90 text-on-surface backdrop-blur-xs border border-outline-variant/30">
            {dish.categoryName}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <h3 
            className="font-bold text-sm sm:text-base text-on-surface line-clamp-1 group-hover:text-primary transition-colors cursor-pointer"
            onClick={() => onQuickView && onQuickView(dish)}
          >
            {dish.name}
          </h3>
          <p className="text-xs text-on-surface-variant/80 line-clamp-2 leading-relaxed min-h-[32px]">
            {dish.description || "Suất ăn chuẩn vị, nấu mới trong ngày từ nguyên liệu tươi sạch."}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
          <div>
            <span className="text-xs text-on-surface-variant font-medium">Giá: </span>
            <span className="text-base sm:text-lg font-black text-primary">
              {formatPrice(dish.price)}đ
            </span>
          </div>

          {quantityInCart > 0 ? (
            <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/30 rounded-xl p-1">
              <button
                type="button"
                onClick={() => onUpdateQuantity(dish.id, -1)}
                className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer shadow-xs"
                title="Giảm"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold text-primary">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(dish.id, 1)}
                disabled={isLocked}
                className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-white hover:bg-primary-hover transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                title="Tăng"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isLocked}
              onClick={(e) => onAddToCart(dish, e)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold shadow-xs hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
