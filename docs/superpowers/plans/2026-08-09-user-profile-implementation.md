# User Profile & Bento Credit Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a modern, smooth, Bento Grid styled User Profile page (`/customer/profile`) for office worker customers in Tiệm Ăn Smart, featuring credit & debt visualization, personal info management, AI dietary preferences, and security settings.

**Architecture:** A Next.js Client Page component consuming Server Actions (`getUserProfile`, `updateUserProfile`, `updateUserPassword`) backed by Prisma DB and Supabase Auth. Utilizes Framer Motion for smooth bento animations and Tailwind CSS v4 design tokens.

**Tech Stack:** Next.js 15 App Router, React 19, Supabase Auth Server Client, Prisma ORM, Framer Motion, Lucide React icons, Tailwind CSS.

## Global Constraints

- **Design System**: Emerald primary `#006948`, warm orange `#9d4300`, background `#f9f9ff`, surface cards `bento-card` utility.
- **Language**: Vietnamese for all UI text and user-facing notifications.
- **Security**: Must check user session on server side before fetching/updating data.
- **Validation**: Vietnamese phone numbers must be 10 digits starting with `0`.

---

### Task 1: Server Actions for User Profile Management

**Files:**
- Create: `src/app/actions/profile.ts`

**Interfaces:**
- Consumes: Prisma Client (`@/lib/prisma`), Supabase Auth Server Client (`@/lib/supabase/server`).
- Produces:
  ```typescript
  export interface UserProfileData {
    id: string;
    email: string;
    phone: string;
    fullName: string;
    avatarUrl: string | null;
    role: string;
    status: string;
    debtLimit: number;
    currentDebt: number;
    companyName: string;
    companyAddress: string;
    deskLocation?: string;
    dietaryPreferences?: string[];
  }

  export async function getUserProfile(): Promise<{ data?: UserProfileData; error?: string }>;
  export async function updateUserProfile(payload: {
    fullName: string;
    phone: string;
    deskLocation?: string;
    dietaryPreferences?: string[];
  }): Promise<{ success?: boolean; error?: string }>;
  export async function updateUserPassword(newPassword: string): Promise<{ success?: boolean; error?: string }>;
  ```

- [ ] **Step 1: Create `src/app/actions/profile.ts` with complete Server Action implementations**

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export interface UserProfileData {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  status: string;
  debtLimit: number;
  currentDebt: number;
  companyName: string;
  companyAddress: string;
  deskLocation?: string;
  dietaryPreferences?: string[];
}

export async function getUserProfile(): Promise<{ data?: UserProfileData; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { error: 'Chưa đăng nhập. Vui lòng đăng nhập lại.' }
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        company: true
      }
    })

    if (!dbUser) {
      return { error: 'Không tìm thấy thông tin tài khoản trên hệ thống.' }
    }

    const userMetadata = user.user_metadata || {}

    return {
      data: {
        id: dbUser.id,
        email: dbUser.email,
        phone: dbUser.phone,
        fullName: dbUser.fullName,
        avatarUrl: dbUser.avatarUrl,
        role: dbUser.role,
        status: dbUser.status,
        debtLimit: Number(dbUser.debtLimit),
        currentDebt: Number(dbUser.currentDebt),
        companyName: dbUser.company.name,
        companyAddress: dbUser.company.address,
        deskLocation: userMetadata.desk_location || '',
        dietaryPreferences: userMetadata.dietary_preferences || []
      }
    }
  } catch (error: any) {
    console.error('Error fetching user profile:', error)
    return { error: 'Không thể tải thông tin hồ sơ.' }
  }
}

