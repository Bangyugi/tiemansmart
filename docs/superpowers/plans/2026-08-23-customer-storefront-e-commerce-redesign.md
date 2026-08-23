# Customer Storefront E-Commerce Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi giao diện trang Khách hàng (`/customer`) từ dạng Dashboard có Sidebar sang Storefront E-Commerce Ẩm thực hiện đại (phong cách Bếp Hoa / Food Storefront) với đầy đủ tính năng đặt món, giỏ hàng trượt, quản trị đơn & ví công nợ qua Slide-over Drawer.

**Architecture:** Xây dựng hệ thống UI module hóa trong `src/components/customer/` gồm: Top Announcement Bar, Header Bếp Hoa, Mega Navbar danh mục, Hero Banner Carousel, Lưới món ăn phân loại, Slide-over Cart Drawer và Slide-over Management Views (Đơn hàng, Ví công nợ, Thực đơn tuần), kết nối trực tiếp với Next.js Server Actions và Supabase.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React icons, Motion (Framer Motion).

## Global Constraints
- Bảo toàn 100% các Server Actions hiện có (`getDishesAction`, `createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction`, `submitDebtPaymentAction`, `getWeeklyMenuPlansAction`, `getPersonalizedRecommendationsAction`).
- Đồng hồ cut-off khóa sổ đặt cơm trưa lúc 10:00 AM mỗi ngày.
- Tone màu thương hiệu chuẩn ẩm thực ấm cúng: Nền kem sáng (`#FAF7F2`), Primary đỏ mận (`#B5292F`), Hổ phách (`#D97706`), Thẻ trắng bóng đổ nhẹ viền bo mềm mại.

---

### Task 1: Tạo Component `CustomerTopAnnouncement.tsx`

**Files:**
- Create: `src/components/customer/CustomerTopAnnouncement.tsx`

**Interfaces:**
- Consumes: `{ timeRemaining: string; isLocked: boolean; }`
- Produces: `CustomerTopAnnouncement` React component

- [ ] **Step 1: Viết mã component `CustomerTopAnnouncement.tsx`**

```tsx
"use client";

import React, { useState } from "react";
import { Clock, AlertTriangle, Sparkles, X } from "lucide-react";

interface CustomerTopAnnouncementProps {
  timeRemaining: string;
  isLocked: boolean;
}

export const CustomerTopAnnouncement: React.FC<CustomerTopAnnouncementProps> = ({
  timeRemaining,
  isLocked,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  return (
    <div
      className={`w-full py-2 px-3 sm:px-4 text-xs transition-colors relative z-30 flex items-center justify-between shadow-xs ${
        isLocked
          ? "bg-amber-900 text-amber-100 border-b border-amber-800/40"
          : "bg-gradient-to-r from-[#B5292F] via-[#9E1B21] to-[#D97706] text-white"
      }`}
    >
      <div className="max-w-7xl mx-auto w-full flex items-center justify-center gap-2 sm:gap-4 text-center px-6">
        {isLocked ? (
          <>
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
            <span className="font-semibold text-[11px] sm:text-xs">
              Đã hết hạn đặt cơm trưa hôm nay (10:00 AM). Đơn đặt sau giờ này sẽ được phục vụ vào ngày mai.
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 font-bold tracking-wide uppercase text-[10px] sm:text-[11px] bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-xs">
              <Sparkles className="w-3 h-3 text-amber-200" /> Giờ chốt cơm trưa
            </span>
            <div className="flex items-center gap-1.5 font-medium text-[11px] sm:text-xs">
              <Clock className="w-3.5 h-3.5 text-amber-200 shrink-0" />
              <span>Thời gian còn lại:</span>
              <span className="font-mono font-black text-amber-200 tracking-wider bg-black/20 px-2 py-0.5 rounded text-[12px]">
                {timeRemaining || "--:--:--"}
              </span>
            </div>
          </>
        )}
      </div>

      <button
        onClick={() => setIsDismissed(true)}
        className="text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        aria-label="Đóng thông báo"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
```

- [ ] **Step 2: Commit Task 1**

```bash
git add src/components/customer/CustomerTopAnnouncement.tsx
git commit -m "feat(customer): add CustomerTopAnnouncement component"
```

---

