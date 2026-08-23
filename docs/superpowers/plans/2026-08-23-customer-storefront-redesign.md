# Customer Storefront Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the customer portal from an administrative sidebar-based dashboard into a modern, appetizing, consumer-facing food ordering storefront (`/customer`).

**Architecture:** Decompose the massive ~2000-line `customer/page.tsx` into focused, highly modular customer components under `src/components/customer/`: Top Navigation Bar (replacing the sidebar), Hero Countdown Banner with AI recommendations, Category Chips & Search, Dish Grid & Cards with interactive quantity steppers, Slide-over Cart Drawer with real-time Debt Limit visualizer, and dedicated Tab views for Weekly Plans, Order History, and Wallet/Debt.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, Lucide React, Motion/React (framer-motion), Prisma / PostgreSQL Server Actions.

## Global Constraints
- Do NOT break existing Server Actions (`createOrderAction`, `cancelOrderAction`, `getDailyMenuAction`, `getWeeklyMenuPlansAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction`, `submitDebtPaymentAction`).
- Preserve all cutoff time rules (10:00 AM lock) and debt limit verification rules (300.000đ max allowance).
- Retain deterministic currency formatting (`formatPrice`) to avoid SSR/Hydration mismatches.
- Ensure 100% responsiveness (desktop, tablet, and mobile).

---

### Task 1: Create `CustomerTopNavbar` Component

**Files:**
- Create: `src/components/customer/CustomerTopNavbar.tsx`

**Interfaces:**
- Consumes: `UserProfile`, `activeTab`, `currentDebt`, `debtLimit`, `cartCount`, `cartTotal`, `isLocked`, `onTabChange`, `onOpenCart`, `onToggleChat`
- Produces: `<CustomerTopNavbar />` sticky top header component

- [ ] **Step 1: Write `CustomerTopNavbar.tsx`**

