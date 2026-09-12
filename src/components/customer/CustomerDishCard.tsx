"use client";

import { useState, useEffect } from "react";
import { Plus, Minus, Flame, Eye, Sparkles, Check } from "lucide-react";
import { CustomerDishItem } from "@/stores/useCustomerStore";
import { useCartStore } from "@/stores/useCartStore";

interface CustomerDishCardProps {
  dish: CustomerDishItem;
  cartQuantity?: number;
  onAddToCart?: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity?: (dishId: string, delta: number) => void;
  onOpenDetail: (dish: CustomerDishItem) => void;
  isLocked?: boolean;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerDishCard({
  dish,
  cartQuantity: propCartQuantity,
  onAddToCart: propOnAddToCart,
  onUpdateQuantity: propOnUpdateQuantity,
  onOpenDetail,
  isLocked = false
}: CustomerDishCardProps) {
  const storeCartItem = useCartStore((s) => s.items.find((i) => i.id === dish.id));
  const storeAddItem = useCartStore((s) => s.addItem);
  const storeUpdateQuantity = useCartStore((s) => s.updateQuantity);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const rawCartQuantity = propCartQuantity !== undefined ? propCartQuantity : (storeCartItem?.quantity || 0);
  const cartQuantity = mounted ? rawCartQuantity : 0;
  const onAddToCart = propOnAddToCart || ((d, e) => storeAddItem({ id: d.id, name: d.name, price: d.price, imageUrl: d.imageUrl }, 1));
  const onUpdateQuantity = propOnUpdateQuantity || storeUpdateQuantity;

  const [isHovered, setIsHovered] = useState(false);

  // Calculate mock original price for discount badge effect if applicable
  const hasDiscount = dish.tags?.includes("discount") || dish.tags?.includes("sale") || dish.price >= 55000;
  const originalPrice = hasDiscount ? Math.round(dish.price * 1.25) : dish.price;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - dish.price) / originalPrice) * 100) : 0;

  return (
    <div 
      className="group relative flex flex-col bg-white rounded-2xl border border-stone-200/80 hover:border-primary/40 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. DISH IMAGE CONTAINER */}
      <div 
        className="relative w-full pt-[75%] bg-stone-100 overflow-hidden cursor-pointer"
        onClick={() => onOpenDetail(dish)}
      >
        <img
          src={dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=75"}
          alt={dish.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          decoding="async"
        />

        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3">
          <span className="text-[11px] text-white font-medium flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
            <Eye className="w-3.5 h-3.5" /> Xem chi tiết
          </span>
        </div>

        {/* BADGES */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {hasDiscount && discountPercent > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-secondary text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
              -{discountPercent}%
            </span>
          )}
          {dish.tags?.some(t => t.toLowerCase().includes("bestseller") || t.toLowerCase().includes("bán chạy")) && (
            <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-extrabold uppercase shadow-sm">
              Bán chạy
            </span>
          )}
          {dish.tags?.some(t => t.toLowerCase().includes("healthy") || t.toLowerCase().includes("chay") || t.toLowerCase().includes("ít calo")) && (
            <span className="px-2 py-0.5 rounded-md bg-primary text-white text-[10px] font-extrabold uppercase shadow-sm">
              Healthy
            </span>
          )}
        </div>

        {/* Calories Pill */}
        {dish.calories > 0 && (
          <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm text-stone-700 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
            <Flame className="w-3 h-3 text-secondary fill-secondary" />
            <span>{dish.calories} kcal</span>
          </div>
        )}
      </div>

      {/* 2. DISH INFO */}
      <div className="flex-1 p-3.5 sm:p-4 flex flex-col justify-between">
        <div>
          {/* Category Tag */}
          <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
            {dish.categoryName || "Thực đơn hôm nay"}
          </span>

          {/* Dish Name */}
          <h3 
            onClick={() => onOpenDetail(dish)}
            className="font-bold text-stone-900 text-sm sm:text-base leading-snug line-clamp-2 hover:text-primary transition-colors cursor-pointer"
            title={dish.name}
          >
            {dish.name}
          </h3>

          {/* Description snippet */}
          {dish.description && (
            <p className="text-stone-500 text-xs line-clamp-2 mt-1 leading-relaxed">
              {dish.description}
            </p>
          )}
        </div>

        {/* 3. PRICE & QUICK ACTION */}
        <div className="pt-3 mt-3 border-t border-stone-100 flex items-center justify-between gap-2">
          {/* Price container */}
          <div className="flex flex-col">
            {hasDiscount && originalPrice > dish.price && (
              <span className="text-[11px] text-stone-400 line-through font-medium">
                {formatPrice(originalPrice)}đ
              </span>
            )}
            <div className="flex items-baseline gap-0.5">
              <span className="text-base sm:text-lg font-black text-primary">
                {formatPrice(dish.price)}
              </span>
              <span className="text-xs font-bold text-primary">đ</span>
            </div>
          </div>

          {/* Action button */}
          <div>
            {isLocked ? (
              <span className="text-[11px] font-semibold text-stone-400 px-2 py-1 bg-stone-100 rounded-lg">
                Đã khóa
              </span>
            ) : cartQuantity > 0 ? (
              <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(dish.id, -1)}
                  className="w-6 h-6 rounded-lg bg-white hover:bg-emerald-50 hover:text-primary text-stone-700 font-bold flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                  title="Giảm số lượng"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-6 text-center text-xs font-black text-stone-900 tabular-nums">
                  {cartQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(dish.id, 1)}
                  className="w-6 h-6 rounded-lg bg-primary text-white hover:brightness-110 font-bold flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                  title="Tăng số lượng"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => onAddToCart(dish, e)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:brightness-105 text-white text-xs font-bold transition-all shadow-md shadow-primary/20 active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Chọn món</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
