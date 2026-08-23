"use client";

import { useState, useEffect } from "react";
import { toast } from "@/lib/toast";
import { getCurrentUserProfile, UserProfile } from "@/app/actions/auth";
import { getDishesAction } from "@/app/actions/dishes";
import { getWeeklyMenuPlansAction, WeeklyDayPlanDto } from "@/app/actions/menu";
import { 
  createOrderAction, 
  cancelOrderAction, 
  getCustomerOrdersAction, 
  getCustomerDebtDetailsAction, 
  submitDebtPaymentAction, 
  CustomerOrderDto, 
  CustomerDebtDetailsDto 
} from "@/app/actions/orders";
import { getPersonalizedRecommendationsAction, PersonalizedDishRecommendationDto } from "@/app/actions/ai";

import { CustomerTopNavbar } from "@/components/customer/CustomerTopNavbar";
import { CustomerHeroBanner } from "@/components/customer/CustomerHeroBanner";
import { CustomerCategoryFilter } from "@/components/customer/CustomerCategoryFilter";
import { CustomerDishGrid } from "@/components/customer/CustomerDishGrid";
import { CustomerCartDrawer, CartItem } from "@/components/customer/CustomerCartDrawer";
import { CustomerWeeklyPlansTab } from "@/components/customer/CustomerWeeklyPlansTab";
import { CustomerOrdersTab } from "@/components/customer/CustomerOrdersTab";
import { CustomerWalletTab } from "@/components/customer/CustomerWalletTab";
import { CustomerDishDetailModal } from "@/components/customer/CustomerDishDetailModal";
import { FloatingChatbot } from "@/components/customer/FloatingChatbot";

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

