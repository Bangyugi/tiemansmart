"use client";

import React from "react";

export function WelcomeCardSkeleton() {
  return (
    <div className="bento-card bg-gradient-to-br from-surface-container-low to-surface-container flex flex-col md:flex-row items-start md:items-center justify-between relative overflow-hidden p-6 animate-pulse">
      <div className="space-y-3 z-10 w-full max-w-lg">
        <div className="flex items-center gap-2">
          <div className="h-5 w-24 bg-primary/20 rounded-md"></div>
          <div className="h-4 w-44 bg-surface-container-high rounded-md"></div>
        </div>
        <div className="h-8 w-64 md:w-80 bg-surface-container-high rounded-lg"></div>
        <div className="h-4 w-full md:w-96 bg-surface-container-high rounded-md"></div>
      </div>
    </div>
  );
}

export function ProfileHeroSkeleton() {
  return (
    <div className="bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container border border-outline-variant/30 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden animate-pulse">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
        {/* Avatar skeleton */}
        <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-surface-container-high border-4 border-white shadow-md flex-shrink-0"></div>

        {/* Profile details skeleton */}
        <div className="flex-1 text-center md:text-left space-y-3 w-full">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
            <div className="h-8 w-48 bg-surface-container-high rounded-lg"></div>
            <div className="h-6 w-36 bg-primary/20 rounded-full"></div>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <div className="h-4 w-32 bg-surface-container-high rounded-md"></div>
            <div className="h-4 w-40 bg-surface-container-high rounded-md"></div>
          </div>

          <div className="h-4 w-56 bg-surface-container-high rounded-md mx-auto md:mx-0"></div>
        </div>
      </div>
    </div>
  );
}

export function HeaderUserSkeleton() {
  return (
    <div className="w-9 h-9 rounded-full bg-surface-container-high animate-pulse border border-outline-variant/30"></div>
  );
}

export function FormFieldsSkeleton() {
  return (
    <div className="bento-card p-6 space-y-6 animate-pulse">
      <div className="h-6 w-40 bg-surface-container-high rounded-md"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="h-4 w-24 bg-surface-container-high rounded-md"></div>
          <div className="h-11 w-full bg-surface-container-low rounded-xl"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-24 bg-surface-container-high rounded-md"></div>
          <div className="h-11 w-full bg-surface-container-low rounded-xl"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-24 bg-surface-container-high rounded-md"></div>
          <div className="h-11 w-full bg-surface-container-low rounded-xl"></div>
        </div>
        <div className="space-y-2">
          <div className="h-4 w-24 bg-surface-container-high rounded-md"></div>
          <div className="h-11 w-full bg-surface-container-low rounded-xl"></div>
        </div>
      </div>
    </div>
  );
}

export function AllowanceCardSkeleton() {
  return (
    <div className="bento-card flex flex-col justify-between p-5 border border-outline-variant/20 animate-pulse bg-white">
      <div className="flex justify-between items-center mb-3">
        <div className="h-3.5 w-36 bg-surface-container-high rounded-md" />
        <div className="w-5 h-5 bg-surface-container-high rounded-md" />
      </div>

      <div className="space-y-2.5 mt-auto">
        <div className="flex justify-between items-baseline">
          <div className="h-7 w-24 bg-surface-container-high rounded-lg" />
          <div className="h-3.5 w-28 bg-surface-container-high rounded-md" />
        </div>

        <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden" />

        <div className="flex justify-between items-center">
          <div className="h-3 w-28 bg-surface-container-high rounded-md" />
          <div className="h-3 w-16 bg-surface-container-high rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function CutoffStatusSkeleton() {
  return (
    <div className="bento-card flex flex-col justify-center p-5 border border-outline-variant/20 animate-pulse bg-surface-container-low/60 space-y-2.5">
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 bg-surface-container-high rounded-full" />
        <div className="h-3.5 w-44 bg-surface-container-high rounded-md" />
      </div>
      <div className="h-9 w-32 bg-surface-container-high rounded-lg" />
      <div className="h-3.5 w-full bg-surface-container-high rounded-md" />
    </div>
  );
}

export function WalletSummarySkeleton() {
  return (
    <div className="bento-card bg-gradient-to-br from-primary/80 to-primary-container p-6 rounded-2xl text-white shadow-lg border border-primary-container flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 relative overflow-hidden animate-pulse">
      <div className="space-y-2 z-10 w-full sm:w-auto">
        <div className="h-3 w-36 bg-white/30 rounded-md" />
        <div className="h-8 w-44 bg-white/40 rounded-lg" />
        <div className="h-3.5 w-56 bg-white/30 rounded-md" />
        <div className="w-full sm:w-64 bg-white/20 rounded-full h-2 mt-3" />
      </div>
      <div className="h-11 w-40 bg-white/30 rounded-xl" />
    </div>
  );
}

export function DishCardSkeleton() {
  return (
    <div className="bento-card p-0 flex flex-col overflow-hidden border border-surface-container bg-white animate-pulse">
      <div className="h-44 w-full bg-surface-container-high" />
      <div className="p-4.5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="flex justify-between items-start">
            <div className="h-4.5 bg-surface-container-high rounded-md w-3/5" />
            <div className="h-4.5 bg-surface-container-high rounded-md w-1/4" />
          </div>
          <div className="h-3 bg-surface-container-high rounded-md w-full" />
          <div className="h-3 bg-surface-container-high rounded-md w-4/5" />
        </div>
        <div className="h-10 bg-surface-container-high rounded-xl mt-4" />
      </div>
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bento-card bg-white p-5 rounded-2xl border border-outline-variant/20 shadow-sm flex items-center gap-4 animate-pulse">
      <div className="w-12 h-12 rounded-2xl bg-surface-container-high shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-3 w-28 bg-surface-container-high rounded-md" />
        <div className="h-7 w-32 bg-surface-container-high rounded-lg" />
      </div>
    </div>
  );
}

export function SidebarDishSkeleton() {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-2xl border border-outline-variant/15 bg-white animate-pulse">
      <div className="w-12 h-12 rounded-xl bg-surface-container-high shrink-0" />
      <div className="flex-grow space-y-2 min-w-0">
        <div className="h-3.5 w-3/4 bg-surface-container-high rounded-md" />
        <div className="h-3 w-1/2 bg-surface-container-high rounded-md" />
      </div>
      <div className="w-7 h-7 rounded-lg bg-surface-container-high shrink-0" />
    </div>
  );
}

