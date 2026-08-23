"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "@/lib/toast";
import { 
  ShoppingBag, 
  Clock, 
  Calendar, 
  History, 
  Wallet, 
  CheckSquare, 
  ChefHat, 
  Check, 
  Loader2, 
  AlertTriangle, 
  QrCode, 
  Copy, 
  CheckCheck, 
  Flame, 
  Sparkles, 
  UtensilsCrossed 
} from "lucide-react";
import { 
  signOutAction, 
  getCurrentUserProfile, 
  updateUserProfile, 
  UserProfile 
} from "@/app/actions/auth";
import { 
  getDailyMenuAction, 
  getWeeklyMenuPlansAction, 
  WeeklyDayPlanDto 
} from "@/app/actions/menu";
import { getDishesAction } from "@/app/actions/dishes";
import { 
  createOrderAction, 
  cancelOrderAction, 
  getCustomerOrdersAction, 
  getCustomerDebtDetailsAction, 
  submitDebtPaymentAction, 
  CustomerOrderDto, 
  CustomerDebtDetailsDto 
} from "@/app/actions/orders";
import { 
  getPersonalizedRecommendationsAction, 
  PersonalizedDishRecommendationDto 
} from "@/app/actions/ai";

import { TopNotificationBar } from "@/components/customer/TopNotificationBar";
import { ClientHeader } from "@/components/customer/ClientHeader";
import { CategoryMegaMenu, DEFAULT_CATEGORIES } from "@/components/customer/CategoryMegaMenu";
import { HeroBannerSlider } from "@/components/customer/HeroBannerSlider";
import { CategoryFoodSection } from "@/components/customer/CategoryFoodSection";
import { VerticalFoodCard, CustomerDishItem } from "@/components/customer/VerticalFoodCard";
import { CartDrawer, CartItem } from "@/components/customer/CartDrawer";
import { AIRecommendationBanner } from "@/components/customer/AIRecommendationBanner";
import { FloatingChatbot } from "@/components/customer/FloatingChatbot";

