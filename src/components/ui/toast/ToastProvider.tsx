'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { ToastItemData } from '@/types/toast';
import { toast as toastManager } from '@/lib/toast';
import { ToastItem } from './ToastItem';

export function ToastProvider({ children }: { children?: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItemData[]>([]);

  useEffect(() => {
    const unsubscribe = toastManager.subscribe((newToast) => {
      setToasts((prev) => [newToast, ...prev].slice(0, 5)); // Keep max 5 toasts
    });
    return unsubscribe;
  }, []);

  const handleDismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      {children}
      <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none p-2 sm:p-0">
        <AnimatePresence mode="popLayout">
          {toasts.map((item) => (
            <div key={item.id} className="pointer-events-auto w-full">
              <ToastItem toast={item} onDismiss={handleDismiss} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