```tsx
"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { 
  Leaf, 
  ShoppingBag, 
  Sparkles, 
  Calendar, 
  History, 
  Wallet, 
  UtensilsCrossed 
} from "lucide-react";
import { UserProfilePopover } from "@/components/ui/UserProfilePopover";
import { UserProfile } from "@/app/actions/auth";

interface CustomerTopNavbarProps {
  user: UserProfile | null;
  activeTab: "shop" | "plans" | "orders" | "wallet";
  currentDebt: number;
  debtLimit: number;
  cartCount: number;
  cartTotal: number;
  isChatOpen: boolean;
  onTabChange: (tab: "shop" | "plans" | "orders" | "wallet") => void;
  onOpenCart: () => void;
  onToggleChat: () => void;
  onProfileUpdated?: (user: UserProfile) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerTopNavbar: React.FC<CustomerTopNavbarProps> = ({
  user,
  activeTab,
  currentDebt,
  debtLimit,
  cartCount,
  cartTotal,
  isChatOpen,
  onTabChange,
  onOpenCart,
  onToggleChat,
  onProfileUpdated,
}) => {
  const tabs = [
    { id: "shop", label: "Thực đơn hôm nay", icon: UtensilsCrossed },
    { id: "plans", label: "Đặt trước tuần", icon: Calendar },
    { id: "orders", label: "Đơn của tôi", icon: History },
    { id: "wallet", label: "Ví & Hạn mức", icon: Wallet },
  ] as const;

  const isDebtWarning = currentDebt > debtLimit * 0.8;
  const isDebtExceeded = currentDebt > debtLimit;

  return (
    <header className="sticky top-0 z-40 w-full bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant/20 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand & Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange("shop")}>
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-white shadow-md shadow-primary/20">
            <Leaf className="w-5 h-5 fill-white/20" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-on-surface tracking-tight flex items-center gap-1.5">
              Tiệm Ăn <span className="text-primary">Smart</span>
            </h1>
            <p className="text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-widest hidden sm:block">
              Office Dining
            </p>
          </div>
        </div>

        {/* Center Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-surface-container-high/60 p-1 rounded-2xl border border-outline-variant/20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? "text-primary font-bold shadow-xs" 
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/50"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute inset-0 bg-surface rounded-xl shadow-xs border border-outline-variant/30"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-on-surface-variant"}`} />
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Debt Mini Badge */}
          <button
            onClick={() => onTabChange("wallet")}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isDebtExceeded
                ? "bg-error-container/20 border-error-custom/30 text-error-custom"
                : isDebtWarning
                ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                : "bg-surface-container border-outline-variant/30 text-on-surface-variant hover:border-primary/40"
            }`}
            title="Xem chi tiết công nợ"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Nợ: <strong>{formatPrice(currentDebt)}đ</strong></span>
          </button>

          {/* AI Concierge Toggle Button */}
          <button
            onClick={onToggleChat}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              isChatOpen
                ? "bg-primary text-white border-primary shadow-sm"
                : "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
            }`}
            title="Hỏi Trợ lý AI Bếp Ăn"
          >
            <Sparkles className="w-4 h-4 animate-pulse text-amber-300" />
            <span className="hidden lg:inline">Trợ lý AI</span>
          </button>

          {/* Cart Trigger Button */}
          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm shadow-md shadow-primary/20 hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            {cartCount > 0 && (
              <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-extrabold bg-amber-400 text-slate-950 rounded-full min-w-[20px] shadow-xs">
                {cartCount}
              </span>
            )}
            {cartTotal > 0 && (
              <span className="text-xs font-semibold hidden md:inline border-l border-white/20 pl-2">
                {formatPrice(cartTotal)}đ
              </span>
            )}
          </button>

          {/* User Profile Popover */}
          <UserProfilePopover user={user} onProfileUpdated={onProfileUpdated} />
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-outline-variant/10 bg-surface/95 px-2 py-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[11px] font-medium transition-all ${
                isActive ? "text-primary font-bold" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-on-surface-variant"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
```

- [ ] **Step 2: Typecheck & verify**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 1**

```bash
git add src/components/customer/CustomerTopNavbar.tsx
git commit -m "feat(customer): add modern CustomerTopNavbar component"
```

---

### Task 2: Create `CustomerHeroBanner` Component

**Files:**
- Create: `src/components/customer/CustomerHeroBanner.tsx`

**Interfaces:**
- Consumes: `timeRemaining`, `isLocked`, `todayDateFormatted`, `totalDishesCount`, `onSelectRecommendedDish`
- Produces: `<CustomerHeroBanner />` with 10:00 AM countdown & AI recommendation banner

- [ ] **Step 1: Write `CustomerHeroBanner.tsx`**

```tsx
"use client";

import React from "react";
import { Clock, AlertTriangle, Sparkles, ChefHat, CheckCircle2 } from "lucide-react";
import { AIRecommendationBanner } from "@/components/customer/AIRecommendationBanner";
import { PersonalizedDishRecommendationDto } from "@/app/actions/ai";

interface CustomerHeroBannerProps {
  timeRemaining: string;
  isLocked: boolean;
  totalDishesCount: number;
  onSelectDish?: (dishId: string) => void;
}

export const CustomerHeroBanner: React.FC<CustomerHeroBannerProps> = ({
  timeRemaining,
  isLocked,
  totalDishesCount,
  onSelectDish,
}) => {
  return (
    <div className="space-y-4 mb-6">
      {/* 10:00 AM Cutoff Ticker & Status Card */}
      <div className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 transition-all duration-300 border shadow-xs ${
        isLocked
          ? "bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white border-rose-800/40"
          : "bg-gradient-to-r from-emerald-800 via-teal-800 to-cyan-900 text-white border-emerald-700/40"
      }`}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 backdrop-blur-xs text-white/90 border border-white/15">
              <Clock className="w-3.5 h-3.5" />
              <span>Hạn chót đặt cơm: 10:00 AM</span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              {isLocked ? (
                <>
                  <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
                  <span>Hệ thống đã khóa sổ đặt cơm hôm nay</span>
                </>
              ) : (
                <>
                  <ChefHat className="w-6 h-6 text-emerald-300 shrink-0" />
                  <span>Thực đơn tươi ngon hôm nay</span>
                </>
              )}
            </h2>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {isLocked
                ? "Bếp đã bắt đầu nấu theo đơn chốt lúc 10:00 AM. Bạn vẫn có thể đặt trước các ngày trong tuần ở tab Thực đơn tuần."
                : `Còn lại ${timeRemaining || "đang tính..."} để đặt và đổi món cho bữa trưa. Hãy chọn món ngay nhé!`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/15 min-w-[100px]">
              <div className="text-[11px] font-medium text-white/70">Món hôm nay</div>
              <div className="text-lg font-extrabold text-white">{totalDishesCount} món</div>
            </div>
            
            <div className={`px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-bold border ${
              isLocked
                ? "bg-rose-500/20 border-rose-400/30 text-rose-200"
                : "bg-emerald-400/20 border-emerald-300/30 text-emerald-100"
            }`}>
              <span className={`w-2 h-2 rounded-full ${isLocked ? "bg-rose-400" : "bg-emerald-400 animate-ping"}`} />
              <span>{isLocked ? "Đã khóa sổ" : "Đang nhận đơn"}</span>
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* AI Recommendation Banner */}
      <AIRecommendationBanner onSelectDish={onSelectDish} />
    </div>
  );
};
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 2**

```bash
git add src/components/customer/CustomerHeroBanner.tsx
git commit -m "feat(customer): add CustomerHeroBanner with 10 AM cutoff countdown"
```

---

### Task 3: Create `CustomerCategoryFilter` Component

**Files:**
- Create: `src/components/customer/CustomerCategoryFilter.tsx`

**Interfaces:**
- Consumes: `categoryFilter`, `searchQuery`, `onCategoryChange`, `onSearchChange`, `counts`
- Produces: `<CustomerCategoryFilter />` horizontal pills & instant search bar

- [ ] **Step 1: Write `CustomerCategoryFilter.tsx`**

```tsx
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
    { id: "protein", label: "Giàu Đạm (Protein)", icon: Sparkles },
    { id: "low_cal", label: "Healthy / Ít Calo", icon: Leaf },
    { id: "vegan", label: "Thuần Chay", icon: Leaf },
    { id: "drink", label: "Nước & Tráng Miệng", icon: Coffee },
  ];

  return (
    <div className="space-y-3 mb-6">
      {/* Search Bar & Stats */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60" />
          <input
            type="text"
            placeholder="Tìm kiếm món ăn, nguyên liệu, hương vị..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant/60 hover:text-on-surface"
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
              onClick={() => onCategoryChange(cat.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                isActive
                  ? "bg-primary text-white border-primary shadow-xs shadow-primary/20"
                  : "bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:bg-surface-container hover:text-on-surface"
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
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 3**

```bash
git add src/components/customer/CustomerCategoryFilter.tsx
git commit -m "feat(customer): add CustomerCategoryFilter horizontal chips component"
```

---

### Task 4: Create `CustomerDishCard` and `CustomerDishGrid` Components

**Files:**
- Create: `src/components/customer/CustomerDishCard.tsx`
- Create: `src/components/customer/CustomerDishGrid.tsx`

**Interfaces:**
- Consumes: `CustomerDishItem`, `cartQuantity`, `isLocked`, `onAddToCart`, `onUpdateQuantity`, `onDishClick`
- Produces: `<CustomerDishCard />` & `<CustomerDishGrid />`

- [ ] **Step 1: Write `CustomerDishCard.tsx`**

```tsx
"use client";

import React from "react";
import { Plus, Minus, Flame, Sparkles, Leaf, Info } from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

interface CustomerDishCardProps {
  dish: CustomerDishItem;
  quantityInCart: number;
  isLocked: boolean;
  onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onQuickView?: (dish: CustomerDishItem) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerDishCard: React.FC<CustomerDishCardProps> = ({
  dish,
  quantityInCart,
  isLocked,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
}) => {
  return (
    <div className="group flex flex-col bg-surface rounded-2xl border border-outline-variant/30 overflow-hidden shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-300">
      
      {/* Image & Badges Container */}
      <div 
        className="relative w-full h-44 sm:h-48 bg-surface-container-high overflow-hidden cursor-pointer"
        onClick={() => onQuickView && onQuickView(dish)}
      >
        {dish.imageUrl ? (
          <img
            src={dish.imageUrl}
            alt={dish.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-on-surface-variant/40 gap-2">
            <span className="text-3xl">🍱</span>
            <span className="text-xs">Tiệm Ăn Smart</span>
          </div>
        )}

        {/* Nutritional & Tag Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {dish.calories > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-900/80 text-white backdrop-blur-xs">
              <Flame className="w-3 h-3 text-amber-400" />
              {dish.calories} kcal
            </span>
          )}
          {dish.tags?.includes("Chay") && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-600/90 text-white backdrop-blur-xs">
              <Leaf className="w-3 h-3" />
              Chay
            </span>
          )}
        </div>

        {/* Category Pill */}
        {dish.categoryName && (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-surface/90 text-on-surface backdrop-blur-xs border border-outline-variant/30">
            {dish.categoryName}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex-1 p-4 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <h3 
            className="font-bold text-sm sm:text-base text-on-surface line-clamp-1 group-hover:text-primary transition-colors cursor-pointer"
            onClick={() => onQuickView && onQuickView(dish)}
          >
            {dish.name}
          </h3>
          <p className="text-xs text-on-surface-variant/80 line-clamp-2 leading-relaxed min-h-[32px]">
            {dish.description || "Suất ăn chuẩn vị, nấu mới trong ngày từ nguyên liệu tươi sạch."}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
          <div>
            <span className="text-xs text-on-surface-variant font-medium">Giá: </span>
            <span className="text-base sm:text-lg font-black text-primary">
              {formatPrice(dish.price)}đ
            </span>
          </div>

          {quantityInCart > 0 ? (
            <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/30 rounded-xl p-1">
              <button
                type="button"
                onClick={() => onUpdateQuantity(dish.id, -1)}
                className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer shadow-xs"
                title="Giảm"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold text-primary">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(dish.id, 1)}
                disabled={isLocked}
                className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-white hover:bg-primary-hover transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                title="Tăng"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isLocked}
              onClick={(e) => onAddToCart(dish, e)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary text-white text-xs font-bold shadow-xs hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Write `CustomerDishGrid.tsx`**

```tsx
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
}

export const CustomerDishGrid: React.FC<CustomerDishGridProps> = ({
  dishes,
  cart,
  isLoading,
  isLocked,
  onAddToCart,
  onUpdateQuantity,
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
        />
      ))}
    </div>
  );
};
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 4: Commit Task 4**

```bash
git add src/components/customer/CustomerDishCard.tsx src/components/customer/CustomerDishGrid.tsx
git commit -m "feat(customer): add CustomerDishCard and CustomerDishGrid components"
```

---

### Task 5: Create `CustomerCartDrawer` Component

**Files:**
- Create: `src/components/customer/CustomerCartDrawer.tsx`

**Interfaces:**
- Consumes: `isOpen`, `onClose`, `cart`, `currentDebt`, `debtLimit`, `isLocked`, `loadingCheckout`, `orderNote`, `onOrderNoteChange`, `onUpdateQuantity`, `onRemoveItem`, `onCheckout`
- Produces: `<CustomerCartDrawer />` slide-over modal

- [ ] **Step 1: Write `CustomerCartDrawer.tsx`**

```tsx
"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Trash2, Plus, Minus, ShoppingBag, AlertTriangle, ArrowRight, Loader2, Sparkles, Wallet } from "lucide-react";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CustomerCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  currentDebt: number;
  debtLimit: number;
  isLocked: boolean;
  loadingCheckout: boolean;
  orderNote: string;
  onOrderNoteChange: (note: string) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onRemoveItem: (dishId: string) => void;
  onCheckout: () => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerCartDrawer: React.FC<CustomerCartDrawerProps> = ({
  isOpen,
  onClose,
  cart,
  currentDebt,
  debtLimit,
  isLocked,
  loadingCheckout,
  orderNote,
  onOrderNoteChange,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const projectedDebt = currentDebt + cartSubtotal;
  const isDebtExceeded = projectedDebt > debtLimit;
  const debtPercentage = Math.min(100, Math.round((projectedDebt / debtLimit) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-full max-w-md bg-surface h-full shadow-2xl flex flex-col z-10 border-l border-outline-variant/30"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-lowest">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-on-surface">Giỏ Hàng Của Bạn</h2>
                  <p className="text-[11px] text-on-surface-variant">{cart.length} món đã chọn</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-on-surface-variant">
                  <ShoppingBag className="w-12 h-12 opacity-30 mb-3" />
                  <p className="font-bold text-sm">Giỏ hàng của bạn đang trống</p>
                  <p className="text-xs text-on-surface-variant/70 mt-1 max-w-xs">
                    Hãy dạo quanh thực đơn và chọn món ăn bạn yêu thích cho bữa trưa hôm nay.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low border border-outline-variant/20"
                      >
                        <div className="w-12 h-12 rounded-lg bg-surface-container-high overflow-hidden shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs">🍱</div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-on-surface truncate">{item.name}</h4>
                          <p className="text-xs font-semibold text-primary mt-0.5">{formatPrice(item.price)}đ</p>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-1 bg-surface border border-outline-variant/30 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            disabled={isLocked}
                            className="w-6 h-6 rounded flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="text-on-surface-variant/60 hover:text-error-custom p-1 transition-colors cursor-pointer"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Order Note Textarea */}
                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-bold text-on-surface-variant flex items-center gap-1">
                      <span>Ghi chú cho bếp:</span>
                    </label>
                    <textarea
                      rows={2}
                      value={orderNote}
                      onChange={(e) => onOrderNoteChange(e.target.value)}
                      placeholder="Ví dụ: Ít cay, nhiều cơm, không hành lá..."
                      className="w-full p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {cart.length > 0 && (
              <div className="p-4 sm:p-5 border-t border-outline-variant/20 bg-surface-container-lowest space-y-4">
                
                {/* Debt Limit Visualizer */}
                <div className="p-3.5 rounded-xl bg-surface-container border border-outline-variant/30 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-on-surface-variant font-medium flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5" /> Nợ dự kiến sau đặt:
                    </span>
                    <span className={`font-bold ${isDebtExceeded ? "text-error-custom" : "text-on-surface"}`}>
                      {formatPrice(projectedDebt)}đ / {formatPrice(debtLimit)}đ
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isDebtExceeded ? "bg-error-custom" : debtPercentage > 80 ? "bg-amber-500" : "bg-primary"
                      }`}
                      style={{ width: `${debtPercentage}%` }}
                    />
                  </div>

                  {isDebtExceeded && (
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-error-custom">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Vượt hạn mức nợ {formatPrice(debtLimit)}đ. Vui lòng thanh toán bớt nợ trước khi đặt.</span>
                    </div>
                  )}
                </div>

                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-on-surface-variant">Tổng tiền bữa trưa:</span>
                  <span className="text-xl font-black text-primary">{formatPrice(cartSubtotal)}đ</span>
                </div>

                {/* Checkout CTA Button */}
                <button
                  type="button"
                  disabled={isLocked || isDebtExceeded || loadingCheckout}
                  onClick={onCheckout}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-white font-bold text-sm shadow-md shadow-primary/20 hover:bg-primary-hover active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingCheckout ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xử lý đơn hàng...</span>
                    </>
                  ) : isLocked ? (
                    <span>Hệ thống đã khóa sổ lúc 10:00 AM</span>
                  ) : isDebtExceeded ? (
                    <span>Hạn mức nợ không đủ</span>
                  ) : (
                    <>
                      <span>Xác nhận đặt cơm ({formatPrice(cartSubtotal)}đ)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 5**

```bash
git add src/components/customer/CustomerCartDrawer.tsx
git commit -m "feat(customer): add CustomerCartDrawer with Debt Limit Visualizer"
```

---

### Task 6: Create `CustomerWeeklyPlansTab` Component

**Files:**
- Create: `src/components/customer/CustomerWeeklyPlansTab.tsx`

**Interfaces:**
- Consumes: `weeklyPlans`, `isLoadingPlans`, `isDebtLimitExceeded`, `orderingPlanDate`, `onPreOrder`
- Produces: `<CustomerWeeklyPlansTab />` weekly calendar view

- [ ] **Step 1: Write `CustomerWeeklyPlansTab.tsx`**

```tsx
"use client";

import React from "react";
import { WeeklyDayPlanDto } from "@/app/actions/menu";
import { Calendar, Plus, Check, Loader2, Clock } from "lucide-react";

interface CustomerWeeklyPlansTabProps {
  weeklyPlans: WeeklyDayPlanDto[];
  isLoading: boolean;
  isDebtLimitExceeded: boolean;
  orderingPlanDate: string | null;
  onPreOrder: (date: string, dishId: string, dishName: string) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerWeeklyPlansTab: React.FC<CustomerWeeklyPlansTabProps> = ({
  weeklyPlans,
  isLoading,
  isDebtLimitExceeded,
  orderingPlanDate,
  onPreOrder,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-64 rounded-2xl bg-surface-container border border-outline-variant/20 p-4" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/20 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span>Kế hoạch & Đặt trước thực đơn tuần</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Đặt cơm trước cho các ngày trong tuần để đảm bảo có suất ăn đúng khẩu vị và tiện lợi nhất.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {weeklyPlans.map((day) => (
          <div
            key={day.date}
            className={`rounded-2xl border transition-all overflow-hidden flex flex-col ${
              day.hasOrdered
                ? "bg-primary/5 border-primary/40 shadow-xs"
                : "bg-surface border-outline-variant/30 hover:border-primary/30"
            }`}
          >
            {/* Header Day */}
            <div className="p-4 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">{day.dayName}</span>
                <h3 className="text-sm font-bold text-on-surface">{day.date}</h3>
              </div>
              {day.hasOrdered && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary text-white">
                  <Check className="w-3 h-3" /> Đã đặt suất
                </span>
              )}
            </div>

            {/* Dishes in Day */}
            <div className="p-4 flex-1 space-y-3">
              {day.dishes.length === 0 ? (
                <div className="text-center py-8 text-on-surface-variant/60 text-xs">
                  Chưa công bố thực đơn cho ngày này
                </div>
              ) : (
                day.dishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20"
                  >
                    <div className="w-10 h-10 rounded-lg bg-surface-container-high overflow-hidden shrink-0">
                      {dish.imageUrl ? (
                        <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs">🍱</div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-on-surface truncate">{dish.name}</h4>
                      <p className="text-xs font-semibold text-primary">{formatPrice(dish.price)}đ</p>
                    </div>

                    <button
                      type="button"
                      disabled={isDebtLimitExceeded || orderingPlanDate === day.date}
                      onClick={() => onPreOrder(day.date, dish.id, dish.name)}
                      className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {orderingPlanDate === day.date ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Đặt trước"
                      )}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 6**

```bash
git add src/components/customer/CustomerWeeklyPlansTab.tsx
git commit -m "feat(customer): add CustomerWeeklyPlansTab component"
```

---

### Task 7: Create `CustomerOrdersTab` Component

**Files:**
- Create: `src/components/customer/CustomerOrdersTab.tsx`

**Interfaces:**
- Consumes: `orders`, `isLoadingOrders`, `cancellingOrderId`, `isLocked`, `onCancelOrder`
- Produces: `<CustomerOrdersTab />` personal order history

- [ ] **Step 1: Write `CustomerOrdersTab.tsx`**

```tsx
"use client";

import React from "react";
import { CustomerOrderDto } from "@/app/actions/orders";
import { History, Clock, AlertTriangle, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface CustomerOrdersTabProps {
  orders: CustomerOrderDto[];
  isLoading: boolean;
  cancellingOrderId: string | null;
  isLocked: boolean;
  onCancelOrder: (orderId: string, orderCode: string) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerOrdersTab: React.FC<CustomerOrdersTabProps> = ({
  orders,
  isLoading,
  cancellingOrderId,
  isLocked,
  onCancelOrder,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-2xl bg-surface-container border border-outline-variant/20" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-surface-container-low rounded-2xl border border-outline-variant/30">
        <History className="w-12 h-12 opacity-30 text-on-surface-variant mb-3" />
        <h3 className="text-base font-bold text-on-surface">Chưa có đơn hàng nào</h3>
        <p className="text-xs text-on-surface-variant mt-1">
          Các đơn cơm bạn đặt hôm nay hoặc đặt trước tuần sẽ hiển thị chi tiết tại đây.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-low p-4 sm:p-5 rounded-2xl border border-outline-variant/20 flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-on-surface flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            <span>Lịch sử đơn cơm của bạn</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Theo dõi trạng thái chế biến của nhà bếp và hủy đơn hoàn tiền trước 10:00 AM.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {orders.map((order) => {
          const isCancelled = order.status === "cancelled";
          const isConfirmed = order.status === "confirmed";
          const isDelivered = order.status === "delivered";

          return (
            <div
              key={order.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                isCancelled
                  ? "bg-surface-container-lowest opacity-60 border-outline-variant/20"
                  : "bg-surface border-outline-variant/30 shadow-xs"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/20">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-surface-container text-on-surface">
                    #{order.orderCode}
                  </span>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    Ngày ăn: <strong>{order.date}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                    isCancelled
                      ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      : isDelivered
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  }`}>
                    {isCancelled ? <XCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    <span>{order.statusLabel || order.status}</span>
                  </span>

                  {!isCancelled && !isDelivered && (
                    <button
                      type="button"
                      disabled={isLocked || cancellingOrderId === order.id}
                      onClick={() => onCancelOrder(order.id, order.orderCode)}
                      className="px-3 py-1 rounded-lg text-xs font-bold text-error-custom hover:bg-error-container/10 border border-error-custom/30 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cancellingOrderId === order.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Hủy đơn"
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="py-3 space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="font-medium text-on-surface">
                      {item.quantity}x {item.dishName}
                    </span>
                    <span className="font-semibold text-primary">{formatPrice(item.price * item.quantity)}đ</span>
                  </div>
                ))}
              </div>

              {/* Total & Note */}
              <div className="pt-2 border-t border-outline-variant/10 flex justify-between items-center text-xs">
                <span className="text-on-surface-variant italic">
                  {order.note ? `Ghi chú: "${order.note}"` : "Không có ghi chú"}
                </span>
                <div className="text-sm font-bold text-on-surface">
                  Tổng: <span className="text-primary font-black">{formatPrice(order.totalAmount)}đ</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 7**

```bash
git add src/components/customer/CustomerOrdersTab.tsx
git commit -m "feat(customer): add CustomerOrdersTab component"
```

---

### Task 8: Create `CustomerWalletTab` Component

**Files:**
- Create: `src/components/customer/CustomerWalletTab.tsx`

**Interfaces:**
- Consumes: `debtDetails`, `isLoadingDebt`, `onSubmitPayment`
- Produces: `<CustomerWalletTab />` allowance and debt summary with VietQR

- [ ] **Step 1: Write `CustomerWalletTab.tsx`**

```tsx
"use client";

import React, { useState } from "react";
import { CustomerDebtDetailsDto } from "@/app/actions/orders";
import { Wallet, QrCode, ArrowUpRight, ArrowDownLeft, CheckCircle2, Copy } from "lucide-react";
import { toast } from "@/lib/toast";

interface CustomerWalletTabProps {
  debtDetails: CustomerDebtDetailsDto | null;
  isLoading: boolean;
  onSubmitPayment: (amount: number) => Promise<void>;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerWalletTab: React.FC<CustomerWalletTabProps> = ({
  debtDetails,
  isLoading,
  onSubmitPayment,
}) => {
  const [showQR, setShowQR] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentDebt = debtDetails?.currentDebt || 0;
  const debtLimit = debtDetails?.debtLimit || 300000;
  const remainingAllowance = Math.max(0, debtLimit - currentDebt);
  const debtPercentage = Math.min(100, Math.round((currentDebt / debtLimit) * 100));

  const copyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Đã sao chép!", "Nội dung chuyển khoản đã được lưu vào bộ nhớ tạm.");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Current Debt */}
        <div className="p-5 rounded-2xl bg-surface border border-outline-variant/30 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-on-surface-variant font-semibold">
            <span>Công nợ hiện tại</span>
            <Wallet className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-on-surface">
            {formatPrice(currentDebt)}đ
          </div>
          <p className="text-[11px] text-on-surface-variant">
            Tổng tiền cơm đã đặt chưa thanh toán
          </p>
        </div>

        {/* Remaining Allowance */}
        <div className="p-5 rounded-2xl bg-surface border border-outline-variant/30 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs text-on-surface-variant font-semibold">
            <span>Hạn mức còn lại</span>
            <span className="text-primary font-bold">{100 - debtPercentage}%</span>
          </div>
          <div className="text-2xl font-black text-primary">
            {formatPrice(remainingAllowance)}đ
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <div className="h-full bg-primary rounded-full" style={{ width: `${100 - debtPercentage}%` }} />
          </div>
        </div>

        {/* Max Allowance & Action */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-xs text-primary font-bold">Hạn mức được cấp</div>
            <div className="text-xl font-extrabold text-on-surface mt-1">{formatPrice(debtLimit)}đ</div>
          </div>
          <button
            onClick={() => setShowQR(true)}
            className="mt-3 flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-primary text-white text-xs font-bold shadow-xs hover:bg-primary-hover transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>Thanh toán nợ qua VietQR</span>
          </button>
        </div>
      </div>

      {/* Transaction History */}
      <div className="p-5 rounded-2xl bg-surface border border-outline-variant/30 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-on-surface">Biến động số dư & Giao dịch gần đây</h3>

        {debtDetails?.transactions && debtDetails.transactions.length > 0 ? (
          <div className="divide-y divide-outline-variant/20">
            {debtDetails.transactions.map((tx, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    tx.type === "payment" ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"
                  }`}>
                    {tx.type === "payment" ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-bold text-on-surface">{tx.description}</div>
                    <div className="text-[10px] text-on-surface-variant">{tx.date}</div>
                  </div>
                </div>
                <div className={`font-bold ${tx.type === "payment" ? "text-emerald-600" : "text-on-surface"}`}>
                  {tx.type === "payment" ? "-" : "+"}{formatPrice(tx.amount)}đ
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-on-surface-variant">
            Chưa có lịch sử giao dịch nào
          </div>
        )}
      </div>

      {/* VietQR Modal */}
      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-surface rounded-2xl max-w-sm w-full p-6 border border-outline-variant/30 shadow-2xl space-y-4 text-center">
            <div className="flex justify-between items-center">
              <h4 className="text-base font-bold text-on-surface">Quét mã VietQR thanh toán</h4>
              <button onClick={() => setShowQR(false)} className="text-on-surface-variant hover:text-on-surface">
                ✕
              </button>
            </div>

            <div className="p-4 bg-white rounded-xl inline-block border border-slate-200">
              <img
                src={`https://api.vietqr.io/image/970422-0987654321-compact.jpg?amount=${currentDebt}&addInfo=TIEM%20AN%20SMART%20THANH%20TOAN`}
                alt="VietQR"
                className="w-48 h-48 mx-auto"
              />
            </div>

            <div className="text-xs text-on-surface-variant space-y-1">
              <p>Số tiền cần trả: <strong className="text-primary font-bold">{formatPrice(currentDebt)}đ</strong></p>
              <p>Nội dung: <strong>TIEM AN SMART THANH TOAN</strong></p>
            </div>

            <button
              onClick={() => {
                onSubmitPayment(currentDebt);
                setShowQR(false);
              }}
              className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors cursor-pointer"
            >
              Tôi đã chuyển khoản thành công
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
```

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit Task 8**

```bash
git add src/components/customer/CustomerWalletTab.tsx
git commit -m "feat(customer): add CustomerWalletTab with VietQR modal"
```

---

### Task 9: Refactor `src/app/(customer)/customer/page.tsx` as Master Storefront Controller

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: All subcomponents (`CustomerTopNavbar`, `CustomerHeroBanner`, `CustomerCategoryFilter`, `CustomerDishGrid`, `CustomerCartDrawer`, `CustomerWeeklyPlansTab`, `CustomerOrdersTab`, `CustomerWalletTab`, `FloatingChatbot`)
- Produces: Complete, lean, responsive customer storefront page

- [ ] **Step 1: Refactor `page.tsx`**

Integrate all created modular components, state management, particle animation effects, toast notifications, and Server Action orchestrations cleanly in `src/app/(customer)/customer/page.tsx`.

- [ ] **Step 2: Run build & typecheck verification**

Run: `npx tsc --noEmit`
Expected: PASS with 0 errors

- [ ] **Step 3: Commit Task 9**

```bash
git add src/app/(customer)/customer/page.tsx
git commit -m "refactor(customer): rebuild customer page into modern storefront layout"
```

---

### Task 10: Verification & End-to-End Validation

**Files:**
- Verify: Full customer flow on browser

- [ ] **Step 1: Test Server Actions and data loading**
- [ ] **Step 2: Test Add to Cart & Cart Drawer interactions**
- [ ] **Step 3: Test Tab Switching (`shop`, `plans`, `orders`, `wallet`)**
- [ ] **Step 4: Verify mobile responsiveness**
