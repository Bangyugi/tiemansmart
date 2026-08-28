"use client";

import { useState } from "react";
import { 
  Flame, 
  Utensils, 
  Salad, 
  Coffee, 
  Sparkles, 
  PackageOpen, 
  Grid,
  Leaf,
  Layers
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
}

interface SectionDefinition {
  id: string;
  title: string;
  subtitle?: string;
  icon: any;
  color: string;
  filter: (d: CustomerDishItem) => boolean;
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
}: CustomerCategoryFoodSectionsProps) {
  const storeDishes = useCustomerStore((s) => s.todayDishes);
  const storeIsLoadingDishes = useCustomerStore((s) => s.isLoadingDishes);
  const storeActiveCategory = useUiStore((s) => s.categoryFilter);
  const setStoreActiveCategory = useUiStore((s) => s.setCategoryFilter);
  const storeSearchQuery = useUiStore((s) => s.searchQuery);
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

  // Section configurations with Primary Green & Warm accents
  const SECTIONS: SectionDefinition[] = [
    {
      id: "deal",
      title: "Ưu Đãi Hôm Nay & Món Bán Chạy",
      subtitle: "Những món ăn được yêu thích và đặt nhiều nhất tuần này",
      icon: Flame,
      color: "text-secondary",
      filter: (d) =>
        d.tags?.some(t => {
          const norm = t.toLowerCase();
          return norm.includes("bestseller") || norm.includes("bán chạy") || norm.includes("bán_chạy") || norm.includes("đặc_biệt") || norm.includes("đặc sắc");
        }) || d.price >= 45000,
    },
    {
      id: "combo",
      title: "Combo Cơm Trưa Văn Phòng",
      subtitle: "Suất ăn trọn gói cân bằng dinh dưỡng, no lâu, đầy năng lượng",
      icon: Utensils,
      color: "text-primary",
      filter: (d) => d.category === "combo" || d.tags?.some(t => t.toLowerCase().includes("combo") || t.toLowerCase().includes("cơm_trưa")),
    },
    {
      id: "mon-viet",
      title: "Món Việt Đậm Đà Hương Vị",
      subtitle: "Cơm niêu, sườn nướng, cá kho, canh tươi nấu chuẩn phong vị quê nhà",
      icon: Sparkles,
      color: "text-primary",
      filter: (d) => d.category === "mon-viet" || d.category === "com-van-phong" || (!d.category && d.category !== "healthy" && d.category !== "do-uong" && d.category !== "vegan"),
    },
    {
      id: "healthy",
      title: "Healthy & Ăn Kiêng (Eat Clean)",
      subtitle: "Món thanh đạm, ít dầu mỡ, giàu đạm và tính sẵn calo",
      icon: Salad,
      color: "text-emerald-600",
      filter: (d) => d.category === "healthy" || d.tags?.some(t => {
        const norm = t.toLowerCase();
        return norm.includes("healthy") || norm.includes("ít calo") || norm.includes("eat clean") || norm.includes("thanh_đạm") || norm.includes("ít_dầu_mỡ") || norm.includes("giàu_protein");
      }),
    },
    {
      id: "vegan",
      title: "Món Chay & Thanh Đạm",
      subtitle: "Thực đơn thuần chay thanh tịnh, món đậu thanh mát",
      icon: Leaf,
      color: "text-emerald-700",
      filter: (d) => d.category === "vegan" || d.tags?.some(t => t.toLowerCase().includes("chay") || t.toLowerCase().includes("món_chay")) || d.name.toLowerCase().includes("đậu"),
    },
    {
      id: "do-uong",
      title: "Đồ Uống & Tráng Miệng",
      subtitle: "Nước ép trái cây tươi nguyên chất, trà thảo mộc mát lành",
      icon: Coffee,
      color: "text-amber-700",
      filter: (d) => d.category === "do-uong" || d.tags?.some(t => t.toLowerCase().includes("nước") || t.toLowerCase().includes("tráng miệng") || t.toLowerCase().includes("trà")) || d.name.toLowerCase().includes("trà") || d.name.toLowerCase().includes("nước"),
    },
  ];

  const CATEGORY_TABS = [
    { id: "all", name: "Tất cả món", icon: Layers },
    { id: "deal", name: "Bán chạy & Ưu đãi", icon: Flame },
    { id: "combo", name: "Combo Cơm Trưa", icon: Utensils },
    { id: "mon-viet", name: "Món Việt Đặc Sắc", icon: Sparkles },
    { id: "healthy", name: "Healthy & Salad", icon: Salad },
    { id: "vegan", name: "Món Chay", icon: Leaf },
    { id: "do-uong", name: "Đồ Uống", icon: Coffee },
  ];

  // Filtering by search query first
  const query = searchQuery.trim().toLowerCase();
  const searchFilteredDishes = query
    ? dishes.filter(
        (d) =>
          d.name.toLowerCase().includes(query) ||
          d.description?.toLowerCase().includes(query) ||
          d.tags?.some((t) => t.toLowerCase().includes(query))
      )
    : dishes;

  // Selected dish modal quantity
  const modalDishQuantity = selectedDishDetail ? getDishQuantity(selectedDishDetail.id) : 0;

  return (
    <div className="space-y-6">
      
      {/* 1. STICKY CATEGORY NAV PILLS BAR */}
      <div className="sticky top-28 sm:top-32 z-30 bg-background-custom/95 backdrop-blur-md py-2 -mx-2 px-2 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar pb-1">
          {CATEGORY_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStoreActiveCategory(tab.id)}
                className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl sm:rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-primary text-white shadow-md shadow-primary/20 scale-[1.02]"
                    : "bg-white hover:bg-stone-100 text-stone-700 border border-stone-200/80 shadow-2xs"
                }`}
              >
                <TabIcon className={`w-3.5 h-3.5 ${isActive ? "text-white" : "text-primary"}`} />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. MAIN CONTENT: SKELETONS, SEARCH RESULTS OR CATEGORIZED SECTIONS */}
      {isLoadingDishes ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <DishCardSkeleton key={idx} />
          ))}
        </div>
      ) : query ? (
        /* SEARCH RESULTS */
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
                <Grid className="w-5 h-5 text-primary" />
                <span>Kết quả tìm kiếm: &ldquo;{searchQuery}&rdquo;</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Tìm thấy {searchFilteredDishes.length} món ăn phù hợp
              </p>
            </div>
          </div>

          {searchFilteredDishes.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-stone-200/80 p-8 space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-primary flex items-center justify-center">
                <PackageOpen className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-stone-900">Không tìm thấy món ăn nào</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Vui lòng thử tìm với từ khóa khác như &ldquo;sườn&rdquo;, &ldquo;cá&rdquo;, &ldquo;salad&rdquo;, hoặc &ldquo;combo&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {searchFilteredDishes.map((dish) => (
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
        </div>
      ) : activeCategory !== "all" ? (
        /* SINGLE SELECTED CATEGORY VIEW */
        (() => {
          const targetSection = SECTIONS.find((s) => s.id === activeCategory);
          const categoryDishes = dishes.filter(targetSection ? targetSection.filter : () => true);
          const SectionIcon = targetSection?.icon || Sparkles;

          return (
            <div className="space-y-6">
              <div className="pb-3 border-b border-stone-200">
                <h2 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
                  <SectionIcon className={`w-5 h-5 ${targetSection?.color || "text-primary"}`} />
                  <span>{targetSection?.title || "Thực đơn món ngon"}</span>
                </h2>
                {targetSection?.subtitle && (
                  <p className="text-xs text-stone-500 mt-0.5">{targetSection.subtitle}</p>
                )}
              </div>

              {categoryDishes.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-3xl border border-stone-200/80 p-8 space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-stone-100 text-stone-500 flex items-center justify-center">
                    <PackageOpen className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-extrabold text-stone-900">Chưa có món trong danh mục này</h3>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Nhà bếp đang chuẩn bị thêm các món ngon cho danh mục này. Bạn vui lòng chọn danh mục khác nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {categoryDishes.map((dish) => (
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
            </div>
          );
        })()
      ) : (
        /* ALL CATEGORIES GROUPED SECTIONS (Bếp Ăn Phong Phú) */
        <div className="space-y-10 sm:space-y-12">
          {SECTIONS.map((sec) => {
            const sectionDishes = dishes.filter(sec.filter);
            if (sectionDishes.length === 0) return null;

            const SectionIcon = sec.icon;

            return (
              <section key={sec.id} className="space-y-4">
                {/* Section Header */}
                <div className="flex items-center justify-between pb-2 border-b border-stone-200/80">
                  <div className="flex items-center gap-2.5">
                    <div className="p-1.5 rounded-xl bg-emerald-50 text-primary">
                      <SectionIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-stone-900 tracking-tight">
                        {sec.title}
                      </h2>
                      {sec.subtitle && (
                        <p className="text-[11px] sm:text-xs text-stone-500 hidden sm:block">
                          {sec.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className="text-xs font-bold text-stone-500 bg-stone-100 px-2.5 py-1 rounded-full">
                    {sectionDishes.length} món
                  </span>
                </div>

                {/* Section Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {sectionDishes.map((dish) => (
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
              </section>
            );
          })}
        </div>
      )}

      {/* Dish Detail Modal */}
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
