# Design Spec: User Profile & Header Quick Popover

**Feature**: User Profile Page (`/customer/profile`) & Header Avatar Popover Menu  
**Date**: 2026-08-09  
**Status**: Approved  

---

## 1. Overview

The User Profile feature provides office workers (customers) with a seamless, highly aesthetic interface to manage their personal details, delivery locations, dietary preferences, kitchen notes, credit/debt limits, nutrition statistics, and account security.

It consists of two primary UI components:
1. **Header Quick Profile Popover Menu**: A dropdown triggered when clicking the user avatar in the top-right header of the customer dashboard.
2. **Dedicated Bento Profile Page (`/customer/profile`)**: A full-featured user profile page with 4 interactive tabs, consistent with the *Tiệm Ăn Smart* design system (`bg-background-custom`, `bg-surface-container-low`, Framer Motion animations, Lucide icons, responsive layout).

---

## 2. Component Architecture & Routing

### 2.1 Directory & File Layout
```
src/
├── app/
│   └── (customer)/
│       └── customer/
│           ├── page.tsx                  # Main customer dashboard (integrates popover header)
│           └── profile/
│               └── page.tsx              # Dedicated User Profile Page
└── components/
    └── ui/
        └── UserProfilePopover.tsx        # Reusable avatar click dropdown menu
```

### 2.2 Navigation Flow
- Clicking avatar on header $\rightarrow$ Toggles `UserProfilePopover.tsx`.
- Popover option *"Hồ sơ cá nhân"* $\rightarrow$ Routes to `/customer/profile`.
- Sidebar navigation *"Cài đặt hệ thống"* / *"Hồ sơ cá nhân"* $\rightarrow$ Routes to `/customer/profile`.

---

## 3. UI Design Specifications

### 3.1 Header Quick Profile Popover (`UserProfilePopover.tsx`)
- **Trigger**: Top-right user avatar `div` in customer header.
- **Card Design**: `w-72 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-outline-variant/20 overflow-hidden z-50 animate-in fade-in zoom-in-95`.
- **Sections**:
  1. **User Summary Header**: Avatar thumbnail (44x44px), Name (`Alex`), Email (`alex.workspace@techglobal.io`), role badge (*Khách hàng doanh nghiệp*).
  2. **Credit Limit Mini-Widget**:
     - Label: *"Dư nợ hiện tại"*
     - Amount: `120.000đ / 300.000đ`
     - Progress Bar: `40%` with dynamic color indicator (Emerald for <70%, Amber for 70-90%, Crimson for >90%).
  3. **Action Items**:
     - 👤 **Hồ sơ cá nhân** (`/customer/profile`)
     - 📋 **Lịch sử đơn hàng** (Link to orders tab)
     - 🥗 **Khẩu vị & Dinh dưỡng** (`/customer/profile?tab=dietary`)
     - ⚙️ **Cài đặt & Bảo mật** (`/customer/profile?tab=security`)
     - 🚪 **Đăng xuất** (Triggers `signOutAction()` and redirects to `/login`)

---

### 3.2 User Profile Page Layout (`/customer/profile/page.tsx`)

#### 3.2.1 Hero Banner Header Card
- **Background**: `bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container border border-outline-variant/30 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden`.
- **Avatar Area**:
  - Size: 96x96px (`w-24 h-24`), rounded full, ring-4 ring-white shadow-md.
  - Camera overlay icon button to upload new photo.
- **Identity Details**:
  - Full Name: `Alex Johnson`
  - Job Title: `Senior Product Designer`
  - Company: `TechGlobal Solutions`
  - Verification Tag: `✓ Nhân viên chính thức` (Green badge)
  - Delivery Location Preview: `📍 Tầng 8 - Phòng 802, Tòa nhà Bitexco, Q.1`
- **Header Actions**:
  - Nút *"Trở về Mua cơm"* (Navigates back to `/customer`).

#### 3.2.2 Navigation Pill Tabs
Horizontal tab bar with active background sliding animation (`motion.div layoutId="profileActiveTab"`):
- `tab === 'personal'`: 👤 Thông tin cá nhân & Giao nhận
- `tab === 'dietary'`: 🥗 Khẩu vị & Ghi chú bếp
- `tab === 'finance'`: 📊 Tài chính & Dinh dưỡng
- `tab === 'security'`: 🔒 Bảo mật & Cài đặt

---

### 3.3 Detailed Content Tabs

#### Tab 1: 👤 Thông tin cá nhân & Giao nhận (`personal`)
1. **Card 1 - Thông tin liên hệ cơ bản**:
   - Họ và tên (`input text`)
   - Email làm việc (`input email`, disabled/read-only)
   - Số điện thoại (`input tel`)
