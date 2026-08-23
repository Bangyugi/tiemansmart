'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Plus, Check, Flame, Award, HeartHandshake } from 'lucide-react';
import { PersonalizedDishRecommendationDto } from '@/app/actions/ai';
import { CustomerDishItem } from '@/app/(customer)/customer/page';

interface AIRecommendationBannerProps {
  recommendations: PersonalizedDishRecommendationDto[];
  isLoading: boolean;
  onAddToCart: (dish: CustomerDishItem, event?: React.MouseEvent) => void;
  isLocked?: boolean;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

export function AIRecommendationBanner({
  recommendations,
  isLoading,
  onAddToCart,
  isLocked = false
}: AIRecommendationBannerProps) {
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const handleAdd = (rec: PersonalizedDishRecommendationDto, event: React.MouseEvent) => {
    const dishItem: CustomerDishItem = {
      id: rec.dishId,
      name: rec.dishName,
      description: rec.reason,
      price: rec.price,
      category: 'com-van-phong',
      categoryName: rec.categoryName,
      tags: rec.tags,
      imageUrl: rec.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
      calories: rec.calories || 400,
      isAvailable: rec.isAvailable
    };

    onAddToCart(dishItem, event);

    setAddedIds(prev => ({ ...prev, [rec.dishId]: true }));
    setTimeout(() => {
      setAddedIds(prev => ({ ...prev, [rec.dishId]: false }));
    }, 1500);
  };

  if (isLoading) {
    return (
      <div className="w-full bg-gradient-to-r from-emerald-900/5 via-primary/5 to-amber-500/5 border border-emerald-200/50 rounded-3xl p-5 mb-6 animate-pulse">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-5 h-5 rounded-full bg-emerald-200" />
          <div className="h-4 w-44 bg-emerald-200/60 rounded-md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 bg-white/70 rounded-2xl border border-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative w-full overflow-hidden bg-gradient-to-br from-emerald-900/8 via-primary/6 to-amber-500/8 border border-emerald-600/20 rounded-3xl p-4 sm:p-5 mb-6 shadow-sm font-sans"
    >
      {/* Background ambient decoration */}
      <div className="absolute -right-8 -top-8 w-36 h-36 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -left-8 -bottom-8 w-36 h-36 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header Banner */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-400 to-primary text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 fill-white/20" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                Gợi Ý Riêng Cho Bạn Hôm Nay
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-600/10 text-primary border border-emerald-600/20 flex items-center gap-1">
                <HeartHandshake className="w-3 h-3" />
                AI Smart Match
              </span>
            </div>
            <p className="text-[11px] text-slate-500">
              Phân tích cá nhân hóa theo khẩu vị & thói quen đặt món của bạn
            </p>
          </div>
        </div>
      </div>

      {/* Recommendation Cards Grid */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {recommendations.map(rec => {
          const isAdded = !!addedIds[rec.dishId];

          return (
            <motion.div
              key={rec.dishId}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="group bg-white/90 backdrop-blur-sm border border-slate-200/90 hover:border-primary/50 rounded-2xl p-3 flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={rec.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'}
                      alt={rec.dishName}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 shadow-inner group-hover:scale-102 transition-transform"
                    />
                    {/* Match percentage badge */}
                    <span className="absolute -bottom-1.5 -left-1 text-[9px] font-black bg-gradient-to-r from-amber-500 to-emerald-600 text-white px-1.5 py-0.5 rounded-md shadow-xs flex items-center gap-0.5">
                      <Award className="w-2.5 h-2.5" />
                      {rec.matchScore}%
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate group-hover:text-primary transition-colors">
                      {rec.dishName}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-extrabold text-xs text-primary">
                        {formatPrice(rec.price)}đ
                      </span>
                      {rec.calories && (
                        <span className="flex items-center gap-0.5 text-[10px] text-amber-600 font-semibold bg-amber-50 px-1.5 py-0.5 rounded-md">
                          <Flame className="w-2.5 h-2.5" />
                          {rec.calories} kcal
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* AI Rationale */}
                <div className="mt-2.5 pt-2 border-t border-slate-100">
                  <p className="text-[11px] text-slate-600 italic line-clamp-2 leading-relaxed flex items-start gap-1">
                    <span className="text-primary not-italic font-bold">💡</span>
                    <span>{rec.reason}</span>
                  </p>
                </div>
              </div>

              {/* Add to Cart button */}
              <div className="mt-3 pt-2">
                <button
                  type="button"
                  onClick={e => handleAdd(rec, e)}
                  disabled={isLocked || !rec.isAvailable}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isAdded
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : isLocked || !rec.isAvailable
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-primary/10 hover:bg-primary text-primary hover:text-white border border-primary/20 hover:border-transparent active:scale-[0.98]'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Đã thêm vào giỏ
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      Thêm vào giỏ ({formatPrice(rec.price)}đ)
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