export function NutritionStatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-pulse">
      <div className="bg-white p-4 rounded-2xl border border-outline-variant/20 space-y-2">
        <div className="h-3.5 w-28 bg-surface-container-high rounded-md" />
        <div className="h-7 w-20 bg-surface-container-high rounded-lg" />
        <div className="h-3 w-32 bg-surface-container-high rounded-md" />
      </div>
      <div className="bg-white p-4 rounded-2xl border border-outline-variant/20 space-y-2">
        <div className="h-3.5 w-28 bg-surface-container-high rounded-md" />
        <div className="h-7 w-20 bg-surface-container-high rounded-lg" />
        <div className="h-3 w-32 bg-surface-container-high rounded-md" />
      </div>
      <div className="bg-white p-4 rounded-2xl border border-outline-variant/20 space-y-2">
        <div className="h-3.5 w-28 bg-surface-container-high rounded-md" />
        <div className="h-7 w-20 bg-surface-container-high rounded-lg" />
        <div className="h-3 w-32 bg-surface-container-high rounded-md" />
      </div>
    </div>
  );
}

export function HeroBannerSkeleton() {
  return (
    <div className="relative mb-6 sm:mb-8 overflow-hidden rounded-3xl bg-stone-200/80 animate-pulse h-[220px] sm:h-[300px] md:h-[360px] p-6 sm:p-10 md:p-14 flex flex-col justify-end space-y-3.5 border border-stone-200 shadow-sm">
      <div className="h-5 w-36 bg-stone-300 rounded-full" />
      <div className="h-8 sm:h-11 w-3/4 max-w-lg bg-stone-300 rounded-xl" />
      <div className="h-4 sm:h-5 w-1/2 max-w-md bg-stone-300 rounded-lg" />
      <div className="h-9 sm:h-10 w-36 sm:w-44 bg-stone-300 rounded-xl mt-2" />
    </div>
  );
}

export function OrderListSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-stone-200/90 p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="h-5 w-28 bg-stone-200 rounded-lg" />
            <div className="h-5 w-24 bg-stone-200 rounded-full" />
          </div>
          <div className="bg-stone-50 rounded-xl p-3 space-y-2">
            <div className="flex justify-between">
              <div className="h-4 w-40 bg-stone-200 rounded" />
              <div className="h-4 w-16 bg-stone-200 rounded" />
            </div>
            <div className="flex justify-between">
              <div className="h-4 w-32 bg-stone-200 rounded" />
              <div className="h-4 w-16 bg-stone-200 rounded" />
            </div>
          </div>
          <div className="flex justify-between items-center pt-1">
            <div className="h-5 w-32 bg-stone-200 rounded" />
            <div className="h-8 w-20 bg-stone-200 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WeeklyPlanSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="rounded-2xl border border-stone-200/90 bg-white p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="flex justify-between items-center">
            <div className="h-5 w-36 bg-stone-200 rounded-lg" />
            <div className="h-4 w-20 bg-stone-200 rounded" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[1, 2, 3].map((j) => (
              <div key={j} className="h-20 bg-stone-100 rounded-xl border border-stone-200/60" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TransactionListSkeleton() {
  return (
    <div className="bg-white border border-stone-200/90 rounded-2xl overflow-hidden divide-y divide-stone-100 animate-pulse shadow-xs">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="p-3 sm:p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-stone-200" />
            <div className="space-y-1.5">
              <div className="h-4 w-32 bg-stone-200 rounded" />
              <div className="h-3 w-20 bg-stone-200 rounded" />
            </div>
          </div>
          <div className="h-4 w-16 bg-stone-200 rounded" />
        </div>
      ))}
    </div>
  );
}