2. **Card 2 - Địa điểm giao cơm văn phòng**:
   - Tên công ty / Tòa nhà (`input text`, e.g., "TechGlobal Solutions - Tòa nhà Bitexco")
   - Số tầng & Tên phòng làm việc (`input text`, e.g., "Tầng 8, Phòng 802 - Khối R&D")
   - Số bàn / Ghi chú cho Shipper (`input text`, e.g., "Bàn 12 cạnh cửa kính phía Đông")
3. **Save Action**: Nút *"Lưu thay đổi"* (Toast notification: "Đã cập nhật thông tin giao hàng!").

#### Tab 2: 🥗 Khẩu vị & Ghi chú dinh dưỡng (`dietary`)
1. **Card 1 - Chế độ ăn ưu tiên**:
   - Toggle chips: `[✓ Eat Clean]` `[✓ Giàu Protein]` `[ Ít Calo]` `[ Ăn Chay]` `[ Low-Carb]` `[ Keto]`
2. **Card 2 - Nguyên liệu / Thực phẩm dị ứng**:
   - Multi-select Tag Input: *Đậu nành, Hải sản, Hành củ, Cay nhiều, Đậu phụng...*
3. **Card 3 - Ghi chú mặc định gửi Nhà Bếp**:
   - Textarea: *"Nước sốt để riêng, cơm bớt ngọt, không dùng mì chính (MSG)."*
4. **Save Action**: Nút *"Cập nhật khẩu vị"* (Toast notification: "Đã lưu ghi chú cho nhà bếp!").

#### Tab 3: 📊 Tài chính & Thống kê bữa ăn (`finance`)
1. **Card 1 - Hạn mức & Công nợ doanh nghiệp**:
   - Current Debt: `120.000đ`
   - Allowed Debt Limit: `300.000đ`
   - Progress bar visually indicating debt ratio.
   - Quick Payment Button: *"Thanh toán nợ ngay"* (Opens VietQR transfer modal).
2. **Card 2 - Thống kê dinh dưỡng đã nạp (Tháng này)**:
   - Tổng số suất ăn đã nhận: `18 bữa`
   - Lượng Calo trung bình: `450 kcal/bữa`
   - Lượng Protein trung bình: `32g/bữa`
3. **Card 3 - Nhật ký nợ & Đơn cơm gần đây**:
   - Compact table listing recent order dates, dish names, total price, and payment status (*Đã ghi nợ / Đã thanh toán*).

#### Tab 4: 🔒 Bảo mật & Cài đặt thông báo (`security`)
1. **Card 1 - Đổi mật khẩu**:
   - Mật khẩu hiện tại (`input password`)
   - Mật khẩu mới (`input password`)
   - Nhập lại mật khẩu mới (`input password`)
2. **Card 2 - Cài đặt nhắc nhở**:
   - Switch: *Nhắc nhở đặt cơm lúc 09:30 AM* (Bật/Tắt)
   - Switch: *Thông báo qua Zalo/SMS khi cơm tới tầng* (Bật/Tắt)
   - Switch: *Cảnh báo khi dư nợ vượt 80% hạn mức* (Bật/Tắt)

---

## 4. State Management & Data Flow

- **Local State**:
  - `activeTab`: `'personal' | 'dietary' | 'finance' | 'security'`
  - `profileForm`: Stores form input states with initial values loaded from current user session/state.
  - `showPaymentModal`: Controls VietQR debt settlement popup.
  - `toastMessage`: Shows success/error alert popups upon saving changes.
- **Server Action / Persistence**:
  - Integration with `src/app/actions/auth.ts` or user profile server action to persist updated profile information to Prisma / database.

---

## 5. Verification Plan

1. **Header Popover Verification**:
   - Click top right avatar button on `/customer` $\rightarrow$ Confirm popover displays correctly with animation.
   - Click *"Hồ sơ cá nhân"* in popover $\rightarrow$ Confirm smooth navigation to `/customer/profile`.
2. **Profile Page Tab Switch Verification**:
   - Click between 4 tabs $\rightarrow$ Confirm active tab background slides smoothly and content switches instantly without full page reloads.
3. **Form Editing & Interactivity Verification**:
   - Edit personal fields, toggle dietary chips, add allergy tags $\rightarrow$ Confirm responsive UI feedback and toast alerts.
4. **Mobile Responsiveness Verification**:
   - Resize window to mobile viewport $\rightarrow$ Confirm header popover and profile page bento layout adjust cleanly to single-column layout.
