import { supabase } from "./supabase";

export type RealtimeEventType =
  | "CUTOFF_STATUS_CHANGED"
  | "MENU_UPDATED"
  | "DISH_MUTATED"
  | "ORDER_CREATED"
  | "ORDER_STATUS_CHANGED"
  | "PAYMENT_REQUEST_CHANGED";

export interface CutoffStatusPayload {
  date: string;
  isLocked: boolean;
  isManual?: boolean;
  manualStatus?: "OPEN" | "LOCKED" | null;
  message?: string;
}

export interface MenuUpdatedPayload {
  date?: string;
  itemsCount?: number;
}

export interface DishMutatedPayload {
  action: "CREATE" | "UPDATE" | "DELETE";
  dishId?: string;
  dishName?: string;
}

export interface OrderCreatedPayload {
  orderId?: string;
  date?: string;
  customerName?: string;
  totalAmount?: number;
}

export interface OrderStatusChangedPayload {
  orderId?: string;
  status?: string;
}

export interface PaymentRequestChangedPayload {
  requestId?: string;
  userId?: string;
  status?: string;
}

export type RealtimeEventPayload =
  | { type: "CUTOFF_STATUS_CHANGED"; payload: CutoffStatusPayload }
  | { type: "MENU_UPDATED"; payload: MenuUpdatedPayload }
  | { type: "DISH_MUTATED"; payload: DishMutatedPayload }
  | { type: "ORDER_CREATED"; payload: OrderCreatedPayload }
  | { type: "ORDER_STATUS_CHANGED"; payload: OrderStatusChangedPayload }
  | { type: "PAYMENT_REQUEST_CHANGED"; payload: PaymentRequestChangedPayload };

const CHANNEL_NAME = "tieman-realtime-global";
const BROADCAST_EVENT_NAME = "tieman-event";
const LOCAL_CHANNEL_NAME = "tieman_local_sync_channel";

// Singleton browser BroadcastChannel for 0ms cross-tab sync
let localBroadcastChannel: BroadcastChannel | null = null;
if (typeof window !== "undefined" && "BroadcastChannel" in window) {
  try {
    localBroadcastChannel = new BroadcastChannel(LOCAL_CHANNEL_NAME);
  } catch (err) {
    console.warn("[Realtime] BroadcastChannel not available:", err);
  }
}

// Global Supabase Realtime channel singleton
let globalRealtimeChannel: ReturnType<typeof supabase.channel> | null = null;

function getOrCreateRealtimeChannel() {
  if (typeof window === "undefined") return null;
  if (!globalRealtimeChannel) {
    globalRealtimeChannel = supabase.channel(CHANNEL_NAME, {
      config: {
        broadcast: { ack: false, self: false },
      },
    });
    globalRealtimeChannel.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        // Connected to realtime server
      }
    });
  }
  return globalRealtimeChannel;
}

/**
 * Phát sự kiện realtime đến toàn bộ các máy / tab khác
 */
export function broadcastRealtimeEvent(event: RealtimeEventPayload) {
  if (typeof window === "undefined") return;

  // 1. Gửi qua local BroadcastChannel (cho các tab trên cùng trình duyệt, 0ms)
  try {
    if (localBroadcastChannel) {
      localBroadcastChannel.postMessage(event);
    }
  } catch (e) {
    console.warn("[Realtime] local broadcast error:", e);
  }

  // 2. Gửi qua Supabase Realtime WebSocket (cho các thiết bị/trình duyệt khác)
  try {
    const channel = getOrCreateRealtimeChannel();
    if (channel) {
      channel.send({
        type: "broadcast",
        event: BROADCAST_EVENT_NAME,
        payload: event,
      }).catch(() => {});
    }
  } catch (e) {
    console.warn("[Realtime] supabase broadcast error:", e);
  }
}

// Set of active event listeners to prevent duplicate channel registrations and memory leaks
const eventSubscribers = new Set<(event: RealtimeEventPayload) => void>();
let isRealtimeInitialized = false;

function dispatchToSubscribers(event: RealtimeEventPayload) {
  eventSubscribers.forEach((callback) => {
    try {
      callback(event);
    } catch (err) {
      console.error("[Realtime] Subscriber callback error:", err);
    }
  });
}

function initRealtimeListenersOnce() {
  if (isRealtimeInitialized || typeof window === "undefined") return;
  isRealtimeInitialized = true;

  // 1. Lắng nghe từ local BroadcastChannel
  if (localBroadcastChannel) {
    localBroadcastChannel.addEventListener("message", (event: MessageEvent<RealtimeEventPayload>) => {
      if (event.data && event.data.type) {
        dispatchToSubscribers(event.data);
      }
    });
  }

  // 2. Lắng nghe từ Supabase Realtime WebSocket
  const channel = getOrCreateRealtimeChannel();
  if (channel) {
    channel.on(
      "broadcast",
      { event: BROADCAST_EVENT_NAME },
      (payload: { payload: RealtimeEventPayload }) => {
        if (payload?.payload?.type) {
          dispatchToSubscribers(payload.payload);
        }
      }
    );
  }
}

/**
 * Đăng ký lắng nghe sự kiện realtime
 */
export function subscribeRealtimeEvents(
  onEvent: (event: RealtimeEventPayload) => void
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  initRealtimeListenersOnce();
  eventSubscribers.add(onEvent);

  // Cleanup handler: Xóa callback khỏi Set ngay khi unmount
  return () => {
    eventSubscribers.delete(onEvent);
  };
}
