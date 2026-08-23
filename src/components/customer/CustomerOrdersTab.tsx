"use client";

import React from "react";
import { CustomerOrderDto } from "@/app/actions/orders";
import { OrderStatus } from "@prisma/client";
import { History, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";

interface CustomerOrdersTabProps {
  orders: CustomerOrderDto[];
  isLoading: boolean;
  cancellingOrderId: string | null;
  isLocked: boolean;
  onCancelOrder: (orderId: string, orderCode: string) => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const getStatusDisplay = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.PENDING:
      return { label: "Chờ xác nhận", color: "bg-amber-500/10 text-amber-600 dark:text-amber-400" };
    case OrderStatus.PREPARING:
      return { label: "Đang nấu", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" };
    case OrderStatus.DELIVERING:
      return { label: "Đang giao", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" };
    case OrderStatus.DELIVERED:
      return { label: "Đã nhận cơm", color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" };
    case OrderStatus.CANCELLED:
      return { label: "Đã hủy", color: "bg-rose-500/10 text-rose-600 dark:text-rose-400" };
    default:
      return { label: status, color: "bg-surface-container text-on-surface-variant" };
  }
};

export const CustomerOrdersTab: React.FC<CustomerOrdersTabProps> = ({
  orders,
  isLoading,
  cancellingOrderId,
  isLocked,
  onCancelOrder,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-36 rounded-2xl bg-surface-container border border-outline-variant/20" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-surface-container-low rounded-2xl border border-outline-variant/30">
        <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center mb-3">
          <History className="w-8 h-8 opacity-30 text-on-surface-variant" />
        </div>
        <h3 className="text-base font-bold text-on-surface">Chưa có đơn hàng nào</h3>
        <p className="text-xs text-on-surface-variant mt-1 max-w-sm">
          Các đơn cơm bạn đặt hôm nay hoặc đặt trước tuần sẽ hiển thị chi tiết và cập nhật trạng thái tại đây.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Info */}
      <div className="bg-surface-container-low p-4 sm:p-5 rounded-2xl border border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-on-surface flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            <span>Lịch Sử & Trạng Thái Đơn Cơm Của Bạn</span>
          </h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Theo dõi trạng thái chế biến của nhà bếp và hủy đơn hoàn tiền trước 10:00 AM.
          </p>
        </div>
        <div className="text-xs font-semibold text-on-surface-variant bg-surface px-3 py-1.5 rounded-xl border border-outline-variant/20 self-start sm:self-auto">
          Tổng cộng: <strong>{orders.length} đơn</strong>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {orders.map((order) => {
          const isCancelled = order.status === OrderStatus.CANCELLED;
          const isDelivered = order.status === OrderStatus.DELIVERED;
          const statusInfo = getStatusDisplay(order.status);

          return (
            <div
              key={order.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                isCancelled
                  ? "bg-surface-container-lowest opacity-60 border-outline-variant/20"
                  : "bg-surface border-outline-variant/30 shadow-xs hover:border-primary/30"
              }`}
            >
              {/* Order Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-variant/20">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-surface-container text-on-surface">
                    #{order.orderCode}
                  </span>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    Ngày ăn: <strong className="text-on-surface">{order.date}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${statusInfo.color}`}>
                    {isCancelled ? <XCircle className="w-3.5 h-3.5" /> : isDelivered ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                    <span>{statusInfo.label}</span>
                  </span>

                  {!isCancelled && !isDelivered && (
                    <button
                      type="button"
                      disabled={isLocked || cancellingOrderId === order.id}
                      onClick={() => onCancelOrder(order.id, order.orderCode)}
                      className="px-3 py-1 rounded-lg text-xs font-bold text-error-custom hover:bg-error-container/10 border border-error-custom/30 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {cancellingOrderId === order.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        "Hủy đơn"
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Order Items */}
              <div className="py-3 space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="font-medium text-on-surface">
                      {item.quantity}x {item.dishName}
                    </span>
                    <span className="font-semibold text-primary">{formatPrice(item.price * item.quantity)}đ</span>
                  </div>
                ))}
              </div>

              {/* Total & Note */}
              <div className="pt-2 border-t border-outline-variant/10 flex justify-between items-center text-xs">
                <span className="text-on-surface-variant italic">
                  {order.note ? `Ghi chú: "${order.note}"` : "Không có ghi chú"}
                </span>
                <div className="text-sm font-bold text-on-surface">
                  Tổng: <span className="text-primary font-black">{formatPrice(order.totalAmount)}đ</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
