"use client";

import { useState } from "react";
import { 
  UtensilsCrossed, 
  Search, 
  Calendar, 
  History, 
  Wallet, 
  ShoppingBag,
  Sparkles, 
  ChevronDown 
} from "lucide-react";

export interface CategoryItem {
  id: string;
  name: string;
}

interface CategoryMegaMenuProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  categories?: CategoryItem[];
}

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: "all", name: "Tất cả món" },
  { id: "uu-dai", name: "⚡ Ưu đãi hôm nay" },
  { id: "combo", name: "🍱 Combo ăn trưa" },
  { id: "mon-viet", name: "🍲 Món Việt thuần túy" },
  { id: "healthy", name: "🥗 Món Healthy & EatClean" },
  { id: "do-uong", name: "🥤 Đồ uống & Tráng miệng" },
  { id: "do-kho", name: "🥜 Đặc sản & Đồ khô" }
];

export function CategoryMegaMenu({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
  categories = DEFAULT_CATEGORIES
}: CategoryMegaMenuProps) {
  const [showMegaMenu, setShowMegaMenu] = useState(false);

  return (
    <nav className="bg-[#FFF8F0] border-b border-amber-200/50 sticky top-18 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-2.5 gap-3">
          
          {/* Left: Mega Menu Button + Quick Category Links */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            
            {/* Mega Menu Toggle Button */}
            <div className="relative shrink-0">
              <button
                onClick={() => setShowMegaMenu(!showMegaMenu)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#B5292F] text-white text-xs font-bold hover:bg-[#991f24] transition-all cursor-pointer shadow-sm shadow-red-900/10"
              >
                <UtensilsCrossed className="w-3.5 h-3.5" />
                <span>Danh mục món</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${showMegaMenu ? "rotate-180" : ""}`} />
              </button>

              {/* Mega Menu Dropdown */}
              {showMegaMenu && (
                <div className="absolute left-0 mt-2 w-64 bg-white border border-stone-200 rounded-2xl shadow-xl z-50 p-2 space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        if (activeTab !== "shop") onSelectTab("shop");
                        setShowMegaMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        activeCategory === cat.id
                          ? "bg-red-50 text-[#B5292F] font-bold"
                          : "text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Category Pills */}
            <div className="flex items-center gap-1.5 shrink-0">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    onSelectCategory(cat.id);
                    if (activeTab !== "shop") onSelectTab("shop");
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === "shop" && activeCategory === cat.id
                      ? "bg-[#B5292F] text-white shadow-xs font-semibold"
                      : "text-stone-700 hover:bg-stone-200/60 hover:text-stone-900"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Search Box & Business Tabs */}
          <div className="flex items-center gap-2.5 justify-between lg:justify-end">
            
            {/* Search Input */}
            <div className="relative flex-1 lg:w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input
                type="text"
                placeholder="Tìm món ăn..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-white border border-stone-200/90 rounded-full py-1.5 pl-8 pr-3 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#B5292F] focus:ring-1 focus:ring-[#B5292F] transition-all"
              />
            </div>

            {/* Business Tabs (Tiệm Ăn Smart Navigation) */}
            <div className="flex items-center gap-1 shrink-0 bg-white/90 p-0.5 rounded-xl border border-stone-200/80 shadow-xs">
              <button
                onClick={() => onSelectTab("shop")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === "shop"
                    ? "bg-[#B5292F] text-white shadow-xs font-semibold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đặt món hôm nay</span>
              </button>

              <button
                onClick={() => onSelectTab("plans")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === "plans"
                    ? "bg-[#B5292F] text-white shadow-xs font-semibold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Thực đơn tuần</span>
              </button>

              <button
                onClick={() => onSelectTab("orders")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === "orders"
                    ? "bg-[#B5292F] text-white shadow-xs font-semibold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đơn của tôi</span>
              </button>

              <button
                onClick={() => onSelectTab("wallet")}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === "wallet"
                    ? "bg-[#B5292F] text-white shadow-xs font-semibold"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                }`}
              >
                <Wallet className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ví & Công nợ</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </nav>
  );
}
