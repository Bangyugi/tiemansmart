import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export function StatCardSkeleton() {
  return (
    <div className="bento-card p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="w-24 h-4 rounded-md" />
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>
      <Skeleton className="w-32 h-8 rounded-lg" />
      <Skeleton className="w-20 h-4 rounded-md" />
    </div>
  );
}

export function OrderTableSkeleton() {
  return (
    <div className="bento-card p-6 space-y-4">
      <div className="flex justify-between items-center pb-2">
        <Skeleton className="w-40 h-6 rounded-md" />
        <Skeleton className="w-28 h-9 rounded-lg" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between py-3 border-b border-surface-container-high/40">
            <div className="flex items-center space-x-3 w-1/4">
              <Skeleton className="w-10 h-10 rounded-full shrink-0" />
              <div className="space-y-1 w-full">
                <Skeleton className="w-3/4 h-4 rounded-md" />
                <Skeleton className="w-1/2 h-3 rounded-md" />
              </div>
            </div>
            <Skeleton className="w-20 h-6 rounded-full" />
            <Skeleton className="w-24 h-5 rounded-md" />
            <Skeleton className="w-16 h-8 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="bento-card p-4 space-y-3 flex flex-col items-center">
          <Skeleton className="w-12 h-12 rounded-full" />
          <Skeleton className="w-16 h-5 rounded-md" />
          <Skeleton className="w-20 h-6 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      {/* Table grid skeleton */}
      <TableGridSkeleton />
      {/* Order table skeleton */}
      <OrderTableSkeleton />
    </div>
  );
}