export async function updateUserProfile(payload: {
  fullName: string;
  phone: string;
  deskLocation?: string;
  dietaryPreferences?: string[];
}): Promise<{ success?: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'Chưa đăng nhập.' }
    }

    if (!payload.fullName.trim()) {
      return { error: 'Họ và tên không được để trống.' }
    }

    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/
    if (!phoneRegex.test(payload.phone)) {
      return { error: 'Số điện thoại không hợp lệ (cần 10 chữ số, ví dụ 0901234567).' }
    }

    // Check duplicate phone if phone changed
    const existingUser = await prisma.user.findFirst({
      where: {
        phone: payload.phone,
        NOT: { id: user.id }
      }
    })

    if (existingUser) {
      return { error: 'Số điện thoại này đã được đăng ký bởi tài khoản khác.' }
    }

    // 1. Update Prisma User
    await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
      }
    })

    // 2. Update Supabase User Metadata
    await supabase.auth.updateUser({
      data: {
        full_name: payload.fullName.trim(),
        desk_location: payload.deskLocation?.trim() || '',
        dietary_preferences: payload.dietaryPreferences || []
      }
    })

    revalidatePath('/customer/profile')
    return { success: true }
  } catch (error: any) {
    console.error('Error updating user profile:', error)
    return { error: 'Có lỗi xảy ra khi cập nhật hồ sơ.' }
  }
}

export async function updateUserPassword(newPassword: string): Promise<{ success?: boolean; error?: string }> {
  try {
    if (!newPassword || newPassword.length < 6) {
      return { error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' }
    }

    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })

    if (error) {
      return { error: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error updating password:', error)
    return { error: 'Không thể cập nhật mật khẩu.' }
  }
}
```

- [ ] **Step 2: Commit Task 1**

```bash
git add src/app/actions/profile.ts
git commit -m "feat: add profile server actions for fetching, updating info, and password reset"
```

---

### Task 2: Bento Grid User Profile Page Component

**Files:**
- Create: `src/app/(customer)/customer/profile/page.tsx`

**Interfaces:**
- Consumes: `getUserProfile`, `updateUserProfile`, `updateUserPassword`, `signOutAction` from `@/app/actions/auth` and `@/app/actions/profile`.
- Produces: Complete responsive Client Component at `/customer/profile`.

- [ ] **Step 1: Create `src/app/(customer)/customer/profile/page.tsx`**

```tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  Phone, 
  Mail, 
  Building2, 
  MapPin, 
  Wallet, 
  CreditCard, 
  Lock, 
  LogOut, 
  Check, 
  Sparkles, 
  ShieldCheck, 
  ArrowLeft,
  Loader2,
  AlertCircle,
  QrCode,
  History,
  Save,
  CheckCircle2,
  Utensils
} from "lucide-react";
import Link from "next/link";
import { getUserProfile, updateUserProfile, updateUserPassword, UserProfileData } from "@/app/actions/profile";
import { signOutAction } from "@/app/actions/auth";

