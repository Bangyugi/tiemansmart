"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingBag } from "lucide-react";
import { toast } from "@/lib/toast";

import { useCustomerStore, CustomerDishItem } from "@/stores/useCustomerStore";
import { useCartStore, CartItem } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";

import dynamic from "next/dynamic";
import { CustomerTopAnnouncement } from "@/components/customer/CustomerTopAnnouncement";
import { CustomerHeaderBepHoa } from "@/components/customer/CustomerHeaderBepHoa";
import { CustomerHeroBannerSlider } from "@/components/customer/CustomerHeroBannerSlider";
import { CustomerCategoryFoodSections } from "@/components/customer/CustomerCategoryFoodSections";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";

const CustomerCartDrawer = dynamic(
  () => import("@/components/customer/CustomerCartDrawer").then((mod) => mod.CustomerCartDrawer),
  { ssr: false }
);

const CustomerManagementViews = dynamic(
  () => import("@/components/customer/CustomerManagementViews").then((mod) => mod.CustomerManagementViews),
  { ssr: false }
);

const FloatingChatbot = dynamic(
  () => import("@/components/customer/FloatingChatbot").then((mod) => mod.FloatingChatbot),
  { ssr: false }
);

export type { CustomerDishItem };

export default function CustomerPage() {
  // Kích hoạt Realtime Sync tự động cho Khách hàng
  useRealtimeSync({ enableCustomer: true });

  // Navigation tab state: shop | orders | wallet | plans
  const [activeTab, setActiveTab] = useState<string>("shop");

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
    weeklyPlans,
    isLoadingWeeklyPlans,
    orderingPlanDate,
    fetchInitialData,
    refreshAllCustomerData,
    checkoutOrder,
    cancelOrder,
    submitDebtPayment,
    preOrderWeeklyPlan,
  } = useCustomerStore();

  const {
    items: cart,
    orderNote,
    setOrderNote,
    clearCart,
    updateQuantity,
    removeItem: removeFromCart,
    addItem,
    getTotalItems,
    getSubtotal,
  } = useCartStore();

  const {
    isCartOpen,
    setCartOpen,
    activeManagementView,
    setActiveManagementView,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
  } = useUiStore();

  // Animation states
  const [bounceCart, setBounceCart] = useState(false);
  const [flyingParticles, setFlyingParticles] = useState<{ key: number; x: number; y: number }[]>([]);

  // Cut-off time countdown state (10:00 AM)
  const [timeRemaining, setTimeRemaining] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  // 1. Tải dữ liệu ban đầu khi load trang (tự động áp dụng Cache TTL)
  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // 2. Tự động đồng bộ ngầm khi focus lại trang hoặc định kỳ 15 giây (tuân thủ Cache TTL)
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

  // 4. Tính toán thời gian khóa sổ chốt đơn 10:00 AM
  useEffect(() => {
    if (isLoadingCutoff || !cutoffStatus) {
      return;
    }

    const updateCountdown = () => {
      // 1. Quản trị viên can thiệp thủ công (Manual Override: OPEN / LOCKED)
      if (cutoffStatus.isManual) {
        if (cutoffStatus.manualStatus === "OPEN" || !cutoffStatus.isLocked) {
          setIsLocked(false);
          const now = new Date();
          const cutoff = new Date();
          cutoff.setHours(10, 0, 0, 0);
          const diff = cutoff.getTime() - now.getTime();
          if (diff > 0) {
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            setTimeRemaining(
              `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
            );
          } else {
            setTimeRemaining("");
          }
          return;
        } else {
          setIsLocked(true);
          setTimeRemaining("Đã khóa sổ");
          return;
        }
      }

      // 2. Chế độ tự động: kiểm tra cờ khóa sổ hệ thống
      if (isTodayLocked || cutoffStatus.isLocked) {
        setIsLocked(true);
        setTimeRemaining("Đã khóa sổ");
        return;
      }

      // 3. Chế độ tự động: đếm ngược đến 10:00 AM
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

  // Cuộn đầu trang khi tải lại trang
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Xử lý thêm vào giỏ hàng kèm hiệu ứng nảy hạt và bay particle
  const handleAddToCart = (dish: CustomerDishItem, event?: React.MouseEvent) => {
    if (isLocked) {
      toast.warning("Đã khóa sổ đặt cơm!", "Hệ thống đã đóng nhận đơn trưa lúc 10:00 sáng. Vui lòng đặt cho ngày tiếp theo trong Kế hoạch tuần.");
      return;
    }

    addItem({ id: dish.id, name: dish.name, price: dish.price, imageUrl: dish.imageUrl }, 1);

    // Particle bay lên từ vị trí chuột
    if (event) {
      const newParticleKey = Date.now() + Math.random();
      setFlyingParticles((prev) => [
        ...prev,
        { key: newParticleKey, x: event.clientX, y: event.clientY },
      ]);
      setTimeout(() => {
        setFlyingParticles((prev) => prev.filter((p) => p.key !== newParticleKey));
      }, 850);
    }

    // Nảy icon giỏ hàng
    setBounceCart(true);
    setTimeout(() => setBounceCart(false), 500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background-custom text-on-background font-sans overflow-x-hidden">
      
      {/* 1. TOP ANNOUNCEMENT BAR (Cut-off Countdown & Hotline) */}
      <CustomerTopAnnouncement
        isLoading={isLoadingCutoff}
        isLocked={isLocked}
        timeRemaining={timeRemaining}
        lockMessage={cutoffStatus?.message}
      />

      {/* 2. MODERN RESTAURANT STICKY HEADER WITH 4-TAB NAVIGATION */}
      <CustomerHeaderBepHoa
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          // Clear active management view modal if user clicked top tab
          setActiveManagementView(null);
        }}
        userProfile={userProfile}
        isLoadingProfile={isLoadingProfile}
        cartCount={getTotalItems()}
        cartTotal={getSubtotal()}
        bounceCart={bounceCart}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 w-full space-y-6">
        
        {/* TAB 1: THỰC ĐƠN HÔM NAY (RESTAURANT FOOD EXPERIENCE) */}
        {activeTab === "shop" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* HERO BANNER SLIDER */}
            <CustomerHeroBannerSlider
              onBannerClick={(banner) => {
                if (banner.linkAction) {
                  setCategoryFilter(banner.linkAction);
                }
              }}
            />

            {/* FOOD CATEGORIES & FILTERABLE DISH GRID */}
            <CustomerCategoryFoodSections
              dishes={dishes}
              isLoadingDishes={isLoadingDishes}
              activeCategory={categoryFilter}
              searchQuery={searchQuery}
              cart={cart}
              onAddToCart={handleAddToCart}
              onUpdateQuantity={updateQuantity}
              isLocked={isLocked}
              onViewWeeklyPlans={() => setActiveTab("plans")}
            />
          </div>
        )}

        {/* TAB 2: ĐƠN CƠM CỦA TÔI */}
        {activeTab === "orders" && (
          <div className="animate-in fade-in duration-200">
            <CustomerManagementViews
              isEmbedded
              activeView="orders"
              orders={userOrders}
              isLoadingOrders={isLoadingOrders}
              onCancelOrder={cancelOrder}
              cancellingOrderId={cancellingOrderId}
              isLocked={isLocked}
            />
          </div>
        )}

        {/* TAB 3: HẠN MỨC & VÍ NỢ DOANH NGHIỆP */}
        {activeTab === "wallet" && (
          <div className="animate-in fade-in duration-200">
            <CustomerManagementViews
              isEmbedded
              activeView="wallet"
              currentDebt={currentDebt}
              debtLimit={debtLimit}
              transactions={transactions}
              isLoadingTransactions={isLoadingTransactions}
              onSubmitPayment={submitDebtPayment}
            />
          </div>
        )}

        {/* TAB 4: KẾ HOẠCH ĐẶT CƠM THEO TUẦN */}
        {activeTab === "plans" && (
          <div className="animate-in fade-in duration-200">
            <CustomerManagementViews
              isEmbedded
              activeView="plans"
              weeklyPlans={weeklyPlans}
              isLoadingWeeklyPlans={isLoadingWeeklyPlans}
              onPreOrder={preOrderWeeklyPlan}
              orderingPlanDate={orderingPlanDate}
            />
          </div>
        )}

      </main>

      {/* 4. SLIDE-OVER CART DRAWER */}
      <CustomerCartDrawer
        isOpen={isCartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        orderNote={orderNote}
        onOrderNoteChange={setOrderNote}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        isLocked={isLocked}
      />

      {/* 5. POPUP MANAGEMENT VIEWS (If triggered via outside popover / quick action) */}
      {activeManagementView && (
        <CustomerManagementViews
          activeView={activeManagementView}
          onClose={() => setActiveManagementView(null)}
          orders={userOrders}
          isLoadingOrders={isLoadingOrders}
          onCancelOrder={cancelOrder}
          cancellingOrderId={cancellingOrderId}
          isLocked={isLocked}
          currentDebt={currentDebt}
          debtLimit={debtLimit}
          transactions={transactions}
          isLoadingTransactions={isLoadingTransactions}
          onSubmitPayment={submitDebtPayment}
          weeklyPlans={weeklyPlans}
          isLoadingWeeklyPlans={isLoadingWeeklyPlans}
          onPreOrder={preOrderWeeklyPlan}
          orderingPlanDate={orderingPlanDate}
        />
      )}

      {/* 6. AI CULINARY CHATBOT ASSISTANT */}
      <FloatingChatbot />

      {/* 7. CURSOR-ANCHORED FLYING PARTICLES OVERLAY */}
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
              className="absolute bg-primary text-white font-black text-xs px-3 py-1 rounded-full shadow-[0_10px_30px_rgba(0,105,72,0.4)] flex items-center gap-1.5 border-2 border-white backdrop-blur-sm"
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
