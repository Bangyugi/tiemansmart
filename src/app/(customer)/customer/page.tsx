"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "@/lib/toast";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Clock,
  Wallet,
  Leaf,
  Flame,
  Sparkles,
  Search,
  Bell,
  Settings,
  History,
  HelpCircle,
  Menu,
  X,
  ChevronRight,
  Info,
  Check,
  ArrowRight,
  Lock,
  AlertTriangle,
  Zap,
  CheckSquare,
  Calendar,
  LogOut,
  Loader2,
  ChefHat,
  QrCode,
  Copy,
  RefreshCw,
  ArrowDownRight,
  ArrowUpRight
} from "lucide-react";
import { signOutAction, getCurrentUserProfile, UserProfile } from "@/app/actions/auth";
import { getDailyMenuAction } from "@/app/actions/menu";
import {
  createOrderAction,
  cancelOrderAction,
  getCustomerOrdersAction,
  getCustomerDebtDetailsAction,
  CustomerOrderDto,
  CustomerDebtDetailsDto
} from "@/app/actions/orders";
import {
  requestDebtPaymentAction,
  getCustomerPaymentRequestsAction,
  CustomerPaymentRequestItemDto
} from "@/app/actions/payments";
import { UserProfilePopover } from "@/components/ui/UserProfilePopover";
import {
  WelcomeCardSkeleton,
  HeaderUserSkeleton,
  AllowanceCardSkeleton,
  CutoffStatusSkeleton,
  WalletSummarySkeleton,
  DishCardSkeleton
} from "@/components/skeletons/CustomerSkeletons";
import { BANK_CONFIG } from "@/lib/bankConfig";

import { useCustomerStore, CustomerDishItem } from "@/stores/useCustomerStore";
import { useCartStore, CartItem } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";

export type { CustomerDishItem };

