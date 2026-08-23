"use client";

import { useState, useEffect } from "react";
import { 
  X, 
  DollarSign, 
  Search, 
  User as UserIcon, 
  Building2, 
  Phone, 
  Check, 
  Loader2, 
  AlertCircle,
  Coins
} from "lucide-react";
import { 
  getDirectCashUsersListAction, 
  adminDirectCashPaymentAction, 
  DirectCashUserDto 
} from "@/app/actions/payments";
import { toast } from "@/lib/toast";

interface DirectCashPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function DirectCashPaymentModal({
  isOpen,
  onClose,
  onSuccess,
}: DirectCashPaymentModalProps) {
  const [users, setUsers] = useState<DirectCashUserDto[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<DirectCashUserDto | null>(null);
  const [payAmount, setPayAmount] = useState<string>("");
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadUsers();
      setSelectedUser(null);
      setPayAmount("");
      setNote("");
      setSearchQuery("");
    }
  }, [isOpen]);

  const loadUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const res = await getDirectCashUsersListAction();
      if (res.success && res.data) {
        setUsers(res.data);
      }
    } catch (err) {
      console.error("Error loading direct cash users:", err);
      toast.error("Lỗi", "Không thể tải danh sách khách hàng.");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  if (!isOpen) return null;

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.phone.includes(q) ||
      u.companyName.toLowerCase().includes(q)
    );
  });

  const numericPayAmount = Number(payAmount.replace(/\D/g, "")) || 0;
  const currentDebt = selectedUser ? selectedUser.currentDebt : 0;
  const projectedRemainingDebt = Math.max(0, currentDebt - numericPayAmount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) {
      toast.error("Chưa chọn khách hàng", "Vui lòng chọn khách hàng cần thu tiền.");
      return;
    }

    if (numericPayAmount <= 0) {
      toast.error("Số tiền không hợp lệ", "Vui lòng nhập số tiền lớn hơn 0đ.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await adminDirectCashPaymentAction({
        userId: selectedUser.id,
        amount: numericPayAmount,
        note: note.trim() || `Thu tiền mặt trực tiếp tại quầy của ${selectedUser.fullName}`,
      });

      if (res.success) {
        toast.success("Thành công!", res.message || `Đã thu tiền mặt ${formatPrice(numericPayAmount)}đ!`);
        onSuccess();
        onClose();
      } else {
        toast.error("Thất bại!", res.error);
      }
    } catch (err) {
      console.error("Direct cash submit error:", err);
      toast.error("Lỗi!", "Đã có lỗi xảy ra trong quá trình ghi nhận thu tiền.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl z-10 border border-stone-200 space-y-5 animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900">Thu Tiền Mặt Trực Tiếp Tại Quầy</h3>
              <p className="text-xs text-stone-500">Ghi nhận tiền mặt và trừ nợ ngay lập tức cho khách hàng.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-full text-stone-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Container (Scrollable) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-4 pr-1">
          
          {/* Step 1: Select User */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
              1. Chọn Khách Hàng Nộp Tiền
            </label>
            
            {/* Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm theo Tên, Số điện thoại hoặc Công ty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 pl-9 pr-3 text-xs text-stone-900 focus:outline-none focus:bg-white focus:border-primary transition-all"
              />
            </div>

            {/* Users list box */}
            <div className="max-h-40 overflow-y-auto border border-stone-200 rounded-xl divide-y divide-stone-100 bg-stone-50/50">
              {isLoadingUsers ? (
                <div className="p-4 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span>Đang tải danh sách khách hàng...</span>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-4 text-center text-xs text-stone-400">
                  Không tìm thấy khách hàng phù hợp.
                </div>
              ) : (
                filteredUsers.map((u) => {
                  const isSelected = selectedUser?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setSelectedUser(u);
                        if (u.currentDebt > 0) {
                          setPayAmount(String(u.currentDebt));
                        }
                      }}
                      className={`w-full text-left p-2.5 flex items-center justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-primary/10 border-l-4 border-primary text-stone-900"
                          : "hover:bg-stone-100/80 text-stone-700"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs truncate">{u.fullName}</span>
                          <span className="text-[11px] text-stone-500 font-mono">({u.phone})</span>
                        </div>
                        <span className="text-[10px] text-stone-500 block truncate">{u.companyName}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`text-xs font-extrabold ${u.currentDebt > 0 ? "text-[#B5292F]" : "text-stone-500"}`}>
                          Nợ: {formatPrice(u.currentDebt)}đ
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected user preview card */}
          {selectedUser && (
            <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Khách hàng đã chọn</span>
                <p className="font-bold text-stone-900 mt-0.5">{selectedUser.fullName} - {selectedUser.phone}</p>
                <span className="text-[11px] text-stone-600">{selectedUser.companyName}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-stone-500 uppercase tracking-wider block">Dư nợ hiện tại</span>
                <span className="text-base font-black text-[#B5292F]">{formatPrice(selectedUser.currentDebt)}đ</span>
              </div>
            </div>
          )}

          {/* Step 2: Payment Amount */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
              2. Số Tiền Thu Thực Tế (VND)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Nhập số tiền thu được..."
                value={payAmount ? formatPrice(numericPayAmount) : ""}
                onChange={(e) => setPayAmount(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-white border border-stone-300 rounded-xl py-2.5 pl-9 pr-3 text-sm font-bold text-stone-900 focus:outline-none focus:border-primary transition-all font-mono"
              />
            </div>

            {/* Quick preset buttons */}
            {selectedUser && selectedUser.currentDebt > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPayAmount(String(selectedUser.currentDebt))}
                  className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-bold transition-colors cursor-pointer"
                >
                  Thu hết nợ ({formatPrice(selectedUser.currentDebt)}đ)
                </button>
                {[50000, 100000, 200000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPayAmount(String(preset))}
                    className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    {formatPrice(preset)}đ
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Step 3: Admin Note */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
              3. Ghi Chú Thu Tiền (Tùy chọn)
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Khách gửi tiền mặt trực tiếp tại quầy..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs text-stone-900 focus:outline-none focus:border-primary transition-all"
            />
          </div>

          {/* Summary Banner */}
          {selectedUser && numericPayAmount > 0 && (
            <div className="p-3 bg-stone-100 rounded-2xl space-y-1 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Số tiền thu:</span>
                <strong className="text-emerald-700 font-bold">+{formatPrice(numericPayAmount)}đ</strong>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Dư nợ sau khi thu:</span>
                <strong className="text-stone-900 font-bold">{formatPrice(projectedRemainingDebt)}đ</strong>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="pt-3 border-t border-stone-100 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl border border-stone-200 font-bold text-xs text-stone-600 hover:bg-stone-100 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedUser || numericPayAmount <= 0}
              className="flex-1 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang ghi nhận...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Xác nhận thu {numericPayAmount > 0 ? `${formatPrice(numericPayAmount)}đ` : ""}
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
