# Hoàn Thiện Các Form Cài Đặt & Hồ Sơ Người Dùng (Customer Settings & Profile)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Xóa bỏ hoàn toàn các đoạn mock code / timeout giả lập trong phần cài đặt & hồ sơ, thay thế bằng các Server Actions kết nối trực tiếp với Supabase Auth, Supabase Storage và PostgreSQL (Prisma).

**Architecture:** Sử dụng Next.js Server Actions (`src/app/actions/auth.ts`) tương tác với Supabase Auth API, Supabase Storage (`avatars` bucket) và Prisma ORM. Cập nhật các component Client để gọi action, quản lý loading state và phản hồi qua hệ thống Toast.

**Tech Stack:** Next.js 15 App Router, TypeScript, Prisma ORM, Supabase Auth & Storage, TailwindCSS, Lucide Icons, Framer Motion.

---

### Task 1: Bổ sung các Server Actions trong `src/app/actions/auth.ts`

**Files:**
- Modify: `src/app/actions/auth.ts`

- [ ] **Step 1: Cài đặt `changePasswordAction`**
  - Lấy current user từ session Supabase Auth.
  - Xác thực mật khẩu cũ bằng `supabase.auth.signInWithPassword`.
  - Nếu đúng, gọi `supabase.auth.updateUser({ password: newPassword })`.
  
- [ ] **Step 2: Cài đặt `uploadUserAvatarAction`**
  - Nhận `FormData` với file ảnh (validate <= 5MB).
  - Khởi tạo/kiểm tra bucket `avatars` trên Supabase Storage.
  - Tải file lên và lấy `publicUrl`.
  - Cập nhật `avatarUrl` trong bảng `User` (Prisma) và metadata Supabase Auth.

- [ ] **Step 3: Cập nhật `updateUserProfile`**
  - Đảm bảo nhận và lưu `fullName`, `phone`, `favoriteTags`, `dislikedTags`, `note`.
  - Gọi `revalidatePath('/', 'layout')`.

---

### Task 2: Kết nối Tab Cài đặt tại `src/app/(customer)/customer/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Nạp sở thích (preferences) ban đầu khi load profile**
  - Map `favoriteTags` từ profile sang state `preferences` checkbox (`lowCal`, `highProtein`, `vegan`, `lowCarb`).

- [ ] **Step 2: Thay thế mock `setTimeout` ở nút "Lưu cấu hình"**
  - Gọi `updateUserProfile({ fullName: profileName, phone: profilePhone, favoriteTags: activeTags })`.
  - Cập nhật state `userProfile` và bắn thông báo `toast.success` hoặc `toast.error`.

---

### Task 3: Kết nối Đổi mật khẩu & Tải Avatar tại `src/app/(customer)/customer/profile/page.tsx`

**Files:**
- Modify: `src/app/(customer)/customer/profile/page.tsx`

- [ ] **Step 1: Kết nối tính năng Tải ảnh đại diện**
  - Thêm input `type="file"` ẩn (hidden) và ref `fileInputRef`.
  - Bấm nút Camera ➔ kích hoạt chọn file ➔ gọi `uploadUserAvatarAction`.
  - Hiển thị loading spinner trên avatar và cập nhật avatar mới ngay sau khi upload thành công.

- [ ] **Step 2: Kết nối form Đổi mật khẩu**
  - Trong `handleChangePassword`, gọi `changePasswordAction({ currentPassword, newPassword })`.
  - Reset form fields và hiển thị thông báo thành công / lỗi rõ ràng.

---

### Task 4: Kiểm thử & Xác thực

**Files:**
- Create: `scripts/test-profile-settings.ts`

- [ ] **Step 1: Viết script kiểm thử TypeScript và Action**
- [ ] **Step 2: Chạy kiểm tra TypeScript (`npx tsc --noEmit`)**
- [ ] **Step 3: Xác thực không còn bất kỳ mock handler nào trong phần Settings & Profile**
