"use client";

import React from "react";
import { Clock, AlertTriangle, ChefHat } from "lucide-react";
import { AIRecommendationBanner } from "@/components/customer/AIRecommendationBanner";
import { PersonalizedDishRecommendationDto } from "@/app/actions/ai";
import { CustomerDishItem } from "@/app/(customer)/customer/page";

interface CustomerHeroBannerProps {
  timeRemaining: string;
  isLocked: boolean;
  totalDishesCount: number;
  recommendations: PersonalizedDishRecommendationDto[];
  isLoadingRecommendations: boolean;
  onAddToCart: (dish: CustomerDishItem, event?: React.MouseEvent) => void;
}

export const CustomerHeroBanner: React.FC<CustomerHeroBannerProps> = ({
  timeRemaining,
  isLocked,
  totalDishesCount,
  recommendations,
  isLoadingRecommendations,
  onAddToCart,
}) => {
  return (
    <div className="space-y-4 mb-6">
      {/* 10:00 AM Cutoff Ticker & Status Card */}
      <div className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 transition-all duration-300 border shadow-xs ${
        isLocked
          ? "bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white border-rose-800/40"
          : "bg-gradient-to-r from-emerald-800 via-teal-800 to-cyan-900 text-white border-emerald-700/40"
      }`}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 backdrop-blur-xs text-white/90 border border-white/15">
              <Clock className="w-3.5 h-3.5" />
              <span>Hạn chót đặt cơm: 10:00 AM</span>
            </div>
            
            <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              {isLocked ? (
                <>
                  <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-rose-400 shrink-0" />
                  <span>Hệ thống đã khóa sổ đặt cơm hôm nay</span>
                </>
              ) : (
                <>
                  <ChefHat className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300 shrink-0" />
                  <span>Thực đơn văn phòng tươi ngon hôm nay</span>
                </>
              )}
            </h2>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              {isLocked
                ? "Bếp đã bắt đầu nấu theo các đơn chốt lúc 10:00 AM. Bạn vẫn có thể đặt trước thực đơn các ngày tiếp theo ở tab Đặt trước tuần."
                : `Còn lại ${timeRemaining || "đang tính..."} để đặt và đổi món cho bữa trưa. Chọn món yêu thích ngay nhé!`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 text-center border border-white/15 min-w-[90px] sm:min-w-[100px]">
              <div className="text-[11px] font-medium text-white/70">Món hôm nay</div>
              <div className="text-base sm:text-lg font-extrabold text-white">{totalDishesCount} món</div>
            </div>
            
            <div className={`px-3 sm:px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-bold border ${
              isLocked
                ? "bg-rose-500/20 border-rose-400/30 text-rose-200"
                : "bg-emerald-400/20 border-emerald-300/30 text-emerald-100"
            }`}>
              <span className={`w-2 h-2 rounded-full ${isLocked ? "bg-rose-400" : "bg-emerald-400 animate-ping"}`} />
              <span>{isLocked ? "Đã khóa sổ" : "Đang nhận đơn"}</span>
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* AI Recommendation Banner */}
      {recommendations.length > 0 && (
        <AIRecommendationBanner
          recommendations={recommendations}
          isLoading={isLoadingRecommendations}
          onAddToCart={onAddToCart}
          isLocked={isLocked}
        />
      )}
    </div>
  );
};