### Task 2: Tạo Component `CustomerHeaderBepHoa.tsx`

**Files:**
- Create: `src/components/customer/CustomerHeaderBepHoa.tsx`

**Interfaces:**
- Consumes: `{ userProfile, cartCount, cartTotal, bounceCart, onOpenCart, onOpenOrders, onOpenWallet, onOpenPlans, onSignOut, selectedLocation, onSelectLocation }`
- Produces: `CustomerHeaderBepHoa` React component

- [ ] **Step 1: Viết mã component `CustomerHeaderBepHoa.tsx`**

```tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { UserProfile } from "@/app/actions/auth";
import { 
  ShoppingBag, 
  MapPin, 
  PhoneCall, 
  User, 
  ChevronDown, 
  ClipboardList, 
  Wallet, 
  Calendar, 
  LogOut, 
  Sparkles,
  UtensilsCrossed
} from "lucide-react";

interface CustomerHeaderBepHoaProps {
  userProfile: UserProfile | null;
  cartCount: number;
  cartTotal: number;
  bounceCart: boolean;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenWallet: () => void;
  onOpenPlans: () => void;
  onOpenMobileMenu?: () => void;
  onSignOut: () => Promise<void>;
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
}

const LOCATIONS = [
  "Trụ sở Hà Nội (Cầu Giấy)",
  "Chi nhánh Keangnam Landmark 72",
  "Chi nhánh FPT Tower Cầu Giấy",
  "Chi nhánh Viettel Post Lạc Long Quân"
];

export const CustomerHeaderBepHoa: React.FC<CustomerHeaderBepHoaProps> = ({
  userProfile,
  cartCount,
  cartTotal,
  bounceCart,
  onOpenCart,
  onOpenOrders,
  onOpenWallet,
  onOpenPlans,
  onSignOut,
  selectedLocation,
  onSelectLocation,
}) => {
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const locRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (locRef.current && !locRef.current.contains(e.target as Node)) {
        setShowLocationDropdown(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-6">
          
          {/* 1. BRAND LOGO */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#B5292F] to-[#8C1D22] flex items-center justify-center text-white shadow-md shadow-[#B5292F]/20">
              <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-stone-900 font-serif">
                  TIỆM ĂN SMART
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#B5292F] bg-[#B5292F]/10 px-1.5 py-0.5 rounded">
                  BẾP HOA
                </span>
              </div>
              <p className="text-[11px] text-stone-500 hidden sm:block">
                Bếp Cơm Doanh Nghiệp Tiêu Chuẩn
              </p>
            </div>
          </div>

          {/* 2. LOCATION SELECTOR */}
          <div className="relative hidden md:block" ref={locRef}>
            <button
              onClick={() => setShowLocationDropdown(!showLocationDropdown)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-stone-200/80 hover:border-[#B5292F]/40 text-stone-700 text-xs transition-all shadow-2xs cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#B5292F]" />
              <span className="font-semibold truncate max-w-[200px]">{selectedLocation}</span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {showLocationDropdown && (
              <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-stone-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                  Chọn địa điểm nhận cơm
                </div>
                {LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      onSelectLocation(loc);
                      setShowLocationDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-stone-50 transition-colors ${
                      selectedLocation === loc ? "text-[#B5292F] font-bold bg-[#FAF7F2]" : "text-stone-700"
                    }`}
                  >
                    <span>{loc}</span>
                    {selectedLocation === loc && <span className="text-[#B5292F]">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. RIGHT CONTROLS: HOTLINE, CART, PROFILE */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* Hotline Link */}
            <a
              href="tel:0888151618"
              className="hidden lg:flex items-center gap-2 text-xs font-bold text-stone-700 hover:text-[#B5292F] transition-colors py-1.5 px-3 rounded-full hover:bg-stone-100/80"
            >
              <div className="w-7 h-7 rounded-full bg-[#B5292F]/10 flex items-center justify-center text-[#B5292F]">
                <PhoneCall className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] text-stone-400 uppercase font-medium leading-none">Hotline Bếp</p>
                <p className="text-xs font-black text-stone-800 leading-tight">088.815.1618</p>
              </div>
            </a>

            {/* Cart Widget Button */}
            <button
              onClick={onOpenCart}
              className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-2xl bg-gradient-to-r from-[#B5292F] to-[#9E1B21] text-white shadow-md shadow-[#B5292F]/20 hover:brightness-105 active:scale-95 transition-all cursor-pointer ${
                bounceCart ? "animate-bounce" : ""
              }`}
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-stone-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-[10px] text-red-200 font-medium leading-none">Giỏ hàng</p>
                <p className="text-xs font-bold leading-tight">{formatPrice(cartTotal)}đ</p>
              </div>
            </button>

            {/* User Profile Menu */}
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-white border border-stone-200 hover:border-[#B5292F]/30 transition-all shadow-2xs cursor-pointer"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-stone-100 flex items-center justify-center text-stone-700 font-bold text-xs">
                  {userProfile?.fullName ? userProfile.fullName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                </div>
                <div className="text-left hidden md:block max-w-[120px]">
                  <p className="text-xs font-bold text-stone-800 truncate">{userProfile?.fullName || "Nhân viên"}</p>
                  <p className="text-[10px] text-stone-500 truncate">{userProfile?.email || "Tiệm Ăn Smart"}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 hidden sm:block" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-stone-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-3 border-b border-stone-100">
                    <p className="text-xs font-bold text-stone-900">{userProfile?.fullName || "Khách hàng"}</p>
                    <p className="text-[11px] text-stone-500 truncate">{userProfile?.email}</p>
                    <div className="mt-2 pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                      <span className="text-stone-500">Dư nợ hiện tại:</span>
                      <span className="font-bold text-[#B5292F]">{formatPrice(userProfile?.currentDebt || 0)}đ</span>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenOrders();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FAF7F2] hover:text-[#B5292F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4 text-stone-400" />
                      <span>Đơn cơm của tôi</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenWallet();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FAF7F2] hover:text-[#B5292F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Wallet className="w-4 h-4 text-stone-400" />
                      <span>Hạn mức & Ví nợ</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowUserDropdown(false);
                        onOpenPlans();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-stone-700 hover:bg-[#FAF7F2] hover:text-[#B5292F] flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 text-stone-400" />
                      <span>Đặt trước thực đơn tuần</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-stone-100">
                    <button
                      onClick={async () => {
                        setShowUserDropdown(false);
                        await onSignOut();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
```

