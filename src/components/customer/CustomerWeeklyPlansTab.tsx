"use client";

import React from "react";
import { WeeklyDayPlanDto } from "@/app/actions/menu";
import { Calendar, Check, Loader2, Utensils } from "lucide-react";

interface CustomerWeeklyPlansTabProps {
  weeklyPlans: WeeklyDayPlanDto[];
  isLoading: boolean;
  isDebtLimitExceeded: boolean;
  orderingPlanDate: string | null;
  onPreOrder: (date: string, dishId: string, dishName: string) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export const CustomerWeeklyPlansTab: React.FC<CustomerWeeklyPlansTabProps> = ({
  weeklyPlans,
  isLoading,
  isDebtLimitExceeded,
  orderingPlanDate,
  onPreOrder,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-64 rounded-2xl bg-surface-container border border-outline-variant/20 p-4" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Tab Header Banner */}
      <div className="bg-surface-container-low p-5 sm:p-6 rounded-2xl border border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-on-surface flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span>Kế Hoạch & Đặt Trước Thực Đơn Tuần</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1 max-w-xl leading-relaxed">
            Chọn món trước cho các ngày làm việc trong tuần để yên tâm không lo trễ giờ ăn trưa và luôn có suất ăn ưng ý nhất.
          </p>
        </div>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {weeklyPlans.map((day) => {
          const hasOrdered = Boolean(day.userOrder);
          return (
            <div
              key={day.date}
              className={`rounded-2xl border transition-all overflow-hidden flex flex-col ${
                hasOrdered
                  ? "bg-primary/5 border-primary/40 shadow-xs"
                  : "bg-surface border-outline-variant/30 hover:border-primary/30 shadow-xs"
              }`}
            >
              {/* Header Day */}
              <div className="p-4 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">{day.dayLabel}</span>
                  <h3 className="text-sm font-bold text-on-surface">{day.dateLabel || day.date}</h3>
                </div>
                {hasOrdered && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary text-white shadow-2xs">
                    <Check className="w-3 h-3" /> Đã đặt suất ({day.userOrder?.dishName})
                  </span>
                )}
              </div>

              {/* Dishes in Day */}
              <div className="p-4 flex-1 space-y-3">
                {(!day.items || day.items.length === 0) ? (
                  <div className="text-center py-8 text-on-surface-variant/60 text-xs flex flex-col items-center gap-2">
                    <Utensils className="w-6 h-6 opacity-30" />
                    <span>Chưa công bố thực đơn cho ngày này</span>
                  </div>
                ) : (
                  day.items.map((dish) => (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 hover:border-primary/30 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-lg bg-surface-container-high overflow-hidden shrink-0">
                        {dish.imageUrl ? (
                          <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs">🍱</div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-on-surface truncate">{dish.name}</h4>
                        <p className="text-xs font-semibold text-primary">{formatPrice(dish.price)}đ</p>
                      </div>

                      <button
                        type="button"
                        disabled={isDebtLimitExceeded || orderingPlanDate === day.date}
                        onClick={() => onPreOrder(day.date, dish.id, dish.name)}
                        className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary-hover transition-colors cursor-pointer disabled:opacity-50 shrink-0 shadow-2xs"
                      >
                        {orderingPlanDate === day.date ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          "Đặt trước"
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
