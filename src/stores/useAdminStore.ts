import { create } from "zustand";
import {
  getCategoriesAction,
  getDishesAction,
  DishItemDTO,
} from "@/app/actions/dishes";
import {
  getDailyMenuAction,
  publishDailyMenuAction,
  getDailyCutoffStatusAction,
  toggleDailyCutoffAction,
  DailyCutoffStatusDto,
} from "@/app/actions/menu";
import {
  getAdminDailyOrderSummaryAction,
  AdminDailyOrderSummaryDto,
} from "@/app/actions/orders";
import {
  getAdminPaymentRequestsAction,
  AdminPaymentRequestsSummaryDto,
} from "@/app/actions/payments";
import { broadcastRealtimeEvent } from "@/lib/realtime";

const getTodayStr = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const CACHE_TTL_MS = 60 * 1000; // 60s cache TTL

interface AdminCacheTimestamps {
  categories: number;
  libraryDishes: number;
  dailyMenu: Record<string, number>;
  orderSummary: Record<string, number>;
  paymentRequests: number;
  cutoffStatus: Record<string, number>;
}

interface AdminState {
  // Cache Timestamps
  lastFetched: AdminCacheTimestamps;

  selectedDate: string;
  categories: Array<{ id: string; name: string; slug: string }>;
  libraryDishes: DishItemDTO[];
  dailyMenuDishes: DishItemDTO[];
  orderSummary: AdminDailyOrderSummaryDto | null;
  paymentRequestsSummary: AdminPaymentRequestsSummaryDto | null;
  cutoffStatus: DailyCutoffStatusDto | null;

  // Loadings
  isLoadingInitial: boolean;
  isLoadingDishes: boolean;
  isLoadingDailyMenu: boolean;
  isLoadingSummary: boolean;
  isLoadingPaymentRequests: boolean;
  isLoadingCutoff: boolean;
  isTogglingCutoff: boolean;

  // Actions
  setSelectedDate: (date: string) => void;
  refreshAllAdminData: (date?: string, options?: { silent?: boolean; force?: boolean }) => Promise<void>;
  fetchCategories: (silent?: boolean, force?: boolean) => Promise<void>;
  fetchLibraryDishes: (
    filter?: { search?: string; categoryId?: string },
    silent?: boolean,
    force?: boolean
  ) => Promise<void>;
  fetchDailyMenu: (date: string, silent?: boolean, force?: boolean) => Promise<void>;
  publishMenu: (
    date: string,
    dishIds: string[]
  ) => Promise<{ success: boolean; count?: number; error?: string }>;
  fetchOrderSummary: (date: string, silent?: boolean, force?: boolean) => Promise<void>;
  fetchPaymentRequests: (status?: string, silent?: boolean, force?: boolean) => Promise<void>;
  fetchCutoffStatus: (date: string, silent?: boolean, force?: boolean) => Promise<DailyCutoffStatusDto | null>;
  toggleCutoff: (
    date: string,
    lock: boolean
  ) => Promise<{ success: boolean; message?: string; error?: string }>;

  // Local state helpers for instant UI responsiveness
  addDishLocal: (dish: DishItemDTO) => void;
  updateDishLocal: (dish: DishItemDTO) => void;
  removeDishLocal: (id: string) => void;
  setDailyMenuDishesLocal: (
    dishes: DishItemDTO[] | ((prev: DishItemDTO[]) => DishItemDTO[])
  ) => void;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  lastFetched: {
    categories: 0,
    libraryDishes: 0,
    dailyMenu: {},
    orderSummary: {},
    paymentRequests: 0,
    cutoffStatus: {},
  },

  selectedDate: getTodayStr(),
  categories: [],
  libraryDishes: [],
  dailyMenuDishes: [],
  orderSummary: null,
  paymentRequestsSummary: null,
  cutoffStatus: null,

  isLoadingInitial: true,
  isLoadingDishes: false,
  isLoadingDailyMenu: false,
  isLoadingSummary: false,
  isLoadingPaymentRequests: false,
  isLoadingCutoff: false,
  isTogglingCutoff: false,

  setSelectedDate: (date) => {
    set({ selectedDate: date });
    get().fetchCutoffStatus(date);
  },

