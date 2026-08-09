"use client";

import { ShieldAlert, PhoneCall, MessageCircle, LogOut } from "lucide-react";
import { signOutAction } from "@/app/actions/auth";

export default function BlockedPage() {
  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans antialiased">
      <div className="w-full max-w-md bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-3xl border border-surface-container text-center flex flex-col items-center">
        {/* Warning Icon Badge */}
        <div className="w-16 h-16 rounded-2xl bg-error-custom/10 border border-error-custom/20 flex items-center justify-center text-error-custom mb-5 shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-on-surface mb-2 tracking-tight">
          Tài khoản bị tạm khóa
        </h1>

        <p className="text-xs text-on-surface-variant leading-relaxed max-w-sm mb-6">
          Tài khoản của bạn tạm thời chưa thể đặt đơn mới do công nợ đã vượt quá hạn mức quy định hoặc đang trong quá trình đối soát cuối tháng.
        </p>

        <div className="w-full bg-surface-container-low p-4 rounded-2xl border border-surface-container/60 mb-6 text-left space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant">Lý do khóa:</span>
            <span className="font-semibold text-error-custom">Cảnh báo hạn mức nợ</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-on-surface-variant">Giải pháp:</span>
            <span className="font-semibold text-on-surface">Thanh toán công nợ hoặc liên hệ Admin</span>
          </div>
        </div>

        {/* Quick Contact Actions */}
        <div className="w-full grid grid-cols-2 gap-3 mb-4">
          <a
            href="tel:0901234567"
            className="py-2.5 px-3 bg-primary text-on-primary font-semibold text-xs rounded-xl flex items-center justify-center gap-2 hover:brightness-105 transition-all shadow-sm"
          >
            <PhoneCall className="w-4 h-4" />
            Gọi Hotline
          </a>

          <a
            href="https://zalo.me/0901234567"
            target="_blank"
            rel="noopener noreferrer"
            className="py-2.5 px-3 bg-surface-container-high text-on-surface font-semibold text-xs rounded-xl border border-outline-variant/30 flex items-center justify-center gap-2 hover:bg-surface-container transition-all"
          >
            <MessageCircle className="w-4 h-4 text-primary" />
            Chat Zalo
          </a>
        </div>

        {/* Sign Out Button */}
        <form action={signOutAction} className="w-full">
          <button
            type="submit"
            className="w-full py-2 text-xs text-outline hover:text-error-custom flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Đăng xuất tài khoản
          </button>
        </form>
      </div>
    </main>
  );
}
