"use client";

import { useState, useMemo } from "react";
import { 
  Flame, 
  Utensils, 
  Salad, 
  Coffee, 
  Sparkles, 
  PackageOpen, 
  Grid,
  Leaf,
  Layers,
  ChefHat,
  RotateCcw,
  CheckCircle2,
  CalendarDays
} from "lucide-react";
import { CustomerDishItem, useCustomerStore } from "@/stores/useCustomerStore";
import { useCartStore, CartItem } from "@/stores/useCartStore";
import { useUiStore } from "@/stores/useUiStore";
import { CustomerDishCard } from "@/components/customer/CustomerDishCard";
import { CustomerDishDetailModal } from "@/components/customer/CustomerDishDetailModal";
import { DishCardSkeleton } from "@/components/skeletons/CustomerSkeletons";

interface CustomerCategoryFoodSectionsProps {
  dishes?: CustomerDishItem[];
  isLoadingDishes?: boolean;
  activeCategory?: string;
  searchQuery?: string;
  cart?: CartItem[];
  onAddToCart?: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity?: (dishId: string, delta: number) => void;
  isLocked?: boolean;
  onViewWeeklyPlans?: () => void;
}

interface FilterBadge {
  id: string;
  name: string;
  icon: any;
  count: number;
  filterFn: (dish: CustomerDishItem) => boolean;
}

