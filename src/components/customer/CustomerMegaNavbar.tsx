"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, Sparkles, X, Plus } from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

export interface CategoryItem {
  id: string;
  name: string;
  badge?: string;
}

interface CustomerMegaNavbarProps {
  categories: CategoryItem[];
  activeCategory: string;
  onSelectCategory: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  dishes: CustomerDishItem[];
  onSelectDish: (dish: CustomerDishItem) => void;
  onAddToCart: (dish: CustomerDishItem) => void;
}

export const CustomerMegaNavbar: React.FC<CustomerMegaNavbarProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  dishes,
  onSelectDish,
  onAddToCart,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = searchQuery.trim() === "" ? [] : dishes.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5);

  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <div className="sticky top-16 sm:top-20 z-30 bg-white border-b border-stone-200/80 shadow-2xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Category Scroll Bar */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none py-1">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-[#B5292F] text-white shadow-sm shadow-[#B5292F]/20 scale-[1.02]"
                    : "bg-[#FAF7F2] text-stone-700 hover:bg-stone-100 hover:text-stone-900 border border-stone-200/60"
                }`}
              >
                <span>{cat.name}</span>
                {cat.badge && (
                  <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-amber-400 text-stone-950" : "bg-[#B5292F] text-white"
                  }`}>
                    {cat.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Search Bar */}
        <div className="relative w-full md:w-80 shrink-0" ref={searchContainerRef}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setIsFocused(true)}
              placeholder="Tìm món ngon, combo cơm trưa..."
              className="w-full pl-9 pr-8 py-2 rounded-full bg-[#FAF7F2] border border-stone-200 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#B5292F] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange("")}
                className="absolute right-2.5 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown Results */}
          {isFocused && searchResults.length > 0 && (
            <div className="absolute right-0 mt-2 w-full sm:w-96 bg-white rounded-2xl shadow-xl border border-stone-100 p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 flex items-center justify-between">
                <span>Gợi ý kết quả ({searchResults.length})</span>
                <Sparkles className="w-3 h-3 text-amber-500" />
              </div>

              {searchResults.map((dish) => (
                <div
                  key={dish.id}
                  className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-[#FAF7F2] transition-colors group cursor-pointer"
                  onClick={() => {
                    onSelectDish(dish);
                    setIsFocused(false);
                  }}
                >
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-10 h-10 rounded-lg object-cover bg-stone-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-stone-800 truncate group-hover:text-[#B5292F] transition-colors">
                      {dish.name}
                    </p>
                    <p className="text-[11px] font-semibold text-[#B5292F]">
                      {formatPrice(dish.price)}đ
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(dish);
                    }}
                    className="p-1.5 rounded-lg bg-[#B5292F] text-white hover:bg-[#9E1B21] transition-colors cursor-pointer shrink-0 shadow-2xs"
                    title="Thêm vào giỏ"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
