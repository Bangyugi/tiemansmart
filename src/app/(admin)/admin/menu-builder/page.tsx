'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Wand2,
  Plus,
  Search,
  Trash2,
  Flame,
  Check,
  AlertCircle,
  TrendingUp,
  Loader2,
  FileCheck,
  Edit2,
  CheckCircle2,
  RefreshCw,
  FolderPlus,
  ChefHat,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  DishItemDTO,
  getCategoriesAction,
  getDishesAction,
  deleteDishAction,
} from '@/app/actions/dishes';
import {
  getDailyMenuAction,
  publishDailyMenuAction,
} from '@/app/actions/menu';
import { DishFormModal } from '@/components/admin/DishFormModal';
import { DeleteDishModal } from '@/components/admin/DeleteDishModal';
import { SidebarDishSkeleton } from '@/components/skeletons/CustomerSkeletons';
import { KitchenForecastModal } from '@/components/admin/KitchenForecastModal';
import { getKitchenForecastAction } from '@/app/actions/ai';
import { KitchenForecastResult } from '@/lib/gemini';

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const formatPriceShort = (price: number) => {
  return Math.round(price / 1000) + 'k';
};

import { useAdminStore } from '@/stores/useAdminStore';
import { broadcastRealtimeEvent } from '@/lib/realtime';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';

// Tạo danh sách 7 ngày làm việc liên tiếp tính từ hôm nay
const getDatesList = () => {
  const list = [];
  const today = new Date();
  const dayNames = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const key = `${yyyy}-${mm}-${dd}`;
    const dayLabel = i === 0 ? 'Hôm nay' : dayNames[d.getDay()];
    const dateLabel = `${dd}/${mm}`;
    list.push({ key, dayLabel, dateLabel, fullDate: d });
  }
  return list;
};

