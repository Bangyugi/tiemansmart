"use client";

import React from "react";
import { Search, X, Utensils, Flame, Leaf, Sparkles, Coffee } from "lucide-react";

interface CustomerCategoryFilterProps {
  categoryFilter: string;
  searchQuery: string;
  onCategoryChange: (category: string) => void;
  onSearchChange: (search: string) => void;
}

export const CustomerCategoryFilter: React.FC<CustomerCategoryFilterProps> = ({
  categoryFilter,
  searchQuery,
  onCategoryChange,
  onSearchChange,
}) => {
  const categories = [
    { id: "all", label: "Tất cả", icon: Utensils },
    { id: "main", label: "Món Mặn / Đậm Đà", icon: Flame },
    { id: "combo", label: "Combo Ăn Trưa", icon: Sparkles },
    { id: "healthy", label: "Healthy / Ít Calo", icon: Leaf },
    { id: "vegan", label: "Thuần Chay", icon: Leaf },
    { id: "do-uong", label: "Nước & Tráng Miệng", icon: Coffee },
  ];

  return (
    <div className="space-y-3 mb-6">
      {/* Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
          <input
            type="text"
            placeholder="Tìm kiếm món ăn, nguyên liệu, hương vị..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface border border-outline-variant/30 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                isActive
                  ? "bg-primary text-white border-primary shadow-xs shadow-primary/20"
                  : "bg-surface text-on-surface-variant border-outline-variant/30 hover:bg-surface-container hover:text-on-surface"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-on-surface-variant/80"}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
