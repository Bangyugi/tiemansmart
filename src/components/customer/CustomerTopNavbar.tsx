"use client";

import React, { useState } from "react";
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
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const tabs = [
    { id: "shop", label: "Thực đơn hôm nay", icon: UtensilsCrossed },
    { id: "plans", label: "Đặt trước tuần", icon: Calendar },
    { id: "orders", label: "Đơn của tôi", icon: History },
    { id: "wallet", label: "Ví & Hạn mức", icon: Wallet },
  ] as const;

  const isDebtWarning = currentDebt > debtLimit * 0.8;
  const isDebtExceeded = currentDebt > debtLimit;

  return (
    <header className="sticky top-0 z-40 w-full bg-surface/90 backdrop-blur-md border-b border-outline-variant/20 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand & Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3 cursor-pointer" onClick={() => onTabChange("shop")}>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-primary to-primary-container flex items-center justify-center text-white shadow-md shadow-primary/20 shrink-0">
            <Leaf className="w-4 h-4 sm:w-5 sm:h-5 fill-white/20" />
          </div>
          <div>
            <h1 className="text-sm sm:text-lg font-bold text-on-surface tracking-tight flex items-center gap-1">
              Tiệm Ăn <span className="text-primary">Smart</span>
            </h1>
            <p className="text-[9px] sm:text-[10px] font-semibold text-on-surface-variant/70 uppercase tracking-widest hidden sm:block">
              Office Dining
            </p>
          </div>
        </div>

        {/* Center Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-1 bg-surface-container-high/60 p-1 rounded-2xl border border-outline-variant/20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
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
            type="button"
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
            type="button"
            onClick={onToggleChat}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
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
            type="button"
            onClick={onOpenCart}
            className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl bg-primary text-white font-bold text-xs sm:text-sm shadow-md shadow-primary/20 hover:bg-primary-hover hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Giỏ</span>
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

          {/* User Profile Avatar / Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-surface-container-high border border-outline-variant/30 flex items-center justify-center font-bold text-xs sm:text-sm text-primary hover:border-primary/40 transition-all cursor-pointer overflow-hidden shadow-xs"
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.fullName || "User"} className="w-full h-full object-cover" />
              ) : (
                <span>{(user?.fullName || "User").charAt(0).toUpperCase()}</span>
              )}
            </button>

            <UserProfilePopover
              isOpen={isProfileOpen}
              onClose={() => setIsProfileOpen(false)}
              userProfile={user}
              debt={currentDebt}
              debtLimit={debtLimit}
            />
          </div>
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-outline-variant/10 bg-surface/95 px-1 py-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-medium transition-all ${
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
