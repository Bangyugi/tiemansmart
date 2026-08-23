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
    <header className="sticky top-0 z-40 bg-white border-b border-stone-200/80 shadow-xs transition-all">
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
