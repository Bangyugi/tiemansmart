"use client";

import { useState } from "react";
import { Flame, Utensils, Heart, Coffee, Package, Sparkles, AlertCircle } from "lucide-react";
import { CustomerDishItem } from "@/app/(customer)/customer/page";
import { CustomerDishCard } from "./CustomerDishCard";
import { CustomerDishDetailModal } from "./CustomerDishDetailModal";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

interface CustomerCategoryFoodSectionsProps {
  dishes: CustomerDishItem[];
  activeCategory: string;
  searchQuery: string;
  cart: CartItem[];
  onAddToCart: (dish: CustomerDishItem, e: React.MouseEvent) => void;
  onUpdateQuantity: (dishId: string, delta: number) => void;
  isLocked?: boolean;
}

export function CustomerCategoryFoodSections({
  dishes,
  activeCategory,
  searchQuery,
  cart,
  onAddToCart,
  onUpdateQuantity,
  isLocked = false
}: CustomerCategoryFoodSectionsProps) {
  const [selectedDetailDish, setSelectedDetailDish] = useState<CustomerDishItem | null>(null);

  // Helper to get cart quantity for a specific dish
  const getDishQuantity = (dishId: string) => {
    const item = cart.find((c) => c.id === dishId);
    return item ? item.quantity : 0;
  };

  // Group dishes by category if activeCategory === 'all', otherwise show filtered
  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch = searchQuery.trim() === "" || 
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.categoryName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeCategory === "all" || dish.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Group definitions for section view
  const categoryGroups = [
    {
      id: "deal",
      title: "DEAL HỜI GIÁ SHOCK - ƯU ĐÃI HÔM NAY",
      icon: <Flame className="w-5 h-5 text-[#B5292F]" />,
      badge: "HOT SALE",
      filter: (d: CustomerDishItem) => d.tags?.includes("discount") || d.tags?.includes("sale") || d.price >= 55000
    },
    {
      id: "combo",
      title: "COMBO CƠM TRƯA VĂN PHÒNG",
      icon: <Package className="w-5 h-5 text-amber-600" />,
      badge: "TIẾT KIỆM",
      filter: (d: CustomerDishItem) => d.category === "combo" || d.name.toLowerCase().includes("combo") || d.tags?.includes("combo")
    },
    {
      id: "mon-viet",
      title: "MÓN VIỆT BẾP THƠM TRUYỀN THỐNG",
      icon: <Utensils className="w-5 h-5 text-[#629050]" />,
      badge: "CHUẨN VỊ",
      filter: (d: CustomerDishItem) => d.category === "mon-viet" || d.category === "main" || (!d.tags?.includes("healthy") && !d.tags?.includes("beverage"))
    },
    {
      id: "healthy",
      title: "HEALTHY & THỰC ĐƠN ĂN KIÊNG",
      icon: <Heart className="w-5 h-5 text-emerald-600" />,
      badge: "EAT CLEAN",
      filter: (d: CustomerDishItem) => d.category === "healthy" || d.tags?.includes("healthy") || d.tags?.includes("lowCal")
    },
    {
      id: "do-uong",
      title: "ĐỒ UỐNG & TRÁNG MIỆNG TƯƠI MÁT",
      icon: <Coffee className="w-5 h-5 text-cyan-600" />,
      badge: "TƯƠI MÁT",
      filter: (d: CustomerDishItem) => d.category === "do-uong" || d.category === "dessert" || d.tags?.includes("drink")
    }
  ];

  if (filteredDishes.length === 0) {
    return (
      <div className="py-16 text-center bg-white rounded-3xl border border-stone-200/80 p-8 my-6">
        <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto text-stone-400 mb-3">
          <Utensils className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-stone-800">Không tìm thấy món ăn phù hợp</h3>
        <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
          Vui lòng thử lại với từ khóa khác hoặc chọn danh mục khác trong thực đơn.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-12 my-6">
      
      {/* If specific category or search active: show uniform grid */}
      {activeCategory !== "all" || searchQuery.trim() !== "" ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-200">
            <h2 className="text-lg sm:text-xl font-black text-stone-900 flex items-center gap-2">
              <Utensils className="w-5 h-5 text-[#B5292F]" />
              <span>
                {searchQuery.trim() !== "" 
                  ? `Kết quả tìm kiếm: "${searchQuery}"`
                  : categoryGroups.find(c => c.id === activeCategory)?.title || "Danh sách món ăn"}
              </span>
            </h2>
            <span className="text-xs font-bold text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
              {filteredDishes.length} món
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredDishes.map((dish) => (
              <CustomerDishCard
                key={dish.id}
                dish={dish}
                cartQuantity={getDishQuantity(dish.id)}
                onAddToCart={onAddToCart}
                onUpdateQuantity={onUpdateQuantity}
                onOpenDetail={(d) => setSelectedDetailDish(d)}
                isLocked={isLocked}
              />
            ))}
          </div>
        </section>
      ) : (
        /* If 'all' category: render structured categorized sections like Bếp Hoa */
        categoryGroups.map((group) => {
          const groupDishes = dishes.filter(group.filter);
          if (groupDishes.length === 0) return null;

          return (
            <section key={group.id} className="space-y-4">
              {/* Section Header */}
              <div className="flex items-center justify-between pb-3 border-b-2 border-stone-200/80">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-stone-100">
                    {group.icon}
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-stone-900 tracking-tight">
                      {group.title}
                    </h2>
                  </div>
                </div>
                
                <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#B5292F]/10 text-[#B5292F]">
                  {group.badge}
                </span>
              </div>

              {/* Dishes Grid for this Section */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {groupDishes.map((dish) => (
                  <CustomerDishCard
                    key={dish.id}
                    dish={dish}
                    cartQuantity={getDishQuantity(dish.id)}
                    onAddToCart={onAddToCart}
                    onUpdateQuantity={onUpdateQuantity}
                    onOpenDetail={(d) => setSelectedDetailDish(d)}
                    isLocked={isLocked}
                  />
                ))}
              </div>
            </section>
          );
        })
      )}

      {/* Dish Detail Modal */}
      <CustomerDishDetailModal
        dish={selectedDetailDish}
        isOpen={Boolean(selectedDetailDish)}
        onClose={() => setSelectedDetailDish(null)}
        cartQuantity={selectedDetailDish ? getDishQuantity(selectedDetailDish.id) : 0}
        onAddToCart={onAddToCart}
        onUpdateQuantity={onUpdateQuantity}
        isLocked={isLocked}
      />

    </div>
  );
}
