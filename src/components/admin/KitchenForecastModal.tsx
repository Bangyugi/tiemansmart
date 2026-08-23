'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  X, 
  ChefHat, 
  TrendingUp, 
  Calendar, 
  CheckCircle2, 
  DollarSign, 
  Lightbulb, 
  Info,
  Loader2
} from 'lucide-react';
import { KitchenForecastResult } from '@/lib/gemini';

interface KitchenForecastModalProps {
  isOpen: boolean;
  onClose: () => void;
  forecastData: KitchenForecastResult | null;
  isLoading: boolean;
  onApplyForecast: (quantities: Record<string, number>) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

export function KitchenForecastModal({
  isOpen,
  onClose,
  forecastData,
  isLoading,
  onApplyForecast
}: KitchenForecastModalProps) {
  if (!isOpen) return null;

  const handleApply = () => {
    if (!forecastData) return;
    const quantities: Record<string, number> = {};
    for (const item of forecastData.items) {
      quantities[item.dishId] = item.suggestedQuantity;
    }
    onApplyForecast(quantities);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] font-sans"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-gradient-to-r from-emerald-800 via-primary to-emerald-900 text-white flex items-center justify-between shrink-0 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-amber-300 shadow-inner">
                <ChefHat className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base leading-tight">
                    AI Dự Báo Nhu Cầu Bếp & Khẩu Phần
                  </h3>
                  <span className="text-[9px] bg-white/20 text-white font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Gemini Flash
                  </span>
                </div>
                <p className="text-xs text-emerald-100/80">
                  Phân tích lịch sử 30 ngày & tối ưu hóa nguyên liệu nhà bếp
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
            {isLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-4 border-emerald-100 border-t-primary animate-spin" />
                  <Sparkles className="w-5 h-5 text-amber-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <p className="font-bold text-sm text-slate-700 mt-2">
                  Google Gemini đang phân tích dữ liệu bán hàng...
                </p>
                <p className="text-xs text-slate-400">
                  Tổng hợp xu hướng thứ trong tuần và dự báo số lượng tối ưu
                </p>
              </div>
            ) : forecastData ? (
              <>
                {/* Insights Summary Banner */}
                <div className="bg-gradient-to-br from-emerald-50 via-teal-50/60 to-amber-50/60 border border-emerald-200/80 rounded-2xl p-4.5 space-y-2.5 shadow-xs">
                  <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                    <Lightbulb className="w-4 h-4 text-amber-500" />
                    <span>Nhận Định Thông Minh Cho Ngày {forecastData.targetDate}:</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {forecastData.kitchenInsights}
                  </p>
                  <div className="pt-2 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">
                      💰 Doanh thu tiềm năng dự kiến:
                    </span>
                    <span className="font-extrabold text-primary text-sm">
                      {formatPrice(forecastData.estimatedRevenue)} VNĐ
                    </span>
                  </div>
                </div>

                {/* Table of Forecast items */}
                <div className="space-y-2">
                  <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-primary" />
                    Bảng gợi ý khẩu phần chi tiết từng món
                  </h4>

                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                    <div className="divide-y divide-slate-100">
                      {forecastData.items.map(item => (
                        <div
                          key={item.dishId}
                          className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                        >
                          <div className="space-y-1 min-w-0">
                            <h5 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                              {item.dishName}
                            </h5>
                            <p className="text-[11px] text-slate-500 leading-relaxed">
                              💡 {item.rationale}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 shrink-0 sm:self-center">
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 block font-medium">
                                Khoảng an toàn: {item.minQuantity} - {item.maxQuantity}
                              </span>
                              <div className="flex items-baseline gap-1 justify-end">
                                <span className="font-black text-base text-primary">
                                  {item.suggestedQuantity}
                                </span>
                                <span className="text-xs font-bold text-slate-600">
                                  suất
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="py-16 text-center text-slate-400">
                <Info className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs">Không có dữ liệu dự báo cho ngày này.</p>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4.5 bg-white border-t border-slate-200 flex items-center justify-end gap-3 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Đóng
            </button>
            <button
              onClick={handleApply}
              disabled={isLoading || !forecastData}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-primary text-white font-bold text-xs shadow-md shadow-primary/20 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Áp dụng số lượng vào thực đơn
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
