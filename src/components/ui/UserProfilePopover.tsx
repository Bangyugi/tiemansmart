"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  Utensils, 
  Settings, 
  LogOut, 
  ChevronRight,
  Wallet,
  CheckCircle2
} from "lucide-react";
import { signOutAction, UserProfile } from "@/app/actions/auth";

interface UserProfilePopoverProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile?: UserProfile | null;
  debt?: number;
  debtLimit?: number;
}

export function UserProfilePopover({ isOpen, onClose, userProfile, debt, debtLimit }: UserProfilePopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  
  const activeDebt = debt !== undefined ? debt : (userProfile ? userProfile.currentDebt : 0);
  const activeLimit = debtLimit !== undefined ? debtLimit : (userProfile ? userProfile.debtLimit : 300000);
  const debtRatio = activeLimit > 0 ? Math.min(100, Math.round((activeDebt / activeLimit) * 100)) : 0;

  const fullName = userProfile?.fullName || "Khách hàng";
  const email = userProfile?.email || "user@tiemansmart.vn";
  const companyName = userProfile?.companyName || "Thành viên Doanh nghiệp";
  const avatarUrl = userProfile?.avatarUrl;

  // Format currency
  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={popoverRef}
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="absolute right-0 top-12 w-76 bg-white/95 backdrop-blur-md border border-outline-variant/30 rounded-2xl shadow-2xl z-50 overflow-hidden"
        >
          {/* User Header */}
          <div className="p-4 bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container border-b border-outline-variant/20 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0 bg-stone-100">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary text-white text-base font-black uppercase">
                  {fullName ? fullName.trim().charAt(0) : <User className="w-5 h-5" />}
                </div>
              )}
            </div>
            <div className="overflow-hidden flex-1">
              <h4 className="font-bold text-sm text-on-surface truncate">{fullName}</h4>
              <p className="text-xs text-on-surface-variant/80 truncate">{email}</p>
              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" /> {companyName}
              </span>
            </div>
          </div>

          {/* Credit Limit Widget */}
          <div className="p-3.5 mx-3 mt-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
            <div className="flex justify-between items-center text-xs mb-1.5 font-medium">
              <span className="text-on-surface-variant flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5 text-primary" /> Dư nợ công ty
              </span>
              <span className="font-bold text-primary">{formatPrice(activeDebt)}đ</span>
            </div>
            <div className="w-full bg-outline-variant/20 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  debtRatio > 80 ? "bg-error-custom" : debtRatio > 50 ? "bg-amber-500" : "bg-primary"
                }`}
                style={{ width: `${debtRatio}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-outline mt-1 font-semibold">
              <span>Hạn mức: {formatPrice(activeLimit)}đ</span>
              <span>{debtRatio}%</span>
            </div>
          </div>

          {/* Nav Actions */}
          <div className="p-2 space-y-0.5">
            <Link
              href="/customer/profile"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-primary" />
                <span>Hồ sơ cá nhân</span>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/customer/profile?tab=dietary"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Utensils className="w-4 h-4 text-primary" />
                <span>Khẩu vị & Ghi chú bếp</span>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/customer/profile?tab=security"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-primary" />
                <span>Cài đặt & Bảo mật</span>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Footer Logout */}
          <div className="p-2 border-t border-outline-variant/20 bg-surface-container-low/50">
            <button
              onClick={async () => {
                onClose();
                await signOutAction();
                window.location.href = "/login";
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-error-custom hover:bg-error-container/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
