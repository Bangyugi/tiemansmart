"use client";

import { useState } from "react";
import { 
  Flame, 
  Utensils, 
  Salad, 
  Coffee, 
  Sparkles, 
  PackageOpen, 
  Grid 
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

  // Section configurations
  const SECTIONS: SectionDefinition[] = [
    {
      id: "deal",
      title: "Ưu Đãi Hôm Nay & Món Bán Chạy",
      subtitle: "Những món ăn được yêu thích và đặt nhiều nhất tuần này",
      icon: Flame,
      color: "text-[#B5292F]",
      filter: (d) =>
        d.tags?.includes("bestseller") ||
        d.tags?.includes("discount") ||
        d.tags?.includes("sale") ||
        d.price >= 55000,
    },
    {
      id: "combo",
      title: "Combo Cơm Trưa Văn Phòng",
      subtitle: "Suất ăn trọn gói cân bằng dinh dưỡng, no lâu, đầy năng lượng",
      icon: Utensils,
      color: "text-amber-600",
      filter: (d) => d.category === "combo",
    },
    {
      id: "mon-viet",
      title: "Món Việt Bếp Hoa Đậm Vị",
      subtitle: "Cơm niêu, sườn nướng, cá kho, canh tươi nấu chuẩn phong vị Việt",
      icon: Sparkles,
      color: "text-[#B5292F]",
      filter: (d) => d.category === "mon-viet" || (!d.category && d.category !== "combo" && d.category !== "healthy" && d.category !== "do-uong"),
    },
    {
      id: "healthy",
      title: "Healthy & Ăn Kiêng (Eat Clean)",
      subtitle: "Salad ức gà, cá hồi, gạo lứt giàu đạm ít tinh bột",
      icon: Salad,
      color: "text-[#629050]",
      filter: (d) => d.category === "healthy" || d.tags?.includes("healthy"),
    },
    {
      id: "do-uong",
      title: "Đồ Uống & Tráng Miệng",
      subtitle: "Nước ép hoa quả nguyên chất, trà dưỡng nhan thanh mát",
      icon: Coffee,
      color: "text-blue-600",
      filter: (d) => d.category === "do-uong",
    },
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

  // Render when loading
  if (isLoadingDishes) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <DishCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    );
  }

  // Render when searching
  if (query) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
              <Grid className="w-5 h-5 text-[#B5292F]" />
              <span>Kết quả tìm kiếm cho: &ldquo;{searchQuery}&rdquo;</span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Tìm thấy {searchFilteredDishes.length} món ăn phù hợp
            </p>
          </div>
        </div>

        {searchFilteredDishes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-stone-200/80 p-8 space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-[#B5292F] flex items-center justify-center">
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

  // If a specific category tab is selected (not "all")
  if (activeCategory !== "all") {
    const targetSection = SECTIONS.find((s) => s.id === activeCategory);
    const categoryDishes = dishes.filter((d) => {
      if (activeCategory === "deal") {
        return (
          d.tags?.includes("bestseller") ||
          d.tags?.includes("discount") ||
          d.tags?.includes("sale") ||
          d.price >= 55000
        );
      }
      return d.category === activeCategory;
    });

    const SectionIcon = targetSection?.icon || Sparkles;

    return (
      <div className="space-y-6">
        <div className="pb-3 border-b border-stone-200">
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 flex items-center gap-2">
            <SectionIcon className={`w-5 h-5 ${targetSection?.color || "text-[#B5292F]"}`} />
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
              Nhà bếp đang cập nhật thêm thực đơn cho danh mục này. Vui lòng quay lại sau!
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

  // Default view: Grouped Sections (Bếp Hoa style)
  return (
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
                <div className={`p-1.5 rounded-xl bg-red-50 ${sec.color}`}>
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

              <span className="text-xs font-bold text-stone-400 bg-stone-100 px-2.5 py-1 rounded-full">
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
