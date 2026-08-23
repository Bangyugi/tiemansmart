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

const getTodayStr = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

interface AdminState {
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
  refreshAllAdminData: (date?: string, options?: { silent?: boolean }) => Promise<void>;
  fetchCategories: (silent?: boolean) => Promise<void>;
  fetchLibraryDishes: (
    filter?: { search?: string; categoryId?: string },
    silent?: boolean
  ) => Promise<void>;
  fetchDailyMenu: (date: string, silent?: boolean) => Promise<void>;
  publishMenu: (
    date: string,
    dishIds: string[]
  ) => Promise<{ success: boolean; count?: number; error?: string }>;
  fetchOrderSummary: (date: string, silent?: boolean) => Promise<void>;
  fetchPaymentRequests: (status?: string, silent?: boolean) => Promise<void>;
  fetchCutoffStatus: (date: string, silent?: boolean) => Promise<DailyCutoffStatusDto | null>;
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

  fetchCategories: async (silent = false) => {
    try {
      const cats = await getCategoriesAction();
      if (cats) {
        set({
          categories: cats.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
          })),
        });
      }
    } catch (err) {
      console.error("fetchCategories error:", err);
    }
  },

  fetchLibraryDishes: async (filter, silent = false) => {
    if (!silent && get().libraryDishes.length === 0) {
      set({ isLoadingDishes: true });
    }
    try {
      const dishes = await getDishesAction(filter);
      set({ libraryDishes: dishes || [] });
    } catch (err) {
      console.error("fetchLibraryDishes error:", err);
    } finally {
      if (!silent) set({ isLoadingDishes: false });
    }
  },

  fetchDailyMenu: async (date, silent = false) => {
    if (!silent) {
      set({ isLoadingDailyMenu: true });
    }
    try {
      const items = await getDailyMenuAction(date);
      if (items) {
        set({ dailyMenuDishes: items.map((i) => i.dish) });
      } else {
        set({ dailyMenuDishes: [] });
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
        // Refresh daily menu dishes & order summary in background
        await Promise.allSettled([
          get().fetchDailyMenu(date, true),
          get().fetchOrderSummary(date, true),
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

  fetchOrderSummary: async (date, silent = false) => {
    if (!silent && !get().orderSummary) {
      set({ isLoadingSummary: true });
    }
    try {
      const res = await getAdminDailyOrderSummaryAction(date);
      if (res.success && res.data) {
        set({ orderSummary: res.data });
      } else {
        set({ orderSummary: null });
      }
    } catch (err) {
      console.error("fetchOrderSummary error:", err);
      set({ orderSummary: null });
    } finally {
      if (!silent) set({ isLoadingSummary: false });
    }
  },

  fetchPaymentRequests: async (status, silent = false) => {
    if (!silent && !get().paymentRequestsSummary) {
      set({ isLoadingPaymentRequests: true });
    }
    try {
      const res = await getAdminPaymentRequestsAction({
        status: status as any,
      });
      if (res.success && res.data) {
        set({ paymentRequestsSummary: res.data });
      }
    } catch (err) {
      console.error("fetchPaymentRequests error:", err);
    } finally {
      if (!silent) set({ isLoadingPaymentRequests: false });
    }
  },

  fetchCutoffStatus: async (date, silent = false) => {
    if (!silent && !get().cutoffStatus) {
      set({ isLoadingCutoff: true });
    }
    try {
      const status = await getDailyCutoffStatusAction(date);
      set({ cutoffStatus: status });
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
        // Cập nhật ngay local state
        set((state) => ({
          cutoffStatus: state.cutoffStatus
            ? {
                ...state.cutoffStatus,
                isLocked: lock,
                isManual: true,
                manualStatus: lock ? "LOCKED" : "OPEN",
                message: res.message || (lock ? "Đã khóa sổ nhận đơn." : "Đang mở nhận đơn."),
              }
            : {
                date,
                isLocked: lock,
                isManual: true,
                manualStatus: lock ? "LOCKED" : "OPEN",
                message: res.message || "",
              },
        }));
        // Refresh cutoff status & order summary in background
        await Promise.allSettled([
          get().fetchCutoffStatus(date, true),
          get().fetchOrderSummary(date, true),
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
    await Promise.allSettled([
      get().fetchCategories(silent),
      get().fetchLibraryDishes(undefined, silent),
      get().fetchDailyMenu(targetDate, silent),
      get().fetchOrderSummary(targetDate, silent),
      get().fetchCutoffStatus(targetDate, silent),
      get().fetchPaymentRequests(undefined, silent),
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
