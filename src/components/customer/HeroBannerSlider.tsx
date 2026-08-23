"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

export interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText?: string;
}

export const DEFAULT_BANNERS: BannerItem[] = [
  {
    id: "1",
    title: "Thực Đơn Cơm Trưa Đậm Đà Chuẩn Vị Mẹ Nấu",
    subtitle: "Chế biến tươi nóng mỗi ngày từ nguyên liệu sạch, giao tận bàn văn phòng đúng 11h30.",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&auto=format&fit=crop&q=80",
    ctaText: "Đặt món ngay"
  },
  {
    id: "2",
    title: "Combo Ăn Trưa Healthy & Dinh Dưỡng Cân Bằng",
    subtitle: "Tính toán calo chuẩn xác theo mục tiêu thể trạng của bạn với trợ lý AI thông minh.",
    imageUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1200&auto=format&fit=crop&q=80",
    ctaText: "Khám phá thực đơn"
  },
  {
    id: "3",
    title: "Ưu Đãi Đặt Cơm Tuần – Tiết Kiệm Tới 20%",
    subtitle: "Lên lịch thực đơn cả tuần cho phòng ban chỉ trong 1 phút, không lo trễ giờ ăn.",
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80",
    ctaText: "Đặt trước tuần này"
  }
];

export function HeroBannerSlider({ banners = DEFAULT_BANNERS }: { banners?: BannerItem[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const current = banners[currentIndex];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-stone-900 my-6 shadow-xl border border-stone-800">
      
      {/* Background Blur Effect */}
      <div 
        className="absolute inset-0 bg-cover bg-center blur-2xl opacity-40 scale-110 transition-all duration-1000"
        style={{ backgroundImage: `url(${current.imageUrl})` }}
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-6 md:p-10 min-h-[260px] md:min-h-[320px]">
        
        {/* Banner Content */}
        <div className="lg:col-span-7 space-y-3.5 text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold uppercase tracking-wider backdrop-blur-sm border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Tiệm Ăn Smart Selection</span>
          </div>

          <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight drop-shadow-md">
            {current.title}
          </h2>

          <p className="text-sm md:text-base text-stone-200 max-w-xl font-normal leading-relaxed drop-shadow">
            {current.subtitle}
          </p>
        </div>

        {/* Banner Image Display */}
        <div className="lg:col-span-5 relative">
          <div className="aspect-16/10 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20">
            <img
              src={current.imageUrl}
              alt={current.title}
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
          </div>
        </div>

      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        aria-label="Previous banner"
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={nextSlide}
        aria-label="Next banner"
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
        {banners.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === currentIndex ? "w-6 bg-[#B5292F]" : "w-1.5 bg-white/50 hover:bg-white"
            }`}
          />
        ))}
      </div>

    </div>
  );
}
