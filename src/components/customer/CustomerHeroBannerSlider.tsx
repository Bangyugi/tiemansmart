"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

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
    title: "Thực Đơn Cơm Trưa Tiệm Ăn Smart Hôm Nay",
    subtitle: "Suất ăn dinh dưỡng, nguyên liệu tươi sạch chuẩn vị nhà làm",
    tag: "ĐẶC SẢN HÔM NAY",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=75",
    linkAction: "all",
  },
  {
    id: "banner-2",
    title: "Combo Cơm Doanh Nghiệp Tiết Kiệm",
    subtitle: "Suất ăn đầy đủ đạm, rau xanh & canh tươi bổ dưỡng cho cả tuần làm việc",
    tag: "COMBO TIẾT KIỆM",
    imageUrl: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=75",
    linkAction: "all",
  },
  {
    id: "banner-3",
    title: "Thực Đơn Healthy & Eat Clean Văn Phòng",
    subtitle: "Món ăn thanh đạm, cân bằng năng lượng và tính sẵn Calo từng món",
    tag: "EAT CLEAN & HEALTHY",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=75",
    linkAction: "all",
  },
];

export function CustomerHeroBannerSlider({
  banners = DEFAULT_BANNERS,
  onBannerClick,
}: CustomerHeroBannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  useEffect(() => {
    if (isHovered || banners.length <= 1) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isHovered, nextSlide, banners.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <div 
      className="relative mb-6 sm:mb-8 group select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Blur Reflection Glow */}
      <div 
        className="absolute inset-0 bg-primary/15 rounded-3xl blur-2xl transform scale-95 transition-all duration-700 pointer-events-none"
      />

      {/* Main Banner Slider Container */}
      <div className="relative overflow-hidden rounded-3xl bg-stone-950 border border-stone-800/80 shadow-2xl h-[230px] sm:h-[290px] md:h-[330px]">
        {/* Horizontal Sliding Track */}
        <div
          className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-transform"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner, index) => (
            <div
              key={banner.id || index}
              onClick={() => onBannerClick && onBannerClick(banner)}
              className="w-full h-full shrink-0 relative cursor-pointer overflow-hidden"
            >
              {/* Background Image */}
              <img
                src={banner.imageUrl}
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover opacity-65 transition-transform duration-700 group-hover:scale-105"
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
              />

              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />

              {/* Banner Content - Structured Fixed Slots Layout */}
              <div className="relative z-10 h-full w-full p-6 sm:p-8 md:p-10 flex flex-col justify-between max-w-xl sm:max-w-2xl">
                {/* Top & Middle Information Container with Fixed Slot Heights */}
                <div className="space-y-2 sm:space-y-3">
                  {/* 1. Tag Badge Slot (Fixed Height) */}
                  <div className="h-6 sm:h-7 flex items-center">
                    {banner.tag && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-md">
                        {banner.tag}
                      </span>
                    )}
                  </div>

                  {/* 2. Title Slot (Fixed 2-Line Height) */}
                  <div className="h-14 sm:h-18 md:h-20 flex items-center">
                    <h2 className="text-xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight sm:leading-snug drop-shadow-md line-clamp-2">
                      {banner.title}
                    </h2>
                  </div>

                  {/* 3. Subtitle Slot (Fixed 2-Line Height) */}
                  <div className="h-8 sm:h-10 flex items-start">
                    {banner.subtitle && (
                      <p className="text-stone-300 text-xs sm:text-sm font-medium line-clamp-2 leading-relaxed drop-shadow">
                        {banner.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* 4. Action Button (Pinned at Fixed Bottom Position) */}
                <div className="pt-2">
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-primary hover:brightness-110 text-white text-xs sm:text-sm font-bold shadow-lg shadow-primary/30 transition-all hover:scale-105 active:scale-95"
                  >
                    <span>Xem thực đơn ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Prev / Next Nav Buttons */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            prevSlide();
          }}
          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 border border-white/10 z-20 cursor-pointer"
          title="Slide trước"
          aria-label="Xem banner trước đó"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            nextSlide();
          }}
          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 border border-white/10 z-20 cursor-pointer"
          title="Slide tiếp"
          aria-label="Xem banner tiếp theo"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicators / Dots */}
        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-8 flex items-center gap-1.5 z-20">
          {banners.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                currentIndex === idx
                  ? "w-7 bg-primary"
                  : "w-2 bg-white/40 hover:bg-white/70"
              }`}
              title={`Tới slide ${idx + 1}`}
              aria-label={`Chuyển tới slide số ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
