"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Receipt,
  Wallet2,
  BarChart3,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Bell,
  Leaf,
  User,
  Lock,
  Unlock,
  Clock,
  Loader2
} from "lucide-react";
import { signOutAction, getCurrentUserProfile, UserProfile } from "@/app/actions/auth";
import { useAdminStore } from "@/stores/useAdminStore";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { toast } from "@/lib/toast";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  // Kích hoạt Realtime Sync cấp toàn bộ Admin Portal
  useRealtimeSync({ enableAdmin: true });

  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Cutoff state from Zustand
  const {
    cutoffStatus,
    isLoadingCutoff,
    isTogglingCutoff,
    selectedDate,
    fetchCutoffStatus,
    toggleCutoff,
  } = useAdminStore();

  const isLocked = cutoffStatus?.isLocked || false;

  useEffect(() => {
    fetchCutoffStatus(selectedDate);
  }, [selectedDate, fetchCutoffStatus]);

  const handleToggleCutoff = async () => {
    const nextState = !isLocked;
    const res = await toggleCutoff(selectedDate, nextState);
    if (res.success) {
      toast.success(
        nextState ? "Đã khóa sổ nhận đơn!" : "Đã mở lại nhận đơn!",
        res.message
      );
    } else {
      toast.error("Lỗi cập nhật khóa sổ", res.error);
    }
  };

  useEffect(() => {
    async function loadAdmin() {
      setIsLoadingProfile(true);
      try {
        const profile = await getCurrentUserProfile();
        if (profile) setAdminProfile(profile);
      } finally {
        setIsLoadingProfile(false);
      }
    }
    loadAdmin();
  }, []);

  const menuItems = [
    { name: "Tổng quan", href: "/admin", icon: LayoutDashboard },
    { name: "Thực đơn", href: "/admin/menu-builder", icon: UtensilsCrossed },
    { name: "Điều phối đơn", href: "/admin/order-dispatcher", icon: Receipt },
    { name: "Tài chính & Thu nợ", href: "/admin/financial-reporting", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-background-custom font-sans antialiased text-on-surface">

      {/* HEADER FOR MOBILE */}
      <header className="md:hidden w-full flex justify-between items-center px-4 py-4 bg-white/80 dark:bg-on-background/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8.5 h-8.5 rounded-lg bg-primary flex items-center justify-center text-white shadow-sm">
            <Leaf className="w-5 h-5 fill-white/10" />
          </div>
          <span className="font-bold text-primary tracking-tight text-base">Tiệm Ăn Smart</span>
        </div>

        <div className="flex items-center gap-2">
          <button className="p-2 text-primary hover:bg-surface-container-low rounded-full transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-error-custom rounded-full animate-ping" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-on-surface hover:bg-surface-container-low rounded-full transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE FULL-SCREEN NAVIGATION OVERLAY */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-white/95 backdrop-blur-md z-45 flex flex-col p-6 pt-24 md:hidden"
          >
            <div className="space-y-2 flex-grow">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3.5 px-5 py-4 rounded-xl transition-all font-semibold ${isActive
                        ? "bg-primary text-on-primary shadow-lg shadow-primary/10"
                        : "text-on-surface-variant hover:bg-surface-container-low"
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{item.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* CUTOFF CONTROL WIDGET (MOBILE) */}
            <div className="p-3.5 bg-surface-container-low rounded-2xl border border-outline-variant/20 space-y-2.5 my-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="text-[11px] font-bold text-on-surface uppercase tracking-wider truncate">
                    Khóa sổ nhận đơn
                  </span>
                </div>
                {isLoadingCutoff ? (
                  <span className="w-2 h-2 rounded-full bg-outline animate-ping shrink-0" />
                ) : isLocked ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 border border-amber-500/30 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    Đã khóa
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-800 border border-emerald-500/30 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Đang mở
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleToggleCutoff}
                disabled={isTogglingCutoff || isLoadingCutoff}
                className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${isLocked
                    ? "bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-600/30"
                    : "bg-amber-700 hover:bg-amber-800 text-white shadow-amber-700/20 active:scale-98"
                  }`}
              >
                {isTogglingCutoff ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isLocked ? (
                  <Unlock className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-white" />
                )}
                <span>{isLocked ? "Mở lại nhận đơn" : "Khóa sổ ngay"}</span>
              </button>
            </div>

            <div className="border-t border-outline-variant/30 pt-4 space-y-4">
              {isLoadingProfile ? (
                <div className="flex items-center gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-surface-container-high shrink-0" />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="h-3.5 w-24 bg-surface-container-high rounded" />
                    <div className="h-2.5 w-32 bg-surface-container-high rounded" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-outline-variant/30 shrink-0">
                    {adminProfile?.avatarUrl ? (
                      <img
                        alt="Admin Avatar"
                        src={adminProfile.avatarUrl}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary text-white text-xs font-black uppercase">
                        {adminProfile?.fullName ? adminProfile.fullName.trim().charAt(0) : <User className="w-4 h-4" />}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-on-surface">{adminProfile?.fullName || "Admin"}</p>
                    <p className="text-[10px] text-outline font-medium">{adminProfile?.email || "Quản trị viên"}</p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={async () => {
                  await signOutAction();
                  window.location.href = "/login";
                }}
                className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl border border-error-custom/35 text-error-custom font-semibold hover:bg-error-container/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4.5 h-4.5" />
                Đăng xuất
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SIDEBAR NAVIGATION (Desktop) */}
      <nav className="hidden md:flex flex-col h-screen w-64 fixed left-0 top-0 bg-surface-container-lowest border-r border-outline-variant/30 p-5 gap-2 z-40 transition-all">
        <div className="mb-8 mt-2 px-3 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md">
            <Leaf className="w-5.5 h-5.5 fill-white/10" />
          </div>
          <div>
            <h1 className="text-base font-bold text-primary tracking-tight leading-tight">Admin Portal</h1>
            <p className="text-[10px] font-semibold text-outline uppercase tracking-wider">Tiệm Ăn Smart</p>
          </div>
        </div>

        <div className="flex-grow space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                    ? "bg-primary text-on-primary font-bold shadow-md shadow-primary/10"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:translate-x-1"
                  }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-semibold">{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* CUTOFF CONTROL WIDGET (ABOVE USER INFO) */}
        <div className="p-3.5 bg-surface-container-low/80 hover:bg-surface-container-low rounded-2xl border border-outline-variant/20 transition-all space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="text-[11px] font-bold text-on-surface uppercase tracking-wider truncate">
                Khóa sổ nhận đơn
              </span>
            </div>

            {isLoadingCutoff ? (
              <span className="w-2 h-2 rounded-full bg-outline animate-ping shrink-0" />
            ) : isLocked ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-800 border border-amber-500/30 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Đã khóa
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-800 border border-emerald-500/30 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Đang mở
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleCutoff}
            disabled={isTogglingCutoff || isLoadingCutoff}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${isLocked
                ? "bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-600/30 hover:border-emerald-600/50"
                : "bg-amber-700 hover:bg-amber-800 text-white shadow-amber-700/20 active:scale-98"
              }`}
          >
            {isTogglingCutoff ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isLocked ? (
              <Unlock className="w-3.5 h-3.5 text-emerald-700" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-white" />
            )}
            <span>{isLocked ? "Mở lại nhận đơn" : "Khóa sổ ngay"}</span>
          </button>
        </div>

        <div className="mt-auto pt-4 border-t border-outline-variant/30 mb-4 space-y-4">
          {isLoadingProfile ? (
            <div className="flex items-center gap-3 px-2 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-surface-container-high shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="h-3.5 w-24 bg-surface-container-high rounded" />
                <div className="h-2.5 w-32 bg-surface-container-high rounded" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-outline-variant/30 shrink-0">
                {adminProfile?.avatarUrl ? (
                  <img
                    alt="Admin Avatar"
                    src={adminProfile.avatarUrl}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary text-white text-xs font-black uppercase">
                    {adminProfile?.fullName ? adminProfile.fullName.trim().charAt(0) : <User className="w-4 h-4" />}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface truncate leading-tight">
                  {adminProfile?.fullName || "Admin"}
                </p>
                <p className="text-[10px] text-outline font-medium truncate">
                  {adminProfile?.email || "Quản trị viên"}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={async () => {
              await signOutAction();
              window.location.href = "/login";
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-error-custom/30 text-error-custom font-semibold hover:bg-error-container/10 transition-colors text-xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </nav>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 py-2 pb-safe bg-white dark:bg-on-background border-t border-outline-variant/35 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-40 md:hidden rounded-t-2xl">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3.5 rounded-xl transition-all duration-200 ${isActive
                  ? "bg-primary-container/15 text-primary scale-105 font-bold"
                  : "text-on-surface-variant"
                }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-1 font-semibold">{item.name.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>

      {/* MAIN CONTAINER */}
      <div className="md:ml-64 min-h-screen">
        {children}
      </div>

    </div>
  );
}