- [ ] **Step 2: Commit Task 2**

```bash
git add src/components/customer/CustomerHeaderBepHoa.tsx
git commit -m "feat(customer): add CustomerHeaderBepHoa component"
```

---

### Task 3: Tạo Component `CustomerMegaNavbar.tsx`

**Files:**
- Create: `src/components/customer/CustomerMegaNavbar.tsx`

**Interfaces:**
- Consumes: `{ categories, activeCategory, onSelectCategory, searchQuery, onSearchChange, dishes, onSelectDish, onAddToCart }`
- Produces: `CustomerMegaNavbar` React component

- [ ] **Step 1: Viết mã component `CustomerMegaNavbar.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit Task 3**

```bash
git add src/components/customer/CustomerMegaNavbar.tsx
git commit -m "feat(customer): add CustomerMegaNavbar component"
```

---

### Task 4: Tạo Component `CustomerHeroBannerSlider.tsx`

**Files:**
- Create: `src/components/customer/CustomerHeroBannerSlider.tsx`

**Interfaces:**
- Consumes: `{ onBannerClick?: (banner: HeroBannerItem) => void; }`
- Produces: `CustomerHeroBannerSlider` React component

- [ ] **Step 1: Viết mã component `CustomerHeroBannerSlider.tsx`**

```tsx
"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";

export interface HeroBannerItem {
  id: string;
  title: string;
  subtitle: string;
  highlightText: string;
  imageUrl: string;
  linkAction?: string;
  bgGradient: string;
}

