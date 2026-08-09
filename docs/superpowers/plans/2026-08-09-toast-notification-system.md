# Toast Notification System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace native browser `alert()` calls across the Tiệm Ăn Smart application with a modern, responsive, animated Toast Notification System built with Framer Motion, Tailwind CSS, and Lucide icons.

**Architecture:** A React Context (`ToastProvider`) managing active toast queue state, coupled with a event-driven singleton `toast` helper object for imperative calls across client components (`toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`). Toasts render in a fixed top-right layout container with auto-dismiss timers, progress bars, and Framer Motion micro-animations.

**Tech Stack:** Next.js 16 (React 19), Tailwind CSS v4, `motion` (Framer Motion), `lucide-react`.

## Global Constraints
- React 19 compatibility (use `'use client'` directives for client components and context providers).
- Maintain existing brand color system (`#064e3b` emerald primary, dark/light glassmorphism styling).
- Zero external toast npm dependencies (build cleanly using already installed `motion` and `lucide-react`).

---

### Task 1: Toast Types & Event Emitter Singleton (`toast`)

**Files:**
- Create: `src/types/toast.ts`
- Create: `src/lib/toast.ts`

**Interfaces:**
- Consumes: None
- Produces: `ToastType`, `ToastOptions`, `ToastItemData`, `toast` object with `success`, `error`, `warning`, `info`, and `subscribe` listener.

- [ ] **Step 1: Create Toast Types (`src/types/toast.ts`)**

```typescript
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItemData {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
  duration?: number; // duration in ms, default 3500ms
}

export type ToastListener = (toast: ToastItemData) => void;
```

- [ ] **Step 2: Create `toast` Event Emitter Utility (`src/lib/toast.ts`)**

```typescript
import { ToastItemData, ToastListener, ToastType } from '@/types/toast';

class ToastManager {
  private listeners: Set<ToastListener> = new Set();

  subscribe(listener: ToastListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  notify(title: string, description?: string, type: ToastType = 'info', duration = 3500) {
    const id = Math.random().toString(36).substring(2, 9);
    const toastData: ToastItemData = { id, title, description, type, duration };
    this.listeners.forEach((listener) => listener(toastData));
  }

  success(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'success', duration);
  }

  error(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'error', duration);
  }

  warning(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'warning', duration);
  }

  info(title: string, description?: string, duration?: number) {
    this.notify(title, description, 'info', duration);
  }
}

export const toast = new ToastManager();
```

- [ ] **Step 3: Verify TypeScript Compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors related to `src/types/toast.ts` and `src/lib/toast.ts`.

- [ ] **Step 4: Commit**

```bash
git add src/types/toast.ts src/lib/toast.ts
git commit -m "feat(toast): add toast types and singleton event emitter utility"
```

---

### Task 2: Toast UI Components & Provider (`ToastItem` & `ToastProvider`)

**Files:**
- Create: `src/components/ui/toast/ToastItem.tsx`
- Create: `src/components/ui/toast/ToastProvider.tsx`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `ToastItemData`, `toast` from `src/lib/toast.ts`
- Produces: `<ToastProvider />` wrapper rendering floating toast notifications.

- [ ] **Step 1: Create `ToastItem.tsx`**

```tsx
'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, TriangleAlert, Info, X } from 'lucide-react';
import { ToastItemData, ToastType } from '@/types/toast';

interface ToastItemProps {
  toast: ToastItemData;
  onDismiss: (id: string) => void;
}

const toastVariants: Record<ToastType, { icon: React.ComponentType<{ className?: string }>; bgClass: string; iconColor: string; borderClass: string; progressClass: string }> = {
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
```

- [ ] **Step 2: Create `ToastProvider.tsx`**

```tsx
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
```

- [ ] **Step 3: Integrate `<ToastProvider />` in `src/app/layout.tsx`**

Read `src/app/layout.tsx` and wrap body contents with `<ToastProvider>`.

```tsx
import { ToastProvider } from '@/components/ui/toast/ToastProvider';

// Inside RootLayout component return:
return (
  <html lang="vi">
    <body className="...">
      <ToastProvider>
        {children}
      </ToastProvider>
    </body>
  </html>
);
```