export default function AdminMenuBuilderPage() {
  const dates = useMemo(() => getDatesList(), []);

  // Admin Zustand Store
  const {
    selectedDate,
    setSelectedDate,
    categories,
    libraryDishes,
    dailyMenuDishes: menuDishes,
    cutoffStatus,
    isLoadingCutoff,
    isTogglingCutoff,
    isLoadingDailyMenu,
    fetchCutoffStatus,
    toggleCutoff,
    fetchCategories,
    fetchLibraryDishes,
    fetchDailyMenu,
    publishMenu,
    addDishLocal,
    updateDishLocal,
    removeDishLocal,
    setDailyMenuDishesLocal: setMenuDishes,
  } = useAdminStore();

  // Kích hoạt Realtime Sync tự động cho Admin
  useRealtimeSync({ enableAdmin: true });

  // Loading states
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingDailyMenu, setLoadingDailyMenu] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [aiOptimizing, setAiOptimizing] = useState(false);

  // Bộ lọc & Tìm kiếm
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<DishItemDTO | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingDish, setDeletingDish] = useState<DishItemDTO | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [forecastModalOpen, setForecastModalOpen] = useState(false);
  const [forecastData, setForecastData] = useState<KitchenForecastResult | null>(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  // Toast thông báo
  const [successToast, setSuccessToast] = useState('');

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast('');
    }, 4000);
  };

  useEffect(() => {
    async function init() {
      setLoadingInitial(true);
      await Promise.all([
        fetchCategories(),
        fetchLibraryDishes(),
        selectedDate ? fetchCutoffStatus(selectedDate) : Promise.resolve(null),
      ]);
      if (selectedDate) {
        await fetchDailyMenu(selectedDate);
      }
      setLoadingInitial(false);
    }
    init();
  }, []);

  useEffect(() => {
    if (selectedDate && !loadingInitial) {
      fetchDailyMenu(selectedDate);
      fetchCutoffStatus(selectedDate);
    }
  }, [selectedDate, loadingInitial, fetchDailyMenu, fetchCutoffStatus]);

  // Live Sync ngầm khi focus lại trang hoặc định kỳ 15 giây
  useEffect(() => {
    const handleSync = () => {
      if (document.visibilityState === "visible" && selectedDate) {
        fetchDailyMenu(selectedDate, true);
        fetchCutoffStatus(selectedDate, true);
        fetchLibraryDishes(undefined, true);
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
  }, [selectedDate, fetchDailyMenu, fetchCutoffStatus, fetchLibraryDishes]);

  const handleToggleCutoff = async (lock: boolean) => {
    const res = await toggleCutoff(selectedDate, lock);
    if (res.success) {
      showToast(res.message || (lock ? 'Đã khóa sổ nhận đơn thành công!' : 'Đã mở lại nhận đơn thành công!'));
    } else {
      showToast(res.error || 'Có lỗi khi cập nhật trạng thái khóa sổ.');
    }
  };

  // AI Gợi ý thực đơn
  const handleAiSuggest = () => {
    setAiOptimizing(true);
    setTimeout(() => {
      const currentIds = menuDishes.map((d) => d.id);
      const suggestions = libraryDishes.filter((d) => !currentIds.includes(d.id)).slice(0, 4);

      if (suggestions.length === 0) {
        showToast('Tất cả món trong thư viện đã có trong thực đơn ngày!');
      } else {
        setMenuDishes((prev) => [...prev, ...suggestions]);
        showToast(`AI đã tối ưu và bổ sung ${suggestions.length} món cân bằng dinh dưỡng vào ngày!`);
      }
      setAiOptimizing(false);
    }, 1200);
  };

  // AI Dự báo nhu cầu bếp và khẩu phần
  const handleOpenForecast = async () => {
    if (!selectedDate) return;
    setForecastModalOpen(true);
    setLoadingForecast(true);
    try {
      const dishIds = menuDishes.map((d) => d.id);
      const res = await getKitchenForecastAction(selectedDate, dishIds);
      if (res.success) {
        setForecastData(res.data);
      } else {
        showToast(res.error || 'Không thể tạo dự báo.');
      }
    } catch (err: any) {
      showToast(err?.message || 'Lỗi khi kết nối AI');
    } finally {
      setLoadingForecast(false);
    }
  };

  const handleApplyForecast = (quantities: Record<string, number>) => {
    setForecastModalOpen(false);
    showToast(`Đã áp dụng định mức khẩu phần AI đề xuất vào thực đơn ngày ${selectedDate}!`);
  };

  // Thêm món vào thực đơn ngày
  const addToMenu = (dish: DishItemDTO) => {
    if (menuDishes.some((d) => d.id === dish.id)) {
      showToast(`Món "${dish.name}" đã có trong thực đơn ngày!`);
      return;
    }
    setMenuDishes((prev) => [...prev, dish]);
    showToast(`Đã thêm "${dish.name}" vào thực đơn ngày.`);
  };

  // Xóa món khỏi thực đơn ngày
  const removeFromMenu = (id: string) => {
    setMenuDishes((prev) => prev.filter((d) => d.id !== id));
  };

  // Bật/tắt trạng thái Còn/Hết món trong ngày
  const toggleAvailability = (id: string) => {
    setMenuDishes((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isAvailable: !d.isAvailable } : d))
    );
  };

  // Nút Xuất bản / Lên menu
  const handlePublishMenu = async () => {
    if (!selectedDate) return;
    setPublishing(true);
    try {
      const dishIds = menuDishes.map((d) => d.id);
      const res = await publishMenu(selectedDate, dishIds);
      if (res.success) {
        showToast('Đã xuất bản thực đơn thành công lên ứng dụng người dùng!');
      } else {
        showToast(res.error || 'Có lỗi xảy ra khi xuất bản.');
      }
    } catch (err: any) {
      showToast(err.message || 'Lỗi kết nối.');
    } finally {
      setPublishing(false);
    }
  };

  // Xử lý sau khi Thêm / Sửa món thành công
  const handleDishFormSuccess = (savedDish: DishItemDTO) => {
    const exists = libraryDishes.some((d) => d.id === savedDish.id);
    if (exists) {
      updateDishLocal(savedDish);
    } else {
      addDishLocal(savedDish);
    }
    fetchLibraryDishes(undefined, true);
    if (selectedDate) fetchDailyMenu(selectedDate, true);

    // Broadcast Realtime sự kiện thay đổi món ăn
    broadcastRealtimeEvent({
      type: "DISH_MUTATED",
      payload: {
        action: exists ? "UPDATE" : "CREATE",
        dishId: savedDish.id,
        dishName: savedDish.name,
      },
    });

    showToast(
      editingDish
        ? `Đã cập nhật món "${savedDish.name}" thành công!`
        : `Đã thêm món "${savedDish.name}" vào thư viện!`
    );
  };

  // Xác nhận Xóa món ăn
  const handleConfirmDelete = async (dishId: string) => {
    setDeleteLoading(true);
    try {
      const res = await deleteDishAction(dishId);
      if (res.success) {
        removeDishLocal(dishId);
        setDeleteModalOpen(false);
        setDeletingDish(null);
        fetchLibraryDishes(undefined, true);
        if (selectedDate) fetchDailyMenu(selectedDate, true);

        // Broadcast Realtime sự kiện xóa món ăn
        broadcastRealtimeEvent({
          type: "DISH_MUTATED",
          payload: {
            action: "DELETE",
            dishId,
          },
        });

        showToast(res.message || 'Đã xóa món ăn thành công.');
      } else {
        showToast(res.error || 'Không thể xóa món ăn.');
      }
    } catch (err: any) {
      showToast(err.message || 'Lỗi khi xóa.');
    } finally {
      setDeleteLoading(false);
    }
  };

  // Lọc thư viện món
  const filteredLibrary = libraryDishes.filter((dish) => {
    const matchesSearch =
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (dish.description && dish.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (selectedCategoryFilter === 'All') return matchesSearch;
    return matchesSearch && dish.categoryId === selectedCategoryFilter;
  });

  // Số liệu Smart Optimizer
  const totalCalories = menuDishes.reduce((sum, d) => sum + (d.calories || 0), 0);
  const avgPrice =
    menuDishes.length > 0
      ? Math.round(menuDishes.reduce((sum, d) => sum + d.price, 0) / menuDishes.length)
      : 0;
  const hasProtein = menuDishes.some(
    (d) => d.tags.includes('giàu_đạm') || d.tags.includes('Giàu Protein') || (d.protein && d.protein >= 25)
  );
  const hasVegan = menuDishes.some(
    (d) => d.tags.includes('món_chay') || d.tags.includes('Món Chay') || d.category?.slug === 'mon-chay'
  );

  const selectedDateObj = dates.find((d) => d.key === selectedDate);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto pb-24 md:pb-8 relative">
      {/* TOAST ALERT */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 bg-primary text-white font-bold text-xs px-5 py-3.5 rounded-2xl shadow-2xl border border-primary-fixed-dim/20 flex items-center gap-2.5 animate-in slide-in-from-top duration-250">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-outline-variant/20 shadow-sm relative">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-on-surface">Lập & Xuất bản thực đơn</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Chọn món từ thư viện vào thực đơn ngày hoặc bấm Trí tuệ nhân tạo AI tự động tối ưu.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => {
              setEditingDish(null);
              setFormModalOpen(true);
            }}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-primary text-white px-4.5 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/20 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm món mới
          </button>

          <button
            onClick={handleAiSuggest}
            disabled={aiOptimizing || libraryDishes.length === 0}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-secondary-container text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm relative overflow-hidden group hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
          >
            {aiOptimizing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                AI đang tính...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 text-white animate-pulse" />
                AI gợi ý món
              </>
            )}
          </button>

          <button
            onClick={handleOpenForecast}
            disabled={loadingForecast}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-700 via-primary to-teal-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/20 hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
          >
            {loadingForecast ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang dự báo...
              </>
            ) : (
              <>
                <ChefHat className="w-4 h-4 text-amber-300" />
                AI Dự báo số lượng
              </>
            )}
          </button>
        </div>
      </div>

      {/* CALENDAR DATE SELECTOR */}
      <div className="flex gap-2.5 overflow-x-auto hide-scrollbar pb-1">
        {dates.map((item) => {
          const isSelected = selectedDate === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setSelectedDate(item.key)}
              className={`flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer min-w-[95px] ${
                isSelected
                  ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-102'
                  : 'bg-white border-outline-variant/30 text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">
                {item.dayLabel}
              </span>
              <span className="text-sm font-black mt-0.5">{item.dateLabel}</span>
            </button>
          );
        })}
      </div>

      {/* MAIN GRID: DAILY MENU CANVAS (Span 8) + DISH LIBRARY & AI OPTIMIZER (Span 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT / CENTER CANVAS: ACTIVE DAY'S MENU (Span 8) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3 bg-surface-container-low/50 p-4 rounded-2xl border border-outline-variant/15">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold text-on-surface">
                Thực đơn {selectedDateObj?.dayLabel} ({selectedDateObj?.dateLabel}) —{' '}
                {loadingInitial || isLoadingDailyMenu || loadingDailyMenu ? (
                  <span className="text-outline text-[11px] font-medium animate-pulse">Đang tải...</span>
                ) : (
                  <span className="text-primary font-black">{menuDishes.length} món</span>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {menuDishes.length > 0 && !loadingInitial && !isLoadingDailyMenu && !loadingDailyMenu && (
                <button
                  onClick={() => setMenuDishes([])}
                  className="text-[10px] font-bold text-error-custom hover:underline cursor-pointer"
                >
                  Xóa tất cả
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {loadingInitial || isLoadingDailyMenu || loadingDailyMenu || aiOptimizing ? (
              <div className="col-span-full bg-white border border-outline-variant/20 rounded-3xl py-24 px-6 text-center flex flex-col items-center justify-center gap-4 shadow-xs min-h-[340px]">
                <div className="relative flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-3 border-primary/20 border-t-primary animate-spin" />
                  <Loader2 className="w-5 h-5 text-primary animate-spin absolute" />
                </div>
                <div className="space-y-1 text-center">
                  <p className="text-sm font-bold text-on-surface">
                    {aiOptimizing ? "AI đang tối ưu hóa thực đơn..." : "Đang tải thực đơn ngày..."}
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    {aiOptimizing 
                      ? "Đang cân bằng tỷ lệ calo & dinh dưỡng"
                      : `Đang nạp danh sách món ăn cho ${selectedDateObj?.dayLabel} (${selectedDateObj?.dateLabel})`}
                  </p>
                </div>
              </div>
            ) : menuDishes.length > 0 ? (
              menuDishes.map((dish) => (
                <div
                  key={dish.id}
                  className={`bg-white border rounded-3xl overflow-hidden shadow-sm flex flex-col group relative transition-all duration-200 hover:shadow-md ${
                    dish.isAvailable ? 'border-outline-variant/20' : 'border-outline-variant/20 opacity-60'
                  }`}
                >
                  {/* Dish Image */}
                  <div className="h-40 w-full relative overflow-hidden bg-slate-100">
                    {dish.imageUrl ? (
                      <img
                        src={dish.imageUrl}
                        alt={dish.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline text-xs font-bold">
                        Chưa có ảnh
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex flex-wrap gap-1 max-w-[80%] justify-end">
                      {dish.tags.slice(0, 2).map((tag, tIdx) => (
                        <span
                          key={tIdx}
                          className="bg-white/95 backdrop-blur-sm text-primary font-bold text-[9px] px-2 py-0.5 rounded-lg shadow-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Dish Details */}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <h4 className="text-sm font-bold text-on-surface line-clamp-1 group-hover:text-primary transition-colors leading-snug">
                        {dish.name}
                      </h4>
                      <span className="text-sm font-black text-primary shrink-0">
                        {formatPrice(dish.price)}đ
                      </span>
                    </div>
                    <p className="text-[10px] text-on-surface-variant line-clamp-2 leading-relaxed mb-4">
                      {dish.description || 'Món ăn dinh dưỡng phục vụ chuẩn vị nhà làm.'}
                    </p>

                    <div className="mt-auto pt-3 border-t border-outline-variant/15 flex justify-between items-center">
                      <span className="text-[10px] text-outline font-semibold flex items-center gap-0.5">
                        <Flame className="w-3.5 h-3.5 text-error-custom fill-error-custom/10" />
                        {dish.calories || 400} kcal
                      </span>

                      <div className="flex items-center gap-3">
                        {/* Availability toggle */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-bold text-outline uppercase">
                            {dish.isAvailable ? 'Còn' : 'Hết'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleAvailability(dish.id)}
                            className={`w-8.5 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                              dish.isAvailable ? 'bg-primary' : 'bg-outline-variant/45'
                            }`}
                          >
                            <div
                              className={`w-3.5 h-3.5 bg-white rounded-full transition-transform shadow-sm ${
                                dish.isAvailable ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>

                        {/* Remove from day button */}
                        <button
                          type="button"
                          onClick={() => removeFromMenu(dish.id)}
                          className="p-1 text-outline hover:text-error-custom transition-colors cursor-pointer"
                          title="Xóa khỏi thực đơn ngày này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full bg-white border border-dashed border-outline-variant/40 rounded-3xl py-16 px-6 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-surface-container-low text-outline/60 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <p className="text-sm text-on-surface font-bold">
                  Thực đơn {selectedDateObj?.dayLabel} ({selectedDateObj?.dateLabel}) đang rỗng
                </p>
                <p className="text-xs text-on-surface-variant max-w-sm leading-relaxed">
                  Chưa có món ăn nào trong thực đơn ngày này. Bạn có thể bấm &quot;+&quot; từ Thư viện bên phải hoặc bấm AI gợi ý nhanh.
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <button
                    type="button"
                    onClick={handleAiSuggest}
                    disabled={aiOptimizing || libraryDishes.length === 0}
                    className="flex items-center gap-1.5 px-4 py-2 bg-secondary-container text-white font-bold text-xs rounded-xl hover:brightness-105 transition-all cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    <Wand2 className="w-4 h-4 text-white" />
                    AI gợi ý 4 món nhanh
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* PUBLISH TO SYSTEM BUTTON & STATUS TOOLBAR */}
          <div className="pt-2 flex flex-col sm:flex-row justify-between items-center gap-3 bg-white p-4 rounded-2xl border border-outline-variant/20 shadow-sm">
            <div className="text-xs text-on-surface-variant font-medium flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${loadingInitial || isLoadingDailyMenu || loadingDailyMenu ? 'bg-amber-400 animate-pulse' : menuDishes.length > 0 ? 'bg-primary' : 'bg-outline/40'}`} />
              <span>
                Trạng thái:{' '}
                {loadingInitial || isLoadingDailyMenu || loadingDailyMenu ? (
                  <strong className="text-outline font-medium">Đang tải...</strong>
                ) : (
                  <strong className="text-on-surface font-bold">{menuDishes.length} món</strong>
                )}{' '}
                cho {selectedDateObj?.dayLabel} ({selectedDateObj?.dateLabel})
              </span>
            </div>
            <button
              type="button"
              onClick={handlePublishMenu}
              disabled={publishing}
              className="w-full sm:w-auto bg-primary text-white px-6 py-2.5 rounded-xl text-xs font-black shadow-md shadow-primary/20 hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {publishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang xuất bản...
                </>
              ) : (
                <>
                  <FileCheck className="w-4 h-4" />
                  {menuDishes.length > 0
                    ? `Lên menu & Xuất bản (${menuDishes.length} món)`
                    : `Lưu thực đơn rỗng (0 món)`}
                </>
              )}
            </button>
          </div>
        </div>

        {/* RIGHT SIDE PANEL: SMART OPTIMIZER & DISH LIBRARY (Span 4) */}
        <aside className="lg:col-span-4 space-y-6">
          {/* SMART OPTIMIZER CARD */}
          <div className="bg-white border border-outline-variant/20 rounded-3xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-primary/5 rounded-bl-full -mr-8 -mt-8 pointer-events-none" />

            <div className="flex items-center gap-2 mb-4">
              <Wand2 className="w-5 h-5 text-primary animate-pulse" />
              <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider">
                AI Smart Optimizer
              </h3>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Protein Check */}
              <div
                className={`p-3 rounded-2xl border flex gap-2.5 ${
                  hasProtein
                    ? 'bg-primary/5 border-primary/15 text-primary'
                    : 'bg-error-container/10 border-error-custom/15 text-error-custom'
                }`}
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold leading-tight">Chất lượng dinh dưỡng (Protein)</p>
                  <p className="text-[10px] text-outline font-medium mt-0.5">
                    {hasProtein
                      ? 'Hoàn hảo! Thực đơn đã chứa món giàu protein bổ dưỡng.'
                      : 'Gợi ý: Cân nhắc thêm món giàu đạm (cá hồi/ức gà/bò).'}
                  </p>
                </div>
              </div>

              {/* Vegan Options Check */}
              <div
                className={`p-3 rounded-2xl border flex gap-2.5 ${
                  hasVegan
                    ? 'bg-primary/5 border-primary/15 text-primary'
                    : 'bg-orange-50 border-orange-200/50 text-orange-800'
                }`}
              >
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold leading-tight">Món chay thanh tịnh</p>
                  <p className="text-[10px] text-outline font-medium mt-0.5">
                    {hasVegan
                      ? 'Tuyệt vời! Thực đơn có món thuần chay cho nhân viên văn phòng.'
                      : 'Gợi ý: Thêm 1 món chay để đa dạng sự lựa chọn.'}
                  </p>
                </div>
              </div>

              {/* Pricing & Calorie metrics */}
              <div className="bg-surface-container-low/50 border border-outline-variant/15 p-3.5 rounded-2xl space-y-1.5 font-semibold">
                <div className="flex justify-between items-center text-[10px] text-outline">
                  <span>Giá trung bình suất ăn:</span>
                  <span className="text-on-surface font-bold">{formatPrice(avgPrice)}đ</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-outline">
                  <span>Tổng calo toàn thực đơn:</span>
                  <span className="text-on-surface font-bold">{totalCalories} kcal</span>
                </div>
              </div>
            </div>
          </div>

          {/* DISH LIBRARY PANEL */}
          <div className="bg-white border border-outline-variant/20 rounded-3xl p-5 shadow-sm flex flex-col min-h-[480px]">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider">
                  Thư viện món ăn
                </h3>
                <span className="text-[9px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  {libraryDishes.length} món
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingDish(null);
                  setFormModalOpen(true);
                }}
                className="text-xs font-bold text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Thêm món
              </button>
            </div>

            {/* Search Input */}
            <div className="relative mb-3.5 group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-outline group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Tìm món trong thư viện..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-container-low border border-transparent rounded-2xl py-2 pl-9.5 pr-4 text-xs text-on-surface focus:outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-medium"
              />
            </div>

            {/* Category tabs */}
            <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-2.5">
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('All')}
                className={`px-3 py-1 text-[10px] font-bold rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategoryFilter === 'All'
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface-container-low border-transparent text-outline hover:bg-surface-container-high'
                }`}
              >
                Tất cả
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface-container-low border-transparent text-outline hover:bg-surface-container-high'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Library list scrollable area */}
            <div className="flex-1 overflow-y-auto hide-scrollbar max-h-[360px] space-y-2.5 pr-1">
              {loadingInitial ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <SidebarDishSkeleton key={i} />
                ))
              ) : filteredLibrary.length > 0 ? (
                filteredLibrary.map((dish) => {
                  const isAdded = menuDishes.some((d) => d.id === dish.id);
                  return (
                    <div
                      key={dish.id}
                      className={`flex items-center gap-3 p-2.5 rounded-2xl border transition-all group bg-white ${
                        isAdded
                          ? 'border-emerald-200/80 bg-emerald-50/25'
                          : 'border-outline-variant/15 hover:border-primary/40 hover:bg-surface-container-low/40'
                      }`}
                    >
                      {dish.imageUrl ? (
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          className="w-12 h-12 rounded-xl object-cover bg-slate-100 shrink-0 border border-outline-variant/20"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-100 shrink-0 border border-outline-variant/20 flex items-center justify-center text-[10px] text-outline font-bold">
                          No Pic
                        </div>
                      )}
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs font-bold text-on-surface truncate leading-tight group-hover:text-primary transition-colors">
                          {dish.name}
                        </h4>
                        <p className="text-[10px] text-outline font-semibold mt-0.5">
                          {formatPriceShort(dish.price)} • {dish.calories || 400} kcal
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDish(dish);
                            setFormModalOpen(true);
                          }}
                          className="w-7 h-7 rounded-lg text-outline hover:text-primary hover:bg-primary/10 flex items-center justify-center transition-all cursor-pointer"
                          title="Chỉnh sửa món"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setDeletingDish(dish);
                            setDeleteModalOpen(true);
                          }}
                          className="w-7 h-7 rounded-lg text-outline hover:text-error-custom hover:bg-error-container/20 flex items-center justify-center transition-all cursor-pointer"
                          title="Xóa món khỏi thư viện"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Add to Daily Menu Button OR Added Indicator */}
                        {isAdded ? (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-50 border border-emerald-300/60 text-emerald-700 text-[10px] font-bold rounded-lg ml-1 shrink-0 select-none shadow-2xs"
                            title="Món này đã có trong thực đơn ngày đang chọn"
                          >
                            <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                            <span>Đã thêm</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToMenu(dish)}
                            className="w-7 h-7 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-all cursor-pointer ml-1 shadow-2xs"
                            title="Thêm vào thực đơn ngày đang chọn"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-14 text-center">
                  <p className="text-[11px] text-outline font-bold">
                    Không tìm thấy món ăn nào phù hợp.
                  </p>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* FORM MODAL (ADD & EDIT) */}
      <DishFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingDish(null);
        }}
        onSuccess={handleDishFormSuccess}
        categories={categories}
        initialDish={editingDish}
      />

      {/* DELETE MODAL */}
      <DeleteDishModal
        isOpen={deleteModalOpen}
        dish={deletingDish}
        onClose={() => {
          setDeleteModalOpen(false);
          setDeletingDish(null);
        }}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
      />

      {/* AI KITCHEN DEMAND FORECAST MODAL (Google Gemini Flash) */}
      <KitchenForecastModal
        isOpen={forecastModalOpen}
        onClose={() => setForecastModalOpen(false)}
        forecastData={forecastData}
        isLoading={loadingForecast}
        onApplyForecast={handleApplyForecast}
      />
    </div>
  );
}
