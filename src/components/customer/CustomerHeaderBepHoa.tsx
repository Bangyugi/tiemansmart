"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { 
  PhoneCall, 
  MapPin, 
  ChevronDown, 
  ShoppingBag, 
  Bell, 
  Menu, 
  X, 
  UtensilsCrossed,
  History,
  Wallet,
  Calendar,
  Settings,
  LogOut,
  User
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
  selectedLocation?: string;
  onSelectLocation?: (loc: string) => void;
}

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
  onOpenMobileMenu,
  onSignOut,
  selectedLocation = "Trụ sở Hà Nội (Cầu Giấy)",
  onSelectLocation
}: CustomerHeaderBepHoaProps) {
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);

  const locations = [
    "Trụ sở Hà Nội (Cầu Giấy)",
    "Tòa nhà Keangnam Landmark 72",
    "Tòa nhà FPT Tower (Duy Tân)",
    "Chi nhánh TP. Hồ Chí Minh (Q.1)"
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-stone-200/80 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* LEFT: Mobile Menu Burger + Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 rounded-lg text-stone-700 hover:text-[#B5292F] hover:bg-stone-100 transition-colors"
              title="Mở danh mục"
            >
              <Menu className="w-6 h-6" />
            </button>

            <Link href="/customer" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#B5292F] to-[#8C1D22] flex items-center justify-center text-white shadow-md shadow-[#B5292F]/20 group-hover:scale-105 transition-transform">
                <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg sm:text-xl tracking-tight text-stone-900 leading-none">
                    TIỆM ĂN <span className="text-[#B5292F]">SMART</span>
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#629050]/15 text-[#629050]">
                    Official
                  </span>
                </div>
                <span className="text-[11px] text-stone-500 font-medium tracking-wide">
                  Cơm văn phòng & Ẩm thực chất lượng
                </span>
              </div>
            </Link>
          </div>

          {/* MIDDLE: Location Selector + Hotline */}
          <div className="hidden md:flex items-center gap-3 sm:gap-4">
            {/* Location Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-stone-200 bg-stone-50/80 hover:bg-stone-100 hover:border-stone-300 text-xs font-medium text-stone-700 transition-all"
              >
                <MapPin className="w-3.5 h-3.5 text-[#B5292F]" />
                <span className="max-w-[140px] truncate">{selectedLocation}</span>
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              </button>

              {showLocationDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowLocationDropdown(false)} 
                  />
                  <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-stone-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400 border-b border-stone-100">
                      Chọn điểm nhận cơm
                    </div>
                    {locations.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => {
                          onSelectLocation?.(loc);
                          setShowLocationDropdown(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center justify-between ${
                          selectedLocation === loc 
                            ? "bg-[#B5292F]/10 text-[#B5292F] font-bold" 
                            : "text-stone-700 hover:bg-stone-50"
                        }`}
                      >
                        <span>{loc}</span>
                        {selectedLocation === loc && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#B5292F]" />
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Hotline Call Pill */}
            <a
              href="tel:0888151618"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-50 border border-red-100 hover:bg-red-100/80 text-[#B5292F] transition-colors group"
            >
              <span className="w-6 h-6 rounded-full bg-[#B5292F] text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <PhoneCall className="w-3.5 h-3.5" />
              </span>
              <div className="flex flex-col text-left leading-tight">
                <span className="text-[9px] font-bold text-stone-500 uppercase">HOTLINE</span>
                <span className="text-xs font-extrabold text-[#B5292F]">088.815.1618</span>
              </div>
            </a>
          </div>

          {/* RIGHT: Notifications, Cart Button (Bếp Hoa style), User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotificationDropdown(!showNotificationDropdown)}
                className="relative p-2 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                title="Thông báo"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B5292F]" />
              </button>

              {showNotificationDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowNotificationDropdown(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-stone-200 p-4 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100">
                      <span className="font-bold text-sm text-stone-900">Thông báo hôm nay</span>
                      <span className="text-[11px] text-stone-400 font-medium">Bếp trưa</span>
                    </div>
                    <div className="space-y-2.5 text-xs text-stone-600">
                      <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100/80">
                        <p className="font-semibold text-amber-900">⏰ Nhắc nhở chốt đơn trưa</p>
                        <p className="text-amber-700/90 mt-0.5 text-[11px]">Bếp sẽ chốt danh sách vào lúc 10:00 AM để chuẩn bị nguyên liệu tươi ngon nhất.</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100">
                        <p className="font-semibold text-stone-800">🥗 Món mới hôm nay</p>
                        <p className="text-stone-500 mt-0.5 text-[11px]">Đã có Cá Lăng nướng riềng mẻ và Set Healthy Ức gà sốt mè rang.</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* BẾP HOA STYLE CART BUTTON */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              animate={bounceCart ? { scale: [1, 1.15, 0.95, 1.05, 1], rotate: [0, -3, 3, 0] } : {}}
              transition={{ duration: 0.4 }}
              onClick={onOpenCart}
              className="flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#B5292F] to-[#9E2227] hover:from-[#A12328] hover:to-[#8C1D22] text-white shadow-md shadow-[#B5292F]/25 transition-all cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#629050] text-white text-[10px] font-black flex items-center justify-center border-2 border-white shadow-sm">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="flex flex-col text-left leading-none">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs sm:text-sm">Giỏ</span>
                  <span className="text-[11px] opacity-90 font-medium">
                    ({cartCount} món)
                  </span>
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-amber-200 mt-0.5">
                  {formatPrice(cartTotal)}đ
                </span>
              </div>
            </motion.button>

            {/* USER AVATAR & DROPDOWN MENU */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-1.5 p-1 rounded-full border border-stone-200 hover:border-[#B5292F] hover:ring-2 hover:ring-[#B5292F]/20 transition-all focus:outline-none"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden bg-stone-100 flex items-center justify-center text-stone-600 font-bold text-sm">
                  {userProfile?.avatarUrl ? (
                    <img 
                      src={userProfile.avatarUrl} 
                      alt={userProfile.fullName || "User"} 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <User className="w-4 h-4 text-stone-500" />
                  )}
                </div>
              </button>

              {showUserDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowUserDropdown(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    {/* User info snippet */}
                    <div className="px-4 py-2.5 border-b border-stone-100">
                      <p className="font-bold text-sm text-stone-900 truncate">
                        {userProfile?.fullName || "Khách hàng"}
                      </p>
                      <p className="text-xs text-stone-500 truncate">
                        {userProfile?.companyName ? `🏢 ${userProfile.companyName}` : userProfile?.phone || ""}
                      </p>
                      {userProfile?.role && (
                        <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#B5292F]">
                          {userProfile.role === "ADMIN" ? "Quản trị viên" : "Nhân viên doanh nghiệp"}
                        </span>
                      )}
                    </div>

                    {/* Navigation items */}
                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                          onOpenOrders();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                      >
                        <History className="w-4 h-4 text-[#B5292F]" />
                        <span>Đơn cơm của tôi</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                          onOpenWallet();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                      >
                        <Wallet className="w-4 h-4 text-[#629050]" />
                        <span>Hạn mức & Công nợ</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                          onOpenPlans();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                      >
                        <Calendar className="w-4 h-4 text-amber-600" />
                        <span>Kế hoạch đặt cơm tuần</span>
                      </button>

                      <Link
                        href="/customer/profile"
                        onClick={() => setShowUserDropdown(false)}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#B5292F] flex items-center gap-2.5 transition-colors"
                      >
                        <Settings className="w-4 h-4 text-stone-500" />
                        <span>Cài đặt & Hồ sơ</span>
                      </Link>
                    </div>

                    {/* Sign out */}
                    <div className="pt-1.5 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={async () => {
                          setShowUserDropdown(false);
                          await onSignOut();
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
