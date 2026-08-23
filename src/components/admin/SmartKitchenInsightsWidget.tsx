'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  ChefHat, 
  TrendingUp, 
  ArrowUpRight, 
  Lightbulb, 
  RefreshCw, 
  Loader2 
} from 'lucide-react';
import { getSmartKitchenInsightsAction } from '@/app/actions/ai';

interface InsightsData {
  insights: string;
  topTrendDishes: { name: string; tag: string; change: string }[];
  recommendation: string;
}

export function SmartKitchenInsightsWidget() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadInsights = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    else setIsLoading(true);

    try {
      const res = await getSmartKitchenInsightsAction();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error loading smart kitchen insights:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  if (isLoading) {
    return (
      <div className="bento-card p-6 bg-gradient-to-br from-emerald-900/5 via-primary/5 to-amber-500/5 border border-emerald-200/50 rounded-3xl animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 w-48 bg-emerald-200/70 rounded-md" />
          <div className="h-4 w-20 bg-emerald-100 rounded-md" />
        </div>
        <div className="h-16 bg-white/60 rounded-2xl mb-3" />
        <div className="grid grid-cols-2 gap-2">
          <div className="h-12 bg-white/60 rounded-xl" />
          <div className="h-12 bg-white/60 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bento-card relative overflow-hidden bg-gradient-to-br from-emerald-950/8 via-primary/6 to-teal-900/6 border border-emerald-600/25 rounded-3xl p-6 shadow-sm font-sans"
    >
      {/* Decorative Blur */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-primary text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                AI Smart Kitchen Insights
              </h3>
              <span className="text-[9px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-wider border border-primary/20">
                Gemini Flash
              </span>
            </div>
            <p className="text-xs text-slate-500">Phân tích xu hướng & tối ưu vận hành bếp</p>
          </div>
        </div>

        <button
          onClick={() => loadInsights(true)}
          disabled={isRefreshing}
          title="Làm mới nhận định"
          className="p-2 text-slate-400 hover:text-primary hover:bg-emerald-50 rounded-xl transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-primary' : ''}`} />
        </button>
      </div>

      {/* Insight Highlight Box */}
      <div className="relative z-10 bg-white/90 backdrop-blur-sm border border-emerald-200/80 rounded-2xl p-4 mb-4 shadow-xs">
        <div className="flex items-start gap-2.5">
          <Lightbulb className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
            {data.insights}
          </p>
        </div>
      </div>

      {/* Top Trend Dishes & Strategic Advice */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Top Trends */}
        <div className="bg-white/80 border border-slate-200/80 rounded-2xl p-3 space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            🔥 Món có sức hút lớn tuần này:
          </span>
          <div className="space-y-1.5">
            {data.topTrendDishes.map((dish, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 truncate pr-2">
                  {dish.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                    {dish.tag}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md flex items-center">
                    <ArrowUpRight className="w-2.5 h-2.5" />
                    {dish.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Advice */}
        <div className="bg-white/80 border border-slate-200/80 rounded-2xl p-3 flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              💡 Khuyến nghị cho bếp trưởng:
            </span>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              {data.recommendation}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
