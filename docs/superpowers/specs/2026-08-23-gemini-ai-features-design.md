# Thiết Kế Kỹ Thuật: Hệ Thống AI Đa Tác Vụ Tiệm Ăn Smart (Gemini 2.5/1.5 Flash)

> **Trạng thái:** Đã thống nhất & sẵn sàng triển khai (Spec Validated)  
> **Tác giả:** Pair Programming with Superpowers  
> **Mục tiêu:** Triển khai trọn bộ 3 phân hệ AI tích hợp Google Gemini:
> 1. 💬 **AI Food Concierge Chatbot:** Trợ lý ảo tư vấn thực đơn thông minh, tương tác món trực tiếp (Interactive Food Cards) và thêm vào giỏ hàng 1-click.
> 2. ✨ **AI Personalized Recommendation:** Phân tích khẩu vị cá nhân và lịch sử đặt món để gợi ý các món ăn phù hợp nhất trong ngày (Smart Match Score).
> 3. 📊 **AI Kitchen Demand Forecast & Insights:** Dự báo số lượng suất ăn cho từng món ngày hôm sau và phân tích xu hướng tiêu thụ cho Quản trị viên (Admin).

---

## 1. Tổng Quan Kiến Trúc (Architecture Overview)

```mermaid
graph TD
    subgraph Client Layer
        ChatWidget["AI Floating Chatbot (Customer Page)"]
        RecomBanner["AI Recommendation Banner (Customer Page)"]
        MenuBuilder["Menu Builder (Admin Page)"]
        AdminDashboard["Admin Dashboard Insights"]
    end

    subgraph Next.js API & Server Actions Layer
        ChatRoute["Route Handler: /api/ai/chat (SSE Stream + Context RAG)"]
        RecomAction["Server Action: getPersonalizedRecommendationsAction()"]
        ForecastAction["Server Action: getKitchenForecastAction()"]
        GeminiLib["Gemini Core Client (src/lib/gemini.ts)"]
    end

    subgraph Database Layer (Supabase PostgreSQL / Prisma)
        T_Dish["Dish & Category"]
        T_DailyMenu["DailyMenuItem (Today's Menu)"]
        T_Order["Order & OrderItem (History)"]
        T_Preference["UserPreference (Taste/Tags)"]
    end

    subgraph External AI Provider
        GeminiFlash["Google Gemini API (gemini-2.5-flash / gemini-1.5-flash)"]
    end

    ChatWidget <-->|SSE Stream & Dish IDs| ChatRoute
    RecomBanner -->|Invoke| RecomAction
    MenuBuilder -->|Invoke| ForecastAction
    AdminDashboard -->|Invoke| ForecastAction

    ChatRoute --> T_DailyMenu
    ChatRoute --> T_Dish
    RecomAction --> T_Preference
    RecomAction --> T_Order
    RecomAction --> T_DailyMenu
    ForecastAction --> T_Order
    ForecastAction --> T_DailyMenu

    ChatRoute --> GeminiLib
    RecomAction --> GeminiLib
    ForecastAction --> GeminiLib

    GeminiLib <-->|Structured Prompts & JSON Schema| GeminiFlash
```

---

## 2. Core Service Module: `src/lib/gemini.ts`

### 2.1. Cấu hình & Client Initialization
- Sử dụng Google Generative AI client với khóa `GEMINI_API_KEY` (hoặc fallback `GOOGLE_GENERATIVE_AI_API_KEY`).
- Model chính: `gemini-2.5-flash` hoặc `gemini-1.5-flash` (siêu tốc, độ trễ < 500ms).

### 2.2. Interface & Method Signatures

```typescript
export interface ChatDishContext {
  id: string;
  name: string;
  price: number;
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
  tags: string[];
  categoryName: string;
  imageUrl?: string | null;
  isAvailable: boolean;
  maxQuantity?: number | null;
  soldQuantity: number;
}

export interface RecommendationResult {
  dishId: string;
  matchScore: number; // 0 - 100
  reason: string;
}

export interface KitchenForecastItem {
  dishId: string;
  dishName: string;
  suggestedQuantity: number;
  minQuantity: number;
  maxQuantity: number;
  rationale: string;
}

export interface KitchenForecastResult {
  targetDate: string;
  items: KitchenForecastItem[];
  kitchenInsights: string;
  estimatedRevenue: number;
}

// Core Functions
export async function getGeminiModel(modelName?: string);
export async function generateChatResponseStream(params: {
  history: { role: 'user' | 'model'; content: string }[];
  newMessage: string;
  menuContext: ChatDishContext[];
  userFullName?: string;
}): Promise<ReadableStream>;

export async function generatePersonalizedRecommendations(params: {
  userFullName?: string;
  favoriteTags: string[];
  dislikedTags: string[];
  pastOrderHistory: { dishName: string; count: number }[];
  todayMenu: ChatDishContext[];
}): Promise<RecommendationResult[]>;

export async function generateKitchenDemandForecast(params: {
  targetDate: string;
  dayOfWeekName: string;
  historicalSalesByDayOfWeek: {
    date: string;
    dishName: string;
    quantity: number;
  }[];
  menuDishes: { id: string; name: string; price: number }[];
}): Promise<KitchenForecastResult>;
```

