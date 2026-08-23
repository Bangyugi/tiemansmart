"use client";

import { VerticalFoodCard, CustomerDishItem } from "./VerticalFoodCard";
import { ChevronRight } from "lucide-react";

interface CategoryFoodSectionProps {
  id?: string;
  title: string;
  subtitle?: string;
  dishes: CustomerDishItem[];
  onAddToCart: (dish: CustomerDishItem) => void;
  isLocked?: boolean;
  onViewAll?: () => void;
}

export function CategoryFoodSection({
  id,
  title,
  subtitle,
  dishes,
  onAddToCart,
  isLocked = false,
  onViewAll
}: CategoryFoodSectionProps) {
  if (!dishes || dishes.length === 0) return null;

  return (
    <section id={id} className="my-8 scroll-mt-36">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 border-b border-stone-200/80 pb-2.5">
        <div>
          <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
            <span>{title}</span>
            <span className="text-[11px] sm:text-xs font-semibold text-[#B5292F] bg-red-50 px-2 py-0.5 rounded-full border border-red-200/50">
              {dishes.length} món
            </span>
          </h2>
          {subtitle && (
            <p className="text-xs text-stone-500 mt-0.5">{subtitle}</p>
          )}
        </div>

        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs font-bold text-[#B5292F] hover:text-[#991f24] flex items-center gap-0.5 transition-colors cursor-pointer"
          >
            <span>Xem tất cả</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Dishes Grid (2 cols mobile, 3 cols tablet, 4-5 cols desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {dishes.map((dish) => (
          <VerticalFoodCard
            key={dish.id}
            dish={dish}
            onAddToCart={onAddToCart}
            isLocked={isLocked}
          />
        ))}
      </div>
    </section>
  );
}
