"use client";

import { motion } from "motion/react";
import { Plus, Flame, Sparkles } from "lucide-react";

export interface CustomerDishItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  categoryName: string;
  tags: string[];
  imageUrl: string;
  calories: number;
  isAvailable: boolean;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

interface VerticalFoodCardProps {
  dish: CustomerDishItem;
  onAddToCart: (dish: CustomerDishItem) => void;
  isLocked?: boolean;
}

export function VerticalFoodCard({ dish, onAddToCart, isLocked = false }: VerticalFoodCardProps) {
  // Giả lập giá niêm yết cũ để tạo hiệu ứng giảm giá hấp dẫn phong cách Bếp Hoa
  const originalPrice = Math.round((dish.price * 1.25) / 1000) * 1000;
  const discountPercent = Math.round(((originalPrice - dish.price) / originalPrice) * 100);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl border border-stone-200/80 hover:border-[#B5292F]/40 shadow-xs hover:shadow-lg transition-all flex flex-col overflow-hidden group relative"
    >
      {/* Food Image Container */}
      <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
        <img
          src={dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"}
          alt={dish.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-[#B5292F] text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-md uppercase tracking-wider">
            -{discountPercent}%
          </div>
        )}

        {/* Calo / Hot Badge */}
        {dish.calories && dish.calories > 0 && (
          <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>{dish.calories} kcal</span>
          </div>
        )}
      </div>

      {/* Food Info */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
        <div className="space-y-1">
          <h3 className="font-bold text-xs sm:text-sm text-stone-900 group-hover:text-[#B5292F] transition-colors line-clamp-2 leading-snug">
            {dish.name}
          </h3>
          {dish.description && (
            <p className="text-[11px] text-stone-500 line-clamp-1">
              {dish.description}
            </p>
          )}
        </div>

        {/* Price & Add to Cart Button */}
        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-extrabold text-[#B5292F] tabular-nums">
              {formatPrice(dish.price)}đ
            </span>
            <span className="text-[10px] text-stone-400 line-through tabular-nums">
              {formatPrice(originalPrice)}đ
            </span>
          </div>

          <button
            onClick={() => onAddToCart(dish)}
            disabled={isLocked}
            className={`flex items-center justify-center w-8 h-8 rounded-full transition-all cursor-pointer shadow-xs ${
              isLocked
                ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                : "bg-red-50 text-[#B5292F] hover:bg-[#B5292F] hover:text-white active:scale-95"
            }`}
            aria-label={`Thêm ${dish.name} vào giỏ`}
          >
            <Plus className="w-4 h-4 font-bold" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
