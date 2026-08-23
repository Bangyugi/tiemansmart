"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Search, 
  X, 
  Menu, 
  ChevronDown, 
  Sparkles, 
  Plus, 
  Flame, 
  Utensils, 
  Salad, 
  Coffee, 
  Gift 
} from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

export interface CategoryItem {
  id: string;
  name: string;
  badge?: string;
  icon?: any;
}

interface CustomerMegaNavbarProps {
  categories: CategoryItem[];
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  dishes: CustomerDishItem[];
  onSelectDish?: (dish: CustomerDishItem) => void;
  onAddToCart?: (dish: CustomerDishItem, e?: React.MouseEvent) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerMegaNavbar({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  dishes,
  onSelectDish,
  onAddToCart,
}: CustomerMegaNavbarProps) {
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);

  const megaMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Filtered dishes for live search suggestions
  const suggestedDishes = searchQuery.trim() === ""
    ? []
    : dishes.filter((dish) =>
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target as Node)) {
        setShowMegaMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="bg-white border-b border-stone-200/90 shadow-sm sticky top-16 sm:top-20 z-30">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 py-2.5">
          
          {/* 1. MEGA MENU BUTTON */}
          <div className="relative" ref={megaMenuRef}>
            <button
              type="button"
              onClick={() => setShowMegaMenu(!showMegaMenu)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-[#B5292F] text-white text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span className="hidden sm:inline">Danh mục</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showMegaMenu ? "rotate-180" : ""}`} />
            </button>

            {/* MEGA MENU POPOVER */}
            {showMegaMenu && (
              <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white rounded-3xl shadow-2xl border border-stone-200/90 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-1.5 text-[11px] font-black text-stone-400 uppercase tracking-wider">
                  Tất cả nhóm món ăn
                </div>
                <div className="py-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat.id);
                        setShowMegaMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors flex items-center justify-between ${
                        activeCategory === cat.id
                          ? "bg-red-50 text-[#B5292F]"
                          : "text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <span>{cat.name}</span>
                      {cat.badge && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#B5292F] text-white">
                          {cat.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 2. HORIZONTAL CATEGORY PILLS (SCROLLABLE) */}
          <div className="flex-1 overflow-x-auto no-scrollbar flex items-center gap-1.5 sm:gap-2 px-1">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`whitespace-nowrap px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs sm:text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? "bg-[#B5292F] text-white shadow-md shadow-[#B5292F]/20 scale-102"
                      : "bg-stone-100/90 text-stone-600 hover:bg-stone-200/80 hover:text-stone-900"
                  }`}
                >
                  <span>{cat.name}</span>
                  {cat.badge && (
                    <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase ${
                      isActive ? "bg-amber-400 text-stone-950" : "bg-[#B5292F] text-white"
                    }`}>
                      {cat.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 3. LIVE SEARCH BAR */}
          <div className="relative w-44 sm:w-64 md:w-80" ref={searchRef}>
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSearchSuggestions(true);
                }}
                onFocus={() => setShowSearchSuggestions(true)}
                placeholder="Tìm món ăn, combo..."
                className="w-full pl-8 pr-8 py-1.5 sm:py-2 bg-stone-100 hover:bg-stone-100/80 focus:bg-white text-xs sm:text-xs text-stone-900 font-medium rounded-xl border border-transparent focus:border-[#B5292F]/40 focus:ring-2 focus:ring-red-100 focus:outline-none transition-all placeholder:text-stone-400"
              />
              <Search className="absolute left-2.5 w-3.5 h-3.5 text-stone-400 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange("");
                    setShowSearchSuggestions(false);
                  }}
                  className="absolute right-2.5 p-0.5 rounded-full hover:bg-stone-200 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* LIVE SEARCH AUTOCOMPLETE POPOVER */}
            {showSearchSuggestions && suggestedDishes.length > 0 && (
              <div className="absolute right-0 mt-1.5 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-stone-200/90 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-2 py-1 text-[10px] font-black text-stone-400 uppercase tracking-wider">
                  Gợi ý món ăn ({suggestedDishes.length})
                </div>
                <div className="space-y-1 mt-1">
                  {suggestedDishes.map((dish) => (
                    <div
                      key={dish.id}
                      onClick={() => {
                        if (onSelectDish) onSelectDish(dish);
                        setShowSearchSuggestions(false);
                      }}
                      className="flex items-center justify-between p-2 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-stone-900 truncate group-hover:text-[#B5292F] transition-colors">
                            {dish.name}
                          </p>
                          <p className="text-[11px] font-black text-[#B5292F]">
                            {formatPrice(dish.price)}đ
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onAddToCart) onAddToCart(dish, e);
                          setShowSearchSuggestions(false);
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 hover:bg-[#B5292F] text-stone-700 hover:text-white transition-colors"
                        title="Thêm vào giỏ"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
