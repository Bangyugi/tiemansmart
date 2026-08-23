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
