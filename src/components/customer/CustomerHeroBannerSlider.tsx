"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Flame, ArrowRight } from "lucide-react";

export interface HeroBannerItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  imageUrl: string;
  badgeColor?: string;
  linkAction?: string;
}

interface CustomerHeroBannerSliderProps {
  banners?: HeroBannerItem[];
  onBannerClick?: (banner: HeroBannerItem) => void;
}

const DEFAULT_BANNERS: HeroBannerItem[] = [
  {
    id: "b1",
    title: "Cơm Trưa Doanh Nghiệp Chuẩn Vị Mẹ Nấu",
    subtitle: "Thực đơn đổi mới mỗi ngày - Nguyên liệu tươi ngon từ nông trại sạch - Giao đúng giờ 11:30",
    tag: "COMBO TIẾT KIỆM",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1400&q=80",
    badgeColor: "bg-[#B5292F]",
    linkAction: "combo"
  },
  {
    id: "b2",
    title: "Thực Đơn Eat Clean & Healthy Dáng Xinh",
    subtitle: "Cân bằng calo, giàu đạm và chất xơ. Trợ lý AI gợi ý khẩu phần chuẩn chỉ theo mục tiêu cá nhân",
    tag: "AI SUGGESTED",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1400&q=80",
    badgeColor: "bg-[#629050]",
    linkAction: "healthy"
  },
  {
    id: "b3",
    title: "Món Việt Đặc Sản & Tráng Miệng Tươi Mát",
    subtitle: "Chè bưởi nước dừa, Nước cốt dâu tằm, Bánh cốm Hà Nội và các món ngon 3 miền",
    tag: "ĐẶC SẢN MÙA THU",
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80",
    badgeColor: "bg-amber-600",
    linkAction: "do-uong"
  }
];

export function CustomerHeroBannerSlider({
  banners = DEFAULT_BANNERS,
  onBannerClick
}: CustomerHeroBannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  useEffect(() => {
    if (!isPaused && banners.length > 1) {
      timerRef.current = setInterval(nextSlide, 5000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, banners.length]);

  const currentBanner = banners[currentIndex];

  return (
    <div 
      className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-stone-900 shadow-xl my-4 sm:my-6"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* BACKGROUND BLUR REFLECTION (Bếp Hoa Signature) */}
      <div 
        className="absolute inset-0 scale-110 blur-2xl opacity-40 transition-all duration-700 bg-cover bg-center"
        style={{ backgroundImage: `url(${currentBanner.imageUrl})` }}
      />
      
      {/* MAIN BANNER CONTAINER */}
      <div className="relative min-h-[220px] sm:min-h-[320px] lg:min-h-[360px] flex items-center justify-between p-6 sm:p-10 lg:p-12 z-10">
        
        {/* Left: Text & CTA */}
        <div className="max-w-xl text-white space-y-2 sm:space-y-4">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-black tracking-wider uppercase text-white shadow-sm ${currentBanner.badgeColor || "bg-[#B5292F]"}`}>
              {currentBanner.tag}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Tiệm Ăn Smart
            </span>
          </div>

          <h2 className="text-xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight drop-shadow-md">
            {currentBanner.title}
          </h2>

          <p className="text-xs sm:text-sm text-stone-200 leading-relaxed max-w-md line-clamp-2 sm:line-clamp-3 drop-shadow">
            {currentBanner.subtitle}
          </p>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onBannerClick?.(currentBanner)}
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl bg-white text-stone-900 hover:bg-[#B5292F] hover:text-white font-extrabold text-xs sm:text-sm transition-all shadow-lg hover:shadow-xl hover:scale-105 group"
            >
              <span>Khám phá ngay</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right: Featured Visual Badge (Desktop) */}
        <div className="hidden md:flex flex-col items-center justify-center p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-2xl text-center max-w-[200px]">
          <div className="w-12 h-12 rounded-full bg-[#B5292F] flex items-center justify-center text-white font-black text-xl mb-2 shadow-inner">
            <Flame className="w-6 h-6 animate-bounce" />
          </div>
          <span className="font-extrabold text-sm text-white">Chốt Đơn Ca Trưa</span>
          <span className="text-[11px] text-amber-200 mt-1">Trước 10:00 AM mỗi ngày</span>
        </div>

      </div>

      {/* NAVIGATION CONTROLS */}
      <button
        type="button"
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all z-20 backdrop-blur-sm"
        title="Slide trước"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-all z-20 backdrop-blur-sm"
        title="Slide tiếp"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* PAGINATION DOTS */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 bg-black/30 backdrop-blur-md px-3 py-1.5 rounded-full">
        {banners.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            className={`transition-all rounded-full ${
              currentIndex === idx 
                ? "w-6 h-2 bg-[#B5292F]" 
                : "w-2 h-2 bg-white/50 hover:bg-white"
            }`}
            title={`Slide ${idx + 1}`}
          />
        ))}
      </div>

    </div>
  );
}
