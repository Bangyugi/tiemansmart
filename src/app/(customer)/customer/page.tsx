"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "@/lib/toast";
import { signOutAction, getCurrentUserProfile, UserProfile } from "@/app/actions/auth";
import { getDailyMenuAction, getWeeklyMenuPlansAction, WeeklyDayPlanDto } from "@/app/actions/menu";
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

// Modular Customer Components
import { CustomerTopAnnouncement } from "@/components/customer/CustomerTopAnnouncement";
import { CustomerHeaderBepHoa } from "@/components/customer/CustomerHeaderBepHoa";
import { CustomerMegaNavbar, CategoryItem } from "@/components/customer/CustomerMegaNavbar";
import { CustomerHeroBannerSlider } from "@/components/customer/CustomerHeroBannerSlider";
import { AIRecommendationBanner } from "@/components/customer/AIRecommendationBanner";
import { CustomerCategoryFoodSections } from "@/components/customer/CustomerCategoryFoodSections";
import { CustomerCartDrawer, CartItem } from "@/components/customer/CustomerCartDrawer";
import { CustomerManagementViews } from "@/components/customer/CustomerManagementViews";
import { FloatingChatbot } from "@/components/customer/FloatingChatbot";
import { CustomerFooter } from "@/components/customer/CustomerFooter";
import { Loader2 } from "lucide-react";

export interface CustomerDishItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  categoryName: string;
  tags: string[];
  imageUrl: string;
  calories: number;
  isAvailable: boolean;
}

const CATEGORIES: CategoryItem[] = [
  { id: "all", name: "Tất cả thực đơn" },
  { id: "deal", name: "Ưu đãi & Bán chạy", badge: "HOT" },
  { id: "combo", name: "Combo cơm trưa", badge: "Tiết kiệm" },
  { id: "mon-viet", name: "Món Việt Bếp Hoa" },
  { id: "healthy", name: "Healthy & Ăn kiêng", badge: "Fit" },
  { id: "do-uong", name: "Đồ uống & Tráng miệng" },
];