- [ ] **Step 4: Verify TypeScript & Build**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/toast/ToastItem.tsx src/components/ui/toast/ToastProvider.tsx src/app/layout.tsx
git commit -m "feat(toast): implement ToastItem, ToastProvider and integrate in root layout"
```

---

### Task 3: Replace `alert()` in Registration Page (`src/app/(auth)/register/page.tsx`)

**Files:**
- Modify: `src/app/(auth)/register/page.tsx:132`

**Interfaces:**
- Consumes: `toast` from `@/lib/toast`
- Produces: Modern success toast notification on account registration.

- [ ] **Step 1: Import `toast` and update registration logic**

In `src/app/(auth)/register/page.tsx`:
Add import:
`import { toast } from '@/lib/toast';`

Replace line 132:
`alert("Đăng ký tài khoản thành công! Vui lòng đăng nhập.");`
with:
`toast.success("Đăng ký tài khoản thành công!", "Vui lòng đăng nhập để tiếp tục.");`

- [ ] **Step 2: Check for any remaining `alert` calls in register page**

Run: `npx rimraf` or grep search in `src/app/(auth)/register/page.tsx` for `alert(`.
Expected: 0 results.

- [ ] **Step 3: Commit**

```bash
git add src/app/\(auth\)/register/page.tsx
git commit -m "refactor(auth): replace native alert with toast notification on registration"
```

---

### Task 4: Replace `alert()` in Main Customer Page (`src/app/(customer)/customer/page.tsx`)

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx:278,323,327,331,341`

**Interfaces:**
- Consumes: `toast` from `@/lib/toast`
- Produces: Toast notifications for lock-time, empty cart, debt limit, and order success.

- [ ] **Step 1: Import `toast` in `customer/page.tsx`**

Add import: `import { toast } from '@/lib/toast';`

- [ ] **Step 2: Replace `alert()` calls**

1. Line 278:
   `alert("Đã khóa sổ lúc 10:00 sáng! Bạn không thể thêm món ăn mới cho hôm nay.");`
   -> `toast.warning("Đã khóa sổ đặt cơm!", "Hệ thống đã đóng lúc 10:00 sáng. Không thể thêm món mới hôm nay.");`

2. Line 323:
   `alert("Hệ thống đã khóa sổ đặt cơm hôm nay lúc 10:00 sáng!");`
   -> `toast.warning("Hạn chót đặt cơm!", "Hệ thống đã khóa sổ đặt cơm hôm nay lúc 10:00 sáng.");`

3. Line 327:
   `alert("Giỏ hàng của bạn đang trống!");`
   -> `toast.error("Giỏ hàng trống!", "Vui lòng chọn ít nhất một món ăn trước khi đặt đơn.");`

4. Line 331:
   `alert("Thanh toán thất bại! Tổng nợ mới vượt quá hạn mức cho phép (300,000đ). Vui lòng thanh toán bớt nợ trước khi tiếp tục đặt cơm.");`
   -> `toast.error("Vượt hạn mức nợ!", "Tổng nợ mới vượt quá hạn mức 300,000đ. Vui lòng thanh toán nợ trước khi tiếp tục.");`

5. Line 341:
   `alert("Đặt đơn cơm thành công! Thực đơn đã gửi tới nhà bếp.");`
   -> `toast.success("Đặt cơm thành công!", "Thực đơn đã được gửi trực tiếp tới nhà bếp.");`

- [ ] **Step 3: Verify TypeScript**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "refactor(customer): replace native alerts with toast notifications in customer page"
```

---

### Task 5: Replace `alert()` in Customer Profile Page (`src/app/(customer)/customer/profile/page.tsx`)

**Files:**
- Modify: `src/app/(customer)/customer/profile/page.tsx:125,140,158,162,219,509`

**Interfaces:**
- Consumes: `toast` from `@/lib/toast`
- Produces: Toast notifications for user profile update actions, password validation, and notices.

- [ ] **Step 1: Import `toast` in `customer/profile/page.tsx`**

Add import: `import { toast } from '@/lib/toast';`

- [ ] **Step 2: Replace all `alert()` calls**

1. Line 125:
   `alert(res.error || "Không thể lưu thông tin.");`
   -> `toast.error("Lưu thông tin thất bại", res.error || "Không thể lưu thông tin cá nhân.");`

2. Line 140:
   `alert(res.error || "Không thể lưu khẩu vị.");`
   -> `toast.error("Lưu khẩu vị thất bại", res.error || "Không thể lưu ghi chú khẩu vị.");`

3. Line 158:
   `alert("Vui lòng điền đầy đủ thông tin mật khẩu!");`
   -> `toast.warning("Thiếu thông tin!", "Vui lòng điền đầy đủ thông tin mật khẩu cũ và mới.");`

4. Line 162:
   `alert("Mật khẩu mới và xác nhận mật khẩu không trùng khớp!");`
   -> `toast.error("Không trùng khớp!", "Mật khẩu mới và xác nhận mật khẩu không giống nhau.");`

5. Line 219:
   `onClick={() => alert("Tính năng tải ảnh đại diện sẽ sẵn sàng trong phiên bản tiếp theo!")}`
   -> `onClick={() => toast.info("Thông báo tính năng", "Tính năng tải ảnh đại diện sẽ sẵn sàng trong phiên bản tiếp theo!")}`

6. Line 509:
   `onClick={() => alert("Mở mã VietQR chuyển khoản thanh toán nợ công ty!")}`
   -> `onClick={() => toast.info("Thanh toán VietQR", "Vui lòng sử dụng ứng dụng ngân hàng để quét mã VietQR thanh toán nợ.")}`

- [ ] **Step 3: Final Grep Audit for `alert(` in whole project**

Run grep search across `src/` for `alert(`.
Expected: 0 results (all native alerts replaced).

- [ ] **Step 4: Commit**

```bash
git add src/app/\(customer\)/customer/profile/page.tsx
git commit -m "refactor(profile): replace native alerts with toast notifications in customer profile"
```

---

### Task 6: Comprehensive Verification & Build Test

**Files:** None

- [ ] **Step 1: Run Next.js Typecheck & Lint**

Run: `npx tsc --noEmit`
Expected: PASS (0 errors)

- [ ] **Step 2: Run Production Build Test**

Run: `npm run build`
Expected: Build succeeds with 0 errors.

- [ ] **Step 3: Commit Final Verification**

```bash
git commit --allow-empty -m "chore: verify toast notification system implementation and build"
```
