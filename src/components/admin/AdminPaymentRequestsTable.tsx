"use client";

import { useState, useEffect } from "react";
import { 
  Search, 
  Check, 
  X, 
  Clock, 
  AlertCircle, 
  Coins, 
  RefreshCw, 
  Loader2, 
  Phone, 
  Copy, 
  ArrowUpRight,
  ChevronRight,
  ShieldCheck,
  Ban,
  Building2,
  Calendar
} from "lucide-react";
import { 
  getAdminPaymentRequestsAction, 
  approvePaymentRequestAction, 
  rejectPaymentRequestAction, 
  PaymentRequestDto, 
  AdminPaymentRequestsSummaryDto 
} from "@/app/actions/payments";
import { DirectCashPaymentModal } from "@/components/admin/DirectCashPaymentModal";
import { toast } from "@/lib/toast";
import { BANK_CONFIG } from "@/lib/bankConfig";
import { broadcastRealtimeEvent } from "@/lib/realtime";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export function AdminPaymentRequestsTable() {
  // Lắng nghe Realtime yêu cầu thanh toán mới
  useRealtimeSync({ enableAdmin: true });

  const [filterStatus, setFilterStatus] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [summaryData, setSummaryData] = useState<AdminPaymentRequestsSummaryDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modals state
  const [approvingReq, setApprovingReq] = useState<PaymentRequestDto | null>(null);
  const [approveNote, setApproveNote] = useState("");
  const [isApproving, setIsApproving] = useState(false);

  const [rejectingReq, setRejectingReq] = useState<PaymentRequestDto | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);

  const [showDirectCashModal, setShowDirectCashModal] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const loadRequests = async (silent = false, isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    } else if (!silent) {
      setIsLoading(true);
    }

    try {
      const res = await getAdminPaymentRequestsAction({
        status: filterStatus,
        search: searchQuery,
      });

      if (res.success && res.data) {
        setSummaryData(res.data);
      } else {
        setSummaryData(null);
      }
    } catch (err) {
      console.error("Error loading payment requests:", err);
      if (!silent) toast.error("Lỗi", "Không thể tải danh sách yêu cầu thanh toán.");
    } finally {
      if (!silent) setIsLoading(false);
      if (isManualRefresh) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [filterStatus, searchQuery]);

  // Live Sync ngầm khi focus lại trang hoặc định kỳ 15 giây
  useEffect(() => {
    const handleSync = () => {
      if (document.visibilityState === "visible") {
        loadRequests(true, false);
      }
    };

    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleSync);

    const syncTimer = setInterval(handleSync, 15000);

    return () => {
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
      clearInterval(syncTimer);
    };
  }, [filterStatus, searchQuery]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    toast.success(`Đã sao chép ${label}!`, text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // 1. Handle Approve
  const handleConfirmApprove = async () => {
    if (!approvingReq) return;

    setIsApproving(true);
    try {
      const res = await approvePaymentRequestAction({
        requestId: approvingReq.id,
        note: approveNote.trim() || undefined,
      });

      if (res.success) {
        toast.success("Duyệt thành công!", res.message || "Đã xác nhận thanh toán và trừ nợ cho khách.");

        // Broadcast Realtime sự kiện duyệt thanh toán
        broadcastRealtimeEvent({
          type: "PAYMENT_REQUEST_CHANGED",
          payload: {
            requestId: approvingReq.id,
            userId: approvingReq.userId,
            status: "APPROVED",
          },
        });

        setApprovingReq(null);
        setApproveNote("");
        await loadRequests(true);
      } else {
        toast.error("Duyệt thất bại!", res.error);
      }
    } catch (err) {
      console.error("Approve error:", err);
      toast.error("Lỗi!", "Có lỗi xảy ra khi duyệt thanh toán.");
    } finally {
      setIsApproving(false);
    }
  };

  // 2. Handle Reject
  const handleConfirmReject = async () => {
    if (!rejectingReq) return;

    if (!rejectReason.trim()) {
      toast.error("Thiếu lý do", "Vui lòng nhập hoặc chọn lý do từ chối.");
      return;
    }

    setIsRejecting(true);
    try {
      const res = await rejectPaymentRequestAction({
        requestId: rejectingReq.id,
        reason: rejectReason.trim(),
      });

      if (res.success) {
        toast.success("Đã từ chối yêu cầu!", res.message || "Đã cập nhật trạng thái từ chối.");

        // Broadcast Realtime sự kiện từ chối thanh toán
        broadcastRealtimeEvent({
          type: "PAYMENT_REQUEST_CHANGED",
          payload: {
            requestId: rejectingReq.id,
            userId: rejectingReq.userId,
            status: "REJECTED",
          },
        });

        setRejectingReq(null);
        setRejectReason("");
        await loadRequests(true);
      } else {
        toast.error("Thao tác thất bại!", res.error);
      }
    } catch (err) {
      console.error("Reject error:", err);
      toast.error("Lỗi!", "Có lỗi xảy ra khi từ chối yêu cầu.");
    } finally {
      setIsRejecting(false);
    }
  };

  const requests = summaryData?.requests || [];
  const pendingCount = summaryData?.pendingCount || 0;
  const approvedCount = summaryData?.approvedCount || 0;
  const rejectedCount = summaryData?.rejectedCount || 0;
  const totalCount = summaryData?.totalCount || 0;

  const presetReasons = [
    `Chưa nhận được giao dịch vào tài khoản ${BANK_CONFIG.bankName}`,
    "Sai số tiền thanh toán (thực chuyển khác số báo)",
    "Sai cú pháp chuyển khoản (không xác định được người nộp)",
    "Giao dịch bị trùng lặp"
  ];

  return (
    <div className="space-y-5">
      
      {/* TOOLBAR CONTROLS */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
        
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: "Tất cả", count: totalCount },
            { id: "PENDING", label: "Chờ duyệt", count: pendingCount, isAlert: pendingCount > 0 },
            { id: "APPROVED", label: "Đã duyệt", count: approvedCount },
            { id: "REJECTED", label: "Đã từ chối", count: rejectedCount },
          ].map((tab) => {
            const isActive = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 border border-stone-200/70"
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black min-w-[20px] text-center ${
                  isActive
                    ? "bg-white/20 text-white"
                    : tab.isAlert
                    ? "bg-amber-100 text-amber-900 animate-pulse"
                    : "bg-stone-200 text-stone-700"
                }`}>
                  {isLoading ? (
                    <span className="w-3 h-2 bg-current opacity-30 rounded inline-block animate-pulse" />
                  ) : (
                    tab.count
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Actions: Search, Direct Cash, Refresh */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Search box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm Tên, SĐT, Mã PAY..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 pl-9 pr-3 text-xs text-stone-900 focus:outline-none focus:bg-white focus:border-primary transition-all font-medium"
            />
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => loadRequests(true)}
            disabled={isRefreshing || isLoading}
            className="p-2.5 bg-stone-50 hover:bg-stone-100 border border-stone-200 rounded-xl text-stone-600 hover:text-primary transition-all disabled:opacity-50 cursor-pointer"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
          </button>

          {/* Direct Cash Button */}
          <button
            type="button"
            onClick={() => setShowDirectCashModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer ml-auto sm:ml-0"
          >
            <Coins className="w-4 h-4" />
            <span>+ Thu tiền mặt</span>
          </button>
        </div>

      </div>

      {/* REQUESTS TABLE */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 font-bold text-[10px] uppercase tracking-wider bg-stone-50/70">
                <th className="p-4">Mã & Thời gian</th>
                <th className="p-4">Khách hàng</th>
                <th className="p-4">Số tiền nạp / trả</th>
                <th className="p-4">Cú pháp & Ghi chú</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-xs text-stone-800 divide-y divide-stone-100">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b border-stone-100">
                    <td className="p-4 space-y-1.5">
                      <div className="h-4 w-20 bg-stone-200 rounded" />
                      <div className="h-3 w-28 bg-stone-100 rounded" />
                    </td>
                    <td className="p-4 space-y-1.5">
                      <div className="h-4 w-32 bg-stone-200 rounded" />
                      <div className="h-3 w-24 bg-stone-100 rounded" />
                      <div className="h-2.5 w-28 bg-stone-100 rounded" />
                    </td>
                    <td className="p-4 space-y-1.5">
                      <div className="h-4 w-24 bg-emerald-100 rounded" />
                      <div className="h-3 w-20 bg-stone-100 rounded" />
                    </td>
                    <td className="p-4 space-y-1.5">
                      <div className="h-5 w-32 bg-stone-200 rounded-lg" />
                      <div className="h-3 w-28 bg-stone-100 rounded" />
                    </td>
                    <td className="p-4 text-center">
                      <div className="h-6 w-20 bg-stone-200 rounded-full mx-auto" />
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <div className="h-7 w-16 bg-stone-200 rounded-xl" />
                        <div className="h-7 w-16 bg-stone-200 rounded-xl" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-stone-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <ShieldCheck className="w-10 h-10 text-stone-300" />
                      <p className="text-sm font-semibold text-stone-600">Không có yêu cầu thanh toán nào phù hợp.</p>
                      <p className="text-xs text-stone-400">Các yêu cầu chuyển khoản VietQR từ khách hàng sẽ xuất hiện tại đây.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const isPending = req.status === "PENDING";
                  const isApproved = req.status === "APPROVED";
                  const isRejected = req.status === "REJECTED";

                  return (
                    <tr 
                      key={req.id} 
                      className={`hover:bg-stone-50/60 transition-colors ${
                        isPending ? "bg-amber-50/20" : ""
                      }`}
                    >
                      {/* Mã & Thời gian */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <span className="font-mono font-bold text-primary block">{req.requestCode}</span>
                          <span className="text-[11px] text-stone-400 block">
                            {new Date(req.createdAt).toLocaleDateString("vi-VN")} {new Date(req.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      </td>

                      {/* Khách hàng */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <p className="font-bold text-stone-900">{req.userName}</p>
                          <div className="flex items-center gap-1 text-[11px] text-stone-500">
                            <Phone className="w-3 h-3 text-stone-400" />
                            <a href={`tel:${req.userPhone}`} className="hover:text-primary hover:underline font-mono">
                              {req.userPhone}
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopy(req.userPhone, "Số điện thoại")}
                              className="p-0.5 text-stone-400 hover:text-stone-700"
                              title="Sao chép SĐT"
                            >
                              {copiedText === req.userPhone ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-stone-400">
                            <Building2 className="w-3 h-3 text-stone-300" />
                            <span className="truncate max-w-[160px]">{req.companyName}</span>
                          </div>
                        </div>
                      </td>

                      {/* Số tiền thanh toán */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <span className="text-base font-black text-emerald-600 block">
                            +{formatPrice(req.amount)}đ
                          </span>
                          <span className="text-[11px] font-semibold text-stone-500 block">
                            Nợ hiện tại: <strong className={req.currentDebt > 0 ? "text-[#B5292F]" : "text-stone-700"}>{formatPrice(req.currentDebt)}đ</strong>
                          </span>
                        </div>
                      </td>

                      {/* Cú pháp chuyển khoản & Ghi chú */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 bg-stone-100/80 px-2.5 py-1 rounded-lg w-fit border border-stone-200/60">
                            <span className="font-mono font-bold text-stone-900 text-xs">{req.transferContent}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(req.transferContent, "Cú pháp chuyển khoản")}
                              className="p-0.5 text-stone-400 hover:text-stone-800"
                              title="Sao chép cú pháp"
                            >
                              {copiedText === req.transferContent ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          {req.note && (
                            <p className="text-[11px] text-stone-500 italic max-w-xs truncate">
                              "{req.note}"
                            </p>
                          )}
                        </div>
                      </td>

                      {/* Trạng thái */}
                      <td className="p-4 text-center">
                        {isPending && (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-xs">
                            <Clock className="w-3 h-3 animate-pulse" />
                            Chờ duyệt
                          </span>
                        )}
                        {isApproved && (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <Check className="w-3 h-3" />
                              Đã duyệt
                            </span>
                            {req.approvedByName && (
                              <span className="text-[10px] text-stone-400 block">
                                bởi {req.approvedByName}
                              </span>
                            )}
                          </div>
                        )}
                        {isRejected && (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              <Ban className="w-3 h-3" />
                              Đã từ chối
                            </span>
                            {req.rejectedReason && (
                              <span className="text-[10px] text-rose-500 block max-w-[140px] truncate mx-auto" title={req.rejectedReason}>
                                {req.rejectedReason}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Thao tác */}
                      <td className="p-4 text-right">
                        {isPending ? (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setRejectingReq(req);
                                setRejectReason(presetReasons[0]);
                              }}
                              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Từ chối</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setApprovingReq(req);
                                setApproveNote("");
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Duyệt</span>
                            </button>
                          </div>
                        ) : isApproved ? (
                          <span className="text-[11px] text-stone-400 font-medium">
                            {req.approvedAt ? new Date(req.approvedAt).toLocaleDateString("vi-VN") : "Hoàn tất"}
                          </span>
                        ) : (
                          <span className="text-[11px] text-rose-400 font-medium">
                            Đã hủy bỏ
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* APPROVE MODAL */}
      {approvingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="fixed inset-0" onClick={() => !isApproving && setApprovingReq(null)} />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl z-10 border border-stone-200 space-y-4 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Xác Nhận Nhận Tiền & Gạch Nợ</h3>
                  <p className="text-xs text-stone-500">Mã yêu cầu: #{approvingReq.requestCode}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setApprovingReq(null)}
                disabled={isApproving}
                className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-full text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Summary Box */}
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-500">Khách hàng:</span>
                <strong className="text-stone-900 font-bold">{approvingReq.userName} ({approvingReq.userPhone})</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Doanh nghiệp:</span>
                <span className="text-stone-700 font-medium">{approvingReq.companyName}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200">
                <span className="text-stone-500">Số tiền nhận được:</span>
                <strong className="text-base font-black text-emerald-600">+{formatPrice(approvingReq.amount)}đ</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Dư nợ hiện tại của khách:</span>
                <strong className="text-stone-800 font-bold">{formatPrice(approvingReq.currentDebt)}đ</strong>
              </div>
              <div className="flex justify-between pt-1 border-t border-stone-200 font-bold">
                <span className="text-stone-600">Dư nợ sau khi duyệt:</span>
                <strong className="text-stone-900 text-sm font-black">
                  {formatPrice(Math.max(0, approvingReq.currentDebt - approvingReq.amount))}đ
                </strong>
              </div>
            </div>

            {/* Admin Note input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                Ghi chú đối soát (Tùy chọn)
              </label>
              <input
                type="text"
                placeholder={`Ví dụ: Đã kiểm tra sao kê ${BANK_CONFIG.bankName} 15:30...`}
                value={approveNote}
                onChange={(e) => setApproveNote(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-2 px-3 text-xs text-stone-900 focus:outline-none focus:bg-white focus:border-primary transition-all"
              />
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setApprovingReq(null)}
                disabled={isApproving}
                className="flex-1 py-2.5 rounded-xl border border-stone-200 font-bold text-xs text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmApprove}
                disabled={isApproving}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {isApproving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Xác nhận duyệt ({formatPrice(approvingReq.amount)}đ)
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="fixed inset-0" onClick={() => !isRejecting && setRejectingReq(null)} />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl z-10 border border-stone-200 space-y-4 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
                  <X className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900">Từ Chối Yêu Cầu Thanh Toán</h3>
                  <p className="text-xs text-stone-500">Mã yêu cầu: #{rejectingReq.requestCode}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectingReq(null)}
                disabled={isRejecting}
                className="p-1.5 bg-stone-100 hover:bg-stone-200 rounded-full text-stone-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Summary */}
            <div className="p-3.5 bg-rose-50/50 border border-rose-100 rounded-2xl space-y-1 text-xs text-stone-700">
              <div className="flex justify-between">
                <span>Khách hàng:</span>
                <strong className="text-stone-900">{rejectingReq.userName} ({rejectingReq.userPhone})</strong>
              </div>
              <div className="flex justify-between">
                <span>Số tiền báo chuyển:</span>
                <strong className="text-rose-700 font-bold">{formatPrice(rejectingReq.amount)}đ</strong>
              </div>
            </div>

            {/* Preset reasons */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                Chọn Lý Do Từ Chối
              </label>
              <div className="space-y-1.5">
                {presetReasons.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRejectReason(preset)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs transition-all border cursor-pointer ${
                      rejectReason === preset
                        ? "bg-rose-50 border-rose-300 text-rose-900 font-bold"
                        : "bg-stone-50 border-stone-200/70 text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    • {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Reason input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
                Hoặc Nhập Lý Do Khác
              </label>
              <textarea
                rows={2}
                placeholder="Nhập chi tiết lý do từ chối để phản hồi lại cho khách hàng..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-white border border-stone-200 rounded-xl p-2.5 text-xs text-stone-900 focus:outline-none focus:border-rose-500 transition-all resize-none font-medium"
              />
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setRejectingReq(null)}
                disabled={isRejecting}
                className="flex-1 py-2.5 rounded-xl border border-stone-200 font-bold text-xs text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Quay lại
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={isRejecting || !rejectReason.trim()}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                {isRejecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang xử lý...
                  </>
                ) : (
                  <>
                    <Ban className="w-4 h-4" />
                    Xác nhận từ chối
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* DIRECT CASH MODAL */}
      <DirectCashPaymentModal
        isOpen={showDirectCashModal}
        onClose={() => setShowDirectCashModal(false)}
        onSuccess={() => loadRequests(true)}
      />

    </div>
  );
}