  fetchCategories: async (silent = false, force = false) => {
    const now = Date.now();
    if (!force && get().categories.length > 0 && now - get().lastFetched.categories < CACHE_TTL_MS) {
      return;
    }
    try {
      const cats = await getCategoriesAction();
      if (cats) {
        set((state) => ({
          categories: cats.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
          })),
          lastFetched: { ...state.lastFetched, categories: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchCategories error:", err);
    }
  },

  fetchLibraryDishes: async (filter, silent = false, force = false) => {
    const now = Date.now();
    if (!force && !filter && get().libraryDishes.length > 0 && now - get().lastFetched.libraryDishes < CACHE_TTL_MS) {
      return;
    }
    if (!silent && get().libraryDishes.length === 0) {
      set({ isLoadingDishes: true });
    }
    try {
      const dishes = await getDishesAction(filter);
      set((state) => ({
        libraryDishes: dishes || [],
        lastFetched: filter ? state.lastFetched : { ...state.lastFetched, libraryDishes: Date.now() },
      }));
    } catch (err) {
      console.error("fetchLibraryDishes error:", err);
    } finally {
      if (!silent) set({ isLoadingDishes: false });
    }
  },

  fetchDailyMenu: async (date, silent = false, force = false) => {
    const now = Date.now();
    const lastMenuFetch = get().lastFetched.dailyMenu[date] || 0;
    if (!force && get().dailyMenuDishes.length > 0 && now - lastMenuFetch < CACHE_TTL_MS) {
      return;
    }
    if (!silent) {
      set({ isLoadingDailyMenu: true });
    }
    try {
      const items = await getDailyMenuAction(date);
      if (items) {
        set((state) => ({
          dailyMenuDishes: items.map((i) => i.dish),
          lastFetched: {
            ...state.lastFetched,
            dailyMenu: { ...state.lastFetched.dailyMenu, [date]: Date.now() },
          },
        }));
      } else {
        set((state) => ({
          dailyMenuDishes: [],
          lastFetched: {
            ...state.lastFetched,
            dailyMenu: { ...state.lastFetched.dailyMenu, [date]: Date.now() },
          },
        }));
      }
    } catch (err) {
      console.error("fetchDailyMenu error:", err);
      set({ dailyMenuDishes: [] });
    } finally {
      if (!silent) set({ isLoadingDailyMenu: false });
    }
  },

  publishMenu: async (date, dishIds) => {
    try {
      const res = await publishDailyMenuAction(date, dishIds);
      if (res.success) {
        // Broadcast sự kiện Realtime đến tất cả client
        broadcastRealtimeEvent({
          type: "MENU_UPDATED",
          payload: { date, itemsCount: res.count },
        });

        // Refresh daily menu dishes & order summary in background with force
        await Promise.allSettled([
          get().fetchDailyMenu(date, true, true),
          get().fetchOrderSummary(date, true, true),
        ]);
        return { success: true, count: res.count };
      } else {
        return { success: false, error: res.error || "Không thể xuất bản thực đơn" };
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lỗi xuất bản thực đơn";
      return { success: false, error: msg };
    }
  },

  fetchOrderSummary: async (date, silent = false, force = false) => {
    const now = Date.now();
    const lastSummaryFetch = get().lastFetched.orderSummary[date] || 0;
    if (!force && get().orderSummary && now - lastSummaryFetch < CACHE_TTL_MS) {
      return;
    }
    if (!silent && !get().orderSummary) {
      set({ isLoadingSummary: true });
    }
    try {
      const res = await getAdminDailyOrderSummaryAction(date);
      if (res.success && res.data) {
        set((state) => ({
          orderSummary: res.data,
          lastFetched: {
            ...state.lastFetched,
            orderSummary: { ...state.lastFetched.orderSummary, [date]: Date.now() },
          },
        }));
      } else {
        set((state) => ({
          orderSummary: null,
          lastFetched: {
            ...state.lastFetched,
            orderSummary: { ...state.lastFetched.orderSummary, [date]: Date.now() },
          },
        }));
      }
    } catch (err) {
      console.error("fetchOrderSummary error:", err);
      set({ orderSummary: null });
    } finally {
      if (!silent) set({ isLoadingSummary: false });
    }
  },

  fetchPaymentRequests: async (status, silent = false, force = false) => {
    const now = Date.now();
    if (!force && !status && get().paymentRequestsSummary && now - get().lastFetched.paymentRequests < CACHE_TTL_MS) {
      return;
    }
    if (!silent && !get().paymentRequestsSummary) {
      set({ isLoadingPaymentRequests: true });
    }
    try {
      const res = await getAdminPaymentRequestsAction({
        status: status as any,
      });
      if (res.success && res.data) {
        set((state) => ({
          paymentRequestsSummary: res.data,
          lastFetched: status ? state.lastFetched : { ...state.lastFetched, paymentRequests: Date.now() },
        }));
      }
    } catch (err) {
      console.error("fetchPaymentRequests error:", err);
    } finally {
      if (!silent) set({ isLoadingPaymentRequests: false });
    }
  },

  fetchCutoffStatus: async (date, silent = false, force = false) => {
    const now = Date.now();
    const lastCutoffFetch = get().lastFetched.cutoffStatus[date] || 0;
    if (!force && get().cutoffStatus && now - lastCutoffFetch < CACHE_TTL_MS) {
      return get().cutoffStatus;
    }
    if (!silent && !get().cutoffStatus) {
      set({ isLoadingCutoff: true });
    }
    try {
      const status = await getDailyCutoffStatusAction(date);
      set((state) => ({
        cutoffStatus: status,
        lastFetched: {
          ...state.lastFetched,
          cutoffStatus: { ...state.lastFetched.cutoffStatus, [date]: Date.now() },
        },
      }));
      return status;
    } catch (err) {
      console.error("fetchCutoffStatus error:", err);
      return null;
    } finally {
      if (!silent) set({ isLoadingCutoff: false });
    }
  },

  toggleCutoff: async (date, lock) => {
    set({ isTogglingCutoff: true });
    try {
      const res = await toggleDailyCutoffAction(date, lock);
      if (res.success) {
        const payload = {
          date,
          isLocked: lock,
          isManual: true,
          manualStatus: (lock ? "LOCKED" : "OPEN") as "LOCKED" | "OPEN",
          message:
            res.message ||
            (lock
              ? "Hệ thống đã được Quản trị viên chủ động khóa sổ nhận đơn."
              : "Hệ thống đang mở nhận đơn (Admin đã mở lại nhận đơn)."),
        };

        // Cập nhật ngay local state
        set((state) => ({
          cutoffStatus: state.cutoffStatus
            ? {
                ...state.cutoffStatus,
                ...payload,
              }
            : payload,
        }));

        // Broadcast sự kiện Realtime tức thì
        broadcastRealtimeEvent({
          type: "CUTOFF_STATUS_CHANGED",
          payload,
        });

        // Refresh cutoff status & order summary in background
        await Promise.allSettled([
          get().fetchCutoffStatus(date, true, true),
          get().fetchOrderSummary(date, true, true),
        ]);
      }
      return res;
    } catch (err: any) {
      console.error("toggleCutoff error:", err);
      return { success: false, error: err.message || "Lỗi cập nhật khóa sổ" };
    } finally {
      set({ isTogglingCutoff: false });
    }
  },

  refreshAllAdminData: async (date, options) => {
    const targetDate = date || get().selectedDate;
    const silent = options?.silent ?? true;
    const force = options?.force ?? false;
    await Promise.allSettled([
      get().fetchCategories(silent, force),
      get().fetchLibraryDishes(undefined, silent, force),
      get().fetchDailyMenu(targetDate, silent, force),
      get().fetchOrderSummary(targetDate, silent, force),
      get().fetchCutoffStatus(targetDate, silent, force),
      get().fetchPaymentRequests(undefined, silent, force),
    ]);
  },

  addDishLocal: (dish) => {
    set((state) => ({
      libraryDishes: [dish, ...state.libraryDishes.filter((d) => d.id !== dish.id)],
    }));
  },

  updateDishLocal: (dish) => {
    set((state) => ({
      libraryDishes: state.libraryDishes.map((d) =>
        d.id === dish.id ? dish : d
      ),
      dailyMenuDishes: state.dailyMenuDishes.map((d) =>
        d.id === dish.id ? dish : d
      ),
    }));
  },

  removeDishLocal: (id) => {
    set((state) => ({
      libraryDishes: state.libraryDishes.filter((d) => d.id !== id),
      dailyMenuDishes: state.dailyMenuDishes.filter((d) => d.id !== id),
    }));
  },

  setDailyMenuDishesLocal: (dishes) => {
    if (typeof dishes === "function") {
      set((state) => ({ dailyMenuDishes: dishes(state.dailyMenuDishes) }));
    } else {
      set({ dailyMenuDishes: dishes });
    }
  },
}));
