# Kế Hoạch Triển Khai: Tái Cấu Trúc Giao Diện Client Theo Bố Cục Bếp Hoa

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi toàn diện giao diện trang khách hàng (`src/app/(customer)/customer/page.tsx`) sang kiến trúc Component E-Commerce hiện đại chuẩn phong cách Bếp Hoa (`bephoa.vn`), giữ nguyên 100% logic nghiệp vụ hiện có.

**Architecture:** Tách biệt giao diện thành 7 component chuyên biệt: `TopNotificationBar`, `ClientHeader`, `CategoryMegaMenu`, `HeroBannerSlider`, `VerticalFoodCard`, `CategoryFoodSection`, và `CartDrawer`. Trang chính `page.tsx` đóng vai trò Controller quản lý state, fetching dữ liệu và điều phối các tab nghiệp vụ.

**Tech Stack:** Next.js 15 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS, Motion (framer-motion / motion/react), Lucide Icons, Prisma ORM.

## Global Constraints

- Không làm gián đoạn bất kỳ Server Action nào (`getDishesAction`, `createOrderAction`, `getPersonalizedRecommendationsAction`, `getWeeklyMenuPlansAction`, `getCustomerDebtDetailsAction`).
- Giữ vững quy tắc Hydration Mismatch bằng hàm `formatPrice` deterministic.
- Đảm bảo responsive tối ưu trên cả 3 chuẩn màn hình: Desktop (>= 1280px), Tablet (768px - 1024px), Mobile (< 768px).

---

### Task 1: Xây Dựng Component `TopNotificationBar`

**Files:**
- Create: `src/components/customer/TopNotificationBar.tsx`

**Interfaces:**
- Props: `{ message?: string; cutOffTimeText?: string }`
- Produces: `TopNotificationBar` component có thể dismiss và lưu trạng thái vào `sessionStorage`.

- [ ] **Step 1: Viết component `TopNotificationBar.tsx`**

```tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, X } from "lucide-react";

interface TopNotificationBarProps {
  message?: string;
}

export function TopNotificationBar({ 
  message = "Do lượng đơn hàng tăng cao, Tiệm Ăn Smart nhận đặt cơm trưa trước 10:00 AM để bếp chuẩn bị chu đáo nhất. Cảm ơn quý khách!" 
}: TopNotificationBarProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem("tieman_noti_dismissed");
    if (isDismissed === "true") {
      setIsVisible(false);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("tieman_noti_dismissed", "true");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#B5292F] text-white text-xs md:text-sm font-medium px-4 py-2 relative z-50 flex items-center justify-between shadow-inner"
        >
          <div className="flex-1 flex items-center justify-center gap-2 text-center overflow-hidden">
            <Bell className="w-4 h-4 text-amber-300 shrink-0 animate-bounce" />
            <span className="truncate md:whitespace-normal font-normal text-white/95">
              {message}
            </span>
          </div>
          <button
            onClick={handleDismiss}
            aria-label="Đóng thông báo"
            className="p-1 hover:bg-white/20 rounded-full transition-colors ml-2 cursor-pointer"
          >
            <X className="w-4 h-4 text-white/80 hover:text-white" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit Task 1**

```bash
git add src/components/customer/TopNotificationBar.tsx
git commit -m "feat(customer): create TopNotificationBar component"
```

---

### Task 2: Xây Dựng Component `ClientHeader`

**Files:**
- Create: `src/components/customer/ClientHeader.tsx`

**Interfaces:**
- Props:
  - `userProfile: UserProfile | null`
  - `isLoadingProfile: boolean`
  - `cartCount: number`
  - `cartTotal: number`
  - `onOpenCart: () => void`
  - `onOpenMobileMenu?: () => void`
  - `showAddedNotification?: boolean`

- [ ] **Step 1: Viết component `ClientHeader.tsx`**

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { 
  ShoppingBag, 
  MapPin, 
  PhoneCall, 
  Menu, 
  CheckCircle2, 
  ChevronDown 
} from "lucide-react";
import { UserProfilePopover } from "@/components/ui/UserProfilePopover";
import { HeaderUserSkeleton } from "@/components/skeletons/CustomerSkeletons";
import { UserProfile } from "@/app/actions/auth";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

interface ClientHeaderProps {
  userProfile: UserProfile | null;
  isLoadingProfile: boolean;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onOpenMobileMenu?: () => void;
  showAddedNotification?: boolean;
}

export function ClientHeader({
  userProfile,
  isLoadingProfile,
  cartCount,
  cartTotal,
  onOpenCart,
  onOpenMobileMenu,
  showAddedNotification = false
}: ClientHeaderProps) {
  const [selectedCity, setSelectedCity] = useState("Hà Nội");
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-stone-200/80 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        
        {/* Mobile menu trigger & Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 text-stone-700 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Mở menu"
          >
            <Menu className="w-6 h-6 text-[#B5292F]" />
          </button>

          <Link href="/customer" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#B5292F] to-[#d63038] flex items-center justify-center text-white font-black text-xl shadow-md shadow-red-900/10 group-hover:scale-105 transition-transform">
              S
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-stone-900 leading-none">
                Tiệm Ăn <span className="text-[#B5292F]">Smart</span>
              </span>
              <span className="text-[10px] font-medium text-stone-500 tracking-wider uppercase mt-0.5">
                Bếp ăn thông minh công sở
              </span>
            </div>
          </Link>
        </div>

        {/* Right Navigation & Widgets */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Location Selector */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setShowLocationDropdown(!showLocationDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 hover:border-[#B5292F]/40 bg-stone-50/80 hover:bg-white text-xs font-semibold text-stone-700 transition-all cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#B5292F]" />
              <span>{selectedCity}</span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {showLocationDropdown && (
              <div className="absolute left-0 mt-2 w-40 bg-white border border-stone-200 rounded-xl shadow-lg z-50 py-1 overflow-hidden">
                {["Hà Nội", "Hồ Chí Minh", "Tòa nhà Keangnam", "Tòa nhà Landmark"].map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      setSelectedCity(loc);
                      setShowLocationDropdown(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-xs transition-colors hover:bg-red-50 hover:text-[#B5292F] font-medium ${
                      selectedCity === loc ? "text-[#B5292F] font-bold bg-red-50/50" : "text-stone-700"
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Hotline Widget */}
          <a
            href="tel:0888151618"
            className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-[#B5292F] transition-all border border-red-200/60"
          >
            <PhoneCall className="w-4 h-4 animate-pulse" />
            <div className="text-left leading-tight">
              <span className="text-[9px] font-bold text-stone-500 block uppercase">HOTLINE</span>
              <span className="text-xs font-extrabold tracking-wide">088.815.1618</span>
            </div>
          </a>

          {/* Live Mini Cart Widget with Tooltip Notification */}
          <div className="relative">
            <button
              onClick={onOpenCart}
              className="flex items-center gap-2.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#629050] to-[#507d3f] text-white shadow-md shadow-green-900/10 hover:shadow-lg hover:brightness-105 transition-all cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#B5292F] text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 border-white shadow">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left leading-tight">
                <span className="text-[10px] font-medium text-green-100">
                  {cartCount > 0 ? `${cartCount} món` : "Giỏ hàng"}
                </span>
                <span className="text-xs font-bold tabular-nums">
                  {formatPrice(cartTotal)}đ
                </span>
              </div>
            </button>

            {/* Added to Cart Feedback Notification */}
            <AnimatePresence>
              {showAddedNotification && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -5, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-stone-900/90 backdrop-blur text-white text-xs py-2 px-3 rounded-xl shadow-xl flex items-center gap-2 pointer-events-none z-50 border border-stone-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                  <span>Đã thêm món vào giỏ hàng!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Popover */}
          <div className="relative">
            {isLoadingProfile ? (
              <HeaderUserSkeleton />
            ) : (
              <button
                type="button"
                onClick={() => setShowProfilePopover(!showProfilePopover)}
                className="w-9.5 h-9.5 rounded-full overflow-hidden border-2 border-stone-200 hover:border-[#B5292F] transition-all cursor-pointer focus:outline-none block"
              >
                <img
                  alt="Profile"
                  src={
                    userProfile?.avatarUrl ||
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                  }
                  className="w-full h-full object-cover"
                />
              </button>
            )}

            <UserProfilePopover
              isOpen={showProfilePopover}
              onClose={() => setShowProfilePopover(false)}
              userProfile={userProfile}
            />
          </div>

        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Commit Task 2**

```bash
git add src/components/customer/ClientHeader.tsx
git commit -m "feat(customer): create ClientHeader component"
```

---

### Task 3: Xây Dựng Component `CategoryMegaMenu`

**Files:**
- Create: `src/components/customer/CategoryMegaMenu.tsx`

**Interfaces:**
- Props:
  - `activeTab: string`
  - `onSelectTab: (tab: string) => void`
  - `searchQuery: string`
  - `onSearchChange: (q: string) => void`
  - `categories: { id: string; name: string; icon?: string }[]`
  - `activeCategory: string`
  - `onSelectCategory: (catId: string) => void`

- [ ] **Step 1: Viết component `CategoryMegaMenu.tsx`**

```tsx
"use client";

