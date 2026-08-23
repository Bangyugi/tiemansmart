"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Menu, 
  Search, 
  Flame, 
  Sparkles, 
  Tag, 
  Utensils, 
  Coffee, 
  Heart, 
  ChevronRight, 
  X,
  Package,
  Layers
} from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

export interface CategoryItem {
  id: string;
  name: string;
  icon?: string;
  badge?: string;
  children?: { id: string; name: string }[];
}

interface CustomerMegaNavbarProps {
  categories: CategoryItem[];
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  dishes: CustomerDishItem[];
  onSelectDish: (dish: CustomerDishItem) => void;
  onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void;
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
  onAddToCart
}: CustomerMegaNavbarProps) {
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(categories[0]?.id || "all");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);

  // Filter matching dishes for search suggestion popover
  const filteredSuggestions = searchQuery.trim() === "" 
    ? [] 
    : dishes.filter(d => 
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.description.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target as Node)) {
        setShowMegaMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getCategoryIcon = (catId: string) => {
    switch (catId) {
      case "all": return <Layers className="w-4 h-4 text-stone-600" />;
      case "deal":
      case "uu-dai": return <Flame className="w-4 h-4 text-[#B5292F]" />;
      case "combo": return <Package className="w-4 h-4 text-amber-600" />;
      case "mon-viet": return <Utensils className="w-4 h-4 text-[#629050]" />;
      case "healthy": return <Heart className="w-4 h-4 text-emerald-600" />;
      case "do-uong": return <Coffee className="w-4 h-4 text-cyan-600" />;
      default: return <Tag className="w-4 h-4 text-stone-500" />;
    }
  };

  const currentHoveredCat = categories.find(c => c.id === hoveredCategory) || categories[0];

  return (
    <nav className="sticky top-16 sm:top-20 z-30 bg-[#FAF7F2] border-b border-stone-200/90 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12 sm:h-13 gap-2 sm:gap-4">
          
          {/* 1. MEGA MENU TRIGGER BUTTON */}
          <div className="relative shrink-0" ref={megaMenuRef}>
            <button
              type="button"
              onClick={() => setShowMegaMenu(!showMegaMenu)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all shadow-sm ${
                showMegaMenu 
                  ? "bg-[#B5292F] text-white" 
                  : "bg-white text-stone-800 border border-stone-300/80 hover:bg-stone-50 hover:border-[#B5292F] hover:text-[#B5292F]"
              }`}
            >
              <Menu className="w-4 h-4 text-inherit" />
              <span className="hidden sm:inline">Danh mục món</span>
              <span className="sm:hidden">Menu</span>
            </button>

            {/* MEGA MENU FLYOUT POPOVER */}
            {showMegaMenu && (
              <div className="absolute left-0 mt-2 w-[300px] sm:w-[620px] bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 flex flex-col sm:flex-row">
                
                {/* Left Col: Main Category List */}
                <div className="w-full sm:w-60 bg-stone-50/80 border-r border-stone-100 p-2 space-y-0.5 max-h-[380px] overflow-y-auto">
                  <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    Phân loại thực đơn
                  </div>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onMouseEnter={() => setHoveredCategory(cat.id)}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        setShowMegaMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                        hoveredCategory === cat.id 
                          ? "bg-white text-[#B5292F] shadow-sm font-bold" 
                          : "text-stone-700 hover:bg-white/60 hover:text-stone-900"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        {getCategoryIcon(cat.id)}
                        <span className="truncate">{cat.name}</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                    </button>
                  ))}
                </div>

                {/* Right Col: Sub-categories / Quick dishes */}
                <div className="hidden sm:block flex-1 p-4 bg-white max-h-[380px] overflow-y-auto">
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-stone-100">
                    <h4 className="font-extrabold text-sm text-stone-900 flex items-center gap-2">
                      {getCategoryIcon(currentHoveredCat.id)}
                      <span>{currentHoveredCat.name}</span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(currentHoveredCat.id);
                        setShowMegaMenu(false);
                      }}
                      className="text-xs font-bold text-[#B5292F] hover:underline"
                    >
                      Xem tất cả &rarr;
                    </button>
                  </div>

                  {currentHoveredCat.children && currentHoveredCat.children.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {currentHoveredCat.children.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectCategory(sub.id);
                            setShowMegaMenu(false);
                          }}
                          className="text-left p-2 rounded-lg bg-stone-50 hover:bg-[#B5292F]/10 hover:text-[#B5292F] text-xs font-medium text-stone-700 transition-colors"
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {/* Sample popular dishes for this category */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                      Món nổi bật
                    </span>
                    <div className="space-y-1.5">
                      {dishes
                        .filter(d => currentHoveredCat.id === "all" || d.category === currentHoveredCat.id)
                        .slice(0, 3)
                        .map(dish => (
                          <div 
                            key={dish.id} 
                            onClick={() => {
                              onSelectDish(dish);
                              setShowMegaMenu(false);
                            }}
                            className="flex items-center justify-between p-2 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-2.5">
                              <img 
                                src={dish.imageUrl} 
                                alt={dish.name} 
                                className="w-9 h-9 rounded-lg object-cover border border-stone-200" 
                              />
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-stone-800 group-hover:text-[#B5292F] transition-colors truncate max-w-[160px]">
                                  {dish.name}
                                </span>
                                <span className="text-[11px] text-stone-500 font-medium">
                                  {formatPrice(dish.price)}đ
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(dish, e);
                              }}
                              className="text-xs px-2 py-1 rounded-md bg-stone-100 hover:bg-[#B5292F] hover:text-white font-semibold text-stone-700 transition-colors"
                            >
                              + Thêm
                            </button>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* 2. HORIZONTAL QUICK CATEGORY PILLS */}
          <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all flex items-center gap-1.5 ${
                    isActive 
                      ? "bg-[#B5292F] text-white shadow-sm" 
                      : "bg-white/80 text-stone-700 hover:bg-white hover:text-stone-900 border border-stone-200/80"
                  }`}
                >
                  {getCategoryIcon(cat.id)}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* 3. LIVE SEARCH BAR */}
          <div className="relative shrink-0 w-36 sm:w-64" ref={searchContainerRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input
                type="text"
                placeholder="Tìm món ăn..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSuggestions(true);
                }}
                className="w-full bg-white border border-stone-300/80 rounded-full py-1.5 pl-8 pr-7 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#B5292F] focus:ring-1 focus:ring-[#B5292F] transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange("");
                    setShowSuggestions(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* SEARCH SUGGESTION DROPDOWN */}
            {showSuggestions && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-stone-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-stone-100 text-[11px] font-bold text-stone-500 uppercase">
                  <span>Gợi ý tìm kiếm ({filteredSuggestions.length})</span>
                </div>

                {filteredSuggestions.length === 0 ? (
                  <div className="py-4 text-center text-xs text-stone-400">
                    Không tìm thấy món phù hợp với từ khóa &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto">
                    {filteredSuggestions.map((dish) => (
                      <div
                        key={dish.id}
                        onClick={() => {
                          onSelectDish(dish);
                          setShowSuggestions(false);
                        }}
                        className="flex items-center justify-between p-2 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={dish.imageUrl}
                            alt={dish.name}
                            className="w-10 h-10 rounded-lg object-cover border border-stone-200 shrink-0"
                          />
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-stone-800 group-hover:text-[#B5292F] transition-colors truncate max-w-[150px]">
                              {dish.name}
                            </span>
                            <span className="text-[11px] text-[#B5292F] font-extrabold">
                              {formatPrice(dish.price)}đ
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(dish, e);
                          }}
                          className="px-2 py-1 bg-red-50 hover:bg-[#B5292F] hover:text-white text-[#B5292F] text-[11px] font-bold rounded-lg transition-colors"
                        >
                          + Thêm
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