// Định dạng tiền tệ nhất quán (deterministic) tránh lỗi Hydration Mismatch (SSR và Client)
const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function CustomerPage() {
  // Navigation states
  const [activeTab, setActiveTab] = useState("shop"); // shop | plans | orders | wallet | settings

  // Zustand Stores
  const {
    userProfile,
    isLoadingProfile,
    currentDebt,
    debtLimit,
    todayDishes: dishes,
    isLoadingDishes,
    isTodayLocked,
    cutoffStatus,
    isLoadingCutoff,
    userOrders,
    isLoadingOrders,
    cancellingOrderId,
    transactions,
    isLoadingTransactions,
    paymentRequests,
    isLoadingPaymentRequests,
    weeklyPlans,
    isLoadingWeeklyPlans,
    orderingPlanDate,
    fetchInitialData,
    refreshAllCustomerData,
    fetchOrders: loadOrders,
    fetchDebtDetails: loadDebtDetails,
    fetchPaymentRequests: loadPaymentRequests,
    checkoutOrder,
    cancelOrder,
    submitDebtPayment,
    preOrderWeeklyPlan,
    saveProfileSettings,
  } = useCustomerStore();

  const {
    items: cart,
    orderNote,
    setOrderNote,
    clearCart,
    updateQuantity,
    removeItem: removeFromCart,
    addItem,
  } = useCartStore();

  const {
    isCartOpen: showCart,
    setCartOpen: setShowCart,
    activeManagementView,
    setActiveManagementView,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
  } = useUiStore();

  // Cart animation states
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [flyingParticles, setFlyingParticles] = useState<{ key: number; x: number; y: number }[]>([]);

  // Cut-off time configuration (10:00 AM)
  const [timeRemaining, setTimeRemaining] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  // Payment popup state & requests
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [payingAccrued, setPayingAccrued] = useState(false);
  const [customPayAmount, setCustomPayAmount] = useState<string>("");
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedMemo, setCopiedMemo] = useState(false);

  // Settings states
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileCompany, setProfileCompany] = useState("");
  const [preferences, setPreferences] = useState({
    lowCal: true,
    highProtein: true,
    vegan: false,
    lowCarb: false
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Chào buổi sáng";
    if (hour >= 12 && hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };

  const getTodayKey = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // 1. Tải dữ liệu ban đầu khi load trang
  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // 2. Tự động làm mới dữ liệu ngầm khi chuyển tab
  useEffect(() => {
    refreshAllCustomerData({ silent: true });
  }, [activeTab, refreshAllCustomerData]);

  // 3. Tự động đồng bộ ngầm khi focus lại trang hoặc định kỳ 15 giây
  useEffect(() => {
    const handleSync = () => {
      if (document.visibilityState === "visible") {
        refreshAllCustomerData({ silent: true });
      }
    };

    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleSync);

    const syncTimer = setInterval(handleSync, 15000);

    return () => {
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
      clearInterval(syncTimer);
    };
  }, [refreshAllCustomerData]);

  // Cập nhật Profile form khi profile tải xong
  useEffect(() => {
    if (userProfile) {
      if (userProfile.fullName) setProfileName(userProfile.fullName);
      if (userProfile.phone) setProfilePhone(userProfile.phone);
      if (userProfile.companyName) setProfileCompany(userProfile.companyName);
      if (userProfile.preferences?.favoriteTags) {
        const favs = userProfile.preferences.favoriteTags;
        setPreferences({
          lowCal: favs.includes("lowCal") || favs.includes("ít_calo"),
          highProtein: favs.includes("highProtein") || favs.includes("giàu_đạm"),
          vegan: favs.includes("vegan") || favs.includes("món_chay"),
          lowCarb: favs.includes("lowCarb") || favs.includes("low_carb"),
        });
      }
    }
  }, [userProfile]);

  // Notification states
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfilePopover, setShowProfilePopover] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: number; text: string; time: string; read: boolean }>>([]);

  const cartBouncingRef = useRef<boolean>(false);
  const [bounceCart, setBounceCart] = useState(false);

  // Calc remaining time to 10:00 AM / Server Cutoff Status
  useEffect(() => {
    if (isLoadingCutoff || !cutoffStatus) {
      return;
    }

    const updateCountdown = () => {
      if (isTodayLocked || cutoffStatus.isLocked) {
        setIsLocked(true);
        setTimeRemaining("Đã khóa sổ");
        return;
      }

      // Kiểm tra mốc 10:00 AM
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(10, 0, 0, 0);

      const diff = cutoff.getTime() - now.getTime();
      if (diff <= 0) {
        setIsLocked(true);
        setTimeRemaining("Đã khóa sổ (10:00 sáng)");
      } else {
        setIsLocked(false);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeRemaining(
          `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
        );
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [isLoadingCutoff, isTodayLocked, cutoffStatus]);

  // Scroll to top on initial page load / reload
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Handle adding to cart with rich cursor-anchored animations
  const addToCart = (dish: CustomerDishItem, event?: React.MouseEvent) => {
    if (isLocked) {
      toast.warning("Đã khóa sổ đặt cơm!", "Hệ thống đã đóng lúc 10:00 sáng. Không thể thêm món mới hôm nay.");
      return;
    }

    addItem({ id: dish.id, name: dish.name, price: dish.price, imageUrl: dish.imageUrl }, 1);

    // 1. Button active state animation
    setJustAddedId(dish.id);
    setTimeout(() => setJustAddedId((prev) => (prev === dish.id ? null : prev)), 900);

    // 2. Cursor-anchored particle animation (bay lên chính xác từ vị trí con trỏ chuột)
    if (event) {
      const newParticleKey = Date.now() + Math.random();
      setFlyingParticles((prev) => [
        ...prev,
        { key: newParticleKey, x: event.clientX, y: event.clientY }
      ]);
      setTimeout(() => {
        setFlyingParticles((prev) => prev.filter((p) => p.key !== newParticleKey));
      }, 850);
    }

    // 3. Cart icon bouncing & shaking animation
    setBounceCart(true);
    setTimeout(() => setBounceCart(false), 500);
  };

  // E-commerce math
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const projectedDebt = currentDebt + cartSubtotal;
  const isDebtLimitExceeded = projectedDebt > debtLimit;

  const [loadingCheckout, setLoadingCheckout] = useState(false);

  // Xử lý Đặt hàng thực tế & Ghi nợ tự động
  const handleCheckout = async () => {
    if (isLocked) {
      toast.warning("Hạn chót đặt cơm!", "Hệ thống đã khóa sổ đặt cơm hôm nay lúc 10:00 sáng.");
      return;
    }
    if (cart.length === 0) {
      toast.error("Giỏ hàng trống!", "Vui lòng chọn ít nhất một món ăn trước khi đặt đơn.");
      return;
    }
    if (isDebtLimitExceeded) {
      toast.error("Vượt hạn mức nợ!", `Tổng nợ mới vượt quá hạn mức ${formatPrice(debtLimit)}đ. Vui lòng thanh toán bớt nợ trước khi tiếp tục.`);
      return;
    }

    setLoadingCheckout(true);
    try {
      const res = await checkoutOrder(
        cart.map((item) => ({ dishId: item.id, quantity: item.quantity })),
        orderNote
      );

      if (res.success) {
        setShowCart(false);
        toast.success("Đặt cơm thành công!", `Mã đơn #${res.orderCode} đã được gửi trực tiếp tới nhà bếp.`);
      } else {
        toast.error("Không thể đặt cơm!", res.error);
      }
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error("Lỗi đặt cơm!", "Đã có lỗi xảy ra trong quá trình xử lý đơn hàng.");
    } finally {
      setLoadingCheckout(false);
    }
  };

  // Xử lý Hủy đơn hàng & Hoàn nợ trước 10:00 AM
  const handleCancelOrder = async (orderId: string, orderCode: string) => {
    if (isLocked) {
      toast.error("Không thể hủy đơn!", "Hệ thống đã khóa sổ lúc 10:00 sáng.");
      return;
    }

    try {
      const res = await cancelOrder(orderId, orderCode);
      if (res.success) {
        toast.success("Hủy đơn thành công!", `Đơn hàng #${orderCode} đã được hủy và hoàn lại tiền vào ví nợ.`);
      } else {
        toast.error("Không thể hủy đơn!", res.error);
      }
    } catch (err) {
      console.error("Cancel order error:", err);
      toast.error("Lỗi hủy đơn!", "Không thể hoàn tất việc hủy đơn hàng.");
    }
  };

  // Filter dishes based on Category & Search
  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory =
      categoryFilter === "all" ||
      dish.category === categoryFilter ||
      dish.tags.some((t) => {
        const tagNorm = t.toLowerCase().replace(/\s+/g, "_");
        if (categoryFilter === "protein") return tagNorm.includes("protein") || tagNorm.includes("đạm");
        if (categoryFilter === "vegan") return tagNorm.includes("chay");
        if (categoryFilter === "low_cal") return tagNorm.includes("ít_calo") || tagNorm.includes("calo");
        if (categoryFilter === "low_carb") return tagNorm.includes("carb");
        return tagNorm === categoryFilter;
      });

    const matchesSearch =
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen flex bg-background-custom text-on-background font-sans overflow-x-hidden">

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-h-screen pb-24 md:pb-8 transition-all">

        {/* MODERN STICKY HEADER */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/90 shadow-sm transition-all">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">

            {/* BRAND LOGO */}
            <button
              type="button"
              onClick={() => setActiveTab("shop")}
              className="flex items-center gap-2 sm:gap-2.5 group cursor-pointer text-left focus:outline-none shrink-0"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:scale-105 transition-all">
                <Leaf className="w-5 h-5 fill-white/10" />
              </div>
              <div className="flex flex-col">
                <span className="text-base sm:text-lg font-black text-primary tracking-tight leading-none">
                  Tiệm Ăn <span className="text-stone-900">Smart</span>
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-on-surface-variant/70 uppercase tracking-widest mt-0.5">
                  Office Dining
                </span>
              </div>
            </button>

            {/* CENTER 3-TAB NAVIGATION PILLS (Desktop) */}
            <nav className="hidden lg:flex items-center gap-1 bg-stone-100/90 p-1.5 rounded-2xl border border-stone-200/70 shadow-inner">
              <button
                type="button"
                onClick={() => setActiveTab("shop")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === "shop"
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/60"
                  }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Mua sắm suất ăn</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === "orders"
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/60"
                  }`}
              >
                <History className="w-4 h-4" />
                <span>Đơn cơm của tôi</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("wallet")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === "wallet"
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-200/60"
                  }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Hạn mức & Công nợ</span>
              </button>
            </nav>

            {/* RIGHT CONTROLS: SEARCH, NOTIFICATION, CART, PROFILE */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search bar */}
              <div className="hidden md:flex relative group w-44 xl:w-60">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="Tìm món ăn ngon..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-stone-100/90 border border-stone-200/70 rounded-full py-1.5 pl-9 pr-3 text-xs text-stone-900 focus:outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all shadow-sm"
                />
              </div>

              {/* Notification button */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-stone-600 hover:bg-stone-100 rounded-full transition-colors relative cursor-pointer"
                  title="Thông báo"
                >
                  <Bell className="w-5 h-5" />
                  {notifications.some(n => !n.read) && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error-custom rounded-full animate-ping" />
                  )}
                </button>

                {/* Notification Popover */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2.5 w-80 bg-white border border-stone-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                    <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50/50">
                      <span className="font-bold text-sm text-stone-900">Thông báo</span>
                      <button
                        onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                        className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Đánh dấu đã đọc
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-stone-100">
                      {notifications.map((n) => (
                        <div key={n.id} className="p-3.5 hover:bg-stone-50 transition-colors">
                          <p className="text-xs text-stone-800 font-medium leading-relaxed">{n.text}</p>
                          <span className="text-[10px] text-stone-400 mt-1 block">{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Shopping Cart button with spring bounce animation */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                animate={bounceCart ? { scale: [1, 1.35, 0.9, 1.15, 1], rotate: [0, -14, 14, -6, 0] } : {}}
                transition={{ duration: 0.45, ease: "easeInOut" }}
                onClick={() => setShowCart(true)}
                className="relative flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-primary hover:brightness-105 text-white font-bold transition-all shadow-md shadow-primary/20 cursor-pointer"
              >
                <div className="relative">
                  <ShoppingBag className="w-4.5 h-4.5" />
                  <AnimatePresence>
                    {cart.length > 0 && (
                      <motion.span
                        key={cart.reduce((sum, item) => sum + item.quantity, 0)}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        className="absolute -top-2 -right-2 bg-secondary text-white text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-md border-2 border-white tabular-nums"
                      >
                        {cart.reduce((sum, item) => sum + item.quantity, 0)}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <span className="text-xs font-bold hidden sm:inline">Giỏ cơm</span>
              </motion.button>

              {/* Profile Avatar & Popover Menu */}
              <div className="relative">
                {isLoadingProfile ? (
                  <HeaderUserSkeleton />
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowProfilePopover(!showProfilePopover)}
                    className="w-9 h-9 rounded-full overflow-hidden border border-stone-200 hover:ring-2 hover:ring-primary transition-all focus:outline-none block shadow-sm cursor-pointer"
                  >
                    <img
                      alt="Profile photo"
                      src={userProfile?.avatarUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuAVeABTNhAB4VR9nkBdSyMZUYITURxRoSBIE-xLica_fSEI-SAWDfobLfukdfSl9c3sK_E3Pp3Ffm8doqaGv81FOE3TOkRqnLLLfM8wI7T8Spa_Qlntb3xYctGqudN2KQk_RJEUb8a6kKXNsMqQuSVdb5nrvkh5yMhgB81PLZ0dxcEfHERIqvjg8EZkD2InO8n3xm4rEAgdJ2r8t7SWQ3iQSbYueuSjvVSTGRli4h9tq_m0wj-ATyV6Dw"}
                      className="w-full h-full object-cover"
                    />
                  </button>
                )}

                <UserProfilePopover
                  isOpen={showProfilePopover}
                  onClose={() => setShowProfilePopover(false)}
                  userProfile={userProfile}
                  debt={currentDebt}
                  debtLimit={debtLimit}
                />
              </div>
            </div>
          </div>
        </header>

        {/* WORKSPACE CONTENT BODY */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">

          {/* TAB 1: SHOP (CỬA HÀNG) */}
          {activeTab === "shop" && (
            <>
              {/* Welcome Card */}
              {isLoadingProfile ? (
                <WelcomeCardSkeleton />
              ) : (
                <div className="bento-card bg-gradient-to-br from-surface-container-low to-surface-container flex flex-col md:flex-row items-start md:items-center justify-between relative overflow-hidden p-6">
                  <div className="space-y-2.5 z-10 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 bg-primary/10 text-primary text-[11px] font-bold rounded-md uppercase tracking-wider">Khách hàng V.I.P</span>
                      <span className="text-xs text-on-surface-variant font-medium">Doanh nghiệp: {userProfile?.companyName || "Đang tải..."}</span>
                    </div>
                    <h2 className="text-2xl font-bold text-on-surface tracking-tight">
                      {getGreetingTime()}, {userProfile?.fullName || "Khách hàng"} 👋
                    </h2>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      Hôm nay bạn muốn thiết lập năng lượng với cơm trưa lành mạnh gì? Đừng quên đặt trước 10:00 sáng nhé.
                    </p>
                  </div>

                  {/* Watermark leaf */}
                  <div className="absolute right-6 -bottom-6 opacity-10 pointer-events-none">
                    <Leaf className="w-32 h-32 text-primary" />
                  </div>
                </div>
              )}

              {/* STATUS WIDGETS ROW (Allowance & Cutoff) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* Allowance & Debt status */}
                {isLoadingProfile ? (
                  <AllowanceCardSkeleton />
                ) : (
                  <div className="bento-card flex flex-col justify-between p-5 border border-outline-variant/20">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Hạn mức đặt cơm tuần</span>
                      <Wallet className="w-5 h-5 text-primary" />
                    </div>

                    <div className="space-y-2 mt-auto">
                      <div className="flex justify-between items-baseline">
                        <div>
                          <span className="text-2xl font-bold text-on-surface">{formatPrice(currentDebt / 1000)}k</span>
                          <span className="text-sm text-on-surface-variant ml-1">đã nợ</span>
                        </div>
                        <span className="text-xs text-outline">Hạn mức: {formatPrice(debtLimit / 1000)}kđ</span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-out ${currentDebt > 250000 ? "bg-error-custom" :
                            currentDebt > 180000 ? "bg-secondary-container" : "bg-primary"
                            }`}
                          style={{ width: `${(currentDebt / debtLimit) * 100}%` }}
                        />
                      </div>

                      <div className="flex justify-between items-center text-[10px] font-bold">
                        <span className={currentDebt > 220000 ? "text-error-custom animate-pulse" : "text-outline"}>
                          {currentDebt > 220000 ? "⚠️ Sắp chạm hạn mức chặn!" : "Trạng thái nợ an toàn"}
                        </span>
                        <span className="text-outline">{((currentDebt / debtLimit) * 100).toFixed(0)}% đã dùng</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cut-off Countdown timer */}
                {(isLoadingCutoff || !cutoffStatus || timeRemaining === "") ? (
                  <CutoffStatusSkeleton />
                ) : (
                  <div className={`bento-card flex flex-col justify-center p-5 relative overflow-hidden transition-colors border duration-300 ${isLocked
                    ? "bg-error-container/10 border-error-container/30"
                    : "bg-secondary-container/10 border-secondary-container/20"
                    }`}>
                    <div className="absolute right-4 top-4 opacity-15 pointer-events-none">
                      <Clock className={`w-20 h-20 ${isLocked ? "text-error-custom" : "text-primary"}`} />
                    </div>

                    <div className="relative z-10 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Clock className={`w-4 h-4 ${isLocked ? "text-error-custom" : "text-primary"}`} />
                        <span className={`text-xs font-bold uppercase tracking-wider ${isLocked ? "text-error-custom" : "text-primary"
                          }`}>
                          Thời Gian Khóa Sổ Đặt Cơm
                        </span>
                      </div>

                      <div className={`text-3xl font-bold tracking-tight tabular-nums ${isLocked ? "text-error-custom" : "text-primary"
                        }`}>
                        {timeRemaining}
                      </div>

                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {isLocked
                          ? (cutoffStatus?.message || "Đã đóng hệ thống đặt cơm hôm nay. Vui lòng liên hệ Admin nếu muốn bổ sung khẩn cấp.")
                          : "Hệ thống tự động khóa tính năng đặt/hủy món sau 10:00 sáng mỗi ngày."
                        }
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* FOOD MARKETPLACE SECTION */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <h3 className="text-xl font-bold text-on-surface flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary fill-primary/15" />
                    Thực đơn hôm nay
                  </h3>

                  {/* Category tabs */}
                  <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                    {[
                      { id: "all", name: "Tất cả" },
                      { id: "protein", name: "Giàu Đạm" },
                      { id: "vegan", name: "Món Chay" },
                      { id: "low_cal", name: "Ít Calo" },
                      { id: "com-van-phong", name: "Cơm Văn Phòng" },
                      { id: "bun-pho-mi", name: "Bún / Phở" },
                      { id: "do-uong-trang-mieng", name: "Đồ Uống" }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setCategoryFilter(tab.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 border border-transparent cursor-pointer ${categoryFilter === tab.id
                          ? "bg-primary text-on-primary shadow-sm"
                          : "bg-surface-container hover:bg-surface-container-high text-on-surface-variant border-outline-variant/20"
                          }`}
                      >
                        {tab.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Food Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {isLoadingDishes ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <DishCardSkeleton key={i} />
                    ))
                  ) : dishes.length === 0 ? (
                    <div className="col-span-full bento-card py-16 text-center flex flex-col items-center justify-center gap-3 bg-white border border-outline-variant/20">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                        <ChefHat className="w-7 h-7" />
                      </div>
                      <h4 className="text-base font-bold text-on-surface">Đầu bếp đang chuẩn bị thực đơn cho hôm nay!</h4>
                      <p className="text-xs text-on-surface-variant max-w-md leading-relaxed">
                        Thực đơn trưa hôm nay đang được cập nhật và sẽ xuất bản trong ít phút. Bạn vui lòng quay lại sau nhé!
                      </p>
                    </div>
                  ) : filteredDishes.length > 0 ? (
                    filteredDishes.map((dish) => (
                      <div key={dish.id} className="bento-card p-0 flex flex-col group overflow-hidden border border-surface-container bg-white hover:shadow-md transition-all">
                        {/* Dish Image */}
                        <div className="h-44 w-full relative overflow-hidden bg-surface-container-low shrink-0">
                          <img
                            alt={dish.name}
                            src={dish.imageUrl}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5 max-w-[80%]">
                            {dish.tags.slice(0, 3).map((tag, idx) => (
                              <span
                                key={idx}
                                className={`px-2 py-0.5 text-[10px] font-bold rounded-lg shadow-sm backdrop-blur-md ${tag.includes("đạm") || tag.includes("Protein") ? "bg-primary/90 text-white" :
                                  tag.includes("chay") || tag.includes("Chay") ? "bg-emerald-600/90 text-white" :
                                    "bg-white/90 text-on-surface"
                                  }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/60 text-white text-[10px] font-semibold rounded-lg backdrop-blur-sm flex items-center gap-1">
                            <Flame className="w-3 h-3 text-primary-fixed-dim fill-primary-fixed-dim" />
                            {dish.calories} kcal
                          </span>
                        </div>

                        {/* Dish Details */}
                        <div className="p-4.5 flex-1 flex flex-col justify-between">
                          <div className="space-y-1">
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="text-base font-bold text-on-surface group-hover:text-primary transition-colors leading-tight line-clamp-1">{dish.name}</h4>
                              <span className="text-base font-bold text-primary shrink-0">{formatPrice(dish.price)}đ</span>
                            </div>
                            <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">{dish.description}</p>
                          </div>

                          <div className="mt-4.5">
                            <motion.button
                              whileTap={{ scale: 0.94 }}
                              onClick={(e) => addToCart(dish, e)}
                              disabled={isLocked}
                              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all bento-shadow cursor-pointer relative overflow-hidden ${isLocked
                                ? "bg-surface-container text-outline cursor-not-allowed border border-outline-variant/20 shadow-none"
                                : justAddedId === dish.id
                                  ? "bg-emerald-600 text-white shadow-emerald-600/30 scale-[1.02]"
                                  : "bg-primary text-on-primary hover:brightness-105"
                                }`}
                            >
                              {justAddedId === dish.id ? (
                                <motion.span
                                  initial={{ scale: 0.6, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  className="flex items-center gap-1.5"
                                >
                                  <Check className="w-4 h-4 stroke-[3]" />
                                  <span>Đã thêm vào giỏ!</span>
                                </motion.span>
                              ) : (
                                <span className="flex items-center gap-1.5">
                                  <ShoppingBag className="w-4 h-4" />
                                  <span>Thêm vào giỏ cơm</span>
                                </span>
                              )}
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 text-center">
                      <p className="text-sm text-outline">Không tìm thấy món ăn nào phù hợp với bộ lọc.</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: ORDERS (ĐƠN HÀNG CỦA TÔI) */}
          {activeTab === "orders" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-lg font-bold text-on-surface flex items-center gap-2">
                  <CheckSquare className="w-5.5 h-5.5 text-primary" />
                  Lịch sử đặt cơm trưa
                </h3>
                <p className="text-xs text-on-surface-variant mt-1">Theo dõi danh sách các đơn hàng đã đặt và quản lý hủy đơn trước 10:00 sáng.</p>
              </div>

              <div className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant/20 text-outline font-bold text-[10px] uppercase tracking-wider bg-surface-container-low/40">
                        <th className="p-4">Mã đơn</th>
                        <th className="p-4">Ngày nhận</th>
                        <th className="p-4">Chi tiết suất ăn</th>
                        <th className="p-4 text-right">Tổng tiền</th>
                        <th className="p-4 text-center">Trạng thái</th>
                        <th className="p-4 text-center">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="text-xs text-on-surface">
                      {isLoadingOrders ? (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-outline">
                            <div className="flex items-center justify-center gap-2">
                              <Loader2 className="w-5 h-5 animate-spin text-primary" />
                              <span>Đang tải danh sách đơn hàng...</span>
                            </div>
                          </td>
                        </tr>
                      ) : userOrders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-on-surface-variant">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <ShoppingBag className="w-10 h-10 text-outline/40" />
                              <p className="text-sm font-semibold">Bạn chưa có đơn đặt cơm nào.</p>
                              <button
                                onClick={() => setActiveTab("shop")}
                                className="mt-2 text-xs font-bold text-primary hover:underline cursor-pointer"
                              >
                                Xem thực đơn & đặt cơm ngay &rarr;
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        userOrders.map((ord) => (
                          <tr key={ord.id} className="border-b border-outline-variant/20 hover:bg-surface-container-low/30 transition-colors">
                            <td className="p-4 font-mono font-bold text-primary">{ord.orderCode}</td>
                            <td className="p-4 font-semibold text-on-surface-variant">{ord.date}</td>
                            <td className="p-4">
                              <div className="space-y-1">
                                {ord.items.map((item) => (
                                  <div key={item.id} className="font-semibold text-on-surface flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>{item.dishName}</span>
                                    <span className="text-[11px] text-outline font-bold">x{item.quantity}</span>
                                  </div>
                                ))}
                                {ord.note && (
                                  <p className="text-[10px] text-amber-700 italic bg-amber-50 px-2 py-0.5 rounded w-fit mt-1">
                                    Ghi chú: {ord.note}
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="p-4 text-right font-black text-on-surface">{formatPrice(ord.totalAmount)}đ</td>
                            <td className="p-4">
                              <div className="flex justify-center">
                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${ord.status === "CANCELLED"
                                  ? "bg-slate-100 text-slate-500 border-slate-200"
                                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  }`}>
                                  {ord.status === "CANCELLED" ? "Đã hủy" : "Chờ xuất bếp"}
                                </span>
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              {ord.status !== "CANCELLED" ? (
                                <button
                                  onClick={() => handleCancelOrder(ord.id, ord.orderCode)}
                                  disabled={isLocked || cancellingOrderId === ord.id}
                                  className="text-[10px] font-bold text-error-custom hover:bg-error-container/10 border border-error-custom/25 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1 mx-auto"
                                >
                                  {cancellingOrderId === ord.id ? (
                                    <>
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                      Đang hủy...
                                    </>
                                  ) : (
                                    "Hủy đơn"
                                  )}
                                </button>
                              ) : (
                                <span className="text-[10px] text-outline font-semibold">—</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WALLET (VÍ CÔNG NỢ) */}
          {activeTab === "wallet" && (
            <div className="space-y-6">

              {/* Wallet top widget */}
              {isLoadingProfile ? (
                <WalletSummarySkeleton />
              ) : (
                <div className="bento-card bg-gradient-to-br from-primary to-primary-container p-6 rounded-2xl text-white shadow-lg border border-primary-container flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5 relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-bl-full -mr-8 -mt-8 pointer-events-none" />

                  <div className="space-y-1.5 z-10 w-full sm:w-auto">
                    <span className="text-[10px] uppercase font-black tracking-wider text-primary-fixed">Ví nợ lũy kế cá nhân</span>
                    <h3 className="text-3xl font-black">{formatPrice(currentDebt)}đ</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-primary-fixed/85 pt-1">
                      <span>Hạn mức cấp: <strong>{formatPrice(debtLimit)}đ</strong></span>
                      <span>•</span>
                      <span>Còn lại: <strong>{formatPrice(Math.max(0, debtLimit - currentDebt))}đ</strong></span>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full sm:w-64 bg-white/20 rounded-full h-2 mt-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${currentDebt > debtLimit * 0.8 ? "bg-amber-300" : "bg-white"
                          }`}
                        style={{ width: `${Math.min(100, Math.round((currentDebt / Math.max(1, debtLimit)) * 100))}%` }}
                      />
                    </div>
                  </div>

                  <div className="z-10 shrink-0 w-full sm:w-auto">
                    <button
                      onClick={() => setShowPaymentModal(true)}
                      className="w-full sm:w-auto bg-white text-primary hover:bg-surface-container-low transition-colors py-3 px-6 rounded-xl text-xs font-black shadow-md cursor-pointer"
                    >
                      Thanh toán công nợ
                    </button>
                  </div>
                </div>
              )}

              {/* YÊU CẦU THANH TOÁN CHỜ DUYỆT */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider flex items-center gap-2">
                    <span>Yêu cầu thanh toán & nạp ví</span>
                    {paymentRequests.filter(r => r.status === 'PENDING').length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                        {paymentRequests.filter(r => r.status === 'PENDING').length} đang chờ duyệt
                      </span>
                    )}
                  </h3>
                  <button
                    onClick={() => loadPaymentRequests()}
                    className="text-xs text-primary font-bold hover:underline cursor-pointer"
                  >
                    Làm mới
                  </button>
                </div>

                {isLoadingPaymentRequests ? (
                  <div className="p-6 bg-white rounded-2xl border border-outline-variant/20 text-center">
                    <Loader2 className="w-5 h-5 animate-spin text-primary mx-auto" />
                  </div>
                ) : paymentRequests.length === 0 ? (
                  <div className="p-5 bg-white rounded-2xl border border-outline-variant/20 text-center text-xs text-outline">
                    Chưa có yêu cầu thanh toán nào. Bấm "Thanh toán công nợ" ở trên để gửi xác nhận chuyển khoản.
                  </div>
                ) : (
                  <div className="bg-white border border-outline-variant/20 rounded-2xl p-4 divide-y divide-outline-variant/15 shadow-sm space-y-2">
                    {paymentRequests.map((req) => (
                      <div key={req.id} className="pt-3 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-primary">{req.requestCode}</span>
                            {req.status === 'PENDING' ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                ⏳ Đang chờ Admin xác nhận
                              </span>
                            ) : req.status === 'APPROVED' ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                ✅ Đã duyệt gạch nợ
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                ❌ Đã từ chối
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-500">
                            Nội dung CK: <span className="font-mono font-bold text-stone-800">{req.transferContent}</span> • {new Date(req.createdAt).toLocaleDateString('vi-VN')} {new Date(req.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          {req.rejectedReason && (
                            <p className="text-[11px] text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100 font-medium">
                              Lý do từ chối: {req.rejectedReason}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-black text-emerald-600">
                            +{formatPrice(req.amount)}đ
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Transactions log */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-on-surface uppercase tracking-wider">Lịch sử biến động số dư nợ (Sổ cái)</h3>
                  <button
                    onClick={() => loadDebtDetails()}
                    className="text-xs text-primary font-bold hover:underline cursor-pointer"
                  >
                    Làm mới
                  </button>
                </div>

                <div className="bg-white border border-outline-variant/20 rounded-2xl p-4 divide-y divide-outline-variant/15 shadow-sm">
                  {isLoadingTransactions ? (
                    <div className="p-8 text-center text-outline flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <span className="text-xs">Đang tải lịch sử giao dịch...</span>
                    </div>
                  ) : transactions.length === 0 ? (
                    <div className="p-8 text-center text-outline text-xs">
                      Chưa có giao dịch công nợ nào phát sinh.
                    </div>
                  ) : (
                    transactions.map((tx) => {
                      const isNegative = tx.amount < 0;
                      const formattedDate = new Date(tx.date).toLocaleDateString('vi-VN') + ' ' +
                        new Date(tx.date).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

                      return (
                        <div key={tx.id} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                          <div>
                            <h4 className="text-xs font-bold text-on-surface">
                              {tx.note || (tx.type === 'ORDER' ? `Đặt cơm trưa #${tx.orderCode || ''}` : tx.type === 'REFUND' ? `Hoàn nợ hủy đơn #${tx.orderCode || ''}` : 'Giao dịch công nợ')}
                            </h4>
                            <span className="text-[10px] text-outline font-semibold mt-0.5 block">
                              {formattedDate} • Loại: {tx.type}
                            </span>
                          </div>
                          <span className={`text-sm font-black ${isNegative ? "text-error-custom" : "text-emerald-600"
                            }`}>
                            {isNegative ? "-" : "+"}{formatPrice(Math.abs(tx.amount))}đ
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          )}

          {/* TAB 5: SETTINGS (CÀI ĐẶT CÁ NHÂN) */}
          {activeTab === "settings" && (
            <div className="bento-card bg-white p-6 border border-outline-variant/20 rounded-2xl space-y-6">

              <div className="pb-3 border-b border-outline-variant/15">
                <h3 className="text-base font-bold text-on-surface">Cấu hình hồ sơ cá nhân</h3>
                <p className="text-[11px] text-outline font-medium mt-0.5">Cập nhật họ tên, số điện thoại và tùy chọn khẩu vị đặt cơm trưa.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                <div className="space-y-1.5">
                  <label className="font-bold text-outline uppercase tracking-wider block text-[10px]">Họ và Tên</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-2.5 px-4 text-on-surface focus:outline-none focus:bg-white focus:border-primary transition-all font-semibold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-outline uppercase tracking-wider block text-[10px]">Số điện thoại chính chủ</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full bg-surface-container-low border border-transparent rounded-xl py-2.5 px-4 text-on-surface focus:outline-none focus:bg-white focus:border-primary transition-all font-semibold"
                  />
                </div>

                <div className="col-span-full space-y-1.5">
                  <label className="font-bold text-outline uppercase tracking-wider block text-[10px]">Doanh nghiệp đối tác</label>
                  <input
                    type="text"
                    value={profileCompany}
                    disabled
                    className="w-full bg-surface-container/60 border border-transparent text-outline rounded-xl py-2.5 px-4 font-semibold cursor-not-allowed"
                  />
                </div>

                <div className="col-span-full space-y-3 pt-3 border-t border-outline-variant/15">
                  <label className="font-bold text-outline uppercase tracking-wider block text-[10px]">Khẩu vị và Chế độ dinh dưỡng quan tâm:</label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {[
                      { key: "lowCal", label: "Ít Calo (Giảm cân/Giữ dáng) 🥦" },
                      { key: "highProtein", label: "Giàu Protein (Tăng cơ/Thể hình) 🥩" },
                      { key: "vegan", label: "Ăn Chay (Thanh lọc/Thuần chay) 🥗" },
                      { key: "lowCarb", label: "Low-Carb (Hạn chế tinh bột) 🥑" }
                    ].map((pref) => (
                      <label key={pref.key} className="flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-on-surface-variant hover:text-on-surface transition-colors">
                        <input
                          type="checkbox"
                          checked={preferences[pref.key as keyof typeof preferences]}
                          onChange={(e) => setPreferences(prev => ({ ...prev, [pref.key]: e.target.checked }))}
                          className="rounded text-primary focus:ring-primary/20 cursor-pointer"
                        />
                        {pref.label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/15 flex justify-end">
                <button
                  onClick={async () => {
                    setSavingSettings(true);
                    try {
                      const activePrefKeys = Object.entries(preferences)
                        .filter(([_, v]) => v)
                        .map(([k]) => k);

                      const res = await saveProfileSettings({
                        fullName: profileName.trim() || undefined,
                        phone: profilePhone.trim() || undefined,
                        favoriteTags: activePrefKeys,
                      });

                      if (res.success) {
                        toast.success("Cập nhật thành công!", "Đã cập nhật hồ sơ cá nhân và khẩu vị thành công.");
                      } else {
                        toast.error("Lỗi cập nhật!", res.error || "Không thể lưu thông tin.");
                      }
                    } catch (err: unknown) {
                      const errorMsg = err instanceof Error ? err.message : "Đã có lỗi xảy ra";
                      toast.error("Lỗi cập nhật!", errorMsg);
                    } finally {
                      setSavingSettings(false);
                    }
                  }}
                  disabled={savingSettings}
                  className="w-full sm:w-auto bg-primary text-white hover:brightness-105 transition-all py-3 px-8 rounded-xl text-xs font-bold shadow-lg shadow-primary/10 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang lưu...
                    </>
                  ) : (
                    "Lưu cấu hình"
                  )}
                </button>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-2 py-2 pb-safe bg-white/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-40 lg:hidden rounded-t-2xl">
        {[
          { id: "shop", label: "Mua sắm", icon: ShoppingBag },
          { id: "orders", label: "Đơn của tôi", icon: History },
          { id: "wallet", label: "Công nợ", icon: Wallet }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
              }}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-200 cursor-pointer ${isActive
                ? "bg-primary/10 text-primary scale-105 font-bold"
                : "text-stone-500 hover:text-stone-900"
                }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.id === "shop" && cart.length > 0 && (
                  <motion.span
                    key={cart.reduce((sum, item) => sum + item.quantity, 0)}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-2.5 bg-secondary text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm border border-white"
                  >
                    {cart.reduce((sum, item) => sum + item.quantity, 0)}
                  </motion.span>
                )}
              </div>
              <span className="text-[10px] mt-1 font-semibold">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* SHOPPING CART DRAWER (SLIDE-OVER FROM RIGHT) */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          {/* Overlay click to close */}
          <div className="absolute inset-0" onClick={() => setShowCart(false)} />

          <div className="relative w-full max-w-md bg-white h-screen shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Cart Header */}
            <div className="p-4 border-b border-surface-container flex justify-between items-center bg-surface-container-low">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <span className="font-bold text-sm text-on-surface">Giỏ cơm của bạn</span>
              </div>
              <button
                onClick={() => setShowCart(false)}
                className="p-1.5 bg-surface-container-high rounded-full hover:bg-surface-container-highest transition-colors text-on-surface-variant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-3.5 pb-4 border-b border-surface-container items-start">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover border border-surface-container shrink-0"
                    />
                    <div className="flex-grow min-w-0">
                      <h4 className="text-xs font-bold text-on-surface line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-primary font-bold mt-0.5">{formatPrice(item.price)}đ</p>

                      {/* Quantity adjusting buttons */}
                      <div className="flex items-center gap-2.5 mt-2.5">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 border border-outline-variant/40 hover:bg-surface-container rounded transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-semibold w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 border border-outline-variant/40 hover:bg-surface-container rounded transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 text-outline hover:text-error-custom transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
                  <ShoppingBag className="w-12 h-12 text-outline/30" />
                  <p className="text-sm text-outline">Giỏ cơm đang trống. Hãy thêm món ngon ngay!</p>
                </div>
              )}
            </div>

            {/* Cart Footer & Debt warnings */}
            <div className="p-4 border-t border-surface-container bg-surface-container-low space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant font-medium">Tạm tính:</span>
                  <span className="font-bold text-on-surface">{formatPrice(cartSubtotal)}đ</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant font-medium">Nợ cũ trong tháng:</span>
                  <span className="font-semibold text-on-surface">{formatPrice(currentDebt)}đ</span>
                </div>

                {/* Projected Debt Limit logic */}
                <div className="pt-2 border-t border-outline-variant/30 flex justify-between text-sm">
                  <span className="font-bold text-on-surface">Tổng nợ mới dự kiến:</span>
                  <span className={`font-bold text-base ${isDebtLimitExceeded ? "text-error-custom" : "text-primary"
                    }`}>
                    {formatPrice(projectedDebt)}đ
                  </span>
                </div>
              </div>

              {/* Red warning when debt limit exceeded */}
              {isDebtLimitExceeded && (
                <div className="bg-error-container/20 border border-error-custom/35 rounded-xl p-3 flex gap-2.5 text-error-custom">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-xs font-semibold leading-relaxed">
                    Đã vượt quá hạn mức nợ tuần tối đa (300,000đ). Vui lòng thanh toán bớt các khoản nợ cũ hoặc xóa món khỏi giỏ hàng!
                  </div>
                </div>
              )}

              {/* Order Note input */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider block">
                  Ghi chú cho nhà bếp (tùy chọn):
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Ít cay, xin thêm canh, không hành..."
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  className="w-full bg-white border border-outline-variant/30 rounded-xl px-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary transition-all font-medium"
                />
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckout}
                disabled={isLocked || cart.length === 0 || isDebtLimitExceeded || loadingCheckout}
                className={`w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${isLocked || cart.length === 0 || isDebtLimitExceeded
                  ? "bg-surface-container text-outline border border-outline-variant/20 shadow-none cursor-not-allowed"
                  : "bg-primary text-on-primary hover:brightness-105 active:scale-[0.98] shadow-primary/10"
                  }`}
              >
                {loadingCheckout ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Đang gửi bếp...
                  </>
                ) : (
                  <>
                    Xác nhận đặt đơn nợ
                    <ArrowRight className="w-4.5 h-4.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SIMULATED WALLET PAYMENT MODAL (Chuyển khoản QR) */}
      <AnimatePresence>
        {showPaymentModal && (() => {
          const parsedCustom = Number(customPayAmount.replace(/\D/g, "")) || 0;
          const effectiveAmount = parsedCustom > 0 ? parsedCustom : (currentDebt > 0 ? currentDebt : 50000);

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                className="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-stone-200 overflow-hidden text-center max-h-[92vh] flex flex-col"
              >
                {/* Header */}
                <div className="p-5 border-b border-stone-150 flex justify-between items-center bg-stone-50">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <QrCode className="w-4.5 h-4.5" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-bold text-sm text-stone-900">Thanh Toán Chuyển Khoản</h3>
                      <p className="text-[10px] text-stone-500 font-semibold uppercase tracking-wider">VietQR Tự Động {BANK_CONFIG.bankName}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="w-7 h-7 rounded-full hover:bg-stone-200 flex items-center justify-center text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Body Content */}
                <div className="p-5 space-y-4 overflow-y-auto">
                  {/* Amount Selection & Input */}
                  <div className="bg-stone-50 rounded-2xl p-3.5 border border-stone-200/80 space-y-2 text-left">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-stone-600 uppercase tracking-wider">Số tiền thanh toán</span>
                      {currentDebt > 0 ? (
                        <span className="text-[11px] font-medium text-red-600">Nợ hiện tại: {formatPrice(currentDebt)}đ</span>
                      ) : (
                        <span className="text-[11px] font-medium text-emerald-600">Đã hết nợ (Nạp trước)</span>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        value={customPayAmount ? formatPrice(Number(customPayAmount.replace(/\D/g, "")) || 0) : ""}
                        onChange={(e) => setCustomPayAmount(e.target.value.replace(/\D/g, ""))}
                        placeholder={formatPrice(effectiveAmount)}
                        className="w-full bg-white border border-stone-300 rounded-xl py-2 px-3 text-center text-xl font-black text-primary font-mono focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">VND</span>
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
                      {currentDebt > 0 && (
                        <button
                          type="button"
                          onClick={() => setCustomPayAmount(String(currentDebt))}
                          className="px-2.5 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-[#B5292F] text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          Hết nợ ({formatPrice(currentDebt)}đ)
                        </button>
                      )}
                      {[50000, 100000, 200000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setCustomPayAmount(String(preset))}
                          className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          {formatPrice(preset)}đ
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 flex flex-col items-center">
                    {/* VietQR Dynamic Image */}
                    <div className="w-52 h-52 bg-white rounded-2xl border border-stone-200 shadow-sm flex items-center justify-center p-2">
                      <img
                        src={BANK_CONFIG.getQrUrl(effectiveAmount, `TT ${profilePhone}`)}
                        alt="VietQR Payment"
                        className="w-full h-full object-contain rounded-xl"
                      />
                    </div>

                    {/* Bank Info Card */}
                    <div className="text-[11px] text-stone-700 leading-relaxed text-left bg-stone-50 border border-stone-200/90 rounded-2xl p-3.5 w-full space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-stone-500">🏦 Ngân hàng:</span>
                        <strong className="text-stone-900 font-bold">{BANK_CONFIG.bankFullName}</strong>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-stone-500">💳 Số tài khoản:</span>
                        <div className="flex items-center gap-1">
                          <strong className="text-stone-900 font-mono font-bold">{BANK_CONFIG.accountNo}</strong>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(BANK_CONFIG.accountNo);
                              setCopiedBank(true);
                              toast.success("Đã sao chép số tài khoản!", BANK_CONFIG.accountNo);
                              setTimeout(() => setCopiedBank(false), 2000);
                            }}
                            className="p-1 hover:bg-stone-200 rounded text-stone-500 cursor-pointer"
                          >
                            {copiedBank ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-stone-500">👤 Chủ tài khoản:</span>
                        <strong className="text-stone-900 font-bold">{BANK_CONFIG.accountName}</strong>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-stone-200/60">
                        <span className="text-stone-500">📝 Nội dung CK:</span>
                        <div className="flex items-center gap-1">
                          <strong className="font-mono text-primary font-bold">TT {profilePhone}</strong>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(`TT ${profilePhone}`);
                              setCopiedMemo(true);
                              toast.success("Đã sao chép cú pháp chuyển khoản!", `TT ${profilePhone}`);
                              setTimeout(() => setCopiedMemo(false), 2000);
                            }}
                            className="p-1 hover:bg-stone-200 rounded text-stone-500 cursor-pointer"
                          >
                            {copiedMemo ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-stone-50 border-t border-stone-200 flex gap-3">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold text-xs text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={async () => {
                      if (effectiveAmount <= 0) {
                        toast.error("Số tiền không hợp lệ!", "Vui lòng nhập số tiền lớn hơn 0đ");
                        return;
                      }
                      setPayingAccrued(true);
                      try {
                        const res = await submitDebtPayment(
                          effectiveAmount,
                          `Khách hàng ${profileName} gửi xác nhận chuyển khoản VietQR`
                        );
                        if (res.success) {
                          toast.success("Đã gửi yêu cầu xác nhận!", "Admin sẽ kiểm tra giao dịch và xác nhận gạch nợ trên hệ thống trong ít phút.");
                          setShowPaymentModal(false);
                        } else {
                          toast.error("Gửi yêu cầu thất bại!", res.error);
                        }
                      } catch (err) {
                        console.error("Payment request error:", err);
                        toast.error("Lỗi!", "Không thể gửi yêu cầu xác nhận thanh toán.");
                      } finally {
                        setPayingAccrued(false);
                      }
                    }}
                    disabled={payingAccrued || effectiveAmount <= 0}
                    className="flex-1 py-2.5 bg-primary text-white rounded-xl font-bold text-xs shadow-lg shadow-primary/10 hover:brightness-105 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {payingAccrued ? (
                      <>
                        <Loader2 className="w-4.5 h-4.5 animate-spin" />
                        Đang gửi yêu cầu...
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận đã chuyển
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* CURSOR-ANCHORED FLYING PARTICLES OVERLAY */}
      <div className="fixed inset-0 pointer-events-none z-[99999] overflow-hidden">
        <AnimatePresence>
          {flyingParticles.map((particle) => (
            <motion.div
              key={particle.key}
              style={{ left: particle.x, top: particle.y }}
              initial={{ opacity: 1, x: "-50%", y: "-50%", scale: 0.6 }}
              animate={{ opacity: 0, x: "-50%", y: "-90px", scale: 1.35 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bg-primary text-white font-black text-xs px-3 py-1 rounded-full shadow-[0_10px_30px_rgba(20,110,60,0.5)] flex items-center gap-1.5 border-2 border-white backdrop-blur-sm"
            >
              <span className="tracking-wide">+1</span>
              <ShoppingBag className="w-3.5 h-3.5 fill-white/20" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
