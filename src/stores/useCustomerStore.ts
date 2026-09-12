import { create } from "zustand";
import { getCurrentUserProfile, updateUserProfile, UserProfile } from "@/app/actions/auth";
import {
  getDailyMenuAction,
  getWeeklyMenuPlansAction,
  getDailyCutoffStatusAction,
  WeeklyDayPlanDto,
  DailyCutoffStatusDto,
} from "@/app/actions/menu";
import {
  createOrderAction,
  cancelOrderAction,
  getCustomerOrdersAction,
  getCustomerDebtDetailsAction,
  CustomerOrderDto,
  CustomerDebtDetailsDto,
} from "@/app/actions/orders";
import {
  requestDebtPaymentAction,
  getCustomerPaymentRequestsAction,
  CustomerPaymentRequestItemDto,
} from "@/app/actions/payments";
import { useCartStore } from "./useCartStore";
import { broadcastRealtimeEvent } from "@/lib/realtime";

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

const getTodayKey = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const CACHE_TTL_MS = 60 * 1000; // 60s cache TTL

interface CustomerCacheTimestamps {
  profile: number;
  todayMenu: number;
  cutoffStatus: number;
  orders: number;
  debtDetails: number;
  paymentRequests: number;
  weeklyPlans: number;
}

interface CustomerState {
  // Cache Timestamps
  lastFetched: CustomerCacheTimestamps;

  // Profile & Debt
  userProfile: UserProfile | null;
  isLoadingProfile: boolean;
  currentDebt: number;
  debtLimit: number;

  // Dishes & Daily Menu
  todayDishes: CustomerDishItem[];
  isLoadingDishes: boolean;

  // Cutoff / Locking Status
  isTodayLocked: boolean;
  cutoffStatus: DailyCutoffStatusDto | null;
  isLoadingCutoff: boolean;

  // Orders
  userOrders: CustomerOrderDto[];
  isLoadingOrders: boolean;
  cancellingOrderId: string | null;

  // Transactions / Wallet
  transactions: CustomerDebtDetailsDto["transactions"];
  isLoadingTransactions: boolean;

  // Payment Requests
  paymentRequests: CustomerPaymentRequestItemDto[];
  isLoadingPaymentRequests: boolean;

  // Weekly Plans
  weeklyPlans: WeeklyDayPlanDto[];
  isLoadingWeeklyPlans: boolean;
  orderingPlanDate: string | null;

  // Fetch Actions with Cache TTL support
  fetchInitialData: (force?: boolean) => Promise<void>;
  refreshAllCustomerData: (options?: { silent?: boolean; force?: boolean }) => Promise<void>;
  fetchProfile: (silent?: boolean, force?: boolean) => Promise<void>;
  fetchTodayMenu: (silent?: boolean, force?: boolean) => Promise<void>;
  fetchCutoffStatus: (silent?: boolean, force?: boolean) => Promise<DailyCutoffStatusDto | null>;
  fetchOrders: (silent?: boolean, force?: boolean) => Promise<void>;
  fetchDebtDetails: (silent?: boolean, force?: boolean) => Promise<void>;
  fetchPaymentRequests: (silent?: boolean, force?: boolean) => Promise<void>;
  fetchWeeklyPlans: (silent?: boolean, force?: boolean) => Promise<void>;

  // Mutation Actions
  checkoutOrder: (
    items: Array<{ dishId: string; quantity: number }>,
    note?: string
  ) => Promise<{ success: boolean; error?: string; orderCode?: string }>;
  cancelOrder: (
    orderId: string,
    orderCode: string
  ) => Promise<{ success: boolean; error?: string }>;
  submitDebtPayment: (
    amount: number,
    note?: string
  ) => Promise<{ success: boolean; error?: string }>;
  preOrderWeeklyPlan: (
    date: string,
    dishId: string,
    dishName: string
  ) => Promise<{ success: boolean; error?: string }>;
  saveProfileSettings: (data: {
    fullName?: string;
    phone?: string;
    favoriteTags?: string[];
    dislikedTags?: string[];
    note?: string;
  }) => Promise<{ success: boolean; error?: string }>;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  lastFetched: {
    profile: 0,
    todayMenu: 0,
    cutoffStatus: 0,
    orders: 0,
    debtDetails: 0,
    paymentRequests: 0,
    weeklyPlans: 0,
  },