const DEFAULT_BANNERS: HeroBannerItem[] = [
  {
    id: "banner-1",
    title: "Cơm Trưa Doanh Nghiệp Chuẩn Bếp Hoa",
    subtitle: "Thực đơn đổi mới mỗi ngày • Dinh dưỡng cân bằng • Đặt trước tiện lợi",
    highlightText: "ƯU ĐÃI THÁNG 8",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
    linkAction: "combo",
    bgGradient: "from-[#B5292F]/90 via-[#8C1D22]/80 to-transparent",
  },
  {
    id: "banner-2",
    title: "Set Ăn Healthy & Eat Clean Dáng Chuẩn",
    subtitle: "Tính toán calo chuẩn xác • Nguyên liệu tươi sạch hữu cơ",
    highlightText: "HOT TREND",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    linkAction: "healthy",
    bgGradient: "from-emerald-900/90 via-teal-900/80 to-transparent",
  },
  {
    id: "banner-3",
    title: "Món Việt Truyền Thống Đậm Đà Bản Sắc",
    subtitle: "Hương vị nhà làm ấm cúng cho bữa trưa văn phòng trọn vẹn",
    highlightText: "BEST SELLER",
    imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80",
    linkAction: "mon-viet",
    bgGradient: "from-amber-950/90 via-stone-900/80 to-transparent",
  },
];

interface CustomerHeroBannerSliderProps {
  banners?: HeroBannerItem[];
  onBannerClick?: (banner: HeroBannerItem) => void;
}

