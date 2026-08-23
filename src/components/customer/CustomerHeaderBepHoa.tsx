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
  UtensilsCrossed,
  Sparkles,
  ShieldCheck
} from "lucide-react";
import { UserProfile } from "@/app/actions/auth";

interface CustomerHeaderBepHoaProps {
  userProfile: UserProfile | null;
  cartCount: number;
  cartTotal: number;
  bounceCart?: boolean;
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
  "Chi nhánh Keangnam Landmark",
  "Chi nhánh FPT Tower Duy Tân",
  "Chi nhánh Lotte Center Liễu Giai",
  "Chi nhánh Viettel Post Tower"
];

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function CustomerHeaderBepHoa({
  userProfile,
  cartCount,
  cartTotal,
  bounceCart = false,
  onOpenCart,
  onOpenOrders,
  onOpenWallet,
  onOpenPlans,
  onSignOut,
  selectedLocation,
  onSelectLocation,
}: CustomerHeaderBepHoaProps) {
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const locationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (locationRef.current && !locationRef.current.contains(event.target as Node)) {
        setShowLocationDropdown(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-6">
          
          {/* LEFT: LOGO & LOCATION */}
          <div className="flex items-center gap-3 sm:gap-6">
            {/* BRAND LOGO */}
            <a 
              href="/customer" 
              className="flex items-center gap-2.5 group transition-transform active:scale-95"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#B5292F] to-[#8E1B20] text-white flex items-center justify-center shadow-md shadow-[#B5292F]/20 group-hover:scale-105 transition-all">
                <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-base sm:text-xl font-black tracking-tight text-stone-900 leading-none">
                  TIỆM ĂN <span className="text-[#B5292F]">SMART</span>
                </span>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-stone-400 mt-1">
                  Bếp Hoa Doanh Nghiệp
                </span>
              </div>
            </a>

            {/* LOCATION SELECTOR */}
            <div className="relative hidden md:block" ref={locationRef}>
              <button
                type="button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100/80 hover:bg-stone-200/70 text-stone-700 text-xs font-semibold transition-colors border border-stone-200/60"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B5292F]" />
                <span className="max-w-[170px] truncate">{selectedLocation}</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </button>

              {showLocationDropdown && (
                <div className="absolute left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-xl border border-stone-200/80 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                    Điểm giao văn phòng
                  </div>
                  {LOCATIONS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        onSelectLocation(loc);
                        setShowLocationDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-medium transition-colors flex items-center justify-between ${
                        selectedLocation === loc
                          ? "bg-red-50 text-[#B5292F] font-bold"
                          : "text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <span className="truncate">{loc}</span>
                      {selectedLocation === loc && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#B5292F]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: HOTLINE, QUICK SHORTCUTS, CART & USER */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* HOTLINE (Desktop) */}
            <a
              href="tel:0888151618"
              className="hidden xl:flex items-center gap-2 px-3 py-2 rounded-xl text-stone-600 hover:text-[#B5292F] hover:bg-red-50/60 text-xs font-bold transition-all border border-transparent hover:border-red-100"
            >
              <div className="w-7 h-7 rounded-lg bg-red-100/70 text-[#B5292F] flex items-center justify-center">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-stone-400 uppercase font-bold leading-none">Hotline CSKH</span>
                <span className="text-xs font-black text-stone-900 mt-0.5">088.815.1618</span>
              </div>
            </a>

            {/* QUICK BUTTONS */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenPlans}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100/90 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                title="Lên thực đơn cả tuần"
              >
                <CalendarDays className="w-4 h-4 text-[#629050]" />
                <span className="hidden md:inline">Kế hoạch tuần</span>
              </button>

              <button
                type="button"
                onClick={onOpenOrders}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100/90 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                title="Theo dõi đơn cơm"
              >
                <Receipt className="w-4 h-4 text-amber-600" />
                <span className="hidden md:inline">Đơn của tôi</span>
              </button>

              <button
                type="button"
                onClick={onOpenWallet}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100/90 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-colors cursor-pointer"
                title="Hạn mức & Công nợ công ty"
              >
                <Wallet className="w-4 h-4 text-blue-600" />
                <span className="hidden md:inline">Ví công nợ</span>
              </button>
            </div>

            {/* CART BUTTON */}
            <button
              type="button"
              onClick={onOpenCart}
              className={`relative flex items-center gap-2.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-[#B5292F] hover:bg-[#9E2227] text-white font-bold transition-all shadow-md shadow-[#B5292F]/25 hover:shadow-lg cursor-pointer ${
                bounceCart ? "scale-110 ring-4 ring-red-300 transition-all duration-300" : "hover:scale-[1.02]"
              }`}
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-stone-950 text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-in zoom-in-75 duration-200">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </div>
              <div className="flex flex-col text-left leading-tight">
                <span className="text-[10px] text-red-200 font-bold uppercase hidden sm:block">Giỏ hàng</span>
                <span className="text-xs sm:text-sm font-black tracking-tight">
                  {cartCount > 0 ? `${formatPrice(cartTotal)}đ` : "0đ"}
                </span>
              </div>
            </button>

            {/* USER PROFILE DROPDOWN */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-2xl hover:bg-stone-100 text-stone-700 transition-colors border border-stone-200/80"
              >
                <div className="w-8 h-8 rounded-xl bg-stone-900 text-white font-black text-xs flex items-center justify-center uppercase shadow-sm">
                  {userProfile?.fullName ? userProfile.fullName.charAt(0) : "U"}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-bold text-stone-900 truncate max-w-[100px]">
                    {userProfile?.fullName || "Khách hàng"}
                  </span>
                  <span className="text-[10px] text-stone-400 font-medium truncate max-w-[100px]">
                    {userProfile?.companyName || "Tiệm Ăn Smart"}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 hidden sm:block" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-3xl shadow-2xl border border-stone-200/90 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {/* User info header */}
                  <div className="px-4 py-2 border-b border-stone-100">
                    <p className="text-xs font-extrabold text-stone-900 truncate">
                      {userProfile?.fullName || "Khách hàng"}
                    </p>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">
                      {userProfile?.email || "customer@tiemansmart.vn"}
                    </p>
                    {userProfile?.companyName && (
                      <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[10px] font-bold">
                        <ShieldCheck className="w-3 h-3 text-[#629050]" />
                        {userProfile.companyName}
                      </span>
                    )}
                  </div>

                  {/* Menu Items */}
                  <div className="py-2 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenOrders();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                    >
                      <Receipt className="w-4 h-4 text-amber-600" />
                      <span>Đơn cơm của tôi</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenWallet();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                    >
                      <Wallet className="w-4 h-4 text-blue-600" />
                      <span>Hạn mức & Công nợ</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserMenu(false);
                        onOpenPlans();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                    >
                      <CalendarDays className="w-4 h-4 text-[#629050]" />
                      <span>Kế hoạch đặt cơm tuần</span>
                    </button>
                  </div>

                  {/* Logout */}
                  <div className="pt-2 border-t border-stone-100 px-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setShowUserMenu(false);
                        await onSignOut();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất tài khoản</span>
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
}
