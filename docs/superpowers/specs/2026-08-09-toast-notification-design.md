# Toast Notification System Design Document

**Date:** 2026-08-09  
**Status:** Approved  
**Topic:** Toast Notification System (Replacing native `alert()` browser popups)

---

## 1. Overview
The **Tiệm Ăn Smart** web application currently relies on native browser `alert()` popups for feedback across user registration, profile management, and ordering flows. Native browser alerts pause thread execution, lack styling consistency with the brand identity, and present a degraded user experience.

This specification details a custom, modern Toast Notification System built with **React 19**, **Tailwind CSS v4**, **Framer Motion (`motion`)**, and **Lucide Icons** (`lucide-react`).

---

## 2. Requirements & Goals
- **Global Availability:** Accessible from any client component via a lightweight utility API (`toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`).
- **Visual Design:** Premium, glassmorphism-styled notification cards matching Tiệm Ăn Smart's brand palette (emerald dark/light themes).
- **Auto-Dismiss & Progress Indicator:** Toasts automatically vanish after 3.5 seconds with a subtle countdown progress bar.
- **Interactive Controls:** Manual dismiss button (`X`), hover-to-pause auto-dismiss.
- **Smooth Animations:** Slide-in from top-right, fade-out, and layout animations using `framer-motion` (`AnimatePresence`).
- **Complete Replacement:** Audit and replace all 12 existing `alert()` occurrences in the application codebase.

---

## 3. System Architecture & Components

### 3.1 Components Breakdown
1. **`ToastContext` & `ToastProvider` (`src/components/ui/toast/ToastProvider.tsx`)**
   - Holds active toast state array (`id`, `title`, `description`, `type`, `duration`).
   - Renders a fixed container on the top-right viewport (`z-50`).
   - Uses Framer Motion's `AnimatePresence` for smooth mounting/unmounting.

2. **`ToastItem` (`src/components/ui/toast/ToastItem.tsx`)**
   - Individual toast card rendering icon, title, optional description, close button, and bottom progress bar.
   - Variant visual mappings:
     - `success`: `CheckCircle2` (emerald green `#10b981`)
     - `error`: `AlertCircle` (rose/red `#f43f5e`)
     - `warning`: `TriangleAlert` (amber/yellow `#f59e0b`)
     - `info`: `Info` (sky blue `#0284c7`)

3. **`toast` Utility Singleton (`src/lib/toast.ts` or `src/components/ui/toast/index.ts`)**
   - Exposes global helper methods for easy imperative calls:
     ```typescript
     toast.success(title, description?);
     toast.error(title, description?);
     toast.warning(title, description?);
     toast.info(title, description?);
     ```

4. **Root Integration (`src/app/layout.tsx`)**
   - Mounts `<ToastProvider />` at the root layout level so toasts render globally across all pages (Customer & Admin).

---

## 4. Migration Plan (Replacing Existing `alert()`)

The following files and locations will be updated:

1. **`src/app/(auth)/register/page.tsx`**
   - Line 132: Replace `alert("Đăng ký tài khoản thành công! Vui lòng đăng nhập.");` with `toast.success("Đăng ký tài khoản thành công!", "Vui lòng đăng nhập để tiếp tục.");`

2. **`src/app/(customer)/customer/page.tsx`**
   - Line 278: Locked time alert -> `toast.warning("Hạn chót đặt cơm!", "Đã khóa sổ lúc 10:00 sáng. Bạn không thể thêm món ăn mới cho hôm nay.");`
   - Line 323: Locked order alert -> `toast.warning("Khóa sổ!", "Hệ thống đã khóa sổ đặt cơm hôm nay lúc 10:00 sáng!");`
   - Line 327: Empty cart alert -> `toast.error("Giỏ hàng trống!", "Vui lòng chọn ít nhất một món ăn.");`
   - Line 331: Credit limit alert -> `toast.error("Vượt hạn mức nợ!", "Tổng nợ mới vượt quá hạn mức 300,000đ. Vui lòng thanh toán bớt nợ trước khi tiếp tục.");`
   - Line 341: Success order -> `toast.success("Đặt đơn thành công!", "Thực đơn đã được gửi tới nhà bếp.");`

3. **`src/app/(customer)/customer/profile/page.tsx`**
   - Line 125: Save info error -> `toast.error("Lưu thông tin thất bại", res.error);`
   - Line 140: Save taste error -> `toast.error("Lưu khẩu vị thất bại", res.error);`
   - Line 158: Missing password fields -> `toast.warning("Cảnh báo", "Vui lòng điền đầy đủ thông tin mật khẩu!");`
   - Line 162: Password mismatch -> `toast.error("Không trùng khớp", "Mật khẩu mới và xác nhận mật khẩu không trùng khớp!");`
   - Line 219: Avatar notice -> `toast.info("Thông báo", "Tính năng tải ảnh đại diện sẽ sẵn sàng trong phiên bản tiếp theo!");`
   - Line 509: VietQR notice -> `toast.info("Thanh toán nợ", "Mở mã VietQR chuyển khoản thanh toán nợ công ty!");`

---

## 5. Verification & Testing Strategy
1. **Visual & Interactive Test:**
   - Verify slide-in animation, stacking behavior when triggering multiple toasts quickly, and progress bar animation.
   - Verify hover-to-pause and manual close button functionality.
2. **Functional Test:**
   - Test user registration flow (`/register`) to verify `toast.success` replaces `alert()`.
   - Test customer ordering flow (`/customer`) to verify lock-time warning, empty cart error, debt limit error, and order success toast.
   - Test profile page (`/customer/profile`) for password validation and avatar notice.
