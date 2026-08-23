"use client";

import { useState, useEffect } from "react";
import { toast } from "@/lib/toast";
import { signOutAction, getCurrentUserProfile, UserProfile } from "@/app/actions/auth";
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

import { CustomerTopAnnouncement } from "@/components/customer/CustomerTopAnnouncement";
import { CustomerHeaderBepHoa } from "@/components/customer/CustomerHeaderBepHoa";
import { CustomerMegaNavbar, CategoryItem } from "@/components/customer/CustomerMegaNavbar";
import { CustomerHeroBannerSlider } from "@/components/customer/CustomerHeroBannerSlider";
import { CustomerCategoryFoodSections } from "@/components/customer/CustomerCategoryFoodSections";
import { CustomerDishDetailModal } from "@/components/customer/CustomerDishDetailModal";
import { CustomerCartDrawer, CartItem } from "@/components/customer/CustomerCartDrawer";
import { CustomerManagementViews } from "@/components/customer/CustomerManagementViews";
import { AIRecommendationBanner } from "@/components/customer/AIRecommendationBanner";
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

const CATEGORIES: CategoryItem[] = [
  { id: "all", name: "Tất cả thực đơn" },
  { id: "deal", name: "🔥 DEAL HỜI GIÁ SHOCK", badge: "HOT" },
  { id: "combo", name: "🍱 Combo ăn trưa" },
  { id: "mon-viet", name: "🥗 Món Việt Bếp Hoa" },
  { id: "healthy", name: "🥑 Healthy & Ăn kiêng" },
  { id: "do-uong", name: "🥤 Đồ uống & Tráng miệng" }
];

