"use client";

import { useState, useEffect } from "react";
import { Clock, AlertTriangle, Sparkles, X, Megaphone, Phone } from "lucide-react";

interface CustomerTopAnnouncementProps {
  timeRemaining?: string;
  isLocked: boolean;
  lockMessage?: string;
  hotline?: string;
}

export function CustomerTopAnnouncement({
  timeRemaining,
  isLocked,
  lockMessage,
  hotline = "088.815.1618",
}: CustomerTopAnnouncementProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("announcement_dismissed");
    if (dismissed === "true") {
      setIsDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem("announcement_dismissed", "true");
  };

  if (isDismissed) return null;

  return (
    <div
      className={`relative py-1.5 px-3 sm:px-4 text-xs font-medium transition-colors shadow-xs ${
        isLocked
          ? "bg-stone-900 text-amber-300 border-b border-amber-500/30"
          : "bg-primary text-white border-b border-primary-container"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Left / Center Content */}
        <div className="flex-1 flex items-center justify-center sm:justify-start gap-2 sm:gap-3 flex-wrap">
          <span className="flex items-center gap-1 bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white">
            {isLocked ? (
              <>
                <AlertTriangle className="w-3 h-3 text-amber-300" />
                Đã khóa sổ
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3 text-amber-300" />
                Giờ đặt cơm
              </>
            )}
          </span>

          {isLocked ? (
            <span className="text-stone-200 text-xs leading-snug">
              <strong className="text-amber-300 font-bold">Khóa sổ 10:00 AM</strong> - {lockMessage || "Hệ thống đã đóng đặt cơm trưa hôm nay. Quý khách vui lòng chọn món cho các ngày tiếp theo trong mục Kế hoạch tuần!"}
            </span>
          ) : (
            <span className="text-emerald-50 text-xs leading-snug">
              Giờ chốt nhận đơn trưa hôm nay: <strong className="text-white font-black">10:00 AM</strong>.
            </span>
          )}

          {!isLocked && timeRemaining && (
            <div className="inline-flex items-center gap-1.5 bg-black/25 backdrop-blur-md px-2.5 py-0.5 rounded-md border border-white/15 text-amber-300 font-mono font-bold text-xs tracking-wider shadow-inner">
              <Clock className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              <span>Còn lại: {timeRemaining}</span>
            </div>
          )}

          {/* Quick Hotline */}
          <a
            href={`tel:${hotline.replace(/\./g, "")}`}
            className="hidden md:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-100 hover:text-white transition-colors ml-auto sm:ml-2"
          >
            <Phone className="w-3 h-3 text-amber-300" />
            <span>Hotline: {hotline}</span>
          </a>
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-md hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer shrink-0"
          title="Đóng thông báo"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
