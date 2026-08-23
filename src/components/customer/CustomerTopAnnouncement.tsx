"use client";

import { useState, useEffect } from "react";
import { Clock, X, AlertCircle } from "lucide-react";

interface CustomerTopAnnouncementProps {
  timeRemaining?: string;
  isLocked?: boolean;
  announcementText?: string;
}

export function CustomerTopAnnouncement({
  timeRemaining = "00:00:00",
  isLocked = false,
  announcementText = "Do lượng đơn hàng trưa tăng cao, Tiệm Ăn Smart nhận đặt cơm và chỉnh sửa đơn trước 10:00 sáng mỗi ngày. Chúc quý khách bữa trưa ngon miệng!"
}: CustomerTopAnnouncementProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem("tiemansmart_top_noti_dismissed");
    if (isDismissed === "true") {
      setIsVisible(false);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("tiemansmart_top_noti_dismissed", "true");
  };

  if (!isVisible) return null;

  return (
    <div className={`relative px-4 py-2 text-xs transition-colors ${
      isLocked 
        ? "bg-stone-800 text-amber-300" 
        : "bg-[#B5292F] text-white"
    }`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-center sm:text-left">
        <div className="flex-1 flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold bg-white/20 px-2 py-0.5 rounded-full text-[11px] shrink-0">
            {isLocked ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                <span>Đã hết giờ nhận đơn</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 text-white animate-pulse" />
                <span>Thời gian còn: <strong className="font-mono">{timeRemaining}</strong></span>
              </>
            )}
          </span>
          <span className="truncate max-w-xl text-white/90">
            {isLocked 
              ? "Hệ thống đã chốt sổ bếp cho ca trưa hôm nay. Bạn vẫn có thể lên kế hoạch cho các ngày tiếp theo!"
              : announcementText}
          </span>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="shrink-0 p-1 text-white/80 hover:text-white hover:bg-white/15 rounded transition-colors"
          title="Đóng thông báo"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
