"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, X } from "lucide-react";

interface TopNotificationBarProps {
  message?: string;
}

export function TopNotificationBar({ 
  message = "Do lượng đơn hàng tăng cao, Tiệm Ăn Smart nhận đặt cơm trưa trước 10:00 AM để bếp chuẩn bị chu đáo nhất. Cảm ơn quý khách!" 
}: TopNotificationBarProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem("tieman_noti_dismissed");
    if (isDismissed === "true") {
      setIsVisible(false);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem("tieman_noti_dismissed", "true");
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-[#B5292F] text-white text-xs md:text-sm font-medium px-4 py-2 relative z-50 flex items-center justify-between shadow-inner"
        >
          <div className="flex-1 flex items-center justify-center gap-2 text-center overflow-hidden">
            <Bell className="w-4 h-4 text-amber-300 shrink-0 animate-bounce" />
            <span className="truncate md:whitespace-normal font-normal text-white/95">
              {message}
            </span>
          </div>
          <button
            onClick={handleDismiss}
            aria-label="Đóng thông báo"
            className="p-1 hover:bg-white/20 rounded-full transition-colors ml-2 cursor-pointer"
          >
            <X className="w-4 h-4 text-white/80 hover:text-white" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