export type { CustomerDishItem };

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function CustomerPage() {
  // Navigation State: shop | plans | orders | wallet | settings
  const [activeTab, setActiveTab] = useState<string>("shop");

  // Core E-commerce & Menu State
  const [dishes, setDishes] = useState<CustomerDishItem[]>([]);
  const [isLoadingDishes, setIsLoadingDishes] = useState<boolean>(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [showCartDrawer, setShowCartDrawer] = useState<boolean>(false);
  const [showAddedToast, setShowAddedToast] = useState<boolean>(false);

  // Allowance & Debt States
  const [currentDebt, setCurrentDebt] = useState<number>(0);
  const [debtLimit, setDebtLimit] = useState<number>(300000);

  // Cut-off time config (10:00 AM)
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [isLocked, setIsLocked] = useState<boolean>(false);

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(true);

  // AI Personalized Recommendations
  const [recommendations, setRecommendations] = useState<PersonalizedDishRecommendationDto[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState<boolean>(true);

  // Orders History
  const [userOrders, setUserOrders] = useState<CustomerOrderDto[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);

  // Debt & Transactions
  const [transactions, setTransactions] = useState<CustomerDebtDetailsDto['transactions']>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState<boolean>(false);
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [payingAccrued, setPayingAccrued] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Weekly Menu Pre-orders
  const [weeklyDayPlans, setWeeklyDayPlans] = useState<WeeklyDayPlanDto[]>([]);
  const [isLoadingWeeklyPlans, setIsLoadingWeeklyPlans] = useState<boolean>(false);
  const [orderingPlanDate, setOrderingPlanDate] = useState<string | null>(null);
  const [selectedDishByDate, setSelectedDishByDate] = useState<Record<string, string>>({});

  // Checkout State
  const [isOrdering, setIsOrdering] = useState<boolean>(false);

  const getTodayKey = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // 1. Tải Profile người dùng
  useEffect(() => {
    async function loadProfile() {
      setIsLoadingProfile(true);
      try {
        const profile = await getCurrentUserProfile();
        if (profile) {
          setUserProfile(profile);
          setCurrentDebt(profile.currentDebt);
          setDebtLimit(profile.debtLimit);
        }
      } finally {
        setIsLoadingProfile(false);
      }
    }
    loadProfile();
    loadOrders();
    loadDebtDetails();
    loadWeeklyPlans();
    loadRecommendations();
  }, []);

  // 2. Tải Thực đơn hôm nay
  useEffect(() => {
    async function loadTodayMenu() {
      setIsLoadingDishes(true);
      try {
        const todayKey = getTodayKey();
        const items = await getDailyMenuAction(todayKey);
        if (items && items.length > 0) {
          setDishes(
            items.map((item) => ({
              id: item.dish.id,
              name: item.dish.name,
              description: item.dish.description || 'Món ăn dinh dưỡng phục vụ chuẩn vị nhà làm.',
              price: item.dish.price,
              category: item.dish.category?.slug || 'mon-viet',
              categoryName: item.dish.category?.name || 'Món Việt',
              tags: item.dish.tags && item.dish.tags.length > 0 ? item.dish.tags : ['Bán chạy'],
              imageUrl: item.dish.imageUrl || '',
              calories: item.dish.calories || 500,
              isAvailable: item.dish.isAvailable,
            }))
          );
        } else {
          // Fallback vào thư viện món active
          const fallbackDishes = await getDishesAction();
          setDishes(
            fallbackDishes.filter(d => d.isAvailable).map((d) => ({
              id: d.id,
              name: d.name,
              description: d.description || 'Món ăn dinh dưỡng phục vụ chuẩn vị nhà làm.',
              price: d.price,
              category: d.category?.slug || 'mon-viet',
              categoryName: d.category?.name || 'Món Việt',
              tags: d.tags && d.tags.length > 0 ? d.tags : ['Bán chạy'],
              imageUrl: d.imageUrl || '',
              calories: d.calories || 500,
              isAvailable: d.isAvailable,
            }))
          );
        }
      } catch (err) {
        console.error('Error loading today menu:', err);
        setDishes([]);
      } finally {
        setIsLoadingDishes(false);
      }
    }
    loadTodayMenu();
  }, []);

  // 3. Tải AI Recommendations
  const loadRecommendations = async () => {
    setIsLoadingRecommendations(true);
    try {
      const todayKey = getTodayKey();
      const res = await getPersonalizedRecommendationsAction(todayKey);
      if (res.success) {
        setRecommendations(res.data);
      }
    } catch (err) {
      console.error('Error loading AI recommendations:', err);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  // 4. Tải Orders
  const loadOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await getCustomerOrdersAction();
      if (res.success) {
        setUserOrders(res.data);
      }
    } catch (err) {
      console.error('Error loading customer orders:', err);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  // 5. Tải Debt details
  const loadDebtDetails = async () => {
    setIsLoadingTransactions(true);
    try {
      const res = await getCustomerDebtDetailsAction();
      if (res.success) {
        setCurrentDebt(res.data.currentDebt);
        setDebtLimit(res.data.debtLimit);
        setTransactions(res.data.transactions);
      }
    } catch (err) {
      console.error('Error loading debt details:', err);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  // 6. Tải Weekly menu plans
  const loadWeeklyPlans = async () => {
    setIsLoadingWeeklyPlans(true);
    try {
      const plans = await getWeeklyMenuPlansAction();
      setWeeklyDayPlans(plans);
      const initialSelected: Record<string, string> = {};
      for (const plan of plans) {
        if (plan.items.length > 0) {
          initialSelected[plan.date] = plan.items[0].id;
        }
      }
      setSelectedDishByDate((prev) => ({ ...initialSelected, ...prev }));
    } catch (err) {
      console.error('Error loading weekly menu plans:', err);
    } finally {
      setIsLoadingWeeklyPlans(false);
    }
  };

  // Countdown timer
  useEffect(() => {
    const updateCountdown = () => {
      // Mở nhận đơn để khách hàng test thoải mái
      setIsLocked(false);
      setTimeRemaining("Đang nhận đơn");
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Cart operations
  const handleAddToCart = (dish: CustomerDishItem) => {
    if (isLocked) {
      toast.warning("Đã khóa sổ đặt cơm!", "Hệ thống đã đóng lúc 10:00 sáng. Không thể thêm món mới hôm nay.");
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: dish.id,
          name: dish.name,
          price: dish.price,
          quantity: 1,
          imageUrl: dish.imageUrl,
        }
      ];
    });

    // Trigger visual notification toast on Header
    setShowAddedToast(true);
    setTimeout(() => setShowAddedToast(false), 2200);
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: qty } : item))
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isDebtLimitExceeded = currentDebt + cartTotal > debtLimit;

  // Checkout Action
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
      toast.error("Vượt hạn mức nợ!", `Tổng nợ mới vượt quá hạn mức ${formatPrice(debtLimit)}đ.`);
      return;
    }

    setIsOrdering(true);
    try {
      const todayKey = getTodayKey();
      const res = await createOrderAction({
        date: todayKey,
        items: cart.map((item) => ({ dishId: item.id, quantity: item.quantity })),
      });

      if (res.success) {
        setCart([]);
        setShowCartDrawer(false);
        setCurrentDebt(res.data.newDebt);
        toast.success("Đặt cơm thành công!", `Mã đơn #${res.data.orderCode} đã được gửi trực tiếp tới nhà bếp.`);
        await Promise.all([loadOrders(), loadDebtDetails()]);
      } else {
        toast.error("Không thể đặt cơm!", res.error);
      }
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error("Lỗi đặt cơm!", "Đã có lỗi xảy ra trong quá trình xử lý đơn hàng.");
    } finally {
      setIsOrdering(false);
    }
  };

  // Cancel order action
  const handleCancelOrder = async (orderId: string, orderCode: string) => {
    if (isLocked) {
      toast.error("Không thể hủy đơn!", "Hệ thống đã khóa sổ lúc 10:00 sáng.");
      return;
    }

    setCancellingOrderId(orderId);
    try {
      const res = await cancelOrderAction({ orderId });
      if (res.success) {
        setCurrentDebt(res.data.newDebt);
        toast.success("Hủy đơn thành công!", `Đơn hàng #${orderCode} đã được hủy và hoàn nợ.`);
        await Promise.all([loadOrders(), loadDebtDetails(), loadWeeklyPlans()]);
      } else {
        toast.error("Không thể hủy đơn!", res.error);
      }
    } catch (err) {
      console.error("Cancel order error:", err);
      toast.error("Lỗi hủy đơn!", "Không thể hoàn tất việc hủy đơn hàng.");
    } finally {
      setCancellingOrderId(null);
    }
  };

  // Weekly pre-order action
  const handlePreOrder = async (date: string, dishId: string, dishName: string) => {
    if (isDebtLimitExceeded) {
      toast.error("Vượt hạn mức nợ!", `Hạn mức nợ hiện tại không đủ.`);
      return;
    }
    setOrderingPlanDate(date);
    try {
      const res = await createOrderAction({
        date,
        items: [{ dishId, quantity: 1 }],
        note: `Đặt trước thực đơn tuần cho ngày ${date}`,
      });
      if (res.success) {
        setCurrentDebt(res.data.newDebt);
        toast.success("Đặt trước thành công!", `Đã đặt suất "${dishName}" cho ngày ${date}.`);
        await Promise.all([loadWeeklyPlans(), loadOrders(), loadDebtDetails()]);
      } else {
        toast.error("Đặt trước thất bại!", res.error);
      }
    } catch (err: any) {
      console.error("Pre-order error:", err);
      toast.error("Lỗi đặt trước!", err.message || "Không thể hoàn tất việc đặt trước suất ăn.");
    } finally {
      setOrderingPlanDate(null);
    }
  };

  // Filter dishes by search & category
  const filteredDishes = useMemo(() => {
    return dishes.filter((dish) => {
      const matchesSearch =
        searchQuery.trim() === "" ||
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat =
        activeCategory === "all" ||
        dish.category.toLowerCase().includes(activeCategory.toLowerCase()) ||
        dish.categoryName.toLowerCase().includes(activeCategory.toLowerCase()) ||
        dish.tags.some((t) => t.toLowerCase().includes(activeCategory.toLowerCase()));

      return matchesSearch && matchesCat;
    });
  }, [dishes, searchQuery, activeCategory]);

  // Group dishes for Storefront display
  const flashSaleDishes = useMemo(() => dishes.slice(0, 5), [dishes]);
  const comboDishes = useMemo(() => dishes.filter(d => d.category.includes("combo") || d.name.toLowerCase().includes("combo")), [dishes]);
  const vietnameseDishes = useMemo(() => dishes.filter(d => d.category.includes("mon-viet") || !d.category.includes("combo")), [dishes]);
  const drinkDishes = useMemo(() => dishes.filter(d => d.category.includes("do-uong") || d.category.includes("trang-mieng") || d.name.toLowerCase().includes("nước") || d.name.toLowerCase().includes("trà")), [dishes]);

  const handleCopy = (text: string, fieldName: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldName);
      toast.success("Đã sao chép!", `Đã sao chép ${fieldName} vào bộ nhớ tạm.`);
      setTimeout(() => setCopiedField(null), 2500);
    } catch {
      toast.info("Thông báo", `Nội dung: ${text}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-stone-900 flex flex-col font-sans antialiased selection:bg-[#B5292F] selection:text-white">
      
      {/* 1. TOP NOTIFICATION BAR */}
      <TopNotificationBar />

      {/* 2. MAIN HEADER */}
      <ClientHeader
        userProfile={userProfile}
        isLoadingProfile={isLoadingProfile}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setShowCartDrawer(true)}
        showAddedNotification={showAddedToast}
      />

      {/* 3. CATEGORY & NAVIGATION MENU */}
      <CategoryMegaMenu
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* 4. MAIN BODY CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* TAB 1: SHOP (ĐẶT MÓN HÔM NAY - BẾP HOA STOREFRONT) */}
        {activeTab === "shop" && (
          <div className="space-y-8">
            
            {/* HERO PROMOTIONAL BANNER SLIDER */}
            {searchQuery.trim() === "" && activeCategory === "all" && (
              <HeroBannerSlider />
            )}

            {/* AI PERSONALIZED RECOMMENDATION BANNER */}
            {searchQuery.trim() === "" && activeCategory === "all" && recommendations.length > 0 && (
              <AIRecommendationBanner
                recommendations={recommendations}
                isLoading={isLoadingRecommendations}
                onAddToCart={handleAddToCart}
                isLocked={isLocked}
              />
            )}

            {/* IF SEARCHING OR SPECIFIC CATEGORY FILTER IS ACTIVE */}
            {(searchQuery.trim() !== "" || activeCategory !== "all") ? (
              <div className="my-6">
                <div className="flex items-center justify-between mb-4 border-b border-stone-200 pb-3">
                  <div>
                    <h2 className="text-lg md:text-xl font-extrabold text-stone-900">
                      Kết quả tìm kiếm & lọc ({filteredDishes.length} món)
                    </h2>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {searchQuery ? `Từ khóa: "${searchQuery}"` : `Danh mục: ${activeCategory}`}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setActiveCategory("all");
                    }}
                    className="text-xs font-bold text-[#B5292F] hover:underline cursor-pointer"
                  >
                    Xóa bộ lọc
                  </button>
                </div>

                {isLoadingDishes ? (
                  <div className="p-16 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-[#B5292F] mx-auto mb-2" />
                    <p className="text-xs font-semibold text-stone-500">Đang tải món ăn...</p>
                  </div>
                ) : filteredDishes.length === 0 ? (
                  <div className="py-20 text-center space-y-3 bg-white rounded-3xl border border-stone-200/80 shadow-xs">
                    <UtensilsCrossed className="w-12 h-12 text-stone-300 mx-auto" />
                    <h3 className="text-base font-bold text-stone-800">Không tìm thấy món ăn phù hợp</h3>
                    <p className="text-xs text-stone-400 max-w-sm mx-auto">
                      Vui lòng thử tìm kiếm với từ khóa khác hoặc xem toàn bộ danh mục thực đơn.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
                    {filteredDishes.map((dish) => (
                      <VerticalFoodCard
                        key={dish.id}
                        dish={dish}
                        onAddToCart={handleAddToCart}
                        isLocked={isLocked}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* DEFAULT STOREFRONT CATEGORIES SECTIONS */
              <div className="space-y-6">
                
                {/* 1. Flash Deals Section */}
                <CategoryFoodSection
                  id="flash-deals"
                  title="⚡ DEAL HỜI GIÁ SHOCK HÔM NAY"
                  subtitle="Các món ăn hấp dẫn với giá ưu đãi độc quyền dành riêng cho khách hàng doanh nghiệp"
                  dishes={flashSaleDishes}
                  onAddToCart={handleAddToCart}
                  isLocked={isLocked}
                />

                {/* 2. Combo Lunches Section */}
                {comboDishes.length > 0 && (
                  <CategoryFoodSection
                    id="combo"
                    title="🍱 COMBO BỮA ĂN GIA ĐÌNH & CÔNG SỞ"
                    subtitle="Set ăn đầy đủ dinh dưỡng, tối ưu chi phí và no bụng cả buổi chiều"
                    dishes={comboDishes}
                    onAddToCart={handleAddToCart}
                    isLocked={isLocked}
                  />
                )}

                {/* 3. Main Dishes (Món Việt) Section */}
                <CategoryFoodSection
                  id="mon-viet"
                  title="🍲 MÓN VIỆT THUẦN TÚY BẾP HOA"
                  subtitle="Hương vị quê nhà quen thuộc, đậm đà từ các nguyên liệu tươi mới trong ngày"
                  dishes={vietnameseDishes.slice(0, 10)}
                  onAddToCart={handleAddToCart}
                  isLocked={isLocked}
                />

                {/* 4. Drinks & Desserts Section */}
                {drinkDishes.length > 0 && (
                  <CategoryFoodSection
                    id="do-uong"
                    title="🥤 ĐỒ UỐNG & TRÁNG MIỆNG THANH MÁT"
                    subtitle="Nước ép trái cây tươi, trà hoa quả và món tráng miệng ngọt dịu sau bữa ăn"
                    dishes={drinkDishes}
                    onAddToCart={handleAddToCart}
                    isLocked={isLocked}
                  />
                )}

              </div>
            )}

          </div>
        )}

        {/* TAB 2: PLANS (THỰC ĐƠN TUẦN / PRE-ORDER) */}
        {activeTab === "plans" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs">
              <div>
                <h3 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
                  <Calendar className="w-5.5 h-5.5 text-[#B5292F]" />
                  Kế Hoạch Thực Đơn 7 Ngày Tới
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  Lên lịch đặt cơm trưa trước cho cả tuần, không lo trễ giờ ăn và đảm bảo bữa ăn dinh dưỡng.
                </p>
              </div>
              <button
                type="button"
                onClick={loadWeeklyPlans}
                disabled={isLoadingWeeklyPlans}
                className="text-xs font-bold text-[#B5292F] hover:bg-red-50 px-4 py-2 rounded-xl border border-[#B5292F]/30 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
              >
                <Loader2 className={`w-3.5 h-3.5 ${isLoadingWeeklyPlans ? 'animate-spin' : ''}`} />
                Làm mới
              </button>
            </div>

            {isLoadingWeeklyPlans ? (
              <div className="p-16 text-center bg-white border border-stone-200 rounded-2xl">
                <Loader2 className="w-8 h-8 animate-spin text-[#B5292F] mx-auto mb-2" />
                <p className="text-xs font-semibold text-stone-500">Đang tải kế hoạch thực đơn tuần...</p>
              </div>
            ) : weeklyDayPlans.length === 0 ? (
              <div className="p-16 text-center bg-white border border-stone-200 rounded-2xl text-stone-500">
                <ChefHat className="w-12 h-12 text-stone-300 mx-auto mb-2" />
                <p className="text-sm font-bold">Chưa có thực đơn tuần nào được công bố.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {weeklyDayPlans.map((dayPlan) => {
                  const selectedDishId = selectedDishByDate[dayPlan.date] || (dayPlan.items[0]?.id ?? "");
                  const currentSelectedDish = dayPlan.items.find((d) => d.id === selectedDishId) || dayPlan.items[0];

                  return (
                    <div
                      key={dayPlan.date}
                      className={`p-5 border rounded-2xl bg-white transition-all shadow-xs ${
                        dayPlan.isToday ? "border-[#B5292F]/40 ring-1 ring-[#B5292F]/20" : "border-stone-200/80"
                      }`}
                    >
                      {/* Day Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-100">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-stone-900 uppercase tracking-wider">{dayPlan.dayLabel}</span>
                          <span className="text-xs font-bold text-[#B5292F] bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200/60">
                            {dayPlan.dateLabel}
                          </span>
                          {dayPlan.isToday && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                              Hôm nay
                            </span>
                          )}
                        </div>

                        {dayPlan.userOrder && (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5" /> Đã đặt trước #{dayPlan.userOrder.orderCode}
                          </span>
                        )}
                      </div>

                      {/* Day Body */}
                      {dayPlan.userOrder ? (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-emerald-50/50 p-4 rounded-xl border border-emerald-200/60">
                          <div className="space-y-1 text-center sm:text-left">
                            <p className="text-sm font-bold text-stone-900">
                              🍱 {dayPlan.userOrder.dishName}
                            </p>
                            <p className="text-xs text-stone-600">
                              Tổng tiền: <strong className="text-[#B5292F]">{formatPrice(dayPlan.userOrder.totalAmount)}đ</strong>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCancelOrder(dayPlan.userOrder!.orderId, dayPlan.userOrder!.orderCode)}
                            disabled={isLocked || cancellingOrderId === dayPlan.userOrder.orderId}
                            className="text-xs font-bold text-red-600 hover:bg-red-100/60 border border-red-300 px-4 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {cancellingOrderId === dayPlan.userOrder.orderId ? (
                              <span className="flex items-center gap-1.5">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Đang hủy...
                              </span>
                            ) : (
                              "Hủy đặt trước"
                            )}
                          </button>
                        </div>
                      ) : dayPlan.items.length === 0 ? (
                        <div className="p-4 text-center bg-stone-50 border border-stone-200/60 rounded-xl text-stone-400 text-xs">
                          👨‍🍳 Nhà bếp đang chuẩn bị thực đơn cho ngày này. Vui lòng quay lại sau!
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {/* Dish selector if multiple dishes */}
                          {dayPlan.items.length > 1 && (
                            <div className="flex flex-wrap gap-1.5">
                              {dayPlan.items.map((dish) => (
                                <button
                                  key={dish.id}
                                  type="button"
                                  onClick={() => setSelectedDishByDate((prev) => ({ ...prev, [dayPlan.date]: dish.id }))}
                                  className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                                    selectedDishId === dish.id
                                      ? "bg-[#B5292F] text-white shadow-xs"
                                      : "bg-stone-100 text-stone-700 hover:bg-stone-200/70 border border-stone-200"
                                  }`}
                                >
                                  {dish.name} ({formatPrice(dish.price)}đ)
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Current Selected Dish Card */}
                          {currentSelectedDish && (
                            <div className="flex flex-col sm:flex-row items-center gap-4 bg-stone-50/70 p-3.5 rounded-xl border border-stone-200/60">
                              <img
                                src={currentSelectedDish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c"}
                                alt={currentSelectedDish.name}
                                className="w-20 h-20 rounded-xl object-cover border border-stone-200 shrink-0 bg-stone-100"
                              />
                              <div className="flex-grow min-w-0 text-center sm:text-left space-y-1">
                                <h4 className="text-sm font-bold text-stone-900 truncate">{currentSelectedDish.name}</h4>
                                <p className="text-xs text-stone-500 line-clamp-1">{currentSelectedDish.description || "Suất ăn chuẩn vị nhà làm."}</p>
                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                                  <span className="text-sm font-black text-[#B5292F]">{formatPrice(currentSelectedDish.price)}đ</span>
                                  {currentSelectedDish.calories && (
                                    <span className="text-[11px] font-semibold text-stone-500">🔥 {currentSelectedDish.calories} kcal</span>
                                  )}
                                </div>
                              </div>

                              <div className="shrink-0 w-full sm:w-auto">
                                <button
                                  type="button"
                                  onClick={() => handlePreOrder(dayPlan.date, currentSelectedDish.id, currentSelectedDish.name)}
                                  disabled={orderingPlanDate === dayPlan.date || isDebtLimitExceeded}
                                  className="w-full sm:w-auto bg-[#B5292F] hover:bg-[#991f24] text-white py-2.5 px-5 rounded-xl text-xs font-bold shadow-md shadow-red-900/10 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                                >
                                  {orderingPlanDate === dayPlan.date ? (
                                    <>
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                      Đang đặt...
                                    </>
                                  ) : (
                                    <>
                                      <Calendar className="w-3.5 h-3.5" />
                                      Đặt trước suất này
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: ORDERS (LỊCH SỬ ĐƠN HÀNG) */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200/80 shadow-xs">
              <h3 className="text-xl font-extrabold text-stone-900 flex items-center gap-2">
                <CheckSquare className="w-5.5 h-5.5 text-[#B5292F]" />
                Lịch Sử Đặt Cơm Trưa
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Theo dõi trạng thái các đơn hàng đã đặt và quản lý hủy đơn trước 10:00 sáng.
              </p>
            </div>

            <div className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-400 font-bold text-[10px] uppercase tracking-wider bg-stone-50/60">
                      <th className="p-4">Mã đơn</th>
                      <th className="p-4">Ngày nhận</th>
                      <th className="p-4">Chi tiết suất ăn</th>
                      <th className="p-4 text-right">Tổng tiền</th>
                      <th className="p-4 text-center">Trạng thái</th>
                      <th className="p-4 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="text-xs text-stone-800">
                    {isLoadingOrders ? (
                      <tr>
                        <td colSpan={6} className="p-12 text-center text-stone-400">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="w-5 h-5 animate-spin text-[#B5292F]" />
                            <span>Đang tải danh sách đơn hàng...</span>
                          </div>
                        </td>
                      </tr>
                    ) : userOrders.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-16 text-center text-stone-500">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <ShoppingBag className="w-12 h-12 text-stone-300" />
                            <p className="text-sm font-bold">Bạn chưa có đơn đặt cơm nào.</p>
                            <button 
                              onClick={() => setActiveTab("shop")}
                              className="mt-2 text-xs font-bold text-[#B5292F] hover:underline cursor-pointer"
                            >
                              Xem thực đơn & đặt cơm ngay &rarr;
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      userOrders.map((ord) => (
                        <tr key={ord.id} className="border-b border-stone-100 hover:bg-stone-50/60 transition-colors">
                          <td className="p-4 font-mono font-bold text-[#B5292F]">{ord.orderCode}</td>
                          <td className="p-4 font-semibold text-stone-600">{ord.date}</td>
                          <td className="p-4">
                            <div className="space-y-1">
                              {ord.items.map((item) => (
                                <div key={item.id} className="font-semibold text-stone-900 flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#B5292F]" />
                                  <span>{item.dishName}</span>
                                  <span className="text-[11px] text-stone-400 font-bold">x{item.quantity}</span>
                                </div>
                              ))}
                              {ord.note && (
                                <p className="text-[10px] text-amber-700 italic bg-amber-50 px-2 py-0.5 rounded w-fit mt-1">
                                  Ghi chú: {ord.note}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-right font-black text-stone-900">{formatPrice(ord.totalAmount)}đ</td>
                          <td className="p-4">
                            <div className="flex justify-center">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                ord.status === "CANCELLED" 
                                  ? "bg-stone-100 text-stone-500 border-stone-200" 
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
                                className="text-[10px] font-bold text-red-600 hover:bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 flex items-center justify-center gap-1 mx-auto"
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
                              <span className="text-[10px] text-stone-400 font-semibold">—</span>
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

        {/* TAB 4: WALLET (HẠN MỨC & VÍ CÔNG NỢ) */}
        {activeTab === "wallet" && (
          <div className="space-y-6">
            
            {/* Wallet Overview Widget */}
            <div className="bg-gradient-to-br from-[#B5292F] to-[#8c1d22] p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative overflow-hidden">
              <div className="space-y-2 z-10 w-full sm:w-auto">
                <span className="text-[11px] uppercase font-black tracking-wider text-amber-200">Ví Nợ Lũy Kế Cá Nhân</span>
                <h3 className="text-3xl sm:text-4xl font-black">{formatPrice(currentDebt)}đ</h3>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-200 pt-1">
                  <span>Hạn mức cấp: <strong>{formatPrice(debtLimit)}đ</strong></span>
                  <span>•</span>
                  <span>Còn lại: <strong>{formatPrice(Math.max(0, debtLimit - currentDebt))}đ</strong></span>
                </div>

                {/* Progress bar */}
                <div className="w-full sm:w-72 bg-white/20 rounded-full h-2.5 mt-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      currentDebt > debtLimit * 0.8 ? "bg-amber-300" : "bg-white"
                    }`}
                    style={{ width: `${Math.min(100, Math.round((currentDebt / Math.max(1, debtLimit)) * 100))}%` }}
                  />
                </div>
              </div>

              <div className="z-10 shrink-0 w-full sm:w-auto">
                <button
                  onClick={() => setShowPaymentModal(true)}
                  className="w-full sm:w-auto bg-white text-[#B5292F] hover:bg-stone-100 transition-colors py-3.5 px-8 rounded-2xl text-xs font-black shadow-lg cursor-pointer active:scale-98"
                >
                  Thanh toán công nợ
                </button>
              </div>
            </div>

            {/* Transactions Log */}
            <div className="bg-white border border-stone-200/80 rounded-2xl p-6 shadow-xs space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-stone-100">
                <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider">Lịch sử biến động số dư nợ</h3>
                <button 
                  onClick={loadDebtDetails}
                  className="text-xs text-[#B5292F] font-bold hover:underline cursor-pointer"
                >
                  Làm mới
                </button>
              </div>
              
              <div className="divide-y divide-stone-100">
                {isLoadingTransactions ? (
                  <div className="p-8 text-center text-stone-400 flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#B5292F]" />
                    <span className="text-xs">Đang tải lịch sử giao dịch...</span>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="p-8 text-center text-stone-400 text-xs">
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
                          <h4 className="text-xs font-bold text-stone-900">
                            {tx.note || (tx.type === 'ORDER' ? `Đặt cơm trưa #${tx.orderCode || ''}` : tx.type === 'REFUND' ? `Hoàn nợ hủy đơn #${tx.orderCode || ''}` : 'Giao dịch công nợ')}
                          </h4>
                          <span className="text-[10px] text-stone-400 font-semibold mt-0.5 block">
                            {formattedDate} • Loại: {tx.type}
                          </span>
                        </div>
                        <span className={`text-sm font-black ${
                          isNegative ? "text-red-600" : "text-emerald-600"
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

      </main>

      {/* 5. SLIDE-OVER CART DRAWER */}
      <CartDrawer
        isOpen={showCartDrawer}
        onClose={() => setShowCartDrawer(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={handleCheckout}
        isOrdering={isOrdering}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        isLocked={isLocked}
        timeRemaining={timeRemaining}
      />

      {/* 6. PAYMENT MODAL FOR DEBT SETTLEMENT */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPaymentModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl z-10 border border-stone-200 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-stone-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-[#B5292F]">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-stone-900">Thanh Toán Công Nợ</h3>
                    <p className="text-xs text-stone-500">Chuyển khoản thanh toán hạn mức</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="p-1.5 text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="py-5 space-y-4 text-center">
                <div className="inline-block p-3 bg-stone-50 rounded-2xl border border-stone-200">
                  <img
                    src={`https://api.vietqr.io/image/970422-0888151618-compact2.jpg?amount=${currentDebt}&addInfo=THANH%20TOAN%20CONG%20NO%20${userProfile?.phone || ''}&accountName=TIEM%20AN%20SMART`}
                    alt="VietQR Payment"
                    className="w-56 h-56 mx-auto rounded-xl object-contain bg-white"
                  />
                </div>

                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-2 text-left text-xs">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-stone-500">Số tiền nợ cần thanh toán:</span>
                    <span className="font-extrabold text-sm text-[#B5292F]">{formatPrice(currentDebt)}đ</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-t border-stone-200/60">
                    <span className="text-stone-500">Ngân hàng:</span>
                    <span className="font-bold text-stone-800">MB Bank (Quân Đội)</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-t border-stone-200/60">
                    <span className="text-stone-500">Số tài khoản:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-stone-900">0888151618</span>
                      <button onClick={() => handleCopy("0888151618", "Số tài khoản")} className="text-[#B5292F] hover:underline cursor-pointer">
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  onClick={async () => {
                    setPayingAccrued(true);
                    try {
                      const res = await submitDebtPaymentAction({ amount: currentDebt });
                      if (res.success) {
                        toast.success("Gửi yêu cầu thành công!", "Kế toán sẽ đối soát và xóa nợ cho bạn.");
                        setShowPaymentModal(false);
                        await loadDebtDetails();
                      } else {
                        toast.error("Thao tác thất bại!", res.error);
                      }
                    } finally {
                      setPayingAccrued(false);
                    }
                  }}
                  disabled={payingAccrued || currentDebt <= 0}
                  className="w-full py-3.5 px-4 bg-[#629050] hover:bg-[#507d3f] text-white font-extrabold text-sm rounded-2xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  {payingAccrued ? "Đang ghi nhận..." : "Tôi đã chuyển khoản thành công"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 7. FLOATING GEMINI AI ASSISTANT CHATBOT */}
      <FloatingChatbot
        currentDishes={dishes}
        onAddToCart={handleAddToCart}
        isLocked={isLocked}
        userFullName={userProfile?.fullName}
        selectedDate={getTodayKey()}
      />

    </div>
  );
}