  userProfile: null,
  isLoadingProfile: true,
  currentDebt: 0,
  debtLimit: 300000,

  todayDishes: [],
  isLoadingDishes: true,

  isTodayLocked: false,
  cutoffStatus: null,
  isLoadingCutoff: true,

  userOrders: [],
  isLoadingOrders: false,
  cancellingOrderId: null,

  transactions: [],
  isLoadingTransactions: false,

  paymentRequests: [],
  isLoadingPaymentRequests: false,

  weeklyPlans: [],
  isLoadingWeeklyPlans: false,
  orderingPlanDate: null,

  fetchProfile: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().userProfile && now - get().lastFetched.profile < CACHE_TTL_MS) {
      return;
    }
    if (!silent && !get().userProfile) {
      set({ isLoadingProfile: true });
    }
    try {
      const profile = await getCurrentUserProfile();
      if (profile) {
        set((state) => ({
          userProfile: profile,
          currentDebt: profile.currentDebt,
          debtLimit: profile.debtLimit,
          lastFetched: { ...state.lastFetched, profile: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchProfile error:", err);
    } finally {
      if (!silent) set({ isLoadingProfile: false });
    }
  },

  fetchCutoffStatus: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().cutoffStatus && now - get().lastFetched.cutoffStatus < CACHE_TTL_MS) {
      return get().cutoffStatus;
    }
    if (!silent && !get().cutoffStatus) {
      set({ isLoadingCutoff: true });
    }
    try {
      const todayKey = getTodayKey();
      const status = await getDailyCutoffStatusAction(todayKey);
      if (status) {
        set((state) => ({
          cutoffStatus: status,
          isTodayLocked: status.isLocked,
          lastFetched: { ...state.lastFetched, cutoffStatus: Date.now() },
        }));
      }
      return status;
    } catch (err) {
      console.error("fetchCutoffStatus error:", err);
      return null;
    } finally {
      if (!silent) set({ isLoadingCutoff: false });
    }
  },

  fetchTodayMenu: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().todayDishes.length > 0 && now - get().lastFetched.todayMenu < CACHE_TTL_MS) {
      return;
    }
    if (!silent && get().todayDishes.length === 0) {
      set({ isLoadingDishes: true });
    }
    try {
      const todayKey = getTodayKey();
      const items = await getDailyMenuAction(todayKey);
      if (items && items.length > 0) {
        set((state) => ({
          todayDishes: items.map((item) => ({
            id: item.dish.id,
            name: item.dish.name,
            description:
              item.dish.description ||
              "Món ăn dinh dưỡng phục vụ chuẩn vị nhà làm.",
            price: item.dish.price,
            category: item.dish.category?.slug || "com-van-phong",
            categoryName: item.dish.category?.name || "Cơm văn phòng",
            tags:
              item.dish.tags && item.dish.tags.length > 0
                ? item.dish.tags
                : ["Bán chạy"],
            imageUrl:
              item.dish.imageUrl ||
              "https://images.unsplash.com/photo-1546069901-ba9599a7e63c",
            calories: item.dish.calories || 400,
            isAvailable: item.dish.isAvailable,
          })),
          lastFetched: { ...state.lastFetched, todayMenu: Date.now() },
        }));
      } else {
        set((state) => ({
          todayDishes: [],
          lastFetched: { ...state.lastFetched, todayMenu: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchTodayMenu error:", err);
      set({ todayDishes: [] });
    } finally {
      if (!silent) set({ isLoadingDishes: false });
    }
  },

  fetchOrders: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().userOrders.length > 0 && now - get().lastFetched.orders < CACHE_TTL_MS) {
      return;
    }
    if (!silent && get().userOrders.length === 0) {
      set({ isLoadingOrders: true });
    }
    try {
      const res = await getCustomerOrdersAction();
      if (res.success && res.data) {
        set((state) => ({
          userOrders: res.data,
          lastFetched: { ...state.lastFetched, orders: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchOrders error:", err);
    } finally {
      if (!silent) set({ isLoadingOrders: false });
    }
  },

  fetchDebtDetails: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().transactions.length > 0 && now - get().lastFetched.debtDetails < CACHE_TTL_MS) {
      return;
    }
    if (!silent && get().transactions.length === 0) {
      set({ isLoadingTransactions: true });
    }
    try {
      const res = await getCustomerDebtDetailsAction();
      if (res.success && res.data) {
        set((state) => ({
          currentDebt: res.data.currentDebt,
          debtLimit: res.data.debtLimit,
          transactions: res.data.transactions,
          lastFetched: { ...state.lastFetched, debtDetails: Date.now() },
          userProfile: state.userProfile
            ? {
                ...state.userProfile,
                currentDebt: res.data.currentDebt,
                debtLimit: res.data.debtLimit,
              }
            : null,
        }));
      }
    } catch (err) {
      console.error("fetchDebtDetails error:", err);
    } finally {
      if (!silent) set({ isLoadingTransactions: false });
    }
  },

  fetchPaymentRequests: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().paymentRequests.length > 0 && now - get().lastFetched.paymentRequests < CACHE_TTL_MS) {
      return;
    }
    if (!silent && get().paymentRequests.length === 0) {
      set({ isLoadingPaymentRequests: true });
    }
    try {
      const res = await getCustomerPaymentRequestsAction();
      if (res.success && res.data) {
        set((state) => ({
          paymentRequests: res.data,
          lastFetched: { ...state.lastFetched, paymentRequests: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchPaymentRequests error:", err);
    } finally {
      if (!silent) set({ isLoadingPaymentRequests: false });
    }
  },

  fetchWeeklyPlans: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().weeklyPlans.length > 0 && now - get().lastFetched.weeklyPlans < CACHE_TTL_MS) {
      return;
    }
    if (!silent && get().weeklyPlans.length === 0) {
      set({ isLoadingWeeklyPlans: true });
    }
    try {
      const plans = await getWeeklyMenuPlansAction();
      if (plans) {
        set((state) => ({
          weeklyPlans: plans,
          lastFetched: { ...state.lastFetched, weeklyPlans: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchWeeklyPlans error:", err);
    } finally {
      if (!silent) set({ isLoadingWeeklyPlans: false });
    }
  },

  fetchInitialData: async (force = false) => {
    await Promise.allSettled([
      get().fetchProfile(false, force),
      get().fetchTodayMenu(false, force),
      get().fetchCutoffStatus(false, force),
      get().fetchOrders(true, force),
      get().fetchDebtDetails(true, force),
      get().fetchPaymentRequests(true, force),
      get().fetchWeeklyPlans(true, force),
    ]);
  },

  refreshAllCustomerData: async (options?: { silent?: boolean; force?: boolean }) => {
    const silent = options?.silent ?? true;
    const force = options?.force ?? false;
    await Promise.allSettled([
      get().fetchProfile(silent, force),
      get().fetchTodayMenu(silent, force),
      get().fetchCutoffStatus(silent, force),
      get().fetchOrders(silent, force),
      get().fetchDebtDetails(silent, force),
      get().fetchPaymentRequests(silent, force),
      get().fetchWeeklyPlans(silent, force),
    ]);
  },

  checkoutOrder: async (items, note) => {
    try {
      const todayKey = getTodayKey();
      const res = await createOrderAction({
        date: todayKey,
        items,
        note: note?.trim() || undefined,
      });

      if (res.success) {
        set((state) => ({
          currentDebt: res.data.newDebt,
          userProfile: state.userProfile
            ? { ...state.userProfile, currentDebt: res.data.newDebt }
            : null,
        }));
        // Clear cart in cart store
        useCartStore.getState().clearCart();

        // Broadcast Realtime sự kiện có đơn hàng mới
        broadcastRealtimeEvent({
          type: "ORDER_CREATED",
          payload: {
            orderId: res.data.orderCode,
            date: todayKey,
          },
        });

        // Immediately refresh orders, debt transactions and weekly plans in background without page reload
        await Promise.allSettled([
          get().fetchOrders(true, true),
          get().fetchDebtDetails(true, true),
          get().fetchWeeklyPlans(true, true),
          get().fetchProfile(true, true),
          get().fetchTodayMenu(true, true),
        ]);
        return { success: true, orderCode: res.data.orderCode };
      } else {
        return { success: false, error: res.error || "Không thể đặt cơm" };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Đã có lỗi xảy ra";
      return { success: false, error: errorMsg };
    }
  },

  cancelOrder: async (orderId, orderCode) => {
    set({ cancellingOrderId: orderId });
    try {
      const res = await cancelOrderAction({ orderId });
      if (res.success) {
        set((state) => ({
          currentDebt: res.data.newDebt,
          userProfile: state.userProfile
            ? { ...state.userProfile, currentDebt: res.data.newDebt }
            : null,
          userOrders: state.userOrders.map((o) =>
            o.id === orderId ? { ...o, status: "CANCELLED" } : o
          ),
        }));

        // Broadcast Realtime sự kiện hủy đơn
        broadcastRealtimeEvent({
          type: "ORDER_STATUS_CHANGED",
          payload: {
            orderId,
            status: "CANCELLED",
          },
        });

        await Promise.allSettled([
          get().fetchOrders(true, true),
          get().fetchDebtDetails(true, true),
          get().fetchWeeklyPlans(true, true),
          get().fetchProfile(true, true),
          get().fetchTodayMenu(true, true),
        ]);
        return { success: true };
      } else {
        return { success: false, error: res.error || "Không thể hủy đơn" };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Đã có lỗi xảy ra";
      return { success: false, error: errorMsg };
    } finally {
      set({ cancellingOrderId: null });
    }
  },

  submitDebtPayment: async (amount, note) => {
    try {
      const res = await requestDebtPaymentAction({ amount, note });
      if (res.success) {
        // Broadcast Realtime yêu cầu thanh toán
        broadcastRealtimeEvent({
          type: "PAYMENT_REQUEST_CHANGED",
          payload: {
            status: "PENDING",
          },
        });

        await Promise.allSettled([
          get().fetchPaymentRequests(true, true),
          get().fetchDebtDetails(true, true),
          get().fetchProfile(true, true),
        ]);
        return { success: true };
      } else {
        return {
          success: false,
          error: res.error || "Không thể tạo yêu cầu thanh toán",
        };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Đã có lỗi xảy ra";
      return { success: false, error: errorMsg };
    }
  },

  preOrderWeeklyPlan: async (date, dishId, dishName) => {
    set({ orderingPlanDate: date });
    try {
      const res = await createOrderAction({
        date,
        items: [{ dishId, quantity: 1 }],
        note: `Đặt trước suất ăn: ${dishName}`,
      });
      if (res.success) {
        set((state) => ({
          currentDebt: res.data.newDebt,
          userProfile: state.userProfile
            ? { ...state.userProfile, currentDebt: res.data.newDebt }
            : null,
        }));

        // Broadcast Realtime đơn đặt trước theo tuần
        broadcastRealtimeEvent({
          type: "ORDER_CREATED",
          payload: {
            date,
          },
        });

        await Promise.allSettled([
          get().fetchOrders(true, true),
          get().fetchDebtDetails(true, true),
          get().fetchWeeklyPlans(true, true),
          get().fetchProfile(true, true),
        ]);
        return { success: true };
      } else {
        return { success: false, error: res.error || "Không thể đặt trước" };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Đã có lỗi xảy ra";
      return { success: false, error: errorMsg };
    } finally {
      set({ orderingPlanDate: null });
    }
  },

  saveProfileSettings: async (data) => {
    try {
      const res = await updateUserProfile(data);
      if (res.success) {
        await get().fetchProfile(true, true);
        return { success: true };
      } else {
        return { success: false, error: res.error || "Không thể lưu hồ sơ" };
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Đã có lỗi xảy ra";
      return { success: false, error: errorMsg };
    }
  },
}));
