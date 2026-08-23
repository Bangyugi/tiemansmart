"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from "lucide-react";

export interface HeroBannerItem {
  id: string;
  imageUrl: string;
  title: string;
  subtitle?: string;
  tag?: string;
  linkAction?: string;
}

interface CustomerHeroBannerSliderProps {
  banners?: HeroBannerItem[];
  onBannerClick?: (banner: HeroBannerItem) => void;
}

const DEFAULT_BANNERS: HeroBannerItem[] = [
  {
    id: "banner-1",
    title: "Thực Đơn Cơm Trưa Bếp Hoa Hôm Nay",
    subtitle: "Sườn nướng mật ong, cá kho tộ, canh chua cá lăng chuẩn vị quê nhà",
    tag: "🔥 ĐẶC SẢN BẾP HOA",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80",
    linkAction: "mon-viet",
  },
  {
    id: "banner-2",
    title: "Combo Cơm Doanh Nghiệp Tiết Kiệm",
    subtitle: "Suất ăn đầy đủ đạm, rau xanh & canh tươi bổ dưỡng cho cả tuần làm việc",
    tag: "🍱 COMBO TIẾT KIỆM",
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    linkAction: "combo",
  },
  {
    id: "banner-3",
    title: "Thực Đơn Healthy & Eat Clean Văn Phòng",
    subtitle: "Salad ức gà sốt mè rang, cá hồi nướng bơ tỏi - Tính sẵn Calo từng món",
    tag: "🥑 EAT CLEAN & HEALTHY",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=80",
    linkAction: "healthy",
  },
];

export function CustomerHeroBannerSlider({
  banners = DEFAULT_BANNERS,
  onBannerClick,
}: CustomerHeroBannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isHovered, nextSlide]);

  const currentBanner = banners[currentIndex];

  return (
    <div 
      className="relative mb-6 sm:mb-8 group select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Blur Reflection */}
      <div 
        className="absolute inset-0 bg-cover bg-center rounded-3xl blur-2xl opacity-35 transform scale-95 transition-all duration-700 pointer-events-none"
        style={{ backgroundImage: `url(${currentBanner.imageUrl})` }}
      />

      {/* Main Banner Slide Container */}
      <div 
        onClick={() => onBannerClick && onBannerClick(currentBanner)}
        className="relative overflow-hidden rounded-3xl bg-stone-900 border border-stone-800/80 shadow-2xl h-[220px] sm:h-[300px] md:h-[360px] cursor-pointer flex items-center"
      >
        {/* Background Image */}
        <img
          src={currentBanner.imageUrl}
          alt={currentBanner.title}
          className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />

        {/* Banner Content */}
        <div className="relative z-10 p-6 sm:p-10 md:p-14 max-w-xl space-y-2 sm:space-y-3">
          {currentBanner.tag && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B5292F] text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-md">
              <Sparkles className="w-3 h-3 text-amber-300" />
              {currentBanner.tag}
            </span>
          )}

          <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight drop-shadow-md">
            {currentBanner.title}
          </h1>

          {currentBanner.subtitle && (
            <p className="text-xs sm:text-sm md:text-base text-stone-300 font-medium line-clamp-2 leading-relaxed max-w-md">
              {currentBanner.subtitle}
            </p>
          )}

          <div className="pt-2">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-stone-900 font-extrabold text-xs sm:text-sm hover:bg-[#B5292F] hover:text-white transition-all shadow-lg group-hover:translate-x-1 duration-200">
              <span>Xem thực đơn ngay</span>
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>

        {/* Prev / Next Controls */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            prevSlide();
          }}
          className="absolute left-3 sm:left-4 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 border border-white/20 hover:scale-110"
          title="Slide trước"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            nextSlide();
          }}
          className="absolute right-3 sm:right-4 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 border border-white/20 hover:scale-110"
          title="Slide kế tiếp"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-4 right-6 sm:right-8 z-20 flex items-center gap-1.5">
          {banners.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === currentIndex ? "w-6 bg-[#B5292F]" : "w-2 bg-white/40 hover:bg-white/70"
              }`}
              title={`Slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
}