---

## 3. Chi Tiết Các Phân Hệ Tính Năng

### 3.1. Phân Hệ 1: AI Food Concierge Chatbot

#### A. Route Handler: `/api/ai/chat`
- **Method:** `POST`
- **Request Body:** `{ messages: { role: 'user' | 'model', content: string }[], date?: string }`
- **Luồng xử lý:**
  1. Lấy ngày hiện tại (múi giờ GMT+7).
  2. Truy vấn Prisma: Lấy toàn bộ `DailyMenuItem` của ngày đó kèm `Dish` và `Category`.
  3. Xây dựng System Prompt chuyên nghiệp cho **"Trợ lý ẩm thực Tiệm Ăn Smart"**:
     - Thân thiện, chu đáo, hiểu sâu về dinh dưỡng (Calo, Protein, Eat clean, Chay...).
     - Chỉ tư vấn các món đang có trong thực đơn ngày hôm nay.
     - Khi gợi ý món, đính kèm cú pháp đặc biệt `[DISH_IDS: id1, id2]` ở cuối câu trả lời để Frontend trích xuất hiển thị thẻ món tương tác.
  4. Stream câu trả lời về Client dưới dạng văn bản / SSE.

#### B. UI Component: `src/components/customer/FloatingChatbot.tsx`
- Bong bóng chat nổi cố định góc dưới bên phải màn hình (Bottom-Right Floating Action Button).
- Trạng thái thu gọn có badge mời gọi sinh động ("Hôm nay ăn gì? Nhắn AI ngay").
- Cửa sổ chat mở rộng với giao diện Dark/Light hiện đại, Glassmorphism, bo tròn mềm mại:
  - Header: Tên trợ lý, trạng thái online, nút đóng/thu nhỏ.
  - Messages List: Bong bóng chat người dùng và AI, hỗ trợ render Markdown cơ bản.
  - **Interactive Dish Cards Mini:** Khi AI gợi ý món, tự động render thẻ món thu nhỏ (ảnh, tên, giá, nút `+` thêm nhanh vào giỏ hàng của trang `/customer`).
  - Quick Suggestion Pills: *"Món ít dầu mỡ"*, *"Món nhiều đạm"*, *"Suất ăn dưới 45k"*, *"Món bán chạy nhất"*.
  - Input bar: Ô nhập câu hỏi + nút gửi `Send`.

---

### 3.2. Phân Hệ 2: AI Personalized Recommendation

#### A. Server Action: `src/app/actions/ai.ts` -> `getPersonalizedRecommendationsAction(date?: string)`
- **Xác thực:** Kiểm tra Session người dùng qua Supabase SSR.
- **Thu thập Context:**
  1. Lấy thông tin `UserPreference` (favoriteTags, dislikedTags, note).
  2. Lấy 10 đơn hàng gần nhất của User từ `Order` & `OrderItem` để thống kê tần suất các món hay ăn.
  3. Lấy thực đơn `DailyMenuItem` của ngày được chọn.
- **Xử lý AI:**
  - Nếu chưa có lịch sử (khách mới): Gợi ý các món cân bằng dinh dưỡng, đặc sắc nhất của ngày hôm nay kèm lời nhắn chào mừng.
  - Nếu đã có lịch sử: Gemini tính điểm tương thích (`matchScore` 0-100) và lý do cá nhân hóa ngắn gọn.
- **Kết quả trả về:** DTO `ActionResult<PersonalizedRecommendationDto>`.

#### B. UI Component: `src/components/customer/AIRecommendationBanner.tsx`
- Hiển thị ở đầu trang đặt món `/customer`, ngay dưới thanh chọn ngày.
- Card bento hiện đại với hiệu ứng gradient ấm áp:
  - Tiêu đề: "✨ Gợi ý riêng cho bạn hôm nay (AI Powered)".
  - Danh sách 2-3 món nổi bật nhất: Badge phần trăm tương thích (`96% Phù hợp`), lý do AI gợi ý (`💡 Ít dầu mỡ, hợp khẩu vị của bạn`), giá niêm yết và nút "Thêm vào giỏ" 1-click.

