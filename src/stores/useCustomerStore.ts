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

interface CustomerState {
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

  // Fetch Actions
  fetchInitialData: () => Promise<void>;
  refreshAllCustomerData: (options?: { silent?: boolean }) => Promise<void>;
  fetchProfile: (silent?: boolean) => Promise<void>;
  fetchTodayMenu: (silent?: boolean) => Promise<void>;
  fetchCutoffStatus: (silent?: boolean) => Promise<DailyCutoffStatusDto | null>;
  fetchOrders: (silent?: boolean) => Promise<void>;
  fetchDebtDetails: (silent?: boolean) => Promise<void>;
  fetchPaymentRequests: (silent?: boolean) => Promise<void>;
  fetchWeeklyPlans: (silent?: boolean) => Promise<void>;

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

  fetchProfile: async (silent = false) => {
    if (!silent && !get().userProfile) {
      set({ isLoadingProfile: true });
    }
    try {
      const profile = await getCurrentUserProfile();
      if (profile) {
        set({
          userProfile: profile,
          currentDebt: profile.currentDebt,
          debtLimit: profile.debtLimit,
        });
      }
    } catch (err) {
      console.error("fetchProfile error:", err);
    } finally {
      if (!silent) set({ isLoadingProfile: false });
    }
  },

  fetchCutoffStatus: async (silent = false) => {
    if (!silent && !get().cutoffStatus) {
      set({ isLoadingCutoff: true });
    }
    try {
      const todayKey = getTodayKey();
      const status = await getDailyCutoffStatusAction(todayKey);
      if (status) {
        set({
          cutoffStatus: status,
          isTodayLocked: status.isLocked,
        });
      }
      return status;
    } catch (err) {
      console.error("fetchCutoffStatus error:", err);
      return null;
    } finally {
      if (!silent) set({ isLoadingCutoff: false });
    }
  },

  fetchTodayMenu: async (silent = false) => {
    if (!silent && get().todayDishes.length === 0) {
      set({ isLoadingDishes: true });
    }
    try {
      const todayKey = getTodayKey();
      const items = await getDailyMenuAction(todayKey);
      if (items && items.length > 0) {
        set({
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
        });
      } else {
        set({ todayDishes: [] });
      }
    } catch (err) {
      console.error("fetchTodayMenu error:", err);
      set({ todayDishes: [] });
    } finally {
      if (!silent) set({ isLoadingDishes: false });
    }
  },

  fetchOrders: async (silent = false) => {
    if (!silent && get().userOrders.length === 0) {
      set({ isLoadingOrders: true });
    }
    try {
      const res = await getCustomerOrdersAction();
      if (res.success && res.data) {
        set({ userOrders: res.data });
      }
    } catch (err) {
      console.error("fetchOrders error:", err);
    } finally {
      if (!silent) set({ isLoadingOrders: false });
    }
  },

  fetchDebtDetails: async (silent = false) => {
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

  fetchPaymentRequests: async (silent = false) => {
    if (!silent && get().paymentRequests.length === 0) {
      set({ isLoadingPaymentRequests: true });
    }
    try {
      const res = await getCustomerPaymentRequestsAction();
      if (res.success && res.data) {
        set({ paymentRequests: res.data });
      }
    } catch (err) {
      console.error("fetchPaymentRequests error:", err);
    } finally {
      if (!silent) set({ isLoadingPaymentRequests: false });
    }
  },

  fetchWeeklyPlans: async (silent = false) => {
    if (!silent && get().weeklyPlans.length === 0) {
      set({ isLoadingWeeklyPlans: true });
    }
    try {
      const plans = await getWeeklyMenuPlansAction();
      if (plans) {
        set({ weeklyPlans: plans });
      }
    } catch (err) {
      console.error("fetchWeeklyPlans error:", err);
    } finally {
      if (!silent) set({ isLoadingWeeklyPlans: false });
    }
  },

  fetchInitialData: async () => {
    await Promise.allSettled([
      get().fetchProfile(),
      get().fetchTodayMenu(),
      get().fetchCutoffStatus(),
      get().fetchOrders(),
      get().fetchDebtDetails(),
      get().fetchPaymentRequests(),
      get().fetchWeeklyPlans(),
    ]);
  },

  refreshAllCustomerData: async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? true;
    await Promise.allSettled([
      get().fetchProfile(silent),
      get().fetchTodayMenu(silent),
      get().fetchCutoffStatus(silent),
      get().fetchOrders(silent),
      get().fetchDebtDetails(silent),
      get().fetchPaymentRequests(silent),
      get().fetchWeeklyPlans(silent),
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
        // Immediately refresh orders, debt transactions and weekly plans in background without page reload
        await Promise.allSettled([
          get().fetchOrders(true),
          get().fetchDebtDetails(true),
          get().fetchWeeklyPlans(true),
          get().fetchProfile(true),
          get().fetchTodayMenu(true),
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
        await Promise.allSettled([
          get().fetchOrders(true),
          get().fetchDebtDetails(true),
          get().fetchWeeklyPlans(true),
          get().fetchProfile(true),
          get().fetchTodayMenu(true),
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
        await Promise.allSettled([
          get().fetchPaymentRequests(true),
          get().fetchDebtDetails(true),
          get().fetchProfile(true),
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
        await Promise.allSettled([
          get().fetchOrders(true),
          get().fetchDebtDetails(true),
          get().fetchWeeklyPlans(true),
          get().fetchProfile(true),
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
        await get().fetchProfile(true);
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