export default function CustomerPage() {
  // 1. Data States
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [dishes, setDishes] = useState<CustomerDishItem[]>([]);
  const [isLoadingDishes, setIsLoadingDishes] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("Trụ sở Hà Nội (Cầu Giấy)");
  const [selectedDishForModal, setSelectedDishForModal] = useState<CustomerDishItem | null>(null);

  // 2. Modals & Drawers States
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [activeManagementView, setActiveManagementView] = useState<"orders" | "wallet" | "plans" | null>(null);
  const [bounceCart, setBounceCart] = useState(false);
  const [orderNote, setOrderNote] = useState("");
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  // 3. Allowance & Debt States
  const [currentDebt, setCurrentDebt] = useState(0);
  const [debtLimit, setDebtLimit] = useState(300000);
  const [transactions, setTransactions] = useState<CustomerDebtDetailsDto["transactions"]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  // 4. Cut-off Time Configuration (10:00 AM)
  const [timeRemaining, setTimeRemaining] = useState("");
  const [isLocked, setIsLocked] = useState(false);

  // 5. Orders & Weekly Plans States
  const [userOrders, setUserOrders] = useState<CustomerOrderDto[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [weeklyDayPlans, setWeeklyDayPlans] = useState<WeeklyDayPlanDto[]>([]);
  const [isLoadingWeeklyPlans, setIsLoadingWeeklyPlans] = useState(false);
  const [orderingPlanDate, setOrderingPlanDate] = useState<string | null>(null);

  // 6. AI Recommendations
  const [recommendations, setRecommendations] = useState<PersonalizedDishRecommendationDto[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(true);

  // Helper date key
  const getTodayKey = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // 7. Load Data Hooks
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
          category: d.category || "mon-viet",
          categoryName: d.category === "combo" ? "Combo ăn trưa" 
            : d.category === "healthy" ? "Healthy & Ăn kiêng" 
            : d.category === "do-uong" ? "Đồ uống & Tráng miệng" 
            : "Món Việt Bếp Hoa",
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

  // Cut-off timer calculation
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

  // Cart operations
  const handleAddToCart = (dish: CustomerDishItem) => {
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

    setBounceCart(true);
    setTimeout(() => setBounceCart(false), 500);
    toast.success("Đã thêm món ăn", `"${dish.name}" đã được thêm vào giỏ hàng.`);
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

  // Order Checkout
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

  // Cancel Order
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

  // Pre-order weekly dish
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

  // Submit debt payment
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

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-stone-900 flex flex-col font-sans selection:bg-[#B5292F] selection:text-white">
      
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <CustomerTopAnnouncement
        timeRemaining={timeRemaining}
        isLocked={isLocked}
      />

      {/* 2. MAIN HEADER (BẾP HOA STYLE) */}
      <CustomerHeaderBepHoa
        userProfile={userProfile}
        cartCount={cartCount}
        cartTotal={cartTotal}
        bounceCart={bounceCart}
        onOpenCart={() => setShowCartDrawer(true)}
        onOpenOrders={() => setActiveManagementView("orders")}
        onOpenWallet={() => setActiveManagementView("wallet")}
        onOpenPlans={() => setActiveManagementView("plans")}
        onOpenMobileMenu={() => {}}
        onSignOut={async () => {
          await signOutAction();
          window.location.href = "/login";
        }}
        selectedLocation={selectedLocation}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
      />

      {/* 3. MEGA NAVBAR & QUICK CATEGORY SCROLLER & LIVE SEARCH */}
      <CustomerMegaNavbar
        categories={CATEGORIES}
        activeCategory={categoryFilter}
        onSelectCategory={(catId) => setCategoryFilter(catId)}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        dishes={dishes}
        onSelectDish={(dish) => {
          setSearchQuery("");
          handleAddToCart(dish);
        }}
        onAddToCart={handleAddToCart}
      />

      {/* 4. MAIN BODY CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        
        {/* HERO BANNER SLIDER (BẾP HOA CAROUSEL) */}
        {categoryFilter === "all" && searchQuery.trim() === "" && (
          <CustomerHeroBannerSlider
            onBannerClick={(banner) => {
              if (banner.linkAction) {
                setCategoryFilter(banner.linkAction);
              }
            }}
          />
        )}

        {/* AI PERSONALIZED RECOMMENDATION BANNER */}
        {recommendations.length > 0 && searchQuery.trim() === "" && (
          <div className="my-6">
            <AIRecommendationBanner
              recommendations={recommendations}
              isLoading={isLoadingRecommendations}
              onAddToCart={(dish) => handleAddToCart(dish)}
              isLocked={isLocked}
            />
          </div>
        )}

        {/* CATEGORIZED FOOD SECTIONS / GRID */}
        <CustomerCategoryFoodSections
          dishes={dishes}
          activeCategory={categoryFilter}
          searchQuery={searchQuery}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onQuickView={(dish) => setSelectedDishForModal(dish)}
          isLocked={isLocked}
        />

      </main>

      {/* 5. FOOTER */}
      <footer className="mt-auto border-t border-stone-200/90 bg-white py-8 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-extrabold text-stone-800 text-sm tracking-wide">
            TIỆM ĂN SMART • BẾP CƠM DOANH NGHIỆP THÔNG MINH
          </p>
          <p className="max-w-md mx-auto text-stone-500 text-xs">
            Dịch vụ cung cấp bữa trưa văn phòng tiêu chuẩn cao cấp, hỗ trợ đặt cơm linh hoạt và quản trị công nợ doanh nghiệp tiện lợi.
          </p>
          <p className="text-[11px] text-stone-400 pt-2">
            &copy; {new Date().getFullYear()} Tiệm Ăn Smart. All rights reserved. Hotline CSKH: 088.815.1618
          </p>
        </div>
      </footer>

      {/* 6. SLIDE-OVER CART DRAWER */}
      <CustomerCartDrawer
        isOpen={showCartDrawer}
        onClose={() => setShowCartDrawer(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        orderNote={orderNote}
        onOrderNoteChange={(note) => setOrderNote(note)}
        currentDebt={currentDebt}
        debtLimit={debtLimit}
        isLocked={isLocked}
        onCheckout={handleCheckout}
        isLoadingCheckout={loadingCheckout}
      />

      {/* 7. QUICK DISH DETAIL MODAL */}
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

      {/* 8. MANAGEMENT VIEWS (ORDERS, WALLET & PLANS) */}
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
        onSubmitPayment={handleSubmitDebtPayment}
        weeklyPlans={weeklyDayPlans}
        isLoadingWeeklyPlans={isLoadingWeeklyPlans}
        onPreOrder={handlePreOrder}
        orderingPlanDate={orderingPlanDate}
      />

      {/* 9. FLOATING CHATBOT */}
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
