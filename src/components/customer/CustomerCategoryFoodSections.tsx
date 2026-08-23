"use client";

import React from "react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";
import { CustomerDishCard } from "./CustomerDishCard";
import { CartItem } from "./CustomerCartDrawer";
import { Utensils } from "lucide-react";

interface CustomerCategoryFoodSectionsProps {
  dishes: CustomerDishItem[];
  activeCategory: string;
  searchQuery: string;
  cart: CartItem[];
  onAddToCart: (dish: CustomerDishItem) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onQuickView?: (dish: CustomerDishItem) => void;
  isLocked: boolean;
}

export const CustomerCategoryFoodSections: React.FC<CustomerCategoryFoodSectionsProps> = ({
  dishes,
  activeCategory,
  searchQuery,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
  isLocked,
}) => {
  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory =
      activeCategory === "all" ||
      dish.category === activeCategory ||
      (activeCategory === "deal" && dish.tags.includes("deal")) ||
      (activeCategory === "combo" && (dish.category === "combo" || dish.tags.includes("combo"))) ||
      (activeCategory === "mon-viet" && (dish.category === "mon-viet" || dish.tags.includes("mon-viet"))) ||
      (activeCategory === "healthy" && (dish.category === "healthy" || dish.tags.includes("healthy"))) ||
      (activeCategory === "do-uong" && (dish.category === "do-uong" || dish.tags.includes("do-uong")));

    const matchesSearch =
      searchQuery.trim() === "" ||
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (filteredDishes.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center my-8 shadow-xs">
        <div className="w-16 h-16 rounded-full bg-[#FAF7F2] text-[#B5292F] flex items-center justify-center mx-auto mb-4">
          <Utensils className="w-8 h-8 opacity-60" />
        </div>
        <h3 className="text-base font-bold text-stone-800">Không tìm thấy món ăn phù hợp</h3>
        <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
          Thử tìm kiếm với từ khóa khác hoặc chuyển sang danh mục thực đơn khác.
        </p>
      </div>
    );
  }

  return (
    <div className="my-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-bold font-serif text-stone-900 flex items-center gap-2">
          <span>Thực Đơn Món Ngon Hôm Nay</span>
          <span className="text-xs font-normal text-stone-500 font-sans">
            ({filteredDishes.length} món)
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {filteredDishes.map((dish) => {
          const cartItem = cart.find((item) => item.id === dish.id);
          const quantity = cartItem ? cartItem.quantity : 0;
          return (
            <CustomerDishCard
              key={dish.id}
              dish={dish}
              quantity={quantity}
              onAddToCart={onAddToCart}
              onUpdateQuantity={onUpdateQuantity}
              onQuickView={onQuickView}
              isLocked={isLocked}
            />
          );
        })}
      </div>
    </div>
  );
};