export const CustomerHeroBannerSlider: React.FC<CustomerHeroBannerSliderProps> = ({
  banners = DEFAULT_BANNERS,
  onBannerClick,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const currentBanner = banners[currentIndex];

  return (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-lg border border-stone-200/80 bg-stone-900 my-4 sm:my-6 group">
      
      {/* Background image & gradient overlay */}
      <div className="relative h-48 sm:h-72 md:h-80 w-full overflow-hidden">
        <img
          src={currentBanner.imageUrl}
          alt={currentBanner.title}
          className="w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${currentBanner.bgGradient}`} />
      </div>

      {/* Banner Content */}
      <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12 md:px-16 text-white max-w-2xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-300 w-fit mb-2 sm:mb-3">
          <Sparkles className="w-3 h-3" />
          <span>{currentBanner.highlightText}</span>
        </div>

        <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold font-serif tracking-tight leading-tight mb-1 sm:mb-2">
          {currentBanner.title}
        </h2>

        <p className="text-xs sm:text-sm text-stone-200 leading-relaxed line-clamp-2 mb-3 sm:mb-5">
          {currentBanner.subtitle}
        </p>

        {currentBanner.linkAction && (
          <button
            onClick={() => onBannerClick && onBannerClick(currentBanner)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-stone-900 hover:bg-amber-300 transition-colors text-xs font-bold w-fit shadow-md cursor-pointer"
          >
            <span>Khám phá ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Left/Right Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicator dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              currentIndex === i ? "w-6 bg-amber-400" : "w-1.5 bg-white/50 hover:bg-white/80"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

    </div>
  );
};
```

- [ ] **Step 2: Commit Task 4**

```bash
git add src/components/customer/CustomerHeroBannerSlider.tsx
git commit -m "feat(customer): add CustomerHeroBannerSlider component"
```

---

### Task 5: Cập Nhật `CustomerDishCard.tsx` và Tạo `CustomerCategoryFoodSections.tsx`

**Files:**
- Modify: `src/components/customer/CustomerDishCard.tsx`
- Create: `src/components/customer/CustomerCategoryFoodSections.tsx`

**Interfaces:**
- Consumes: `{ dishes, activeCategory, searchQuery, cart, onAddToCart, onUpdateQuantity, isLocked }`
- Produces: `CustomerDishCard` and `CustomerCategoryFoodSections` React components

- [ ] **Step 1: Viết mã `CustomerDishCard.tsx` chuẩn E-commerce ẩm thực**

```tsx
"use client";

import React from "react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";
import { Plus, Minus, Flame, Eye } from "lucide-react";

interface CustomerDishCardProps {
  dish: CustomerDishItem;
  quantity: number;
  onAddToCart: (dish: CustomerDishItem) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  onQuickView?: (dish: CustomerDishItem) => void;
  isLocked: boolean;
}

export const CustomerDishCard: React.FC<CustomerDishCardProps> = ({
  dish,
  quantity,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
  isLocked,
}) => {
  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-md hover:border-[#B5292F]/30 transition-all flex flex-col overflow-hidden group">
      
      {/* 1. DISH IMAGE */}
      <div 
        className="relative h-44 sm:h-48 w-full bg-stone-100 overflow-hidden cursor-pointer"
        onClick={() => onQuickView && onQuickView(dish)}
      >
        <img
          src={dish.imageUrl}
          alt={dish.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Calories Tag */}
        {dish.calories > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>{dish.calories} kcal</span>
          </div>
        )}

        {/* Quick View Button on Hover */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white/90 text-stone-800 text-[11px] font-bold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 backdrop-blur-xs">
            <Eye className="w-3.5 h-3.5" /> Chi tiết
          </span>
        </div>
      </div>

      {/* 2. DISH CONTENT */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 
            onClick={() => onQuickView && onQuickView(dish)}
            className="font-bold text-stone-900 text-sm sm:text-base line-clamp-1 group-hover:text-[#B5292F] transition-colors cursor-pointer"
          >
            {dish.name}
          </h3>

          <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
            {dish.description || "Suất cơm thơm ngon, dinh dưỡng được đầu bếp Bếp Hoa chuẩn bị tỉ mỉ."}
          </p>
        </div>

        {/* 3. PRICE & ACTIONS */}
        <div className="mt-3.5 pt-3 border-t border-stone-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-stone-400 block font-medium">Giá phần ăn</span>
            <span className="text-sm sm:text-base font-extrabold text-[#B5292F]">
              {formatPrice(dish.price)}đ
            </span>
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-[#FAF7F2] border border-stone-200 rounded-xl p-1">
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onUpdateQuantity(dish.id, -1)}
                className="w-6 h-6 rounded-lg bg-white text-stone-700 hover:bg-[#B5292F] hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs font-bold text-stone-900 w-4 text-center">{quantity}</span>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onUpdateQuantity(dish.id, 1)}
                className="w-6 h-6 rounded-lg bg-[#B5292F] text-white hover:bg-[#9E1B21] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => onAddToCart(dish)}
              className="px-3 py-1.5 rounded-xl bg-[#B5292F] text-white hover:bg-[#9E1B21] text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs hover:shadow-sm cursor-pointer disabled:opacity-50 disabled:bg-stone-300"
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

- [ ] **Step 2: Viết mã `CustomerCategoryFoodSections.tsx`**

```tsx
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
```

- [ ] **Step 3: Commit Task 5**

```bash
git add src/components/customer/CustomerDishCard.tsx src/components/customer/CustomerCategoryFoodSections.tsx
git commit -m "feat(customer): update DishCard and create CategoryFoodSections"
```

---

### Task 6: Cập Nhật `CustomerCartDrawer.tsx` và Tạo `CustomerManagementViews.tsx`

**Files:**
- Modify: `src/components/customer/CustomerCartDrawer.tsx`
- Create: `src/components/customer/CustomerManagementViews.tsx`

**Interfaces:**
- Consumes: Cart state, Orders state, Wallet & transactions state, Weekly plans state.
- Produces: `CustomerCartDrawer` and `CustomerManagementViews` components.

- [ ] **Step 1: Đảm bảo `CustomerCartDrawer.tsx` hoạt động với VietQR và Đặt nợ**
- [ ] **Step 2: Viết mã `CustomerManagementViews.tsx` hỗ trợ 3 Tabs: Đơn hàng, Ví nợ, Kế hoạch tuần**
- [ ] **Step 3: Commit Task 6**

```bash
git add src/components/customer/CustomerCartDrawer.tsx src/components/customer/CustomerManagementViews.tsx
git commit -m "feat(customer): update CartDrawer and create CustomerManagementViews"
```

---

### Task 7: Tích Hợp Tổng Thể Tại `src/app/(customer)/customer/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Cập nhật `page.tsx` tích hợp trọn vẹn toàn bộ các component mới**
- [ ] **Step 2: Xóa bỏ mọi thành phần Sidebar cũ và dọn dẹp các import không dùng**
- [ ] **Step 3: Commit Task 7**

```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "feat(customer): assemble complete e-commerce storefront customer page"
```

---

### Task 8: Kiểm Thử Toàn Diện và Build Verification

- [ ] **Step 1: Chạy build Next.js để kiểm tra TypeScript & biên dịch**
- [ ] **Step 2: Xác minh không còn lỗi console hay vỡ layout**
