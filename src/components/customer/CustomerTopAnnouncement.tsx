"use client";

import React, { useState } from "react";
import { Clock, AlertTriangle, Sparkles, X } from "lucide-react";

interface CustomerTopAnnouncementProps {
  timeRemaining: string;
  isLocked: boolean;
}

export const CustomerTopAnnouncement: React.FC<CustomerTopAnnouncementProps> = ({
  timeRemaining,
  isLocked,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  return (
    <div
      className={`w-full py-2 px-3 sm:px-4 text-xs transition-colors relative z-30 flex items-center justify-between shadow-xs ${
        isLocked
          ? "bg-amber-900 text-amber-100 border-b border-amber-800/40"
          : "bg-gradient-to-r from-[#B5292F] via-[#9E1B21] to-[#D97706] text-white"
      }`}
    >
      <div className="max-w-7xl mx-auto w-full flex items-center justify-center gap-2 sm:gap-4 text-center px-6">
        {isLocked ? (
          <>
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
            <span className="font-semibold text-[11px] sm:text-xs">
              Đã hết hạn đặt cơm trưa hôm nay (10:00 AM). Đơn đặt sau giờ này sẽ được phục vụ vào ngày mai.
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 font-bold tracking-wide uppercase text-[10px] sm:text-[11px] bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-xs">
              <Sparkles className="w-3 h-3 text-amber-200" /> Giờ chốt cơm trưa
            </span>
            <div className="flex items-center gap-1.5 font-medium text-[11px] sm:text-xs">
              <Clock className="w-3.5 h-3.5 text-amber-200 shrink-0" />
              <span>Thời gian còn lại:</span>
              <span className="font-mono font-black text-amber-200 tracking-wider bg-black/20 px-2 py-0.5 rounded text-[12px]">
                {timeRemaining || "--:--:--"}
              </span>
            </div>
          </>
        )}
      </div>

      <button
        onClick={() => setIsDismissed(true)}
        className="text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        aria-label="Đóng thông báo"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
