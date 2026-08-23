# User Profile & Header Quick Popover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a high-aesthetic, responsive User Profile feature comprising a Header Avatar Quick Popover Menu and a dedicated 4-tab Bento Profile Page (`/customer/profile`).

**Architecture:** Next.js App Router layout group `(customer)`, React Client Components (`"use client"`), Framer Motion (`motion/react`) for smooth tab sliding animations and popover transitions, Lucide React icons, and Tailwind CSS / custom design tokens (`bg-background-custom`, `bg-surface-container-low`, `primary`).

**Tech Stack:** Next.js 15, React 19, TypeScript, Framer Motion (`motion/react`), Lucide React, Tailwind CSS.

## Global Constraints
- Naming convention: Follow existing camelCase / React component PascalCase conventions.
- Design Aesthetics: Match `Tiệm Ăn Smart` dark/light green theme palette (`bg-background-custom`, `bg-surface-container-low`, `primary`, `on-surface`).
- Responsive: Fully functional and visually appealing on both Desktop (md) and Mobile viewports.
- No dummy breaking fallbacks; preserve existing auth actions (`signOutAction`).

---

### Task 1: Create `UserProfilePopover` Component

**Files:**
- Create: `src/components/ui/UserProfilePopover.tsx`

**Interfaces:**
- Consumes: `signOutAction` from `@/app/actions/auth`, Lucide icons (`User`, `History`, `Utensils`, `Settings`, `LogOut`, `ChevronRight`, `Wallet`).
- Produces: `UserProfilePopover` component taking props: `{ isOpen: boolean; onClose: () => void; debt: number; debtLimit: number }`.

- [ ] **Step 1: Create `src/components/ui/UserProfilePopover.tsx`**

