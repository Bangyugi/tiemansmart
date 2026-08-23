"use client";

import React from "react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";
import { CustomerDishCard } from "./CustomerDishCard";
import { Utensils } from "lucide-react";

interface CustomerDishGridProps {
  dishes: CustomerDishItem[];
  cart: { id: string; quantity: number }[];
  isLoading: boolean;
  isLocked: boolean;
  onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onQuickView?: (dish: CustomerDishItem) => void;
}

export const CustomerDishGrid: React.FC<CustomerDishGridProps> = ({
  dishes,
  cart,
  isLoading,
  isLocked,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="rounded-2xl border border-outline-variant/20 bg-surface p-4 space-y-3 animate-pulse">
            <div className="w-full h-44 bg-surface-container-high rounded-xl" />
            <div className="w-2/3 h-4 bg-surface-container-high rounded" />
            <div className="w-full h-3 bg-surface-container-high rounded" />
            <div className="flex justify-between items-center pt-2">
              <div className="w-16 h-5 bg-surface-container-high rounded" />
              <div className="w-20 h-8 bg-surface-container-high rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (dishes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-surface-container-low rounded-2xl border border-outline-variant/30">
        <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant mb-4">
          <Utensils className="w-8 h-8 opacity-40" />
        </div>
        <h3 className="text-base font-bold text-on-surface">Không tìm thấy món ăn phù hợp</h3>
        <p className="text-xs text-on-surface-variant mt-1 max-w-sm">
          Thử tìm kiếm với từ khóa khác hoặc chuyển sang danh mục món ăn khác.
        </p>
      </div>
    );
  }

  const cartMap = new Map(cart.map((c) => [c.id, c.quantity]));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {dishes.map((dish) => (
        <CustomerDishCard
          key={dish.id}
          dish={dish}
          quantityInCart={cartMap.get(dish.id) || 0}
          isLocked={isLocked}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onQuickView={onQuickView}
        />
      ))}
    </div>
  );
};
