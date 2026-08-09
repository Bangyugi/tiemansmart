'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, TriangleAlert, Info, X } from 'lucide-react';
import { ToastItemData, ToastType } from '@/types/toast';

interface ToastItemProps {
  toast: ToastItemData;
  onDismiss: (id: string) => void;
}

const toastVariants: Record<
  ToastType,
  {
    icon: React.ComponentType<{ className?: string }>;
    bgClass: string;
    iconColor: string;
    borderClass: string;
    progressClass: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    bgClass: 'bg-emerald-950/90 text-emerald-100 backdrop-blur-md',
    iconColor: 'text-emerald-400',
    borderClass: 'border-emerald-500/30',
    progressClass: 'bg-emerald-400',
  },
  error: {
    icon: AlertCircle,
    bgClass: 'bg-rose-950/90 text-rose-100 backdrop-blur-md',
    iconColor: 'text-rose-400',
    borderClass: 'border-rose-500/30',
    progressClass: 'bg-rose-400',
  },
  warning: {
    icon: TriangleAlert,
    bgClass: 'bg-amber-950/90 text-amber-100 backdrop-blur-md',
    iconColor: 'text-amber-400',
    borderClass: 'border-amber-500/30',
    progressClass: 'bg-amber-400',
  },
  info: {
    icon: Info,
    bgClass: 'bg-sky-950/90 text-sky-100 backdrop-blur-md',
    iconColor: 'text-sky-400',
    borderClass: 'border-sky-500/30',
    progressClass: 'bg-sky-400',
  },
};

export function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const { icon: Icon, bgClass, iconColor, borderClass, progressClass } = toastVariants[toast.type];
  const duration = toast.duration || 3500;
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, duration);
    return () => clearTimeout(timer);
  }, [toast.id, duration, onDismiss, isHovered]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9, transition: { duration: 0.15 } }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative overflow-hidden rounded-xl border p-4 shadow-xl transition-all duration-200 ${bgClass} ${borderClass} flex flex-col gap-1 w-full max-w-sm`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
        <div className="flex-1 text-sm">
          <p className="font-semibold leading-snug">{toast.title}</p>
          {toast.description && (
            <p className="mt-1 text-xs opacity-80 leading-relaxed">{toast.description}</p>
          )}
        </div>
        <button
          onClick={() => onDismiss(toast.id)}
          className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Đóng thông báo"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Progress Bar Animation */}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: isHovered ? '100%' : '0%' }}
        transition={{ duration: duration / 1000, ease: 'linear' }}
        className={`absolute bottom-0 left-0 h-1 ${progressClass}`}
      />
    </motion.div>
  );
}
