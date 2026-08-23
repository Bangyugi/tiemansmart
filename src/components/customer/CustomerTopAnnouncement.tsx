"use client";

import { useState, useEffect } from "react";
import { Clock, AlertTriangle, Sparkles, X, Megaphone } from "lucide-react";

interface CustomerTopAnnouncementProps {
  timeRemaining?: string;
  isLocked: boolean;
  lockMessage?: string;
}

export function CustomerTopAnnouncement({
  timeRemaining,
  isLocked,
  lockMessage,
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
      className={`relative py-2 px-4 text-xs sm:text-sm font-medium transition-colors shadow-sm ${
        isLocked
          ? "bg-amber-950/90 text-amber-200 border-b border-amber-800/60"
          : "bg-[#8E1B20] text-amber-100 border-b border-red-900/50"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left / Center Content */}
        <div className="flex-1 flex items-center justify-center sm:justify-start gap-2 sm:gap-3 flex-wrap">
          <span className="flex items-center gap-1 bg-white/15 backdrop-blur-sm px-2 py-0.5 rounded-full text-[11px] font-bold text-white uppercase tracking-wider">
            {isLocked ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                Khóa sổ
              </>
            ) : (
              <>
                <Megaphone className="w-3.5 h-3.5 text-amber-300" />
                Thông báo
              </>
            )}
          </span>

          {isLocked ? (
            <span className="text-stone-200 text-xs sm:text-sm">
              <strong className="text-amber-300 font-bold">Đã khóa sổ</strong> - {lockMessage || "Hệ thống đã khóa sổ nhận đơn giao trưa hôm nay. Quý khách vui lòng chọn món cho các ngày tiếp theo trong mục Kế hoạch tuần!"}
            </span>
          ) : (
            <span className="text-amber-50 text-xs sm:text-sm">
              Giờ chốt nhận đơn trưa: <strong className="text-white font-bold">10:00 AM</strong>. Đặt sớm để nhà bếp phục vụ chu đáo nhất!
            </span>
          )}

          {!isLocked && timeRemaining && (
            <div className="inline-flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-white/20 text-amber-300 font-mono font-bold text-xs tracking-wider shadow-inner">
              <Clock className="w-3.5 h-3.5 animate-pulse text-amber-400" />
              <span>Còn lại: {timeRemaining}</span>
            </div>
          )}
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-md hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
          title="Đóng thông báo"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