import { useState } from "react";
import { 
  UtensilsCrossed, 
  Search, 
  Calendar, 
  History, 
  Wallet, 
  Sparkles, 
  Flame, 
  Tag, 
  ChevronDown 
} from "lucide-react";

interface CategoryMegaMenuProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
}

export const CATEGORIES_LIST = [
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
  onSelectCategory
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
                  {CATEGORIES_LIST.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        if (activeTab !== "shop") onSelectTab("shop");
                        setShowMegaMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${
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
              {CATEGORIES_LIST.slice(0, 5).map((cat) => (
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
            <div className="flex items-center gap-1 shrink-0 bg-white/80 p-0.5 rounded-xl border border-stone-200/80">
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
```

- [ ] **Step 2: Commit Task 3**

```bash
git add src/components/customer/CategoryMegaMenu.tsx
git commit -m "feat(customer): create CategoryMegaMenu component"
```

---

### Task 4: Xây Dựng Component `HeroBannerSlider`

**Files:**
- Create: `src/components/customer/HeroBannerSlider.tsx`

**Interfaces:**
- Props: `{ banners?: Array<{ id: string; title: string; subtitle: string; imageUrl: string; ctaText?: string }> }`

- [ ] **Step 1: Viết component `HeroBannerSlider.tsx`**

```tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText?: string;
}

const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: "1",
    title: "Thực Đơn Cơm Trưa Đậm Đà Chuẩn Vị Mẹ Nấu",
    subtitle: "Chế biến tươi nóng mỗi ngày từ nguyên liệu sạch, giao tận bàn văn phòng đúng 11h30.",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&auto=format&fit=crop&q=80",
    ctaText: "Đặt món ngay"
  },
  {
    id: "2",
    title: "Combo Ăn Trưa Healthy & Dinh Dưỡng Cân Bằng",
    subtitle: "Tính toán calo chuẩn xác theo mục tiêu thể trạng của bạn với trợ lý AI thông minh.",
    imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&auto=format&fit=crop&q=80",
    ctaText: "Khám phá thực đơn"
  },
  {
    id: "3",
    title: "Ưu Đãi Đặt Cơm Tuần – Tiết Kiệm Tới 20%",
    subtitle: "Lên lịch thực đơn cả tuần cho phòng ban chỉ trong 1 phút, không lo trễ giờ ăn.",
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80",
    ctaText: "Đặt trước tuần này"
  }
];

export function HeroBannerSlider({ banners = DEFAULT_BANNERS }: { banners?: BannerItem[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const current = banners[currentIndex];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-stone-900 my-4 shadow-xl border border-stone-800">
      
      {/* Background Blur Effect */}
      <div 
        className="absolute inset-0 bg-cover bg-center blur-2xl opacity-40 scale-110 transition-all duration-1000"
        style={{ backgroundImage: `url(${current.imageUrl})` }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 md:p-10 min-h-[260px] md:min-h-[320px]">
        
        {/* Banner Content */}
        <div className="lg:col-span-7 space-y-3.5 text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider backdrop-blur-sm border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Tiệm Ăn Smart Selection</span>
          </div>

          <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight drop-shadow-md">
            {current.title}
          </h2>

          <p className="text-sm md:text-base text-stone-200 max-w-xl font-normal leading-relaxed drop-shadow">
            {current.subtitle}
          </p>
        </div>

        {/* Banner Image Display */}
        <div className="lg:col-span-5 relative">
          <div className="aspect-16/10 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20">
            <img
              src={current.imageUrl}
              alt={current.title}
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>
        </div>

      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        aria-label="Previous banner"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        aria-label="Next banner"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
        {banners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === currentIndex ? "w-6 bg-[#B5292F]" : "w-1.5 bg-white/50 hover:bg-white"
            }`}
          />
        ))}
      </div>

    </div>
  );
}
```

- [ ] **Step 2: Commit Task 4**

```bash
git add src/components/customer/HeroBannerSlider.tsx
git commit -m "feat(customer): create HeroBannerSlider component"
```

---

### Task 5: Xây Dựng Component `VerticalFoodCard`

**Files:**
- Create: `src/components/customer/VerticalFoodCard.tsx`

**Interfaces:**
- Props:
  - `dish: CustomerDishItem`
  - `onAddToCart: (dish: CustomerDishItem) => void`
  - `isLocked: boolean`

- [ ] **Step 1: Viết component `VerticalFoodCard.tsx`**

```tsx
"use client";

import { motion } from "motion/react";
import { Plus, Flame, Sparkles } from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

interface VerticalFoodCardProps {
  dish: CustomerDishItem;
  onAddToCart: (dish: CustomerDishItem) => void;
  isLocked?: boolean;
}

export function VerticalFoodCard({ dish, onAddToCart, isLocked = false }: VerticalFoodCardProps) {
  // Giả lập giá niêm yết cũ để tạo hiệu ứng giảm giá hấp dẫn phong cách Bếp Hoa
  const originalPrice = Math.round((dish.price * 1.25) / 1000) * 1000;
  const discountPercent = Math.round(((originalPrice - dish.price) / originalPrice) * 100);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl border border-stone-200/80 hover:border-[#B5292F]/40 shadow-xs hover:shadow-lg transition-all flex flex-col overflow-hidden group relative"
    >
      {/* Food Image Container */}
      <div className="relative aspect-4/3 overflow-hidden bg-stone-100">
        <img
          src={dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"}
          alt={dish.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-2.5 left-2.5 bg-[#B5292F] text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-md uppercase tracking-wider">
            -{discountPercent}%
          </div>
        )}

        {/* Hot / Popular Tag */}
        {dish.calories && dish.calories > 0 && (
          <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-md text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>{dish.calories} kcal</span>
          </div>
        )}
      </div>

      {/* Food Info */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2">
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-stone-900 group-hover:text-[#B5292F] transition-colors line-clamp-2 leading-snug">
            {dish.name}
          </h3>
          {dish.description && (
            <p className="text-[11px] text-stone-500 line-clamp-1">
              {dish.description}
            </p>
          )}
        </div>

        {/* Price & Add to Cart Button */}
        <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-sm font-extrabold text-[#B5292F] tabular-nums">
              {formatPrice(dish.price)}đ
            </span>
            <span className="text-[10px] text-stone-400 line-through tabular-nums">
              {formatPrice(originalPrice)}đ
            </span>
          </div>

          <button
            onClick={() => onAddToCart(dish)}
            disabled={isLocked}
            className={`flex items-center justify-center w-8 h-8 rounded-full transition-all cursor-pointer shadow-sm ${
              isLocked
                ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                : "bg-red-50 text-[#B5292F] hover:bg-[#B5292F] hover:text-white active:scale-95"
            }`}
            aria-label={`Thêm ${dish.name} vào giỏ`}
          >
            <Plus className="w-4 h-4 font-bold" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 2: Commit Task 5**

```bash
git add src/components/customer/VerticalFoodCard.tsx
git commit -m "feat(customer): create VerticalFoodCard component"
```

---

### Task 6: Xây Dựng Component `CategoryFoodSection`

**Files:**
- Create: `src/components/customer/CategoryFoodSection.tsx`

**Interfaces:**
- Props:
  - `title: string`
  - `subtitle?: string`
  - `dishes: CustomerDishItem[]`
  - `onAddToCart: (dish: CustomerDishItem) => void`
  - `isLocked: boolean`
  - `onViewAll?: () => void`

- [ ] **Step 1: Viết component `CategoryFoodSection.tsx`**

```tsx
"use client";

import { VerticalFoodCard } from "./VerticalFoodCard";
import { CustomerDishItem } from "@/app/(customer)/customer/page";
import { ChevronRight } from "lucide-react";

interface CategoryFoodSectionProps {
  title: string;
  subtitle?: string;
  dishes: CustomerDishItem[];
  onAddToCart: (dish: CustomerDishItem) => void;
  isLocked?: boolean;
  onViewAll?: () => void;
}

export function CategoryFoodSection({
  title,
  subtitle,
  dishes,
  onAddToCart,
  isLocked = false,
  onViewAll
}: CategoryFoodSectionProps) {
  if (!dishes || dishes.length === 0) return null;

  return (
    <section className="my-8">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4 border-b border-stone-200/80 pb-2.5">
        <div>
          <h2 className="text-lg md:text-xl font-extrabold text-stone-900 tracking-tight flex items-center gap-2">
            <span>{title}</span>
            <span className="text-xs font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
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

      {/* Dishes Grid (2 cols mobile, 3 tablet, 4-5 desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 md:gap-4">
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
```

- [ ] **Step 2: Commit Task 6**

```bash
git add src/components/customer/CategoryFoodSection.tsx
git commit -m "feat(customer): create CategoryFoodSection component"
```

---

### Task 7: Xây Dựng Component `CartDrawer`

**Files:**
- Create: `src/components/customer/CartDrawer.tsx`

**Interfaces:**
- Props:
  - `isOpen: boolean`
  - `onClose: () => void`
  - `cart: CartItem[]`
  - `onUpdateQuantity: (id: string, qty: number) => void`
  - `onRemoveItem: (id: string) => void`
  - `onCheckout: () => void`
  - `isOrdering: boolean`
  - `currentDebt: number`
  - `debtLimit: number`
  - `isLocked: boolean`
  - `timeRemaining: string`

- [ ] **Step 1: Viết component `CartDrawer.tsx`**

```tsx
"use client";

import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Clock, 
  AlertTriangle, 
  Wallet, 
  ArrowRight, 
  Loader2 
} from "lucide-react";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
  isOrdering: boolean;
  currentDebt: number;
  debtLimit: number;
  isLocked: boolean;
  timeRemaining: string;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  isOrdering,
  currentDebt,
  debtLimit,
  isLocked,
  timeRemaining
}: CartDrawerProps) {
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const isOverLimit = currentDebt + totalAmount > debtLimit;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 transition-opacity"
          />

          {/* Drawer Content */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#B5292F]" />
                <h3 className="font-extrabold text-base text-stone-900">
                  Giỏ Hàng Của Bạn ({cart.reduce((sum, i) => sum + i.quantity, 0)})
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-stone-200 rounded-full text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cut-off reminder bar */}
            <div className={`px-4 py-2 text-xs flex items-center justify-between font-medium ${
              isLocked ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"
            }`}>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{isLocked ? "Đã hết giờ đặt cơm trưa hôm nay" : `Chốt đơn lúc 10:00 AM (${timeRemaining})`}</span>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-4 divide-y divide-stone-100">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-red-50 text-[#B5292F] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="text-sm font-bold text-stone-700">Giỏ hàng của bạn đang trống</p>
                  <p className="text-xs text-stone-400 max-w-xs mx-auto">
                    Hãy lựa chọn các món ăn thơm ngon từ thực đơn để chuẩn bị bữa trưa nhé!
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="py-3 flex items-center gap-3">
                    <img
                      src={item.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&auto=format&fit=crop&q=80"}
                      alt={item.name}
                      className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-stone-900 truncate">{item.name}</h4>
                      <span className="text-xs font-extrabold text-[#B5292F] block mt-0.5">
                        {formatPrice(item.price)}đ
                      </span>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-md bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-2 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                      title="Xóa món"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary & Checkout */}
            {cart.length > 0 && (
              <div className="p-4 border-t border-stone-200 bg-stone-50 space-y-3">
                {/* Allowance Widget */}
                <div className="p-2.5 rounded-xl bg-white border border-stone-200/80 space-y-1">
                  <div className="flex justify-between text-xs font-medium text-stone-600">
                    <span className="flex items-center gap-1">
                      <Wallet className="w-3.5 h-3.5 text-stone-500" />
                      Công nợ hiện tại:
                    </span>
                    <span className="font-bold text-stone-900">{formatPrice(currentDebt)}đ / {formatPrice(debtLimit)}đ</span>
                  </div>
                  {isOverLimit && (
                    <div className="text-[11px] text-red-600 font-medium flex items-center gap-1 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Đơn hàng vượt quá hạn mức cho phép!</span>
                    </div>
                  )}
                </div>

                {/* Total Price */}
                <div className="flex justify-between items-center text-sm font-bold text-stone-900">
                  <span>Tổng thanh toán:</span>
                  <span className="text-lg font-black text-[#B5292F]">{formatPrice(totalAmount)}đ</span>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={onCheckout}
                  disabled={isOrdering || isLocked || isOverLimit}
                  className={`w-full py-3 px-4 rounded-xl text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md ${
                    isOrdering || isLocked || isOverLimit
                      ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                      : "bg-[#B5292F] hover:bg-[#991f24] active:scale-98 cursor-pointer"
                  }`}
                >
                  {isOrdering ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xử lý đơn hàng...</span>
                    </>
                  ) : (
                    <>
                      <span>Xác nhận đặt đơn</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Commit Task 7**

```bash
git add src/components/customer/CartDrawer.tsx
git commit -m "feat(customer): create CartDrawer component"
```

---

### Task 8: Tích Hợp Toàn Bộ Giao Diện Bếp Hoa Vào `src/app/(customer)/customer/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Tích hợp 7 component mới: `TopNotificationBar`, `ClientHeader`, `CategoryMegaMenu`, `HeroBannerSlider`, `CategoryFoodSection`, `VerticalFoodCard`, `CartDrawer`.
- Giữ nguyên toàn bộ State và Action xử lý: `getDishesAction`, `createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getWeeklyMenuPlansAction`, `getCustomerDebtDetailsAction`, `getPersonalizedRecommendationsAction`.

- [ ] **Step 1: Cập nhật `src/app/(customer)/customer/page.tsx`**

- [ ] **Step 2: Kiểm tra biên dịch TypeScript `npx tsc --noEmit`**

- [ ] **Step 3: Commit Task 8**

```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "refactor(customer): integrate bephoa e-commerce storefront layout"
```

---

### Task 9: Kiểm Thử Toàn Diện & Tối Ưu Hóa (E2E Verification)

- [ ] **Step 1: Chạy build Next.js**
  - Run `npm run build` để xác minh 0 lỗi build/lint.
- [ ] **Step 2: Xác minh trải nghiệm người dùng**
  - Kiểm tra Header, Mega Menu, Banner Slider, Food Cards, Giỏ hàng, Tab Thực đơn tuần và Tab Công nợ.
- [ ] **Step 3: Commit hoàn tất**