const DIETARY_OPTIONS = [
  { id: "vegan", label: "Món Chay", color: "bg-emerald-100 text-emerald-800 border-emerald-300" },
  { id: "low_carb", label: "Low-Carb", color: "bg-orange-100 text-orange-800 border-orange-300" },
  { id: "high_protein", label: "Giàu Đạm (Protein)", color: "bg-blue-100 text-blue-800 border-blue-300" },
  { id: "keto", label: "Keto", color: "bg-purple-100 text-purple-800 border-purple-300" },
  { id: "low_cal", label: "Ít Calo", color: "bg-teal-100 text-teal-800 border-teal-300" },
  { id: "no_onion", label: "Không Hành", color: "bg-amber-100 text-amber-800 border-amber-300" },
  { id: "no_spicy", label: "Không Cay", color: "bg-rose-100 text-rose-800 border-rose-300" },
  { id: "no_seafood", label: "Dị Ứng Hải Sản", color: "bg-red-100 text-red-800 border-red-300" },
];

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function UserProfilePage() {
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  
  // Toast Notification state
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Editable Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [deskLocation, setDeskLocation] = useState("");
  const [selectedDiets, setSelectedDiets] = useState<string[]>([]);

  // Password state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Pay QR Modal state
  const [showQrModal, setShowQrModal] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const res = await getUserProfile();
      if (res.data) {
        setProfile(res.data);
        setFullName(res.data.fullName || "");
        setPhone(res.data.phone || "");
        setDeskLocation(res.data.deskLocation || "");
        setSelectedDiets(res.data.dietaryPreferences || []);
      } else if (res.error) {
        showToast(res.error, "error");
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateUserProfile({
      fullName,
      phone,
      deskLocation,
      dietaryPreferences: selectedDiets
    });
    setSavingProfile(false);

    if (res.success) {
      showToast("Cập nhật thông tin hồ sơ thành công!", "success");
    } else if (res.error) {
      showToast(res.error, "error");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("Mật khẩu xác nhận không khớp.", "error");
      return;
    }
    setChangingPassword(true);
    const res = await updateUserPassword(newPassword);
    setChangingPassword(false);

    if (res.success) {
      showToast("Đổi mật khẩu thành công!", "success");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordModal(false);
    } else if (res.error) {
      showToast(res.error, "error");
    }
  };

  const toggleDiet = (id: string) => {
    if (selectedDiets.includes(id)) {
      setSelectedDiets(selectedDiets.filter(d => d !== id));
    } else {
      setSelectedDiets([...selectedDiets, id]);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f9f9ff]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-[#006948]" />
          <p className="text-[#3d4a42] font-medium text-sm">Đang tải hồ sơ cá nhân...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#f9f9ff] p-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
        <h2 className="text-xl font-bold text-[#111c2d]">Không tìm thấy thông tin hồ sơ</h2>
        <p className="text-[#6d7a72] text-sm mt-1 mb-4">Vui lòng đăng nhập lại để xem hồ sơ cá nhân.</p>
        <Link 
          href="/login"
          className="px-5 py-2.5 bg-[#006948] text-white rounded-xl font-semibold shadow-lg hover:bg-[#005137] transition"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const debtPercent = Math.min(Math.round((profile.currentDebt / profile.debtLimit) * 100), 100);
  const remainingCredit = Math.max(profile.debtLimit - profile.currentDebt, 0);

  return (
    <div className="min-h-screen bg-[#f9f9ff] text-[#111c2d] pb-16">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-sm font-medium ${
              toast.type === "success" 
                ? "bg-emerald-900 text-emerald-100 border-emerald-700" 
                : "bg-rose-900 text-rose-100 border-rose-700"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Top Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link 
            href="/customer" 
            className="flex items-center gap-2 text-sm font-semibold text-[#006948] hover:text-[#005137] transition"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại Thực Đơn
          </Link>
          <h1 className="text-base font-bold text-[#111c2d]">Hồ Sơ Cá Nhân</h1>
          <form action={signOutAction}>
            <button 
              type="submit" 
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Đăng xuất
            </button>
          </form>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 mt-6">
        <div className="grid grid-cols-12 gap-6">

          {/* CARD 1: HERO PROFILE BANNER (12 cols) */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-12 rounded-3xl overflow-hidden bg-linear-to-r from-[#006948] via-[#00855d] to-[#005137] text-white p-6 sm:p-8 shadow-xl relative"
          >
            <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
              <Utensils className="w-64 h-64 -mr-10 -mt-10" />
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
              <div className="relative">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/20 backdrop-blur-md border-4 border-white/40 flex items-center justify-center text-3xl font-black text-white shadow-2xl overflow-hidden">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt={profile.fullName} className="w-full h-full object-cover" />
                  ) : (
                    profile.fullName.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="absolute bottom-1 right-1 bg-emerald-400 border-2 border-white w-5 h-5 rounded-full" title="Tài khoản hoạt động" />
              </div>

              <div className="text-center sm:text-left flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{profile.fullName}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/20 backdrop-blur-md text-emerald-100 border border-white/30 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" /> {profile.role}
                  </span>
                </div>
                
                <p className="text-emerald-100/90 text-sm flex items-center justify-center sm:justify-start gap-1.5 mb-3">
                  <Mail className="w-4 h-4 opacity-80" /> {profile.email}
                </p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-medium">
                  <span className="px-3 py-1 bg-white/10 rounded-xl backdrop-blur-xs flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-amber-300" /> {profile.companyName}
                  </span>
                  <span className="px-3 py-1 bg-white/10 rounded-xl backdrop-blur-xs flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-300" /> {profile.companyAddress}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* CARD 2: SMART CREDIT DASHBOARD (6 cols Desktop / 12 cols Mobile) */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="col-span-12 lg:col-span-6 bento-card bg-white"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-50 text-[#006948]">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#111c2d]">Thẻ Công Nợ Smart Credit</h3>
                  <p className="text-xs text-[#6d7a72]">Hạn mức mua trước trả sau</p>
                </div>
              </div>
              <span className="px-2.5 py-1 text-xs font-bold bg-emerald-100 text-[#006948] rounded-full">
                Khả dụng
              </span>
            </div>

            {/* Credit Numbers */}
            <div className="grid grid-cols-2 gap-3 p-4 bg-[#f9f9ff] rounded-2xl border border-gray-100 mb-4">
              <div>
                <span className="text-xs font-semibold text-[#6d7a72] block">Nợ hiện tại</span>
                <span className="text-xl font-black text-rose-600">
                  {formatPrice(profile.currentDebt)} <span className="text-xs">đ</span>
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-[#6d7a72] block">Hạn mức còn lại</span>
                <span className="text-xl font-black text-[#006948]">
                  {formatPrice(remainingCredit)} <span className="text-xs">đ</span>
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-5">
              <div className="flex justify-between text-xs font-medium text-[#6d7a72] mb-1.5">
                <span>Đã tiêu dùng: {debtPercent}%</span>
                <span>Tối đa: {formatPrice(profile.debtLimit)} đ</span>
              </div>
              <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden p-0.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${debtPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    debtPercent > 80 ? "bg-rose-500" : debtPercent > 50 ? "bg-amber-500" : "bg-[#006948]"
                  }`}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setShowQrModal(true)}
                className="flex-1 py-2.5 px-3 bg-[#006948] text-white rounded-xl text-xs font-bold hover:bg-[#005137] transition flex items-center justify-center gap-1.5 shadow-md"
              >
                <QrCode className="w-4 h-4" /> Thanh toán nợ ngay
              </button>
              <button
                onClick={() => showToast("Lịch sử công nợ tự động đối soát cuối tháng với Doanh nghiệp.", "success")}
                className="py-2.5 px-3 bg-gray-100 text-[#111c2d] rounded-xl text-xs font-bold hover:bg-gray-200 transition flex items-center justify-center gap-1.5"
              >
                <History className="w-4 h-4" /> Lịch sử
              </button>
            </div>
          </motion.div>

          {/* CARD 3: PERSONAL INFORMATION & DESK LOCATION (6 cols Desktop / 12 cols Mobile) */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="col-span-12 lg:col-span-6 bento-card bg-white"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2.5 rounded-2xl bg-amber-50 text-[#9d4300]">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#111c2d]">Thông Tin Cá Nhân & Giao Hàng</h3>
                <p className="text-xs text-[#6d7a72]">Chi tiết nhận món ăn tại văn phòng</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-[#3d4a42] block mb-1">Họ và tên</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#f9f9ff] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006948]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#3d4a42] block mb-1">Số điện thoại</label>
                  <input 
                    type="text" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#f9f9ff] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006948]"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6d7a72] block mb-1">Email (Cố định)</label>
                  <input 
                    type="email" 
                    value={profile.email}
                    disabled
                    className="w-full px-3.5 py-2 text-sm bg-gray-100 text-gray-500 border border-gray-200 rounded-xl cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#3d4a42] block mb-1">Vị trí nhận đồ (Số tầng / Bàn làm việc)</label>
                <input 
                  type="text" 
                  placeholder="Ví dụ: Tầng 5 - Bàn 5.12 khu IT"
                  value={deskLocation}
                  onChange={(e) => setDeskLocation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#f9f9ff] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006948]"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-2.5 bg-[#006948] text-white rounded-xl text-xs font-bold hover:bg-[#005137] transition flex items-center justify-center gap-1.5 shadow-md mt-2 disabled:opacity-50"
              >
                {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Lưu Thay Đổi Thông Tin
              </button>
            </form>
          </motion.div>

          {/* CARD 4: AI DIETARY PREFERENCES (6 cols Desktop / 12 cols Mobile) */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="col-span-12 lg:col-span-6 bento-card bg-white"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2.5 rounded-2xl bg-purple-50 text-purple-700">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#111c2d]">Ghi Chú Khẩu Vị AI</h3>
                <p className="text-xs text-[#6d7a72]">Giúp AI ưu tiên gợi ý món ăn chuẩn gu của bạn</p>
              </div>
            </div>

            <p className="text-xs text-[#6d7a72] mb-3">
              Nhấp chọn các nhãn khẩu vị và chế độ ăn uống bạn quan tâm:
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              {DIETARY_OPTIONS.map((item) => {
                const isSelected = selectedDiets.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleDiet(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                      isSelected 
                        ? "bg-[#006948] text-white border-[#006948] shadow-xs" 
                        : "bg-gray-50 text-[#3d4a42] border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-gray-800 transition flex items-center justify-center gap-1.5"
            >
              {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Cập Nhật Gu Ăn Uống AI
            </button>
          </motion.div>

          {/* CARD 5: SECURITY & ACCOUNT (6 cols Desktop / 12 cols Mobile) */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="col-span-12 lg:col-span-6 bento-card bg-white"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-700">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-[#111c2d]">Bảo Mật & Đổi Mật Khẩu</h3>
                <p className="text-xs text-[#6d7a72]">Quản lý quyền truy cập tài khoản</p>
              </div>
            </div>

            {!showPasswordModal ? (
              <div className="space-y-3">
                <div className="p-3 bg-[#f9f9ff] rounded-2xl border border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#3d4a42]">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Trạng thái bảo mật: An toàn
                  </div>
                  <span className="text-xs text-gray-400">OAuth / JWT</span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPasswordModal(true)}
                  className="w-full py-2.5 px-4 bg-gray-100 text-[#111c2d] rounded-xl text-xs font-bold hover:bg-gray-200 transition flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-4 h-4" /> Đổi Mật Khẩu
                </button>
              </div>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#3d4a42] block mb-1">Mật khẩu mới</label>
                  <input 
                    type="password" 
                    placeholder="Ít nhất 6 ký tự"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#f9f9ff] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006948]"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#3d4a42] block mb-1">Xác nhận mật khẩu mới</label>
                  <input 
                    type="password" 
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#f9f9ff] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006948]"
                    required
                  />
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-200 transition"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={changingPassword}
                    className="flex-1 py-2 bg-[#006948] text-white rounded-xl text-xs font-bold hover:bg-[#005137] transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {changingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : "Lưu mật khẩu"}
                  </button>
                </div>
              </form>
            )}
          </motion.div>

        </div>
      </main>

      {/* QR CODE PAYMENT MODAL */}
      <AnimatePresence>
        {showQrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl relative"
            >
              <h3 className="text-lg font-bold text-[#111c2d] mb-1">Thanh Toán Công Nợ VietQR</h3>
              <p className="text-xs text-[#6d7a72] mb-4">Quét mã QR để chuyển khoản trực tiếp</p>

              <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 inline-block mb-4">
                <img 
                  src={`https://img.vietqr.io/image/MB-0348733221-compact2.png?amount=${profile.currentDebt}&addInfo=THANHTOANNO%20${profile.phone}`}
                  alt="VietQR Payment"
                  className="w-48 h-48 mx-auto object-contain"
                />
              </div>

              <div className="text-xs font-semibold text-[#3d4a42] space-y-1 mb-5">
                <p>Số tiền: <span className="text-rose-600 font-bold text-sm">{formatPrice(profile.currentDebt)} đ</span></p>
                <p className="text-gray-500 font-mono text-[11px]">Cú pháp: THANHTOANNO {profile.phone}</p>
              </div>

              <button
                onClick={() => setShowQrModal(false)}
                className="w-full py-2.5 bg-[#006948] text-white rounded-xl text-xs font-bold hover:bg-[#005137] transition"
              >
                Đóng
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2: Commit Task 2**

```bash
git add src/app/\(customer\)/customer/profile/page.tsx
git commit -m "feat: add modern Bento Grid user profile page component with credit dashboard"
```

---

### Task 3: Verification & Integration Test

- [ ] **Step 1: Run TypeScript compiler to ensure no type errors**

Run: `npx tsc --noEmit`
Expected: No type errors.

- [ ] **Step 2: Verify code build with Next.js**

Run: `npm run build`
Expected: Build succeeds with `/customer/profile` generated as a dynamic route.

- [ ] **Step 3: Commit Task 3**

```bash
git commit --allow-empty -m "chore: verify user profile implementation and build"
```