---

### 3.3. Phân Hệ 3: AI Kitchen Demand Forecast & Smart Insights (Admin)

#### A. Server Action: `src/app/actions/ai.ts` -> `getKitchenForecastAction(targetDate: string, dishIds: string[])`
- **Xác thực:** Quyền `ADMIN` hoặc `STAFF`.
- **Thu thập Context:**
  1. Phân tích thứ trong tuần của `targetDate` (Ví dụ: Thứ Hai).
  2. Truy vấn Prisma: Thống kê số lượng từng món đã bán vào các ngày thứ tương tự trong 30 ngày qua.
  3. Tổng hợp số suất bán trung bình, cao nhất, thấp nhất của từng món.
- **Xử lý AI:**
  - Gemini kết hợp quy luật ngày trong tuần (đầu tuần ăn nhẹ, cuối tuần đổi món, thời tiết/chu kỳ) để tính `suggestedQuantity` và `rationale`.
- **Kết quả trả về:** DTO `ActionResult<KitchenForecastResult>`.

#### B. UI Tích Hợp:
1. **Modal / Panel tại Trang Lên Thực Đơn (`src/app/(admin)/admin/menu-builder/page.tsx`):**
   - Nút hành động: **"✨ AI Dự báo số lượng"** khi Admin lên thực đơn ngày.
   - Bảng phân tích chi tiết: Tên món, Lịch sử bán TB, Số lượng AI đề xuất, Lý do phân tích.
   - Nút **"✅ Áp dụng tất cả số lượng gợi ý"**: Tự động điền giá trị vào form `maxQuantity` của từng món trong ngày.
2. **Widget tại Trang Dashboard Quản Trị (`src/app/(admin)/admin/page.tsx`):**
   - Thẻ **"🤖 AI Smart Kitchen Insights"**: Tóm tắt xu hướng đặt cơm, cảnh báo món có nguy cơ hết hàng sớm và gợi ý tối ưu nguyên liệu.

---

## 4. Xử Lý Trường Hợp Biên & Độ Tin Cậy (Edge Cases & Fallbacks)

1. **Khách hàng chưa đăng nhập:**
   - Chatbot vẫn hoạt động bình thường để tư vấn thực đơn hôm nay.
   - Recommendation Banner hiển thị các món Best-seller / Tiêu biểu của ngày hôm nay.
2. **Thực đơn ngày chưa có món (Empty Menu):**
   - Chatbot thông báo lịch sự: *"Bếp chưa mở thực đơn cho ngày này, bạn vui lòng quay lại sau nhé!"*
   - Recommendation & Forecast trả về fallback thông báo thân thiện, không throw error.
3. **Giới hạn tốc độ gọi API / Lỗi kết nối Gemini (Rate Limit / Network Error):**
   - Retry an toàn với exponential backoff.
   - Fallback thuật toán heuristic cục bộ:
     - Gợi ý món: fallback theo tag match cơ bản.
     - Dự báo bếp: fallback theo số lượng trung bình của 3 tuần trước đó.
4. **Bảo mật dữ liệu:**
   - Không gửi thông tin nhạy cảm của người dùng (SĐT, Mật khẩu, Số tiền nợ) sang prompt của AI; chỉ gửi tên món, tag món, giá và tên hiển thị.

---

## 5. Kế Hoạch Kiểm Thử (Verification Plan)

### 5.1. Automated Test Script (`scripts/test-gemini-ai.ts`)
- [ ] Kiểm thử kết nối Gemini API với API key thật: sinh câu trả lời thành công.
- [ ] Kiểm thử Route `/api/ai/chat` với câu hỏi mẫu về món ăn: trích xuất đúng `[DISH_IDS: ...]`.
- [ ] Kiểm thử Server Action `getPersonalizedRecommendationsAction` với user có preference và user mới.
- [ ] Kiểm thử Server Action `getKitchenForecastAction` với dữ liệu bán hàng thực tế.

### 5.2. UI & Functional Verification
- [ ] Mở `/customer`, chat với AI ("Tìm món dưới 50k", "Món eat clean") -> Thẻ món hiện ra -> Bấm nút Thêm vào giỏ -> Món nhảy vào giỏ hàng thành công.
- [ ] Mở `/admin/menu-builder` -> Chọn ngày -> Bấm "AI Dự báo số lượng" -> Bảng gợi ý hiện lên -> Bấm "Áp dụng" -> Số lượng `maxQuantity` được cập nhật tự động.
- [ ] Kiểm tra Next.js Build (`npm run build`) không có lỗi TypeScript hay Linting.