export default function CustomerPage() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"shop" | "plans" | "orders" | "wallet">("shop");

  // User Profile & Debt
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentDebt, setCurrentDebt] = useState(0);
  const [debtLimit, setDebtLimit] = useState(300000);
  const [transactions, setTransactions] = useState<CustomerDebtDetailsDto["transactions"]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  // Dishes & Catalog
  const [dishes, setDishes] = useState<CustomerDishItem[]>([]);
  const [isLoadingDishes, setIsLoadingDishes] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedDishForModal, setSelectedDishForModal] = useState<CustomerDishItem | null>(null);

  // Cart & Drawer
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  // Cut-off Time (10:00 AM)
  const [timeRemaining, setTimeRemaining] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  // Orders
  const [userOrders, setUserOrders] = useState<CustomerOrderDto[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);

  // Weekly Plans
  const [weeklyDayPlans, setWeeklyDayPlans] = useState<WeeklyDayPlanDto[]>([]);
  const [isLoadingWeeklyPlans, setIsLoadingWeeklyPlans] = useState(false);
  const [orderingPlanDate, setOrderingPlanDate] = useState<string | null>(null);

  // AI Assistant & Recommendations
  const [recommendations, setRecommendations] = useState<PersonalizedDishRecommendationDto[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Helper date key
  const getTodayKey = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // Data Loading
  const loadProfile = async () => {
    try {
      const profile = await getCurrentUserProfile();
      if (profile) {
        setUserProfile(profile);
        setCurrentDebt(profile.currentDebt);
        setDebtLimit(profile.debtLimit);
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    }
  };

  const loadDishes = async () => {
    setIsLoadingDishes(true);
    try {
      const res = await getDishesAction();
      if (res && res.length > 0) {
        const mappedDishes: CustomerDishItem[] = res.map((d: any) => ({
          id: d.id,
          name: d.name,
          description: d.description || "",
          price: d.price,
          category: d.category || "main",
          categoryName: d.category === "combo" ? "Combo Ăn Trưa" 
            : d.category === "healthy" ? "Healthy & Ăn Kiêng" 
            : d.category === "do-uong" ? "Nước & Tráng Miệng" 
            : "Món Mặn / Đậm Đà",
          tags: d.tags || [],
          imageUrl: d.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
          calories: d.calories || 450,
          isAvailable: d.isAvailable ?? true
        }));
        setDishes(mappedDishes);
      }
    } catch (err) {
      console.error("Error loading dishes:", err);
    } finally {
      setIsLoadingDishes(false);
    }
  };

  const loadOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await getCustomerOrdersAction();
      if (res.success) {
        setUserOrders(res.data);
      }
    } catch (err) {
      console.error("Error loading customer orders:", err);
    } finally {
      setIsLoadingOrders(false);
    }
  };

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
      console.error("Error loading debt details:", err);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const loadWeeklyPlans = async () => {
    setIsLoadingWeeklyPlans(true);
    try {
      const plans = await getWeeklyMenuPlansAction();
      setWeeklyDayPlans(plans);
    } catch (err) {
      console.error("Error loading weekly menu plans:", err);
    } finally {
      setIsLoadingWeeklyPlans(false);
    }
  };

  const loadRecommendations = async () => {
    setIsLoadingRecommendations(true);
    try {
      const todayKey = getTodayKey();
      const res = await getPersonalizedRecommendationsAction(todayKey);
      if (res.success) {
        setRecommendations(res.data);
      }
    } catch (err) {
      console.error("Error loading AI recommendations:", err);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  useEffect(() => {
    loadProfile();
    loadDishes();
    loadOrders();
    loadDebtDetails();
    loadWeeklyPlans();
    loadRecommendations();
  }, []);

  // 10:00 AM Countdown Timer
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const cutOff = new Date();
      cutOff.setHours(10, 0, 0, 0);

      const diff = cutOff.getTime() - now.getTime();
      if (diff <= 0) {
        setIsLocked(true);
        setTimeRemaining("00:00:00");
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
  }, []);

  // Cart Operations
  const handleAddToCart = (dish: CustomerDishItem, e?: React.MouseEvent) => {
    if (isLocked) {
      toast.warning("Hạn chót đặt cơm!", "Hệ thống đã khóa sổ lúc 10:00 sáng.");
      return;
    }

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.id === dish.id);
      if (existing) {
        return prevCart.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { id: dish.id, name: dish.name, price: dish.price, quantity: 1, imageUrl: dish.imageUrl }];
    });

    toast.success("Đã thêm món", `"${dish.name}" đã được thêm vào giỏ.`);
  };

  const handleUpdateQuantity = (dishId: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (item.id === dishId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveItem = (dishId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== dishId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Checkout Handler
  const handleCheckout = async () => {
    if (isLocked) {
      toast.warning("Hạn chót đặt cơm!", "Hệ thống đã khóa sổ đặt cơm hôm nay lúc 10:00 sáng.");
      return;
    }
    if (cart.length === 0) {
      toast.error("Giỏ hàng trống!", "Vui lòng chọn ít nhất một món ăn trước khi đặt đơn.");
      return;
    }

    setLoadingCheckout(true);
    try {
      const todayKey = getTodayKey();
      const res = await createOrderAction({
        date: todayKey,
        items: cart.map((item) => ({ dishId: item.id, quantity: item.quantity })),
        note: orderNote.trim() || undefined,
      });

      if (res.success) {
        setCart([]);
        setOrderNote("");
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
      setLoadingCheckout(false);
    }
  };

  // Cancel Order Handler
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

  // Pre-order Handler
  const handlePreOrder = async (date: string, dishId: string, dishName: string) => {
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

  // Submit Debt Payment Handler
  const handleSubmitDebtPayment = async (amount: number, note?: string) => {
    try {
      const res = await submitDebtPaymentAction({ amount, note });
      if (res.success) {
        setCurrentDebt(res.data.newDebt);
        toast.success("Thanh toán thành công!", `Đã ghi nhận thanh toán ${amount.toLocaleString("vi-VN")}đ.`);
        await loadDebtDetails();
      } else {
        toast.error("Lỗi thanh toán!", res.error);
      }
    } catch (err) {
      console.error("Debt payment error:", err);
      toast.error("Lỗi thanh toán!", "Không thể cập nhật giao dịch thanh toán.");
    }
  };

  // Filter Dishes
  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory =
      categoryFilter === "all" ||
      dish.category === categoryFilter ||
      dish.tags.some((t) => {
        const tagNorm = t.toLowerCase().replace(/\s+/g, "_");
        if (categoryFilter === "protein") return tagNorm.includes("protein") || tagNorm.includes("đạm");
        if (categoryFilter === "vegan") return tagNorm.includes("chay");
        if (categoryFilter === "healthy") return tagNorm.includes("healthy") || tagNorm.includes("calo") || tagNorm.includes("ít_béo");
        if (categoryFilter === "combo") return tagNorm.includes("combo");
        if (categoryFilter === "do-uong") return tagNorm.includes("nước") || tagNorm.includes("uống");
        return tagNorm === categoryFilter;
      });

    const matchesSearch =
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      dish.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isDebtLimitExceeded = (currentDebt + cartTotal) > debtLimit;

  return (
    <div className="min-h-screen bg-background-custom text-on-background flex flex-col font-sans selection:bg-primary selection:text-white">
      
      {/* 1. TOP NAVBAR */}
      <CustomerTopNavbar
        user={userProfile}
        activeTab={activeTab}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        cartCount={cartCount}
        cartTotal={cartTotal}
        isChatOpen={isChatOpen}
        onTabChange={(tab) => setActiveTab(tab)}
        onOpenCart={() => setShowCartDrawer(true)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        onProfileUpdated={(updated) => setUserProfile(updated)}
      />

      {/* 2. MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* TAB 1: SHOP (Thực đơn hôm nay) */}
        {activeTab === "shop" && (
          <div className="space-y-6">
            <CustomerHeroBanner
              timeRemaining={timeRemaining}
              isLocked={isLocked}
              totalDishesCount={dishes.length}
              recommendations={recommendations}
              isLoadingRecommendations={isLoadingRecommendations}
              onAddToCart={handleAddToCart}
            />

            <CustomerCategoryFilter
              categoryFilter={categoryFilter}
              searchQuery={searchQuery}
              onCategoryChange={(cat) => setCategoryFilter(cat)}
              onSearchChange={(q) => setSearchQuery(q)}
            />

            <CustomerDishGrid
              dishes={filteredDishes}
              cart={cart}
              isLoading={isLoadingDishes}
              isLocked={isLocked}
              onAddToCart={handleAddToCart}
              onUpdateQuantity={handleUpdateQuantity}
              onQuickView={(dish) => setSelectedDishForModal(dish)}
            />
          </div>
        )}

        {/* TAB 2: PLANS (Đặt trước tuần) */}
        {activeTab === "plans" && (
          <CustomerWeeklyPlansTab
            weeklyPlans={weeklyDayPlans}
            isLoading={isLoadingWeeklyPlans}
            isDebtLimitExceeded={isDebtLimitExceeded}
            orderingPlanDate={orderingPlanDate}
            onPreOrder={handlePreOrder}
          />
        )}

        {/* TAB 3: ORDERS (Đơn của tôi) */}
        {activeTab === "orders" && (
          <CustomerOrdersTab
            orders={userOrders}
            isLoading={isLoadingOrders}
            cancellingOrderId={cancellingOrderId}
            isLocked={isLocked}
            onCancelOrder={handleCancelOrder}
          />
        )}

        {/* TAB 4: WALLET (Ví & Hạn mức) */}
        {activeTab === "wallet" && (
          <CustomerWalletTab
            currentDebt={currentDebt}
            debtLimit={debtLimit}
            transactions={transactions}
            isLoadingTransactions={isLoadingTransactions}
            onSubmitPayment={handleSubmitDebtPayment}
          />
        )}

      </main>

      {/* 3. FOOTER */}
      <footer className="mt-auto border-t border-outline-variant/20 bg-surface py-8 text-center text-xs text-on-surface-variant">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-extrabold text-on-surface text-sm tracking-wide">
            🌿 TIỆM ĂN SMART • BỮA TRƯA VĂN PHÒNG CHUẨN DINH DƯỠNG
          </p>
          <p className="max-w-md mx-auto text-on-surface-variant/80 text-xs">
            Dịch vụ cung cấp suất ăn văn phòng tiêu chuẩn cao cấp, hỗ trợ đặt cơm linh hoạt và quản trị công nợ doanh nghiệp tiện lợi.
          </p>
          <p className="text-[11px] text-on-surface-variant/60 pt-2">
            &copy; {new Date().getFullYear()} Tiệm Ăn Smart. All rights reserved.
          </p>
        </div>
      </footer>

      {/* 4. SLIDE-OVER CART DRAWER */}
      <CustomerCartDrawer
        isOpen={showCartDrawer}
        onClose={() => setShowCartDrawer(false)}
        cart={cart}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        isLocked={isLocked}
        isLoadingCheckout={loadingCheckout}
        orderNote={orderNote}
        onOrderNoteChange={(note) => setOrderNote(note)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      {/* 5. QUICK DISH DETAIL MODAL */}
      {selectedDishForModal && (
        <CustomerDishDetailModal
          dish={selectedDishForModal}
          isOpen={Boolean(selectedDishForModal)}
          onClose={() => setSelectedDishForModal(null)}
          cartQuantity={cart.find((c) => c.id === selectedDishForModal.id)?.quantity || 0}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          isLocked={isLocked}
        />
      )}

      {/* 6. FLOATING AI CHATBOT */}
      <FloatingChatbot
        currentDishes={dishes}
        onAddToCart={(dish) => handleAddToCart(dish)}
        isLocked={isLocked}
        userFullName={userProfile?.fullName}
        selectedDate={getTodayKey()}
      />

    </div>
  );
}
