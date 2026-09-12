"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  MapPin,
  Building,
  Mail,
  ShieldCheck,
  Utensils,
  Wallet,
  Lock,
  Camera,
  Check,
  ArrowLeft,
  Save,
  CreditCard,
  CheckCircle2,
  Calendar,
  Sparkles,
  Flame,
  Loader2,
} from "lucide-react";

import {
  getCurrentUserProfile,
  updateUserProfile,
  changePasswordAction,
  uploadUserAvatarAction,
  UserProfile,
} from "@/app/actions/auth";
import { ProfileHeroSkeleton, FormFieldsSkeleton, NutritionStatsSkeleton } from "@/components/skeletons/CustomerSkeletons";
import { toast } from "@/lib/toast";
import { useCustomerStore } from "@/stores/useCustomerStore";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

function ProfileContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "personal";

  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [toastMessage, setToastMessage] = useState<string>("");

  // User Profile state
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab 1 state: Personal & Delivery (Khởi tạo rỗng, nạp từ DB)
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");
  const [deskNote, setDeskNote] = useState("");

  // Tab 2 state: Dietary preferences & kitchen notes (Nạp từ DB UserPreference)
  const [preferences, setPreferences] = useState({
    eatClean: false,
    highProtein: false,
    lowCal: false,
    vegan: false,
    lowCarb: false,
    keto: false
  });
  const [allergies, setAllergies] = useState<string[]>([]);
  const [newAllergy, setNewAllergy] = useState("");
  const [kitchenNote, setKitchenNote] = useState("");

  // Tab 3 state: Financial & Debt
  const [currentDebt, setCurrentDebt] = useState(0);
  const [debtLimit, setDebtLimit] = useState(300000);

  // Tab 4 state: Security & Settings
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [notifyOrderCutoff, setNotifyOrderCutoff] = useState(true);
  const [notifyDeliveryArrival, setNotifyDeliveryArrival] = useState(true);
  const [notifyDebtAlert, setNotifyDebtAlert] = useState(true);

  useEffect(() => {
    async function load() {
      setIsLoadingProfile(true);
      try {
        const profile = await getCurrentUserProfile();
        if (profile) {
          setUserProfile(profile);
          setFullName(profile.fullName || "");
          setPhone(profile.phone || "");
          setEmail(profile.email || "");
          setCompany(profile.companyName || "");
          setBuilding(profile.companyAddress || "");
          setCurrentDebt(profile.currentDebt || 0);
          setDebtLimit(profile.debtLimit || 300000);
          if (profile.preferences?.note) {
            setKitchenNote(profile.preferences.note);
          }
          if (profile.preferences?.dislikedTags) {
            setAllergies(profile.preferences.dislikedTags);
          }
          if (profile.preferences?.favoriteTags) {
            const favs = profile.preferences.favoriteTags;
            setPreferences({
              eatClean: favs.includes("eatClean") || favs.includes("eat_clean"),
              highProtein: favs.includes("highProtein") || favs.includes("giàu_đạm"),
              lowCal: favs.includes("lowCal") || favs.includes("ít_calo"),
              vegan: favs.includes("vegan") || favs.includes("món_chay"),
              lowCarb: favs.includes("lowCarb") || favs.includes("low_carb"),
              keto: favs.includes("keto")
            });
          }
        }
      } finally {
        setIsLoadingProfile(false);
      }
    }
    load();
  }, []);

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

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateUserProfile({ fullName, phone });
    if (res.success) {
      toast.success("Cập nhật thành công!", "Đã cập nhật thông tin cá nhân & giao hàng.");
      await useCustomerStore.getState().fetchProfile(true);
    } else {
      toast.error("Lưu thông tin thất bại", res.error || "Không thể lưu thông tin cá nhân.");
    }
  };

  const handleSaveDietary = async (e: React.FormEvent) => {
    e.preventDefault();
    const activePrefKeys = Object.entries(preferences).filter(([_, v]) => v).map(([k]) => k);
    const res = await updateUserProfile({
      favoriteTags: activePrefKeys,
      dislikedTags: allergies,
      note: kitchenNote
    });
    if (res.success) {
      toast.success("Lưu khẩu vị thành công!", "Đã lưu cài đặt khẩu vị & ghi chú nhà bếp.");
      await useCustomerStore.getState().fetchProfile(true);
    } else {
      toast.error("Lưu khẩu vị thất bại", res.error || "Không thể lưu cài đặt khẩu vị.");
    }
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

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh quá lớn!", "Vui lòng chọn ảnh có kích thước dưới 5MB.");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadUserAvatarAction(formData);
      if (res.success && res.avatarUrl) {
        setUserProfile((prev) => (prev ? { ...prev, avatarUrl: res.avatarUrl } : null));
        toast.success("Tải ảnh thành công!", "Ảnh đại diện mới đã được cập nhật.");
        await useCustomerStore.getState().fetchProfile(true);
      } else {
        toast.error("Tải ảnh thất bại!", res.error || "Không thể cập nhật ảnh đại diện.");
      }
    } catch (err: any) {
      toast.error("Lỗi tải ảnh!", err.message || "Đã xảy ra lỗi khi tải ảnh.");
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.warning("Thiếu thông tin!", "Vui lòng điền đầy đủ thông tin mật khẩu!");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Mật khẩu quá ngắn!", "Mật khẩu mới phải chứa ít nhất 8 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Không trùng khớp!", "Mật khẩu mới và xác nhận mật khẩu không giống nhau.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changePasswordAction({ currentPassword, newPassword });
      if (res.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        toast.success("Đổi mật khẩu thành công!", "Mật khẩu mới của bạn đã được cập nhật thành công.");
      } else {
        toast.error("Đổi mật khẩu thất bại!", res.error || "Không thể đổi mật khẩu.");
      }
    } catch (err: any) {
      toast.error("Lỗi đổi mật khẩu!", err.message || "Đã xảy ra lỗi.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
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
      {isLoadingProfile ? (
        <ProfileHeroSkeleton />
      ) : (
        <div className="bg-gradient-to-r from-primary/15 via-surface-container-low to-surface-container border border-outline-variant/30 rounded-3xl p-6 md:p-8 shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 relative z-10">
            
            {/* Avatar with Camera Badge */}
            <div className="relative group flex-shrink-0">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleAvatarChange}
                accept="image/*"
                className="hidden"
              />
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-white shadow-md bg-stone-100 relative flex-shrink-0">
                {userProfile?.avatarUrl ? (
                  <img
                    src={userProfile.avatarUrl}
                    alt={fullName || "User Avatar"}
                    className={`w-full h-full object-cover transition-opacity ${isUploadingAvatar ? "opacity-40" : "opacity-100"}`}
                  />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center bg-primary text-white text-3xl md:text-4xl font-black uppercase transition-opacity ${isUploadingAvatar ? "opacity-40" : "opacity-100"}`}>
                    {fullName ? fullName.trim().charAt(0) : <User className="w-10 h-10" />}
                  </div>
                )}
                {isUploadingAvatar && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAvatar}
                className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer disabled:opacity-50"
                title="Đổi ảnh đại diện"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Details */}
            <div className="flex-1 text-center md:text-left space-y-2">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">{fullName || "..."}</h1>
                <span className="inline-flex items-center gap-1 text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
                  <ShieldCheck className="w-3.5 h-3.5" /> Nhân viên chính thức
                </span>
              </div>
              
              <p className="text-sm font-medium text-on-surface-variant flex flex-wrap items-center justify-center md:justify-start gap-3">
                <span className="flex items-center gap-1"><Building className="w-4 h-4 text-primary" /> {company || "..."}</span>
                <span className="hidden md:inline">•</span>
                <span className="flex items-center gap-1"><Mail className="w-4 h-4 text-primary" /> {email || "..."}</span>
              </p>

              <p className="text-xs text-on-surface-variant/80 flex items-center justify-center md:justify-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                <span>{building} — {floor}</span>
              </p>
            </div>
          </div>
        </div>
      )}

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
      {isLoadingProfile ? (
        <FormFieldsSkeleton />
      ) : (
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
            {isLoadingProfile ? (
              <div className="bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container p-6 rounded-2xl border border-outline-variant/30 animate-pulse space-y-2">
                <div className="h-3.5 w-32 bg-surface-container-high rounded-md" />
                <div className="h-8 w-44 bg-surface-container-high rounded-lg" />
                <div className="h-3.5 w-60 bg-surface-container-high rounded-md" />
              </div>
            ) : (
              <div className="bg-gradient-to-r from-primary/10 via-surface-container-low to-surface-container p-6 rounded-2xl border border-outline-variant/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Công nợ hiện tại</span>
                  <h2 className="text-3xl font-black text-primary mt-1">{formatPrice(currentDebt)}đ</h2>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Hạn mức cho phép: <span className="font-bold">{formatPrice(debtLimit)}đ</span> (Đã dùng {Math.round((currentDebt / debtLimit) * 100)}%)
                  </p>
                </div>

                <Link
                  href="/customer"
                  className="flex items-center gap-2 bg-primary text-on-primary font-bold px-5 py-3 rounded-xl shadow-md hover:bg-primary/90 transition-colors cursor-pointer text-xs"
                >
                  <CreditCard className="w-4 h-4" /> Mở thanh toán VietQR
                </Link>
              </div>
            )}

            {/* Nutrition Stats Cards */}
            {isLoadingProfile ? (
              <NutritionStatsSkeleton />
            ) : (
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
            )}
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
                  disabled={isChangingPassword}
                  className="flex items-center gap-2 bg-primary text-on-primary font-bold px-5 py-2.5 rounded-xl shadow-md hover:bg-primary/90 transition-colors cursor-pointer text-xs disabled:opacity-50"
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> Đổi mật khẩu
                    </>
                  )}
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
      )}
    </div>
  );
}

export default function CustomerProfilePage() {
  return (
    <div className="min-h-screen bg-background-custom text-on-background font-sans p-4 md:p-8 max-w-6xl mx-auto">
      <Suspense fallback={<div className="p-8 text-center text-sm font-semibold text-primary">Đang tải hồ sơ...</div>}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
