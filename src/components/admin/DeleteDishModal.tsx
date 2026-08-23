'use client';

import { Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { DishItemDTO } from '@/app/actions/dishes';

interface DeleteDishModalProps {
  isOpen: boolean;
  dish: DishItemDTO | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
  loading: boolean;
}

export function DeleteDishModal({
  isOpen,
  dish,
  onClose,
  onConfirm,
  loading,
}: DeleteDishModalProps) {
  if (!isOpen || !dish) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-outline-variant/30 p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-error-container/20 text-error-custom flex items-center justify-center shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-on-surface">Xác nhận xóa món ăn?</h3>
            <p className="text-xs text-outline mt-0.5">Thao tác này sẽ gỡ bỏ món khỏi danh mục.</p>
          </div>
        </div>

        <div className="p-4 bg-surface-container-low/60 rounded-2xl border border-outline-variant/20 flex items-center gap-3">
          {dish.imageUrl ? (
            <img
              src={dish.imageUrl}
              alt={dish.name}
              className="w-12 h-12 rounded-xl object-cover border border-outline-variant/20 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-outline text-xs font-bold shrink-0">
              No Pic
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-on-surface truncate">{dish.name}</h4>
            <p className="text-[11px] text-primary font-bold mt-0.5">
              {Math.round(dish.price).toLocaleString('vi-VN')}đ
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-xl border border-amber-200/60 text-amber-800 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            Nếu món ăn này đã từng được đặt trong các đơn hàng trước đây, hệ thống sẽ tự động chuyển sang trạng thái <b>Ngừng kinh doanh</b> để bảo toàn lịch sử đơn hàng.
          </span>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-outline-variant/30 text-xs font-bold text-outline hover:bg-surface-container-low transition-colors"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => onConfirm(dish.id)}
            className="bg-error-custom text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-error-custom/20 hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang xóa...
              </>
            ) : (
              'Xác nhận xóa'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
