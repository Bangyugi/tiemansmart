"use client";

import Link from "next/link";
import { ShieldX, ArrowLeft, LogIn, LogOut, Home, Lock } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans antialiased selection:bg-primary-fixed">
      <div className="w-full max-w-md bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-3xl border border-surface-container text-center flex flex-col items-center relative overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-error-custom/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-primary/5 rounded-full blur-2xl pointer-events-none" />

        {/* 403 Badge Icon */}
        <div className="relative mb-5">
          <div className="w-20 h-20 rounded-3xl bg-error-custom/10 border border-error-custom/20 flex items-center justify-center text-error-custom shadow-lg shadow-error-custom/10">
            <ShieldX className="w-10 h-10" />
          </div>
          <span className="absolute -bottom-1 -right-1 bg-surface-container-lowest p-1 rounded-full border border-surface-container">
            <div className="w-5 h-5 rounded-full bg-error-custom text-white text-[10px] font-bold flex items-center justify-center">
              403
            </div>
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-on-surface mb-2 tracking-tight">
          Không có quyền truy cập
        </h1>

        <p className="text-xs text-on-surface-variant leading-relaxed max-w-xs mb-6">
          Khu vực này chỉ dành riêng cho **Quản trị viên (Admin)** của Tiệm Ăn Smart. Tài khoản của bạn không có đủ thẩm quyền để truy cập trang này.
        </p>

        {/* Error Details Card */}
        <div className="w-full bg-surface-container-low p-3.5 rounded-2xl border border-surface-container/60 mb-6 text-left space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-outline-variant" />
              Mã lỗi:
            </span>
            <span className="font-mono font-bold text-error-custom">403_FORBIDDEN</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant">Phân quyền yêu cầu:</span>
            <span className="font-semibold text-on-surface bg-surface-container-high px-2 py-0.5 rounded-md text-[11px]">
              ADMIN
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-2.5">
          <Link
            href="/customer"
            className="w-full py-2.5 px-4 bg-primary text-on-primary font-semibold text-xs rounded-xl flex items-center justify-center gap-2 bento-shadow hover:brightness-105 active:scale-[0.98] transition-all"
          >
            <Home className="w-4 h-4" />
            Về Trang Khách Hàng (Customer Portal)
          </Link>

          <button
            type="button"
            onClick={async () => {
              await signOutAction();
              window.location.href = "/login";
            }}
            className="w-full py-2.5 px-4 bg-surface-container-high text-on-surface font-semibold text-xs rounded-xl border border-outline-variant/30 flex items-center justify-center gap-2 hover:bg-surface-container transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-primary" />
            Đăng nhập tài khoản Admin khác
          </button>

          <form action={signOutAction} className="w-full pt-1">
            <button
              type="submit"
              className="w-full py-2 text-xs text-outline hover:text-error-custom flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Đăng xuất tài khoản
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