export default function CustomerPage() {
  // 1. Data States
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [dishes, setDishes] = useState<CustomerDishItem[]>([]);
  const [isLoadingDishes, setIsLoadingDishes] = useState(true);
  const [userOrders, setUserOrders] = useState<CustomerOrderDto[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);

  // Allowance & Debt states
  const [currentDebt, setCurrentDebt] = useState(0);
  const [debtLimit, setDebtLimit] = useState(300000);
  const [transactions, setTransactions] = useState<CustomerDebtDetailsDto["transactions"]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  // Weekly plans state
  const [weeklyPlans, setWeeklyPlans] = useState<WeeklyDayPlanDto[]>([]);
  const [isLoadingWeeklyPlans, setIsLoadingWeeklyPlans] = useState(false);
  const [orderingPlanDate, setOrderingPlanDate] = useState<string | null>(null);

  // AI recommendations state
  const [aiRecommendations, setAiRecommendations] = useState<PersonalizedDishRecommendationDto[]>([]);
  const [isLoadingAiRecs, setIsLoadingAiRecs] = useState(false);

  // 2. Navigation & UI States
  const [selectedLocation, setSelectedLocation] = useState("Trụ sở Hà Nội (Cầu Giấy)");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [activeManagementView, setActiveManagementView] = useState<"orders" | "wallet" | "plans" | null>(null);
  const [bounceCart, setBounceCart] = useState(false);
  const [flyingParticles, setFlyingParticles] = useState<{ key: number; x: number; y: number }[]>([]);

  // 3. E-commerce Cart State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderNote, setOrderNote] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // 4. Cut-off time configuration (10:00 AM)
  const [timeRemaining, setTimeRemaining] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  // Helper date
  const getTodayKey = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // 5. Data Loaders
  const loadOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const res = await getCustomerOrdersAction();
      if (res.success && res.data) {
        setUserOrders(res.data);
      }
    } catch (err) {
      console.error("Error loading customer orders:", err);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  const loadDebtDetails = useCallback(async () => {
    setIsLoadingTransactions(true);
    try {
      const res = await getCustomerDebtDetailsAction();
      if (res.success && res.data) {
        setCurrentDebt(res.data.currentDebt);
        setDebtLimit(res.data.debtLimit);
        setTransactions(res.data.transactions);
      }
    } catch (err) {
      console.error("Error loading debt details:", err);
    } finally {
      setIsLoadingTransactions(false);
    }
  }, []);

  const loadWeeklyPlans = useCallback(async () => {
    setIsLoadingWeeklyPlans(true);
    try {
      const plans = await getWeeklyMenuPlansAction();
      setWeeklyPlans(plans);
    } catch (err) {
      console.error("Error loading weekly plans:", err);
    } finally {
      setIsLoadingWeeklyPlans(false);
    }
  }, []);

  const loadTodayMenu = useCallback(async () => {
    setIsLoadingDishes(true);
    try {
      const todayKey = getTodayKey();
      const items = await getDailyMenuAction(todayKey);
      if (items && items.length > 0) {
        setDishes(
          items.map((item) => ({
            id: item.dish.id,
            name: item.dish.name,
            description: item.dish.description || "Món ăn dinh dưỡng phục vụ chuẩn vị Bếp Hoa.",
            price: item.dish.price,
            category: item.dish.category?.slug || "mon-viet",
            categoryName: item.dish.category?.name || "Món Việt",
            tags: item.dish.tags && item.dish.tags.length > 0 ? item.dish.tags : ["Bán chạy"],
            imageUrl: item.dish.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
            calories: item.dish.calories || 420,
            isAvailable: item.dish.isAvailable,
          }))
        );
      } else {
        setDishes([]);
      }
    } catch (err) {
      console.error("Error loading today menu:", err);
      setDishes([]);
    } finally {
      setIsLoadingDishes(false);
    }
  }, []);

  const loadAiRecommendations = useCallback(async () => {
    setIsLoadingAiRecs(true);
    try {
      const res = await getPersonalizedRecommendationsAction();
      if (res.success && res.data) {
        setAiRecommendations(res.data);
      }
    } catch (err) {
      console.error("Error loading AI recommendations:", err);
    } finally {
      setIsLoadingAiRecs(false);
    }
  }, []);

  // Initial Load
  useEffect(() => {
    async function init() {
      try {
        const profile = await getCurrentUserProfile();
        if (profile) {
          setUserProfile(profile);
          setCurrentDebt(profile.currentDebt);
          setDebtLimit(profile.debtLimit);
        }
      } catch (err) {
        console.error("Error loading user profile:", err);
      }
      await Promise.all([
        loadTodayMenu(),
        loadOrders(),
        loadDebtDetails(),
        loadWeeklyPlans(),
        loadAiRecommendations()
      ]);
    }
    init();
  }, [loadTodayMenu, loadOrders, loadDebtDetails, loadWeeklyPlans, loadAiRecommendations]);

  // Cut-off Countdown timer (10:00 AM)
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const cutoff = new Date();
      cutoff.setHours(10, 0, 0, 0);

      // Nếu hiện tại đã qua 10:00 sáng
      if (now.getTime() > cutoff.getTime()) {
        setIsLocked(false); // Lưu ý: Tạm thời cho phép đặt đơn để trải nghiệm và test tính năng
        setTimeRemaining("Đang mở nhận đơn");
      } else {
        const diff = cutoff.getTime() - now.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setIsLocked(false);
        setTimeRemaining(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // 6. Cart Action Handlers
  const triggerCartBounce = () => {
    setBounceCart(true);
    setTimeout(() => setBounceCart(false), 600);
  };

  const handleAddToCart = (dish: CustomerDishItem, event?: React.MouseEvent) => {
    if (isLocked) {
      toast.warning("Hết giờ đặt cơm", "Đã qua 10:00 AM, vui lòng đặt món trong Kế hoạch tuần.");
      return;
    }

    if (event) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const newParticle = { key: Date.now() + Math.random(), x: rect.left + rect.width / 2, y: rect.top };
      setFlyingParticles((prev) => [...prev, newParticle]);
      setTimeout(() => {
        setFlyingParticles((prev) => prev.filter((p) => p.key !== newParticle.key));
      }, 1000);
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
        },
      ];
    });

    triggerCartBounce();
    toast.success("Đã thêm món", `${dish.name} đã được thêm vào giỏ hàng.`);
  };

  const handleUpdateQuantity = (dishId: string, delta: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === dishId);
      if (!existing) return prev;
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        return prev.filter((item) => item.id !== dishId);
      }
      return prev.map((item) =>
        item.id === dishId ? { ...item, quantity: newQty } : item
      );
    });
    triggerCartBounce();
  };

  const handleRemoveCartItem = (dishId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== dishId));
    toast.info("Đã xoá món", "Đã xoá món khỏi giỏ hàng.");
  };

  // 7. Order Placement Handler
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.warning("Giỏ hàng trống", "Vui lòng chọn ít nhất 1 món ăn.");
      return;
    }

    const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (currentDebt + cartSubtotal > debtLimit) {
      toast.error(
        "Vượt hạn mức nợ",
        `Đơn hàng (${Math.round(cartSubtotal).toLocaleString("vi-VN")}đ) vượt quá hạn mức công nợ khả dụng.`
      );
      return;
    }

    setIsCheckingOut(true);
    try {
      const todayKey = getTodayKey();
      const res = await createOrderAction({
        date: todayKey,
        items: cart.map((item) => ({ dishId: item.id, quantity: item.quantity })),
        note: orderNote.trim() || undefined,
      });

      if (res.success) {
        toast.success(
          "Đặt món thành công! 🎉",
          `Đơn hàng #${res.data?.orderCode || ""} đã được chuyển tới nhà bếp.`
        );
        setCart([]);
        setOrderNote("");
        setShowCart(false);
        await loadOrders();
        await loadDebtDetails();
      } else {
        toast.error("Đặt món thất bại", res.error || "Vui lòng thử lại sau.");
      }
    } catch (err: any) {
      toast.error("Lỗi đặt hàng", err.message || "Đã xảy ra lỗi kết nối.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  // 8. Order Cancellation Handler
  const handleCancelOrder = async (orderId: string, orderCode: string) => {
    setCancellingOrderId(orderId);
    try {
      const res = await cancelOrderAction({ orderId, reason: "Khách hàng hủy trước 10:00 AM" });
      if (res.success) {
        toast.success("Đã hủy đơn", `Đã hủy đơn #${orderCode} và hoàn tiền công nợ thành công.`);
        await loadOrders();
        await loadDebtDetails();
      } else {
        toast.error("Không thể hủy", res.error || "Đã quá giờ cho phép hủy đơn.");
      }
    } catch (err: any) {
      toast.error("Lỗi hủy đơn", err.message || "Đã xảy ra lỗi.");
    } finally {
      setCancellingOrderId(null);
    }
  };

  // 9. Debt Payment Handler
  const handleSubmitPayment = async (amount: number, note?: string) => {
    try {
      const res = await submitDebtPaymentAction({ amount, note });
      if (res.success) {
        toast.success("Thanh toán thành công!", res.message || "Đã cập nhật số dư công nợ.");
        await loadDebtDetails();
      } else {
        toast.error("Thanh toán thất bại", res.error || "Vui lòng thử lại sau.");
      }
    } catch (err: any) {
      toast.error("Lỗi thanh toán", err.message || "Đã xảy ra lỗi kết nối.");
    }
  };

  // 10. Pre-order Weekly Meal Handler
  const handlePreOrderWeekly = async (date: string, dishId: string, dishName: string) => {
    setOrderingPlanDate(date);
    try {
      const res = await createOrderAction({
        date,
        items: [{ dishId, quantity: 1 }],
        note: `Đặt trước kế hoạch tuần (${dishName})`,
      });

      if (res.success) {
        toast.success("Đặt trước thành công!", `Đã ghi nhận suất ăn ${dishName} cho ngày ${date}`);
        await loadWeeklyPlans();
        await loadOrders();
        await loadDebtDetails();
      } else {
        toast.error("Không thể đặt trước", res.error || "Vui lòng thử lại");
      }
    } catch (err: any) {
      toast.error("Lỗi đặt trước", err.message || "Đã xảy ra lỗi.");
    } finally {
      setOrderingPlanDate(null);
    }
  };

  // Cart Subtotals
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7] text-stone-800 font-sans antialiased selection:bg-[#B5292F] selection:text-white">
      
      {/* 1. TOP ANNOUNCEMENT BAR (Cut-off Time Countdown) */}
      <CustomerTopAnnouncement timeRemaining={timeRemaining} isLocked={isLocked} />

      {/* 2. TOP FULL-WIDTH HEADER */}
      <CustomerHeaderBepHoa
        userProfile={userProfile}
        cartCount={cartCount}
        cartTotal={cartTotal}
        bounceCart={bounceCart}
        onOpenCart={() => setShowCart(true)}
        onOpenOrders={() => setActiveManagementView("orders")}
        onOpenWallet={() => setActiveManagementView("wallet")}
        onOpenPlans={() => setActiveManagementView("plans")}
        onSignOut={async () => {
          await signOutAction();
          window.location.href = "/login";
        }}
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
      />

      {/* 3. STICKY MEGA NAVBAR & LIVE SEARCH */}
      <CustomerMegaNavbar
        categories={CATEGORIES}
        activeCategory={categoryFilter}
        onSelectCategory={(catId) => setCategoryFilter(catId)}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        dishes={dishes}
        onSelectDish={(d) => handleAddToCart(d)}
        onAddToCart={(d, e) => handleAddToCart(d, e)}
      />

      {/* 4. MAIN LANDING PAGE CONTENT */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 sm:space-y-12">
        
        {/* HERO BANNER SLIDER (Showcase & Promotions) */}
        {!searchQuery && categoryFilter === "all" && (
          <CustomerHeroBannerSlider
            onBannerClick={(banner) => {
              if (banner.linkAction) {
                setCategoryFilter(banner.linkAction);
              }
            }}
          />
        )}

        {/* AI PERSONALIZED RECOMMENDATION BANNER */}
        {!searchQuery && (
          <AIRecommendationBanner
            recommendations={aiRecommendations}
            isLoading={isLoadingAiRecs}
            onAddToCart={(dish, e) => handleAddToCart(dish, e)}
            isLocked={isLocked}
          />
        )}

        {/* DISHES CATALOG & CATEGORY FOOD SECTIONS */}
        {isLoadingDishes ? (
          <div className="py-24 text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-[#B5292F] mx-auto" />
            <p className="text-sm font-semibold text-stone-500">Đang chuẩn bị thực đơn tươi ngon hôm nay...</p>
          </div>
        ) : (
          <CustomerCategoryFoodSections
            dishes={dishes}
            activeCategory={categoryFilter}
            searchQuery={searchQuery}
            cart={cart}
            onAddToCart={(dish, e) => handleAddToCart(dish, e)}
            onUpdateQuantity={(dishId, delta) => handleUpdateQuantity(dishId, delta)}
            isLocked={isLocked}
          />
        )}

      </main>

      {/* 5. PREMIUM F&B FOOTER */}
      <CustomerFooter />

      {/* 6. SLIDE-OVER CART DRAWER */}
      <CustomerCartDrawer
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        orderNote={orderNote}
        onOrderNoteChange={setOrderNote}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        isLocked={isLocked}
        onCheckout={handleCheckout}
        isLoadingCheckout={isCheckingOut}
      />

      {/* 7. SLIDE-OVER MANAGEMENT VIEWS (Orders, Wallet & Weekly Plans) */}
      <CustomerManagementViews
        activeView={activeManagementView}
        onClose={() => setActiveManagementView(null)}
        orders={userOrders}
        isLoadingOrders={isLoadingOrders}
        onCancelOrder={handleCancelOrder}
        cancellingOrderId={cancellingOrderId}
        isLocked={isLocked}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        transactions={transactions}
        isLoadingTransactions={isLoadingTransactions}
        onSubmitPayment={handleSubmitPayment}
        weeklyPlans={weeklyPlans}
        isLoadingWeeklyPlans={isLoadingWeeklyPlans}
        onPreOrder={handlePreOrderWeekly}
        orderingPlanDate={orderingPlanDate}
      />

      {/* 8. FLOATING AI ASSISTANT CHATBOT */}
      <FloatingChatbot
        currentDishes={dishes}
        onAddToCart={(dish, e) => handleAddToCart(dish, e)}
        isLocked={isLocked}
        userFullName={userProfile?.fullName}
      />

      {/* 9. FLYING PARTICLES ANIMATION */}
      <AnimatePresence>
        {flyingParticles.map((particle) => (
          <motion.div
            key={particle.key}
            initial={{ opacity: 1, scale: 1, x: particle.x, y: particle.y }}
            animate={{
              opacity: 0,
              scale: 0.3,
              x: window.innerWidth - 70,
              y: 40,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="fixed z-50 pointer-events-none w-5 h-5 rounded-full bg-[#B5292F] shadow-lg shadow-red-500/50 flex items-center justify-center text-white text-[10px] font-bold"
          >
            +1
          </motion.div>
        ))}
      </AnimatePresence>

    </div>
  );
}
