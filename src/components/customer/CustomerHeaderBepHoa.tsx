"use client";

import { useState, useRef, useEffect } from "react";
import { 
  ShoppingBag, 
  MapPin, 
  Phone, 
  User, 
  LogOut, 
  Receipt, 
  Wallet, 
  CalendarDays, 
  ChevronDown, 
  Leaf,
  Sparkles, 
  ShieldCheck,
  Search,
  Utensils
} from "lucide-react";
import { UserProfile, signOutAction } from "@/app/actions/auth";
import { useCustomerStore } from "@/stores/useCustomerStore";
import { useCartStore } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";
import { UserProfilePopover } from "@/components/ui/UserProfilePopover";

interface CustomerHeaderBepHoaProps {
  activeTab?: string;
  onChangeTab?: (tab: string) => void;
  userProfile?: UserProfile | null;
  isLoadingProfile?: boolean;
  cartCount?: number;
  cartTotal?: number;
  bounceCart?: boolean;
  onOpenCart?: () => void;
  onOpenOrders?: () => void;
  onOpenWallet?: () => void;
  onOpenPlans?: () => void;
  onSignOut?: () => Promise<void>;
  selectedLocation?: string;
  onSelectLocation?: (loc: string) => void;
}

const LOCATIONS = [
  "Trụ sở Hà Nội (Cầu Giấy)",
  "Chi nhánh Keangnam Landmark",
  "Chi nhánh FPT Tower Duy Tân",
  "Chi nhánh Lotte Center Liễu Giai",
  "Chi nhánh Viettel Post Tower"
];

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerHeaderBepHoa({
  activeTab = "shop",
  onChangeTab,
  userProfile,
  isLoadingProfile: propIsLoadingProfile,
  cartCount,
  cartTotal,
  bounceCart = false,
  onOpenCart,
  onOpenOrders,
  onOpenWallet,
  onOpenPlans,
  onSignOut,
  selectedLocation = "Trụ sở Hà Nội (Cầu Giấy)",
  onSelectLocation,
}: CustomerHeaderBepHoaProps) {
  const storeProfile = useCustomerStore((s) => s.userProfile);
  const storeIsLoadingProfile = useCustomerStore((s) => s.isLoadingProfile);
  const storeCurrentDebt = useCustomerStore((s) => s.currentDebt);
  const storeDebtLimit = useCustomerStore((s) => s.debtLimit);
  const storeCartCount = useCartStore((s) => s.getTotalItems());
  const storeCartTotal = useCartStore((s) => s.getSubtotal());
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const profile = userProfile !== undefined ? userProfile : storeProfile;
  const isLoadingProfile = propIsLoadingProfile !== undefined ? propIsLoadingProfile : storeIsLoadingProfile;
  const count = mounted ? (cartCount !== undefined ? cartCount : storeCartCount) : 0;
  const total = mounted ? (cartTotal !== undefined ? cartTotal : storeCartTotal) : 0;

  const handleOpenCart = () => {
    if (onOpenCart) onOpenCart();
    else setCartOpen(true);
  };

  const handleTabChange = (tab: string) => {
    if (onChangeTab) {
      onChangeTab(tab);
    }
  };

  const [currentLocation, setCurrentLocation] = useState(selectedLocation);
  const handleSelectLocation = (loc: string) => {
    setCurrentLocation(loc);
    if (onSelectLocation) onSelectLocation(loc);
  };

  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);

  const locationRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setShowLocationDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* TOP ROW: BRAND LOGO, SEARCH / LOCATION, CART & USER */}
        <div className="flex items-center justify-between h-16 sm:h-18 gap-2 sm:gap-4">
          
          {/* LEFT: LOGO & LOCATION */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* BRAND LOGO */}
            <button
              type="button" 
              onClick={() => handleTabChange("shop")}
              className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer text-left focus:outline-none"
              aria-label="Về trang chủ thực đơn Tiệm Ăn Smart"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-md shadow-primary/25 group-hover:scale-105 transition-all">
                <Leaf className="w-5 h-5 fill-white/10" />
              </div>
              <div className="flex flex-col">
                <span className="text-base sm:text-lg font-black tracking-tight text-primary leading-none">
                  Tiệm Ăn <span className="text-stone-900">Smart</span>
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/70 mt-0.5">
                  Office Dining
                </span>
              </div>
            </button>

            {/* LOCATION SELECTOR */}
            <div className="relative hidden xl:block" ref={locationRef}>
              <button
                type="button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-stone-100/90 hover:bg-stone-200/70 text-stone-700 text-xs font-semibold transition-colors border border-stone-200/60 cursor-pointer"
                aria-label="Chọn điểm giao văn phòng"
                aria-expanded={showLocationDropdown}
              >
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="max-w-[150px] truncate">{currentLocation}</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              </button>

              {showLocationDropdown && (
                <div className="absolute left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-xl border border-stone-200/80 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                    Điểm giao văn phòng
                  </div>
                  {LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        handleSelectLocation(loc);
                        setShowLocationDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        currentLocation === loc
                          ? "bg-emerald-50 text-primary font-bold"
                          : "text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <span className="truncate">{loc}</span>
                      {currentLocation === loc && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CENTER: SEARCH BAR (Desktop) */}
          <div className="hidden md:flex relative group flex-1 max-w-xs lg:max-w-md mx-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Tìm kiếm món ăn ngon hôm nay..."
              aria-label="Tìm kiếm món ăn ngon hôm nay"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-100/90 border border-stone-200/80 rounded-full py-1.5 sm:py-2 pl-9.5 pr-4 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all shadow-xs"
            />
          </div>

          {/* RIGHT: CART & USER */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* CART BUTTON */}
            <button
              type="button"
              onClick={handleOpenCart}
              aria-label={`Giỏ hàng, hiện có ${count} món, tổng cộng ${formatPrice(total)} đồng`}
              className={`relative flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 rounded-xl sm:rounded-2xl bg-primary hover:brightness-105 text-white font-bold transition-all shadow-md shadow-primary/25 cursor-pointer ${
                bounceCart ? "scale-105 ring-4 ring-primary/30 transition-all duration-300" : "hover:scale-[1.02]"
              }`}
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 bg-secondary text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-md border-2 border-white tabular-nums animate-in zoom-in-75 duration-200">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </div>
              <div className="flex flex-col text-left leading-tight">
                <span className="text-[9px] text-emerald-100 font-bold uppercase hidden sm:block">Giỏ cơm</span>
                <span className="text-xs sm:text-sm font-black tracking-tight">
                  {count > 0 ? `${formatPrice(total)}đ` : "0đ"}
                </span>
              </div>
            </button>

            {/* USER PROFILE AVATAR & POPOVER */}
            <div className="relative">
              {isLoadingProfile ? (
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-stone-200 animate-pulse border border-stone-300/80 shadow-2xs" />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowProfilePopover(!showProfilePopover)}
                  aria-label="Xem hồ sơ và số dư công nợ cá nhân"
                  aria-expanded={showProfilePopover}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-stone-200 hover:ring-2 hover:ring-primary transition-all focus:outline-none block shadow-xs cursor-pointer bg-stone-100"
                >
                  {profile?.avatarUrl ? (
                    <img
                      alt="Profile photo"
                      src={profile.avatarUrl}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary text-white text-xs font-black uppercase">
                      {profile?.fullName ? profile.fullName.trim().charAt(0) : <User className="w-4 h-4" />}
                    </div>
                  )}
                </button>
              )}

              <UserProfilePopover
                isOpen={showProfilePopover}
                onClose={() => setShowProfilePopover(false)}
                userProfile={profile}
                debt={storeCurrentDebt}
                debtLimit={storeDebtLimit}
              />
            </div>

          </div>

        </div>

        {/* BOTTOM ROW: 4 TAB NAVIGATION PILLS */}
        <div className="flex items-center justify-between border-t border-stone-100 py-2 overflow-x-auto hide-scrollbar gap-2">
          <nav className="flex items-center gap-1 sm:gap-2">
            
            {/* TAB 1: THỰC ĐƠN HÔM NAY */}
            <button
              type="button"
              onClick={() => handleTabChange("shop")}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === "shop"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
            >
              <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Thực đơn hôm nay</span>
            </button>

            {/* TAB 2: ĐƠN CƠM CỦA TÔI */}
            <button
              type="button"
              onClick={() => handleTabChange("orders")}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === "orders"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
            >
              <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Đơn cơm của tôi</span>
            </button>

            {/* TAB 3: HẠN MỨC & VÍ NỢ */}
            <button
              type="button"
              onClick={() => handleTabChange("wallet")}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === "wallet"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
            >
              <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Hạn mức & Ví nợ</span>
            </button>

            {/* TAB 4: KẾ HOẠCH TUẦN */}
            <button
              type="button"
              onClick={() => handleTabChange("plans")}
              className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                activeTab === "plans"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Kế hoạch tuần</span>
            </button>

          </nav>

          {/* Quick hotline link (Desktop only) */}
          <a
            href="tel:0888151618"
            className="hidden lg:flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-primary transition-colors shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-primary" />
            <span>Hotline: 088.815.1618</span>
          </a>
        </div>

      </div>
    </header>
  );
}