export function CustomerCategoryFoodSections({
  dishes: propDishes,
  isLoadingDishes: propIsLoadingDishes,
  activeCategory: propActiveCategory,
  searchQuery: propSearchQuery,
  cart: propCart,
  onAddToCart: propOnAddToCart,
  onUpdateQuantity: propOnUpdateQuantity,
  isLocked = false,
  onViewWeeklyPlans,
}: CustomerCategoryFoodSectionsProps) {
  const storeDishes = useCustomerStore((s) => s.todayDishes);
  const storeIsLoadingDishes = useCustomerStore((s) => s.isLoadingDishes);
  const storeActiveCategory = useUiStore((s) => s.categoryFilter);
  const setStoreActiveCategory = useUiStore((s) => s.setCategoryFilter);
  const storeSearchQuery = useUiStore((s) => s.searchQuery);
  const setStoreSearchQuery = useUiStore((s) => s.setSearchQuery);
  const storeCart = useCartStore((s) => s.items);
  const storeAddItem = useCartStore((s) => s.addItem);
  const storeUpdateQuantity = useCartStore((s) => s.updateQuantity);

  const dishes = propDishes !== undefined ? propDishes : storeDishes;
  const isLoadingDishes = propIsLoadingDishes !== undefined ? propIsLoadingDishes : storeIsLoadingDishes;
  const activeCategory = propActiveCategory !== undefined ? propActiveCategory : storeActiveCategory;
  const searchQuery = propSearchQuery !== undefined ? propSearchQuery : storeSearchQuery;
  const cart = propCart !== undefined ? propCart : storeCart;
  const onAddToCart = propOnAddToCart || ((d, e) => storeAddItem({ id: d.id, name: d.name, price: d.price, imageUrl: d.imageUrl }, 1));
  const onUpdateQuantity = propOnUpdateQuantity || storeUpdateQuantity;

  const [selectedDishDetail, setSelectedDishDetail] = useState<CustomerDishItem | null>(null);

  // Helper to get cart quantity for a dish
  const getDishQuantity = (dishId: string) => {
    const item = cart.find((i) => i.id === dishId);
    return item ? item.quantity : 0;
  };

  // 1. Tự động sinh danh sách Filter Badges dựa TRÊN CHÍNH các món đã lên thực đơn hôm nay
  const filterBadges: FilterBadge[] = useMemo(() => {
    if (!dishes || dishes.length === 0) return [];

    const badges: FilterBadge[] = [
      {
        id: "all",
        name: "Tất cả món",
        icon: Layers,
        count: dishes.length,
        filterFn: () => true,
      },
    ];

    // Gom nhóm theo danh mục thực tế có trong danh sách món hôm nay
    const categoryMap = new Map<string, { name: string; count: number }>();
    dishes.forEach((d) => {
      const catKey = d.category || "com-van-phong";
      const catName = d.categoryName || "Cơm văn phòng";
      if (!categoryMap.has(catKey)) {
        categoryMap.set(catKey, { name: catName, count: 0 });
      }
      categoryMap.get(catKey)!.count += 1;
    });

    categoryMap.forEach((val, key) => {
      let icon = Utensils;
      if (key.includes("do-uong") || key.includes("drink")) icon = Coffee;
      else if (key.includes("healthy") || key.includes("salad")) icon = Salad;
      else if (key.includes("chay") || key.includes("vegan")) icon = Leaf;

      badges.push({
        id: `cat-${key}`,
        name: val.name,
        icon,
        count: val.count,
        filterFn: (d) => (d.category || "com-van-phong") === key || d.categoryName === val.name,
      });
    });

    // Thêm các smart badge dựa trên tags nếu có món thỏa mãn
    const bestsellerCount = dishes.filter((d) =>
      d.tags?.some((t) => {
        const norm = t.toLowerCase();
        return norm.includes("bestseller") || norm.includes("bán chạy") || norm.includes("bán_chạy") || norm.includes("đặc_biệt");
      }) || d.price >= 45000
    ).length;

    if (bestsellerCount > 0 && bestsellerCount < dishes.length) {
      badges.push({
        id: "smart-bestseller",
        name: "Bán chạy & Đặc sắc",
        icon: Flame,
        count: bestsellerCount,
        filterFn: (d) =>
          d.tags?.some((t) => {
            const norm = t.toLowerCase();
            return norm.includes("bestseller") || norm.includes("bán chạy") || norm.includes("bán_chạy") || norm.includes("đặc_biệt");
          }) || d.price >= 45000,
      });
    }

    const healthyCount = dishes.filter((d) =>
      d.tags?.some((t) => {
        const norm = t.toLowerCase();
        return norm.includes("healthy") || norm.includes("ít calo") || norm.includes("eat clean") || norm.includes("thanh_đạm") || norm.includes("ít_dầu_mỡ") || norm.includes("giàu_protein");
      })
    ).length;

    if (healthyCount > 0 && healthyCount < dishes.length) {
      badges.push({
        id: "smart-healthy",
        name: "Healthy & Thanh đạm",
        icon: Salad,
        count: healthyCount,
        filterFn: (d) =>
          d.tags?.some((t) => {
            const norm = t.toLowerCase();
            return norm.includes("healthy") || norm.includes("ít calo") || norm.includes("eat clean") || norm.includes("thanh_đạm") || norm.includes("ít_dầu_mỡ") || norm.includes("giàu_protein");
          }),
      });
    }

    const veganCount = dishes.filter((d) =>
      d.tags?.some((t) => t.toLowerCase().includes("chay") || t.toLowerCase().includes("món_chay")) ||
      d.name.toLowerCase().includes("đậu") ||
      d.name.toLowerCase().includes("chay")
    ).length;

    if (veganCount > 0 && veganCount < dishes.length) {
      badges.push({
        id: "smart-vegan",
        name: "Món chay & Rau củ",
        icon: Leaf,
        count: veganCount,
        filterFn: (d) =>
          d.tags?.some((t) => t.toLowerCase().includes("chay") || t.toLowerCase().includes("món_chay")) ||
          d.name.toLowerCase().includes("đậu") ||
          d.name.toLowerCase().includes("chay"),
      });
    }

    return badges;
  }, [dishes]);

  // 2. Lọc danh sách món ăn theo Badge và Từ khóa tìm kiếm
  const filteredDishes = useMemo(() => {
    if (!dishes || dishes.length === 0) return [];

    let result = [...dishes];

    // Lọc theo từ khóa tìm kiếm
    const query = searchQuery.trim().toLowerCase();
    if (query) {
      result = result.filter(
        (d) =>
          d.name.toLowerCase().includes(query) ||
          d.description?.toLowerCase().includes(query) ||
          d.tags?.some((t) => t.toLowerCase().includes(query)) ||
          d.categoryName?.toLowerCase().includes(query)
      );
    }

    // Lọc theo badge đang chọn
    if (activeCategory && activeCategory !== "all") {
      const activeBadge = filterBadges.find((b) => b.id === activeCategory);
      if (activeBadge) {
        result = result.filter(activeBadge.filterFn);
      }
    }

    return result;
  }, [dishes, searchQuery, activeCategory, filterBadges]);

  // Modal quantity
  const modalDishQuantity = selectedDishDetail ? getDishQuantity(selectedDishDetail.id) : 0;

  // Active badge info
  const currentBadgeInfo = filterBadges.find((b) => b.id === activeCategory) || filterBadges[0];

  return (
    <div className="space-y-6">
      
      {/* 1. FILTER BADGES STICKY BAR */}
      {isLoadingDishes ? (
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-28 bg-stone-200/80 rounded-xl sm:rounded-2xl shrink-0" />
          ))}
        </div>
      ) : dishes.length > 0 ? (
        <div className="sticky top-28 sm:top-32 z-30 bg-background-custom/95 backdrop-blur-md py-2 -mx-2 px-2 sm:mx-0 sm:px-0 border-b border-stone-200/60">
          <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar pb-1">
            {filterBadges.map((badge) => {
              const BadgeIcon = badge.icon;
              const isActive = activeCategory === badge.id || (!activeCategory && badge.id === "all");
              return (
                <button
                  key={badge.id}
                  type="button"
                  onClick={() => setStoreActiveCategory(badge.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl sm:rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-primary text-white shadow-md shadow-primary/20 scale-[1.02]"
                      : "bg-white hover:bg-stone-100 text-stone-700 border border-stone-200/80 shadow-2xs"
                  }`}
                >
                  <BadgeIcon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-primary"}`} />
                  <span>{badge.name}</span>
                  <span
                    className={`ml-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                      isActive ? "bg-white/20 text-white" : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {badge.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 2. MAIN SECTION HEADER WITH STATS & RESET */}
      {isLoadingDishes ? (
        <div className="flex items-center justify-between pb-2 border-b border-stone-200/60 animate-pulse">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-stone-200" />
            <div className="space-y-1.5">
              <div className="h-5 w-40 bg-stone-200 rounded-md" />
              <div className="h-3 w-56 bg-stone-200 rounded-md" />
            </div>
          </div>
        </div>
      ) : dishes.length > 0 ? (
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-stone-200/80">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-50 text-primary">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight flex items-center gap-2">
                <span>{currentBadgeInfo?.name || "Thực đơn hôm nay"}</span>
                <span className="text-xs font-bold text-primary bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {filteredDishes.length} món
                </span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Các món ăn tươi ngon được bếp trưởng lựa chọn và phục vụ trong ngày hôm nay
              </p>
            </div>
          </div>

          {(activeCategory !== "all" || searchQuery.trim() !== "") && (
            <button
              type="button"
              onClick={() => {
                setStoreActiveCategory("all");
                setStoreSearchQuery("");
              }}
              className="flex items-center gap-1 text-xs font-bold text-stone-500 hover:text-primary transition-colors px-2.5 py-1.5 rounded-lg hover:bg-stone-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Xem tất cả</span>
            </button>
          )}
        </div>
      ) : null}

      {/* 3. DISHES GRID OR EMPTY STATES */}
      {isLoadingDishes ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <DishCardSkeleton key={idx} />
          ))}
        </div>
      ) : dishes.length === 0 ? (
        /* EMPTY STATE: Hôm nay tiệm chưa lên thực đơn */
        <div className="text-center py-16 bg-white rounded-3xl border border-stone-200/90 p-8 sm:p-12 space-y-4 shadow-xs">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60 shadow-xs">
            <ChefHat className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-lg font-black text-stone-900">
              Hôm nay tiệm ăn chưa công bố thực đơn
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              Bếp trưởng đang hoàn thiện các món ăn đặc sắc cho hôm nay. Quý khách vui lòng quay lại sau ít phút hoặc đặt trước các món ngon trong Kế hoạch tuần!
            </p>
          </div>

          {onViewWeeklyPlans && (
            <button
              type="button"
              onClick={onViewWeeklyPlans}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:brightness-105 text-white font-bold text-xs shadow-md shadow-primary/20 transition-all cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" />
              <span>Xem Kế Hoạch Đặt Cơm Tuần</span>
            </button>
          )}
        </div>
      ) : filteredDishes.length === 0 ? (
        /* EMPTY STATE KHI FILTER KHÔNG CÓ KẾT QUẢ */
        <div className="text-center py-14 bg-white rounded-3xl border border-stone-200/80 p-8 space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center">
            <PackageOpen className="w-6 h-6" />
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-stone-900">
            Không tìm thấy món ăn phù hợp
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Không có món ăn nào trong thực đơn hôm nay khớp với từ khóa hoặc bộ lọc đã chọn.
          </p>
          <button
            type="button"
            onClick={() => {
              setStoreActiveCategory("all");
              setStoreSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:brightness-105 transition-all cursor-pointer"
          >
            Hiển thị tất cả món hôm nay ({dishes.length})
          </button>
        </div>
      ) : (
        /* DISH CARDS GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredDishes.map((dish) => (
            <CustomerDishCard
              key={dish.id}
              dish={dish}
              cartQuantity={getDishQuantity(dish.id)}
              onAddToCart={onAddToCart}
              onUpdateQuantity={onUpdateQuantity}
              onOpenDetail={(d) => setSelectedDishDetail(d)}
              isLocked={isLocked}
            />
          ))}
        </div>
      )}

      {/* 4. DISH DETAIL MODAL */}
      <CustomerDishDetailModal
        dish={selectedDishDetail}
        isOpen={!!selectedDishDetail}
        onClose={() => setSelectedDishDetail(null)}
        cartQuantity={modalDishQuantity}
        onAddToCart={onAddToCart}
        onUpdateQuantity={onUpdateQuantity}
        isLocked={isLocked}
      />

    </div>
  );
}
