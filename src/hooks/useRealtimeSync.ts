"use client";

import { useEffect } from "react";
import { subscribeRealtimeEvents, RealtimeEventPayload } from "@/lib/realtime";
import { useCustomerStore } from "@/stores/useCustomerStore";
import { useAdminStore } from "@/stores/useAdminStore";

interface UseRealtimeSyncOptions {
  enableCustomer?: boolean;
  enableAdmin?: boolean;
}

export function useRealtimeSync(options: UseRealtimeSyncOptions = {}) {
  const { enableCustomer = false, enableAdmin = false } = options;

  useEffect(() => {
    const unsubscribe = subscribeRealtimeEvents((event: RealtimeEventPayload) => {
      switch (event.type) {
        case "CUTOFF_STATUS_CHANGED": {
          const { date, isLocked, isManual, manualStatus, message } = event.payload;

          if (enableCustomer) {
            const customerStore = useCustomerStore.getState();
            // Cập nhật ngay lập tức state cutoff
            useCustomerStore.setState({
              cutoffStatus: {
                date,
                isLocked,
                isManual: isManual ?? true,
                manualStatus: manualStatus ?? (isLocked ? "LOCKED" : "OPEN"),
                message: message || (isLocked ? "Hệ thống đã khóa sổ" : "Hệ thống đang mở nhận đơn"),
              },
              isTodayLocked: isLocked,
            });
            // Đồng bộ lại dữ liệu mới nhất
            customerStore.fetchCutoffStatus(true, true);
          }

          if (enableAdmin) {
            const adminStore = useAdminStore.getState();
            if (adminStore.selectedDate === date) {
              useAdminStore.setState({
                cutoffStatus: {
                  date,
                  isLocked,
                  isManual: isManual ?? true,
                  manualStatus: manualStatus ?? (isLocked ? "LOCKED" : "OPEN"),
                  message: message || (isLocked ? "Đã khóa sổ" : "Đang mở nhận đơn"),
                },
              });
              adminStore.fetchCutoffStatus(date, true, true);
            }
          }
          break;
        }

        case "MENU_UPDATED": {
          const { date } = event.payload;

          if (enableCustomer) {
            const customerStore = useCustomerStore.getState();
            customerStore.fetchTodayMenu(true, true);
            customerStore.fetchWeeklyPlans(true, true);
          }

          if (enableAdmin) {
            const adminStore = useAdminStore.getState();
            if (!date || adminStore.selectedDate === date) {
              adminStore.fetchDailyMenu(adminStore.selectedDate, true, true);
            }
          }
          break;
        }

        case "DISH_MUTATED": {
          if (enableCustomer) {
            const customerStore = useCustomerStore.getState();
            customerStore.fetchTodayMenu(true, true);
          }

          if (enableAdmin) {
            const adminStore = useAdminStore.getState();
            adminStore.fetchLibraryDishes(undefined, true, true);
            if (adminStore.selectedDate) {
              adminStore.fetchDailyMenu(adminStore.selectedDate, true, true);
            }
          }
          break;
        }

        case "ORDER_CREATED": {
          if (enableCustomer) {
            const customerStore = useCustomerStore.getState();
            customerStore.fetchOrders(true, true);
            customerStore.fetchDebtDetails(true, true);
          }

          if (enableAdmin) {
            const adminStore = useAdminStore.getState();
            if (adminStore.selectedDate) {
              adminStore.fetchOrderSummary(adminStore.selectedDate, true, true);
            }
          }
          break;
        }

        case "ORDER_STATUS_CHANGED": {
          if (enableCustomer) {
            const customerStore = useCustomerStore.getState();
            customerStore.fetchOrders(true, true);
            customerStore.fetchDebtDetails(true, true);
            customerStore.fetchProfile(true, true);
          }

          if (enableAdmin) {
            const adminStore = useAdminStore.getState();
            if (adminStore.selectedDate) {
              adminStore.fetchOrderSummary(adminStore.selectedDate, true, true);
            }
          }
          break;
        }

        case "PAYMENT_REQUEST_CHANGED": {
          if (enableCustomer) {
            const customerStore = useCustomerStore.getState();
            customerStore.fetchPaymentRequests(true, true);
            customerStore.fetchDebtDetails(true, true);
            customerStore.fetchProfile(true, true);
          }

          if (enableAdmin) {
            const adminStore = useAdminStore.getState();
            adminStore.fetchPaymentRequests(undefined, true, true);
          }
          break;
        }

        default:
          break;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [enableCustomer, enableAdmin]);
}
