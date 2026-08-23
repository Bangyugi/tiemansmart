"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";

export interface HeroBannerItem {
  id: string;
  title: string;
  subtitle: string;
  highlightText: string;
  imageUrl: string;
  linkAction?: string;
  bgGradient: string;
}

const DEFAULT_BANNERS: HeroBannerItem[] = [
  {
    id: "banner-1",
    title: "Cơm Trưa Doanh Nghiệp Chuẩn Bếp Hoa",
    subtitle: "Thực đơn đổi mới mỗi ngày • Dinh dưỡng cân bằng • Đặt trước tiện lợi",
    highlightText: "ƯU ĐÃI THÁNG 8",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
    linkAction: "combo",
    bgGradient: "from-[#B5292F]/90 via-[#8C1D22]/80 to-transparent",
  },
  {
    id: "banner-2",
    title: "Set Ăn Healthy & Eat Clean Dáng Chuẩn",
    subtitle: "Tính toán calo chuẩn xác • Nguyên liệu tươi sạch hữu cơ",
    highlightText: "HOT TREND",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    linkAction: "healthy",
    bgGradient: "from-emerald-900/90 via-teal-900/80 to-transparent",
  },
  {
    id: "banner-3",
    title: "Món Việt Truyền Thống Đậm Đà Bản Sắc",
    subtitle: "Hương vị nhà làm ấm cúng cho bữa trưa văn phòng trọn vẹn",
    highlightText: "BEST SELLER",
    imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80",
    linkAction: "mon-viet",
    bgGradient: "from-amber-950/90 via-stone-900/80 to-transparent",
  },
];

interface CustomerHeroBannerSliderProps {
  banners?: HeroBannerItem[];
  onBannerClick?: (banner: HeroBannerItem) => void;
}

export const CustomerHeroBannerSlider: React.FC<CustomerHeroBannerSliderProps> = ({
  banners = DEFAULT_BANNERS,
  onBannerClick,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const currentBanner = banners[currentIndex];

  return (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-lg border border-stone-200/80 bg-stone-900 my-4 sm:my-6 group">
      
      {/* Background image & gradient overlay */}
      <div className="relative h-48 sm:h-72 md:h-80 w-full overflow-hidden">
        <img
          src={currentBanner.imageUrl}
          alt={currentBanner.title}
          className="w-full h-full object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
        />
        <div className={`absolute inset-0 bg-gradient-to-r ${currentBanner.bgGradient}`} />
      </div>

      {/* Banner Content */}
      <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12 md:px-16 text-white max-w-2xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-300 w-fit mb-2 sm:mb-3">
          <Sparkles className="w-3 h-3" />
          <span>{currentBanner.highlightText}</span>
        </div>

        <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold font-serif tracking-tight leading-tight mb-1 sm:mb-2">
          {currentBanner.title}
        </h2>

        <p className="text-xs sm:text-sm text-stone-200 leading-relaxed line-clamp-2 mb-3 sm:mb-5">
          {currentBanner.subtitle}
        </p>

        {currentBanner.linkAction && (
          <button
            onClick={() => onBannerClick && onBannerClick(currentBanner)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-stone-900 hover:bg-amber-300 transition-colors text-xs font-bold w-fit shadow-md cursor-pointer"
          >
            <span>Khám phá ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Left/Right Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/30 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Indicator dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              currentIndex === i ? "w-6 bg-amber-400" : "w-1.5 bg-white/50 hover:bg-white/80"
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>

    </div>
  );
};