```tsx
"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  History, 
  Utensils, 
  Settings, 
  LogOut, 
  ChevronRight,
  Wallet,
  CheckCircle2
} from "lucide-react";
import { signOutAction } from "@/app/actions/auth";

interface UserProfilePopoverProps {
  isOpen: boolean;
  onClose: () => void;
  debt: number;
  debtLimit: number;
}

export function UserProfilePopover({ isOpen, onClose, debt, debtLimit }: UserProfilePopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const debtRatio = Math.min(100, Math.round((debt / debtLimit) * 100));

  // Format currency
  const formatPrice = (price: number) => {
    return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={popoverRef}
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="absolute right-0 top-12 w-76 bg-white/95 backdrop-blur-md border border-outline-variant/30 rounded-2xl shadow-2xl z-50 overflow-hidden"
        >
          {/* User Header */}
          <div className="p-4 bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container border-b border-outline-variant/20 flex items-center gap-3">
            <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAVeABTNhAB4VR9nkBdSyMZUYITURxRoSBIE-xLica_fSEI-SAWDfobLfukdfSl9c3sK_E3Pp3Ffm8doqaGv81FOE3TOkRqnLLLfM8wI7T8Spa_Qlntb3xYctGqudN2KQk_RJEUb8a6kKXNsMqQuSVdb5nrvkh5yMhgB81PLZ0dxcEfHERIqvjg8EZkD2InO8n3xm4rEAgdJ2r8t7SWQ3iQSbYueuSjvVSTGRli4h9tq_m0wj-ATyV6Dw"
                alt="Profile photo"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="overflow-hidden flex-1">
              <h4 className="font-bold text-sm text-on-surface truncate">Alex Johnson</h4>
              <p className="text-xs text-on-surface-variant/80 truncate">alex.workspace@techglobal.io</p>
              <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" /> Thành viên Doanh nghiệp
              </span>
            </div>
          </div>

          {/* Credit Limit Widget */}
          <div className="p-3.5 mx-3 mt-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
            <div className="flex justify-between items-center text-xs mb-1.5 font-medium">
              <span className="text-on-surface-variant flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5 text-primary" /> Dư nợ công ty
              </span>
              <span className="font-bold text-primary">{formatPrice(debt)}đ</span>
            </div>
            <div className="w-full bg-outline-variant/20 rounded-full h-2 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  debtRatio > 80 ? "bg-error-custom" : debtRatio > 50 ? "bg-amber-500" : "bg-primary"
                }`}
                style={{ width: `${debtRatio}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-outline mt-1 font-semibold">
              <span>Hạn mức: {formatPrice(debtLimit)}đ</span>
              <span>{debtRatio}%</span>
            </div>
          </div>

          {/* Nav Actions */}
          <div className="p-2 space-y-0.5">
            <Link
              href="/customer/profile"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-primary" />
                <span>Hồ sơ cá nhân</span>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/customer/profile?tab=dietary"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Utensils className="w-4 h-4 text-primary" />
                <span>Khẩu vị & Ghi chú bếp</span>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              href="/customer/profile?tab=security"
              onClick={onClose}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <Settings className="w-4 h-4 text-primary" />
                <span>Cài đặt & Bảo mật</span>
              </div>
              <ChevronRight className="w-4 h-4 text-outline group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Footer Logout */}
          <div className="p-2 border-t border-outline-variant/20 bg-surface-container-low/50">
            <button
              onClick={async () => {
                onClose();
                await signOutAction();
                window.location.href = "/login";
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-error-custom hover:bg-error-container/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Run build/check typescript compilation**
Run: `npx tsc --noEmit` or verify file syntax.
Expected: Clean build with zero TypeScript errors.

- [ ] **Step 3: Commit**
```bash
git add src/components/ui/UserProfilePopover.tsx
git commit -m "feat(ui): add UserProfilePopover component for header avatar menu"
```

---

### Task 2: Create User Profile Page (`src/app/(customer)/customer/profile/page.tsx`)

**Files:**
- Create: `src/app/(customer)/customer/profile/page.tsx`

**Interfaces:**
- Consumes: Next.js Link, Framer Motion (`motion`, `AnimatePresence`), Lucide React icons, `formatPrice` utility.
- Produces: Dedicated page route at `/customer/profile` featuring Hero Header Card & 4 interactive tabs.

- [ ] **Step 1: Create `src/app/(customer)/customer/profile/page.tsx`**

```tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  MapPin,
  Building,
  Phone,
  Mail,
  ShieldCheck,
  Utensils,
  AlertTriangle,
  FileText,
  Wallet,
  Activity,
  Lock,
  Bell,
  Camera,
  Check,
  ArrowLeft,
  Save,
  CreditCard,
  CheckCircle2,
  Calendar,
  Sparkles,
  Flame
} from "lucide-react";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function CustomerProfilePage() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "personal";

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [toastMessage, setToastMessage] = useState<string>("");

  // Tab 1 state: Personal & Delivery
  const [fullName, setFullName] = useState("Alex Johnson");
  const [phone, setPhone] = useState("0901234567");
  const [email] = useState("alex.workspace@techglobal.io");
  const [company, setCompany] = useState("TechGlobal Solutions");
  const [building, setBuilding] = useState("Tòa nhà Bitexco Financial Tower");
  const [floor, setFloor] = useState("Tầng 8, Phòng 802");
  const [deskNote, setDeskNote] = useState("Bàn 12 - Khu R&D (Gần cửa kính phía Đông)");

  // Tab 2 state: Dietary preferences & kitchen notes
  const [preferences, setPreferences] = useState({
    eatClean: true,
    highProtein: true,
    lowCal: false,
    vegan: false,
    lowCarb: false,
    keto: false
  });
  const [allergies, setAllergies] = useState<string[]>(["Tôm/Hải sản", "Đậu nành"]);
  const [newAllergy, setNewAllergy] = useState("");
  const [kitchenNote, setKitchenNote] = useState("Nước sốt để riêng, cơm bớt ngọt, không dùng mì chính (MSG).");

  // Tab 3 state: Financial & Debt
  const [currentDebt] = useState(120000);
  const [debtLimit] = useState(300000);

  // Tab 4 state: Security & Settings
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notifyOrderCutoff, setNotifyOrderCutoff] = useState(true);
  const [notifyDeliveryArrival, setNotifyDeliveryArrival] = useState(true);
  const [notifyDebtAlert, setNotifyDebtAlert] = useState(true);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && ["personal", "dietary", "finance", "security"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Đã cập nhật thông tin cá nhân & giao hàng thành công!");
  };

  const handleSaveDietary = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Đã lưu cài đặt khẩu vị & ghi chú nhà bếp!");
  };

  const handleAddAllergy = () => {
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      setAllergies([...allergies, newAllergy.trim()]);
      setNewAllergy("");
    }
  };

  const handleRemoveAllergy = (item: string) => {
    setAllergies(allergies.filter((a) => a !== item));
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      alert("Vui lòng điền đầy đủ thông tin mật khẩu!");
      return;
    }
    if (newPassword !== confirmPassword) {
      alert("Mật khẩu mới và xác nhận mật khẩu không trùng khớp!");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast("Đã cập nhật mật khẩu mới thành công!");
  };

  return (
    <div className="min-h-screen bg-background-custom text-on-background font-sans p-4 md:p-8 space-y-6 max-w-6xl mx-auto">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-primary text-on-primary px-5 py-3 rounded-2xl shadow-xl font-semibold text-sm flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/customer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors bg-surface-container-low px-4 py-2 rounded-xl border border-outline-variant/20"
        >
          <ArrowLeft className="w-4 h-4" /> Trở về Mua cơm
        </Link>
        <span className="text-xs font-bold text-on-surface-variant/70 uppercase tracking-widest">
          Hồ sơ khách hàng
        </span>
      </div>

      {/* HERO BANNER CARD */}
      <div className="bg-gradient-to-r from-primary/15 via-surface-container-low to-surface-container border border-outline-variant/30 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
          
          {/* Avatar with Camera Badge */}
          <div className="relative group flex-shrink-0">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-surface">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAVeABTNhAB4VR9nkBdSyMZUYITURxRoSBIE-xLica_fSEI-SAWDfobLfukdfSl9c3sK_E3Pp3Ffm8doqaGv81FOE3TOkRqnLLLfM8wI7T8Spa_Qlntb3xYctGqudN2KQk_RJEUb8a6kKXNsMqQuSVdb5nrvkh5yMhgB81PLZ0dxcEfHERIqvjg8EZkD2InO8n3xm4rEAgdJ2r8t7SWQ3iQSbYueuSjvVSTGRli4h9tq_m0wj-ATyV6Dw"
                alt={fullName}
                className="w-full h-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => alert("Tính năng tải ảnh đại diện sẽ sẵn sàng trong phiên bản tiếp theo!")}
              className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer"
              title="Đổi ảnh đại diện"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* Profile Details */}
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">{fullName}</h1>
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
                <ShieldCheck className="w-3.5 h-3.5" /> Nhân viên chính thức
              </span>
            </div>
            
            <p className="text-sm font-medium text-on-surface-variant flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="flex items-center gap-1"><Building className="w-4 h-4 text-primary" /> {company}</span>
              <span className="hidden md:inline">•</span>
              <span className="flex items-center gap-1"><Mail className="w-4 h-4 text-primary" /> {email}</span>
            </p>

            <p className="text-xs text-on-surface-variant/80 flex items-center justify-center md:justify-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span>{building} — {floor}</span>
            </p>
          </div>
        </div>
      </div>

      {/* PILL NAVIGATION TABS */}
      <div className="flex bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/20 overflow-x-auto gap-1">
        {[
          { id: "personal", label: "Thông tin cá nhân & Giao nhận", icon: User },
          { id: "dietary", label: "Khẩu vị & Ghi chú bếp", icon: Utensils },
          { id: "finance", label: "Tài chính & Dinh dưỡng", icon: Wallet },
          { id: "security", label: "Bảo mật & Cài đặt", icon: Lock }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-3 rounded-xl text-xs md:text-sm font-bold whitespace-nowrap transition-colors flex-1 justify-center ${
                isActive ? "text-on-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="profileActiveTab"
                  className="absolute inset-0 bg-primary rounded-xl shadow-md"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Icon className="w-4 h-4" />
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT AREAS */}
      <div className="bg-surface-container-low border border-outline-variant/20 rounded-3xl p-6 md:p-8">
        
        {/* TAB 1: PERSONAL & DELIVERY */}
        {activeTab === "personal" && (
          <form onSubmit={handleSavePersonal} className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-1">Thông tin cá nhân & Địa điểm giao hàng</h3>
              <p className="text-xs text-on-surface-variant">Cập nhật thông tin để shipper giao suất ăn tận bàn làm việc của bạn.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">Họ và tên</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">Số điện thoại liên hệ</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">Email làm việc (Doanh nghiệp)</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full bg-surface-container border border-outline-variant/30 rounded-xl py-2.5 px-3.5 text-sm text-on-surface-variant/70 cursor-not-allowed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">Công ty / Doanh nghiệp</label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-on-surface-variant">Tòa nhà / Văn phòng</label>
                <input
                  type="text"
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">Số tầng & Số phòng</label>
                <input
                  type="text"
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  placeholder="e.g. Tầng 8, Phòng 802"
                  className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-on-surface-variant">Ghi chú vị trí ngồi tận bàn cho Shipper</label>
                <input
                  type="text"
                  value={deskNote}
                  onChange={(e) => setDeskNote(e.target.value)}
                  placeholder="e.g. Bàn 12 khu vực R&D"
                  className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 bg-primary text-on-primary font-bold px-6 py-3 rounded-xl shadow-md hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" /> Lưu thông tin
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: DIETARY PREFERENCES */}
        {activeTab === "dietary" && (
          <form onSubmit={handleSaveDietary} className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-1">Khẩu vị & Ghi chú mặc định cho Bếp</h3>
              <p className="text-xs text-on-surface-variant">Tiệm Ăn Smart sẽ ưu tiên gợi ý và chế biến món ăn theo yêu cầu của bạn.</p>
            </div>

            {/* Preferred Diet Chips */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant">Chế độ ăn uống ưu tiên</label>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { key: "eatClean", label: "Eat Clean" },
                  { key: "highProtein", label: "Giàu Protein" },
                  { key: "lowCal", label: "Ít Calo" },
                  { key: "vegan", label: "Ăn Chay" },
                  { key: "lowCarb", label: "Low-Carb" },
                  { key: "keto", label: "Keto" }
                ].map((item) => {
                  const isChecked = preferences[item.key as keyof typeof preferences];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setPreferences((prev) => ({ ...prev, [item.key]: !prev[item.key as keyof typeof preferences] }))
                      }
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                        isChecked
                          ? "bg-primary text-on-primary border-primary shadow-sm"
                          : "bg-white text-on-surface-variant border-outline-variant/40 hover:bg-surface-container"
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Allergy Tag Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant">Thực phẩm / Nguyên liệu dị ứng hoặc né tránh</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {allergies.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 bg-error-container/20 text-error-custom px-3 py-1 rounded-lg text-xs font-bold border border-error-custom/30"
                  >
                    {item}
                    <button
                      type="button"
                      onClick={() => handleRemoveAllergy(item)}
                      className="hover:text-red-700 font-bold ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2 max-w-md">
                <input
                  type="text"
                  value={newAllergy}
                  onChange={(e) => setNewAllergy(e.target.value)}
                  placeholder="e.g. Đậu phụng, Tôm, Hành củ..."
                  className="flex-1 bg-white border border-outline-variant/40 rounded-xl py-2 px-3.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleAddAllergy}
                  className="bg-surface-container hover:bg-surface-container-high border border-outline-variant/30 text-on-surface font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                >
                  Thêm né tránh
                </button>
              </div>
            </div>

            {/* Kitchen Note */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-on-surface-variant">Ghi chú mặc định gửi Nhà Bếp</label>
              <textarea
                rows={3}
                value={kitchenNote}
                onChange={(e) => setKitchenNote(e.target.value)}
                placeholder="Nhập yêu cầu như: Nước sốt để riêng, cơm bớt ngọt, không mì chính..."
                className="w-full bg-white border border-outline-variant/40 rounded-xl p-3.5 text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 bg-primary text-on-primary font-bold px-6 py-3 rounded-xl shadow-md hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" /> Cập nhật khẩu vị
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: FINANCIAL & NUTRITION STATS */}
        {activeTab === "finance" && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-1">Tài chính & Thống kê bữa ăn</h3>
              <p className="text-xs text-on-surface-variant">Theo dõi công nợ công ty và chỉ số dinh dưỡng nạp vào trong tháng.</p>
            </div>

            {/* Credit Limit Bento Card */}
            <div className="bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container p-6 rounded-2xl border border-outline-variant/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Công nợ hiện tại</span>
                <h2 className="text-3xl font-black text-primary mt-1">{formatPrice(currentDebt)}đ</h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Hạn mức cho phép: <span className="font-bold">{formatPrice(debtLimit)}đ</span> (Đã dùng {Math.round((currentDebt / debtLimit) * 100)}%)
                </p>
              </div>

              <button
                type="button"
                onClick={() => alert("Mở mã VietQR chuyển khoản thanh toán nợ công ty!")}
                className="flex items-center gap-2 bg-primary text-on-primary font-bold px-5 py-3 rounded-xl shadow-md hover:bg-primary/90 transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" /> Thanh toán nợ ngay
              </button>
            </div>

            {/* Nutrition Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-outline-variant/20 space-y-1">
                <div className="flex justify-between items-center text-primary">
                  <span className="text-xs font-bold text-on-surface-variant">Số suất ăn tháng này</span>
                  <Calendar className="w-4 h-4" />
                </div>
                <p className="text-2xl font-bold text-on-surface">18 bữa</p>
                <p className="text-[10px] text-outline">Đúng tiến độ đặt hàng</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-outline-variant/20 space-y-1">
                <div className="flex justify-between items-center text-amber-500">
                  <span className="text-xs font-bold text-on-surface-variant">Calo trung bình/ngày</span>
                  <Flame className="w-4 h-4" />
                </div>
                <p className="text-2xl font-bold text-on-surface">450 kcal</p>
                <p className="text-[10px] text-outline">Đạt mục tiêu ăn uống lành mạnh</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-outline-variant/20 space-y-1">
                <div className="flex justify-between items-center text-emerald-600">
                  <span className="text-xs font-bold text-on-surface-variant">Protein trung bình</span>
                  <Sparkles className="w-4 h-4" />
                </div>
                <p className="text-2xl font-bold text-on-surface">32 g/bữa</p>
                <p className="text-[10px] text-outline">Giàu đạm cho dân văn phòng</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY & SETTINGS */}
        {activeTab === "security" && (
          <div className="space-y-8">
            {/* Password Change */}
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-on-surface mb-1">Bảo mật tài khoản</h3>
                <p className="text-xs text-on-surface-variant">Thay đổi mật khẩu cá nhân định kỳ để bảo đảm an toàn.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant">Mật khẩu hiện tại</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant">Xác nhận mật khẩu mới</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-white border border-outline-variant/40 rounded-xl py-2.5 px-3.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-primary text-on-primary font-bold px-5 py-2.5 rounded-xl shadow-md hover:bg-primary/90 transition-colors cursor-pointer text-xs"
                >
                  <Lock className="w-3.5 h-3.5" /> Đổi mật khẩu
                </button>
              </div>
            </form>

            <hr className="border-outline-variant/20" />

            {/* Notification Switches */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-on-surface mb-1">Cài đặt thông báo & Nhắc nhở</h3>
                <p className="text-xs text-on-surface-variant">Quản lý nhận thông báo tự động từ hệ thống.</p>
              </div>

              <div className="space-y-3 max-w-2xl">
                {[
                  {
                    title: "Nhắc nhở đặt cơm trước 09:30 AM",
                    desc: "Gửi thông báo nhắc chốt sổ trước giờ khóa sổ 10:00 sáng.",
                    state: notifyOrderCutoff,
                    setter: setNotifyOrderCutoff
                  },
                  {
                    title: "Thông báo khi shipper tới bàn làm việc",
                    desc: "Nhận tin nhắn khi suất ăn đã được giao lên đúng tầng/phòng.",
                    state: notifyDeliveryArrival,
                    setter: setNotifyDeliveryArrival
                  },
                  {
                    title: "Cảnh báo công nợ sắp vượt hạn mức",
                    desc: "Cảnh báo khi dư nợ đạt 80% hạn mức tối đa cho phép.",
                    state: notifyDebtAlert,
                    setter: setNotifyDebtAlert
                  }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-outline-variant/20">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-on-surface">{item.title}</h4>
                      <p className="text-[11px] text-on-surface-variant">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => item.setter(!item.state)}
                      className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${
                        item.state ? "bg-primary" : "bg-outline-variant/40"
                      }`}
                    >
                      <motion.div
                        className="w-4 h-4 rounded-full bg-white shadow-md"
                        animate={{ x: item.state ? 24 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify file syntax**
Run build check.
Expected: Clean compilation.

- [ ] **Step 3: Commit**
```bash
git add src/app/\(customer\)/customer/profile/page.tsx
git commit -m "feat(page): add customer profile page with 4 interactive bento tabs"
```

---

### Task 3: Integrate Popover in Header & Route Navigation

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx:515-525`

**Interfaces:**
- Consumes: `UserProfilePopover` from `@/components/ui/UserProfilePopover`.
- Produces: Avatar button click event toggles `UserProfilePopover`.

- [ ] **Step 1: Import `UserProfilePopover` in `src/app/(customer)/customer/page.tsx`**

Add import at top of `src/app/(customer)/customer/page.tsx`:
```tsx
import { UserProfilePopover } from "@/components/ui/UserProfilePopover";
```

- [ ] **Step 2: Add `showProfilePopover` state in `src/app/(customer)/customer/page.tsx`**

```tsx
const [showProfilePopover, setShowProfilePopover] = useState(false);
```

- [ ] **Step 3: Update Profile Avatar section in header (lines 515-525)**

Replace:
```tsx
{/* Profile */}
<div className="w-9 h-9 rounded-full overflow-hidden border border-outline-variant/30 cursor-pointer hover:ring-2 hover:ring-primary transition-all">
  <img 
    alt="Profile photo" 
    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAVeABTNhAB4VR9nkBdSyMZUYITURxRoSBIE-xLica_fSEI-SAWDfobLfukdfSl9c3sK_E3Pp3Ffm8doqaGv81FOE3TOkRqnLLLfM8wI7T8Spa_Qlntb3xYctGqudN2KQk_RJEUb8a6kKXNsMqQuSVdb5nrvkh5yMhgB81PLZ0dxcEfHERIqvjg8EZkD2InO8n3xm4rEAgdJ2r8t7SWQ3iQSbYueuSjvVSTGRli4h9tq_m0wj-ATyV6Dw" 
    className="w-full h-full object-cover" 
  />
</div>
```
With:
```tsx
{/* Profile Avatar & Popover */}
<div className="relative">
  <button
    type="button"
    onClick={() => setShowProfilePopover(!showProfilePopover)}
    className="w-9 h-9 rounded-full overflow-hidden border border-outline-variant/30 cursor-pointer hover:ring-2 hover:ring-primary transition-all focus:outline-none block"
  >
    <img 
      alt="Profile photo" 
      src="https://lh3.googleusercontent.com/aida-public/AB6AXuAVeABTNhAB4VR9nkBdSyMZUYITURxRoSBIE-xLica_fSEI-SAWDfobLfukdfSl9c3sK_E3Pp3Ffm8doqaGv81FOE3TOkRqnLLLfM8wI7T8Spa_Qlntb3xYctGqudN2KQk_RJEUb8a6kKXNsMqQuSVdb5nrvkh5yMhgB81PLZ0dxcEfHERIqvjg8EZkD2InO8n3xm4rEAgdJ2r8t7SWQ3iQSbYueuSjvVSTGRli4h9tq_m0wj-ATyV6Dw" 
      className="w-full h-full object-cover" 
    />
  </button>

  <UserProfilePopover
    isOpen={showProfilePopover}
    onClose={() => setShowProfilePopover(false)}
    debt={currentDebt}
    debtLimit={debtLimit}
  />
</div>
```

- [ ] **Step 4: Also wire sidebar "Cài đặt hệ thống" button to route or switch tab**

In `src/app/(customer)/customer/page.tsx` line ~415:
Update:
```tsx
<Link 
  href="/customer/profile"
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
    activeTab === "settings" 
      ? "bg-primary text-on-primary font-bold" 
      : "text-on-surface-variant hover:bg-surface-container-high hover:translate-x-1"
  }`}
>
  <Settings className="w-5 h-5" />
  <span className="text-sm font-semibold">Cài đặt & Profile</span>
</Link>
```

- [ ] **Step 5: Verify integration**
Run build test.
Expected: Build passes clean.

- [ ] **Step 6: Commit**
```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "feat(customer): integrate UserProfilePopover in header avatar and link profile"
```

---

### Task 4: Verification & Final Testing

**Files:**
- Test UI functionality, route switching, and responsiveness.

- [ ] **Step 1: Run TypeScript compiler check**
Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 2: Commit final implementation**
```bash
git commit -m "chore: completed user profile & header popover implementation"
```
