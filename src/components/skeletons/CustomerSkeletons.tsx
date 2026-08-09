import React from 'react';
import { Skeleton } from '@/components/ui/Skeleton';

export function FoodCardSkeleton() {
  return (
    <div className="bento-card flex flex-col justify-between overflow-hidden p-4 space-y-3">
      <Skeleton className="w-full aspect-[4/3] rounded-lg" />
      <div className="space-y-2">
        <Skeleton className="w-20 h-5 rounded-full" />
        <Skeleton className="w-3/4 h-5 rounded-md" />
        <Skeleton className="w-1/2 h-4 rounded-md" />
      </div>
      <div className="flex items-center justify-between pt-2">
        <Skeleton className="w-24 h-6 rounded-md" />
        <Skeleton className="w-9 h-9 rounded-full" />
      </div>
    </div>
  );
}

export function CategoryFilterSkeleton() {
  return (
    <div className="flex space-x-3 overflow-x-auto py-2 hide-scrollbar">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-9 w-28 rounded-full shrink-0" />
      ))}
    </div>
  );
}

export function CustomerMenuPageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Category Pills */}
      <CategoryFilterSkeleton />

      {/* Food Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <FoodCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
