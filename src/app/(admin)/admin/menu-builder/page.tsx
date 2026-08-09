"use client";

import { useState, useRef, useEffect } from "react";
import { 
  Calendar, 
  Sparkles, 
  Plus, 
  Search, 
  Trash2, 
  Flame, 
  Check, 
  AlertCircle, 
  TrendingUp, 
  ChevronRight,
  Loader2,
  FileCheck,
  RefreshCw
} from "lucide-react";

const formatPrice = (price: number) => {
  return Math.round(price).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  tags: string[];
  imageUrl: string;
  calories: number;
  available: boolean;
}

const INITIAL_LIBRARY: Dish[] = [
  {
    id: "dish-1",
    name: "Bento Cá Hồi Áp Chảo Sốt Teriyaki",
    description: "Cá hồi Na Uy áp chảo, bông cải xanh luộc, khoai lang hấp và cơm gạo lứt.",
    price: 85000,
    tags: ["Giàu Protein", "Cá hồi"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBpNTX0tMRQgLa_Ioa53o8SOfKqxX9uR1tZd9ZEO9vAnc9mcVUhorI7JpaF2btmgZZ1JLccl3Em8sULl6NQk1vzBGOSjbMVvT0UpHmoE3vdkSIRc_fxebsK8fUJmZI1hg9eGI3smzGHe4_u9CdXatvgJTbJaRTvR_BFzD97myKSpuTe5zFVR0dleR3ihTXo3MfkIg1BqIHr1-HCYG0STERZWIqcnkkmNPNr9qkOTLuF1cyvGGkd2tRXcg",
    calories: 420,
    available: true
  },
  {
    id: "dish-2",
    name: "Classic Beef Pho (Phở Bò Truyền Thống)",
    description: "Nước dùng phở bò ninh xương 24h thơm hương quế hồi, thịt bò mềm và bánh phở dẻo.",
    price: 65000,
    tags: ["Món nước", "Bò"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD-wrMeVpT-zO3YIRgSE2x6Cr-tIJHCqaX1hY5zoG0GTunNvzGvxz6mzenO0BpzRf1Ui94lZ0zWrYqDVQ0mHRuqqYYdNaRmC3QXEj9vd5BvIDTK8vIxY2tiBLQmFnOcZXJ8fDZuYlAPe1KLFq5_IKJE2E8jaS61suQsp6iKn4ypiQ3RV_nrku0eCoSOKs6agLfCfvAMj463_oUN3Us0OctGJWYHMQpm_qWhuxuGjSb9gGWfAObkH5cQnw",
    calories: 550,
    available: true
  },
  {
    id: "dish-3",
    name: "Herb Roasted Chicken (Cơm Ức Gà Nướng Thảo Mộc)",
    description: "Ức gà áp chảo nướng lá hương thảo, quinoa và súp lơ xanh.",
    price: 70000,
    tags: ["Giàu Protein", "Ức gà"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBirKKt-wcQ1_JrIIxrHcse6WeZgv7e3BjI89SnLwVLVCPJGzmXZI_TUBLmoGGVER5AAIBNrYTLloPra7x35HT5L0_KCRe_oh0UMGfLBu90pUkVPFfH_8NBmxQecnuKv2lOhcY9yzIMKl9DMp2l-VwT84mZMKGpUR8AWkbaGdFgu6n7A3fhtVg0bFBvH6_IS2VwGMfzvpAyd0yhghh2BMDGMSSYUr_o5m4QIhKhvplsgq8BKlwaiavjEw",
    calories: 380,
    available: true
  },
  {
    id: "dish-4",
    name: "Vegan Power Buddha Bowl (Cơm Chay Ngũ Sắc)",
    description: "Bơ sáp, khoai lang mật nướng, đậu hũ chiên giòn, hạt chia và sốt mè rang thuần chay.",
    price: 80000,
    tags: ["Món Chay", "Lành mạnh"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBOsh96jMAy2aYRr4cI5CSR-pRYUTLWlVAuEptlqLa-3JdjcuozyJPtg8TSweCU6I7jrtYRM568OAT-La71TZK79G6u-oIoTqwSw4SYTgjGUxQhNb_OehIwNbB3c_NphLEzi5IV-ZYyEpM2VdbFDJVmOXQfU1SWS1n84dbc4XyBXnuH23HgZ7m-IjL9C7PrbJJfoigqecvWqsJjDRcgXzU4CHG-22L27htBhqzWumtOvNGgtMayHzxiBQ",
    calories: 410,
    available: true
  },
  {
    id: "dish-5",
    name: "Bento Gà Áp Chảo Sốt Teriyaki",
    description: "Thịt đùi gà áp chảo sốt Teriyaki ngọt nhẹ, ăn kèm bắp ngọt và cơm lứt.",
    price: 60000,
    tags: ["Giàu Protein", "Gà"],
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBs5q80sRzRKYHFqNsl8d_zkWVeJgfKbQ8fph1QAVcMkXQTXgs_oE0QKjwoFtHLnZQs11GCjlvSR55XfxzhoCugRJvFoTgj2CsqqZ1_kLBMY2zajrl5wVwYVDcecskhy0e1pf_W7GOicQJysH6nKs4SqSdX6NkZzqC_Bw6_mDZkGbaqbIPL8hDFgHRp8Rm2V_uToy75wz-CoPe0kIWB0HYUnKr-YuDhsnjE2YovMF3nhGfkmt0ObUJHeg",
    calories: 410,
    available: true
  }
];

export default function AdminMenuBuilderPage() {
  const [selectedDate, setSelectedDate] = useState("Mon");
  const [menuDishes, setMenuDishes] = useState<Dish[]>([
    INITIAL_LIBRARY[0], // Start with salmon salad in today's menu
  ]);
  const [libraryDishes, setLibraryDishes] = useState<Dish[]>(INITIAL_LIBRARY);
  const [searchQuery, setSearchQuery] = useState("");
  const [libraryCategory, setLibraryCategory] = useState("All");

  const [aiOptimizing, setAiOptimizing] = useState(false);
  const [successToast, setSuccessToast] = useState("");

  const dates = [
    { key: "Mon", label: "Thứ 2", date: "24 Th10" },
    { key: "Tue", label: "Thứ 3", date: "25 Th10" },
    { key: "Wed", label: "Thứ 4", date: "26 Th10" },
    { key: "Thu", label: "Thứ 5", date: "27 Th10" },
    { key: "Fri", label: "Thứ 6", date: "28 Th10" }
  ];

  // AI Menu Generation simulation
  const handleAiSuggest = () => {
    setAiOptimizing(true);
    // Simulate AI computing model
    setTimeout(() => {
      // Add multiple dishes from library that are not already present
      const currentIds = menuDishes.map(d => d.id);
      const suggestions = INITIAL_LIBRARY.filter(d => !currentIds.includes(d.id));
      
      setMenuDishes(prev => [...prev, ...suggestions]);
      setAiOptimizing(false);
      showToast("Trí tuệ nhân tạo AI đã hoàn thành phân tích calo & thiết lập thực đơn cân bằng!");
    }, 1500);
  };

  const showToast = (message: string) => {
    setSuccessToast(message);
    setTimeout(() => {
      setSuccessToast("");
    }, 3500);
  };

  const addToMenu = (dish: Dish) => {
    if (menuDishes.some(d => d.id === dish.id)) {
      showToast(`Món "${dish.name}" đã có trong thực đơn ngày!`);
      return;
    }
    setMenuDishes(prev => [...prev, dish]);
    showToast(`Đã thêm món "${dish.name}" vào thực đơn ngày.`);
  };

  const removeFromMenu = (id: string) => {
    setMenuDishes(prev => prev.filter(d => d.id !== id));
  };

  const toggleAvailability = (id: string) => {
    setMenuDishes(prev => prev.map(d => d.id === id ? { ...d, available: !d.available } : d));
  };

  const formatPrice = (price: number) => {
    return Math.round(price / 1000) + "k";
  };

  // Filter library dishes
  const filteredLibrary = libraryDishes.filter(dish => {
    const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          dish.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (libraryCategory === "All") return matchesSearch;
    if (libraryCategory === "Protein") return matchesSearch && dish.tags.includes("Giàu Protein");
    if (libraryCategory === "Vegan") return matchesSearch && dish.tags.includes("Món Chay");
    return matchesSearch;
  });

  // Calculate statistics for Smart Optimizer
  const totalCalories = menuDishes.reduce((sum, d) => sum + d.calories, 0);
  const avgPrice = menuDishes.length > 0 ? Math.round(menuDishes.reduce((sum, d) => sum + d.price, 0) / menuDishes.length) : 0;
  const hasProtein = menuDishes.some(d => d.tags.includes("Giàu Protein"));
  const hasVegan = menuDishes.some(d => d.tags.includes("Món Chay"));

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto pb-24 md:pb-8 relative">
      
      {/* TOAST ALERT */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 bg-primary text-white font-bold text-xs px-5 py-3.5 rounded-xl shadow-2xl border border-primary-fixed-dim/20 flex items-center gap-2 animate-in slide-in-from-top duration-250">
          <Check className="w-4.5 h-4.5" />
          <span>{successToast}</span>
        </div>
      )}

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-outline-variant/20 shadow-sm relative">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-on-surface">Lập thực đơn AI</h2>
          <p className="text-xs text-on-surface-variant mt-1">Lập danh sách món ăn phục vụ hàng ngày hoặc để Trí tuệ nhân tạo tối ưu hóa.</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={handleAiSuggest}
            disabled={aiOptimizing}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-secondary-container text-on-secondary-container px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm relative overflow-hidden group hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {aiOptimizing ? (
              <>
                <Loader2 className="w-4.5 h-4.5 animate-spin" />
                AI đang tính toán...
              </>
            ) : (
              <>
                <Sparkles className="w-4.5 h-4.5 text-orange-800 animate-pulse" />
                AI tự động gợi ý
              </>
            )}
          </button>
        </div>
      </div>

      {/* CALENDAR DATE SELECTOR */}
      <div className="flex gap-2.5 overflow-x-auto hide-scrollbar pb-1">
        {dates.map((date) => (
          <button
            key={date.key}
            onClick={() => setSelectedDate(date.key)}
            className={`flex flex-col items-center p-3 rounded-2xl border transition-all cursor-pointer min-w-[85px] ${
              selectedDate === date.key
                ? "bg-primary text-white border-primary shadow-md shadow-primary/10 scale-102"
                : "bg-white border-outline-variant/30 text-on-surface hover:bg-surface-container-low"
            }`}
          >
            <span className="text-[10px] uppercase font-bold tracking-wider opacity-85">{date.label}</span>
            <span className="text-sm font-black mt-0.5">{date.date}</span>
          </button>
        ))}
      </div>

      {/* LAYOUT BODY: MENU CANVAS (Left) + DISH LIBRARY & AI OPTIMIZER (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* CENTER CANVAS: ACTIVE DAY'S MENU (Span 8) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex justify-between items-center bg-surface-container-low/40 p-4 rounded-xl border border-outline-variant/15">
            <span className="text-xs font-bold text-outline">Thực đơn Thứ Hai ({menuDishes.length} món)</span>
            <button 
              onClick={() => setMenuDishes([])}
              className="text-[10px] font-bold text-error-custom hover:underline"
            >
              Xóa tất cả
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {aiOptimizing ? (
              // AI Skeleton Shimmer Loading State
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white border border-outline-variant/20 rounded-2xl overflow-hidden h-[330px] flex flex-col justify-between p-4">
                  <div className="h-40 bg-surface-container-low animate-shimmer rounded-xl" />
                  <div className="space-y-2 mt-4 flex-1">
                    <div className="h-4 bg-surface-container-low animate-shimmer rounded w-3/4" />
                    <div className="h-3 bg-surface-container-low animate-shimmer rounded w-1/2" />
                  </div>
                  <div className="h-8 bg-surface-container-low animate-shimmer rounded-lg mt-auto" />
                </div>
              ))
            ) : menuDishes.length > 0 ? (
              menuDishes.map((dish) => (
                <div 
                  key={dish.id} 
                  className={`bg-white border rounded-2xl overflow-hidden shadow-sm flex flex-col group relative transition-all duration-200 ${
                    dish.available ? "border-outline-variant/20" : "border-outline-variant/20 opacity-60"
                  }`}
                >
                  {/* Dish image with hover zoom */}
                  <div className="h-40 w-full relative overflow-hidden bg-slate-100">
                    <img 
                      src={dish.imageUrl} 
                      alt={dish.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      {dish.tags.map((tag, tIdx) => (
                        <span key={tIdx} className="bg-white/90 backdrop-blur-sm text-primary font-bold text-[9px] px-2 py-0.5 rounded shadow-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex justify-between items-start gap-2 mb-1.5">
                      <h4 className="text-sm font-bold text-on-surface line-clamp-1 group-hover:text-primary transition-colors leading-snug">{dish.name}</h4>
                      <span className="text-sm font-black text-primary shrink-0">{formatPrice(dish.price)}đ</span>
                    </div>
                    <p className="text-[10px] text-on-surface-variant line-clamp-2 leading-relaxed mb-4">{dish.description}</p>
                    
                    <div className="mt-auto pt-3 border-t border-outline-variant/15 flex justify-between items-center">
                      <span className="text-[10px] text-outline font-semibold flex items-center gap-0.5">
                        <Flame className="w-3.5 h-3.5 text-error-custom fill-error-custom/10" />
                        {dish.calories} kcal
                      </span>
                      
                      {/* Availability toggle switch & actions */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-bold text-outline uppercase">{dish.available ? "Còn" : "Hết"}</span>
                          <button 
                            onClick={() => toggleAvailability(dish.id)}
                            className={`w-8.5 h-4.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                              dish.available ? "bg-primary" : "bg-outline-variant/45"
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 bg-white rounded-full transition-transform shadow-sm ${
                              dish.available ? "translate-x-4" : "translate-x-0"
                            }`} />
                          </button>
                        </div>
                        
                        <button 
                          onClick={() => removeFromMenu(dish.id)}
                          className="p-1 text-outline hover:text-error-custom transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full bg-white border border-dashed border-outline-variant/40 rounded-2xl py-20 text-center flex flex-col items-center justify-center gap-3">
                <AlertCircle className="w-10 h-10 text-outline/30 animate-bounce" />
                <p className="text-xs text-outline font-bold">Thực đơn ngày chưa có món nào. Hãy bấm AI gợi ý hoặc thêm từ thư viện!</p>
              </div>
            )}
          </div>

          {/* PUBLISH TO SYSTEM BUTTON */}
          {menuDishes.length > 0 && !aiOptimizing && (
            <div className="pt-4 flex justify-end">
              <button 
                onClick={() => showToast("Đã đồng bộ và xuất bản thực đơn ngày lên ứng dụng người dùng!")}
                className="bg-primary text-white px-8 py-3.5 rounded-xl text-xs font-black shadow-lg shadow-primary/10 hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-1.5"
              >
                <FileCheck className="w-4.5 h-4.5" />
                Đồng bộ & Xuất bản thực đơn
              </button>
            </div>
          )}
        </div>

        {/* RIGHT SIDE PANEL: AI OPTIMIZER & DISH LIBRARY (Span 4) */}
        <aside className="lg:col-span-4 space-y-6">
          
          {/* SMART OPTIMIZER CARD */}
          <div className="bg-white border border-outline-variant/20 rounded-2xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-primary/5 rounded-bl-full -mr-8 -mt-8 pointer-events-none" />
            
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider">AI Smart Optimizer</h3>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Protein Check */}
              <div className={`p-3 rounded-xl border flex gap-2.5 ${
                hasProtein 
                  ? "bg-primary/5 border-primary/15 text-primary" 
                  : "bg-error-container/10 border-error-custom/15 text-error-custom"
              }`}>
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold leading-tight">Chất lượng dinh dưỡng (Protein)</p>
                  <p className="text-[10px] text-outline font-medium mt-0.5">
                    {hasProtein 
                      ? "Hoàn hảo! Thực đơn đã chứa ít nhất 1 món cá/ức gà giàu protein." 
                      : "Cảnh báo: Thực đơn chưa có món nhiều đạm phù hợp cho nhóm vận động viên."}
                  </p>
                </div>
              </div>

              {/* Vegan Options Check */}
              <div className={`p-3 rounded-xl border flex gap-2.5 ${
                hasVegan 
                  ? "bg-primary/5 border-primary/15 text-primary" 
                  : "bg-orange-50 border-orange-200/50 text-orange-800"
              }`}>
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold leading-tight">Món chay cho văn phòng</p>
                  <p className="text-[10px] text-outline font-medium mt-0.5">
                    {hasVegan 
                      ? "Tuyệt vời! Thực đơn có món chay cho ngày thanh tịnh." 
                      : "Gợi ý: Cân nhắc thêm 1 món chay (ví dụ: Cơm chay ngũ sắc) để đa dạng đối tượng."}
                  </p>
                </div>
              </div>

              {/* Pricing metrics */}
              <div className="bg-surface-container-low/50 border border-outline-variant/15 p-3.5 rounded-xl space-y-1.5 font-semibold">
                <div className="flex justify-between items-center text-[10px] text-outline">
                  <span>Giá trung bình dự kiến:</span>
                  <span className="text-on-surface font-bold">{formatPrice(avgPrice)}đ</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-outline">
                  <span>Tổng calo thực đơn:</span>
                  <span className="text-on-surface font-bold">{totalCalories} kcal</span>
                </div>
              </div>
            </div>
          </div>

          {/* DISH LIBRARY PANEL */}
          <div className="bg-white border border-outline-variant/20 rounded-2xl p-5 shadow-sm flex flex-col min-h-[450px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-on-surface uppercase tracking-wider">Thư viện món ăn</h3>
              <span className="text-[9px] font-bold text-outline bg-slate-100 px-1.5 py-0.5 rounded">
                {libraryDishes.length} món
              </span>
            </div>

            {/* Search Input */}
            <div className="relative mb-3.5 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Tìm món ngon thư viện..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-surface-container-low border border-transparent rounded-xl py-2 pl-9 pr-4 text-xs text-on-surface focus:outline-none focus:border-primary focus:bg-white focus:ring-1 focus:ring-primary transition-all font-medium"
              />
            </div>

            {/* Category tabs */}
            <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-2.5">
              {["All", "Protein", "Vegan"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setLibraryCategory(cat)}
                  className={`px-3 py-1 text-[10px] font-bold rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                    libraryCategory === cat 
                      ? "bg-primary text-white border-primary" 
                      : "bg-surface-container-low border-transparent text-outline hover:bg-surface-container-high"
                  }`}
                >
                  {cat === "All" ? "Tất cả" : cat === "Protein" ? "Giàu đạm" : "Món chay"}
                </button>
              ))}
            </div>

            {/* Library list scrollable area */}
            <div className="flex-1 overflow-y-auto hide-scrollbar max-h-[320px] space-y-3 pr-1">
              {filteredLibrary.length > 0 ? (
                filteredLibrary.map((dish) => (
                  <div 
                    key={dish.id} 
                    className="flex items-center gap-3 p-2 rounded-xl border border-transparent hover:border-outline-variant/35 hover:bg-surface-container-low/40 transition-all group"
                  >
                    <img 
                      src={dish.imageUrl} 
                      alt={dish.name} 
                      className="w-11 h-11 rounded-lg object-cover bg-slate-100 shrink-0 border border-outline-variant/20" 
                    />
                    <div className="flex-grow min-w-0">
                      <h4 className="text-xs font-bold text-on-surface truncate leading-tight group-hover:text-primary transition-colors">{dish.name}</h4>
                      <p className="text-[10px] text-outline font-semibold mt-0.5">
                        {formatPrice(dish.price)}đ • {dish.calories} kcal
                      </p>
                    </div>
                    <button 
                      onClick={() => addToMenu(dish)}
                      className="w-7.5 h-7.5 rounded-full bg-primary/5 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center transition-all shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <p className="text-[11px] text-outline font-bold">Không tìm thấy món ăn nào phù hợp.</p>
                </div>
              )}
            </div>
          </div>

        </aside>
      </div>

    </div>
  );
}
