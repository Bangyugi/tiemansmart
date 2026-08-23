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
