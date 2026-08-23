# Gemini AI Features (Chatbot, Recommendation, Kitchen Forecast) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Triển khai toàn diện 3 phân hệ AI ứng dụng Google Gemini (gemini-2.5-flash / gemini-1.5-flash) cho Tiệm Ăn Smart: Trợ lý Chatbot ẩm thực tương tác trực tiếp với giỏ hàng, Gợi ý món cá nhân hóa theo khẩu vị, và Dự báo nhu cầu bếp cùng phân tích xu hướng cho Admin.

**Architecture:** Sử dụng SDK Google Generative AI chạy hoàn toàn ở Server (Server Actions & Route Handlers với Next.js 16 App Router). Chatbot hỗ trợ Server-Sent Events (SSE) streaming kèm trích xuất danh sách món ăn từ PostgreSQL Prisma; Gợi ý cá nhân hóa và Dự báo bếp sử dụng Structured Output JSON kết hợp dữ liệu lịch sử bán hàng và sở thích người dùng.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, Prisma ORM, Supabase PostgreSQL, `@google/genai` (hoặc `@google/generative-ai`).

## Global Constraints

- Mọi lời gọi Gemini API thực hiện hoàn toàn ở Server (`src/lib/gemini.ts`, `src/app/api/ai/chat/route.ts`, `src/app/actions/ai.ts`), không để lộ API Key về Client.
- API Key sử dụng: `GEMINI_API_KEY` được lưu trong file `.env`.
- Toàn bộ component UI tuân thủ Design System (Tailwind CSS, Glassmorphism, Theme Cam/Nâu ấm F&B hiện đại của Tiệm Ăn Smart).
- Xử lý mượt mà các trường hợp biên: menu trống, lỗi mạng, người dùng chưa có đơn nào trong lịch sử.

---

### Task 1: Thiết lập SDK Google Generative AI & Core Library (`src/lib/gemini.ts`)

**Files:**
- Modify: `.env`
- Modify: `package.json`
- Create: `src/lib/gemini.ts`
- Test: `scripts/test-gemini-core.ts`

**Interfaces:**
- Produces: `src/lib/gemini.ts` xuất các hàm:
  - `getGeminiClient()`: GoogleGenerativeAI client instance.
  - `generateChatResponseStream({ history, newMessage, menuContext, userFullName })`: Stream response text kèm tag dish IDs.
  - `generatePersonalizedRecommendations({ userFullName, favoriteTags, dislikedTags, pastOrderHistory, todayMenu })`: Promise<RecommendationResult[]>.
  - `generateKitchenDemandForecast({ targetDate, dayOfWeekName, historicalSalesByDayOfWeek, menuDishes })`: Promise<KitchenForecastResult>.

- [ ] **Step 1: Cập nhật biến môi trường và cài đặt SDK Google Gen AI**

Thêm `GEMINI_API_KEY="your-gemini-api-key-here"` vào `.env`.
Cài đặt thư viện `@google/generative-ai`:
```bash
npm install @google/generative-ai
```

- [ ] **Step 2: Viết test script kiểm tra kết nối Gemini API**

Tạo `scripts/test-gemini-core.ts`:
```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
dotenv.config();

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const result = await model.generateContent('Hãy giới thiệu ngắn gọn về Tiệm Ăn Smart trong 1 câu.');
  console.log('Gemini Response:', result.response.text());
}

testGemini().catch(console.error);
```

- [ ] **Step 3: Chạy test script để xác minh API Key hoạt động**

Chạy: `npx tsx scripts/test-gemini-core.ts`  
Kỳ vọng: In ra câu chào của Gemini thành công không có lỗi 401/403.

- [ ] **Step 4: Hiện thực `src/lib/gemini.ts`**

Viết file `src/lib/gemini.ts` hoàn chỉnh với đầy đủ types và 3 hàm xử lý cốt lõi:
- Xử lý Prompt chuyên nghiệp cho trợ lý ẩm thực.
- Xử lý Structured JSON schema an toàn (clean markdown codeblock json trước khi `JSON.parse`).
- Retry / Fallback cơ chế an toàn khi gặp lỗi.

- [ ] **Step 5: Kiểm tra type check và build**

Chạy: `npx tsc --noEmit`  
Kỳ vọng: Không có lỗi TypeScript.

---

### Task 2: Backend AI Food Concierge Chatbot (`/api/ai/chat`) & Test API

**Files:**
- Create: `src/app/api/ai/chat/route.ts`
- Test: `scripts/test-ai-chat-route.ts`

**Interfaces:**
- Consumes: `src/lib/gemini.ts` -> `generateChatResponseStream`, `src/lib/prisma.ts`
- Produces: `POST /api/ai/chat` nhận `{ messages: [], date?: string }`, trả về SSE Text Stream hoặc JSON stream với format `data: {"text": "...", "dishIds": ["id1", "id2"]}`.

- [ ] **Step 1: Viết test script cho Chat API Route**

Tạo `scripts/test-ai-chat-route.ts` để kiểm tra logic truy vấn menu ngày từ Prisma và truyền vào Gemini context.

- [ ] **Step 2: Hiện thực Route Handler `src/app/api/ai/chat/route.ts`**

Logic Route:
1. Nhận `messages` và `date` (mặc định ngày hôm nay GMT+7 `YYYY-MM-DD`).
2. Lấy danh sách `DailyMenuItem` kèm `Dish` và `Category` từ Prisma cho ngày đó.
3. Chuyển đổi dữ liệu sang `ChatDishContext[]`.
4. Gọi Gemini sinh stream trả lời.
5. Trả về `Response` dạng ReadableStream chuẩn Web APIs.

- [ ] **Step 3: Chạy test script kiểm thử luồng chat**

Chạy: `npx tsx scripts/test-ai-chat-route.ts`  
Kỳ vọng: Nhận được text stream tư vấn món ăn chính xác dựa trên menu thực tế trong DB.

---

### Task 3: UI Component Chatbot Khách Hàng (`FloatingChatbot.tsx`) & Tích hợp Giỏ hàng

**Files:**
- Create: `src/components/customer/FloatingChatbot.tsx`
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `POST /api/ai/chat`, props `onAddToCart(dishId: string, dishName: string, price: number)`
- Produces: Floating Action Button + Chat Window hoàn chỉnh với UI tương tác món ăn.

- [ ] **Step 1: Tạo Component `src/components/customer/FloatingChatbot.tsx`**

Tính năng:
1. Floating Action Button ở góc dưới phải với icon 🤖 / 💬 và hiệu ứng pulse nhẹ.
2. Cửa sổ chat mở rộng Glassmorphism:
   - Header có avatar AI, trạng thái "Sẵn sàng hỗ trợ", nút thu nhỏ.
   - Danh sách tin nhắn dạng bong bóng chat.
   - Parser nhận diện cú pháp `[DISH_IDS: ...]` để hiển thị **Interactive Dish Cards**:
     - Hiển thị tên món, ảnh, giá, calo/protein.
     - Nút **"Thêm vào giỏ" (+)** gắn trực tiếp callback `onAddToCart`.
   - Quick Suggestion Pills bên dưới: *"Món ít dầu mỡ"*, *"Món giàu protein"*, *"Suất ăn dưới 45k"*, *"Hôm nay có gì ngon?"*.
   - Input bar có nút Send và trạng thái gõ (typing indicator).

- [ ] **Step 2: Tích hợp `FloatingChatbot` vào `src/app/(customer)/customer/page.tsx`**

Nhúng `<FloatingChatbot onAddToCart={...} currentDishes={...} />` vào layout trang `/customer`.
Khi người dùng bấm thêm món từ thẻ trong chat, món lập tức xuất hiện trong giỏ hàng bên cạnh của trang đặt cơm.

- [ ] **Step 3: Xác minh giao diện và tương tác**

Kiểm tra rendering, tương tác đóng mở chat, gửi tin nhắn và thêm món vào giỏ hàng.

---

### Task 4: Phân Hệ AI Personalized Recommendation (Khách Hàng)

**Files:**
- Create/Modify: `src/app/actions/ai.ts`
- Create: `src/components/customer/AIRecommendationBanner.tsx`
- Modify: `src/app/(customer)/customer/page.tsx`
- Test: `scripts/test-ai-recommendation.ts`

**Interfaces:**
- Consumes: `src/lib/gemini.ts` -> `generatePersonalizedRecommendations`, `src/lib/prisma.ts`
- Produces: Server Action `getPersonalizedRecommendationsAction(date?: string)` và Component `AIRecommendationBanner`.

- [ ] **Step 1: Viết test script cho Personalized Recommendation Action**

Tạo `scripts/test-ai-recommendation.ts` kiểm thử gợi ý cho cả User có lịch sử + User mới.

- [ ] **Step 2: Hiện thực Server Action `getPersonalizedRecommendationsAction` trong `src/app/actions/ai.ts`**

Logic:
1. Lấy `userId` từ Supabase SSR Auth (nếu có).
2. Lấy `UserPreference` + 10 đơn hàng gần nhất của User.
3. Lấy `DailyMenuItem` của ngày được chọn.
4. Gọi Gemini phân tích và tính toán `matchScore` (0-100) + `reason`.
5. Trả về mảng các món được xếp hạng cao nhất.

- [ ] **Step 3: Tạo Component `src/components/customer/AIRecommendationBanner.tsx`**

Hiển thị banner bento sang trọng:
- Tiêu đề: "✨ Gợi ý riêng cho bạn hôm nay (AI Powered)".
- Thẻ 2-3 món gợi ý có huy hiệu "96% Phù hợp", lý do gợi ý ("💡 Hợp khẩu vị ít calo của bạn"), giá tiền và nút "Thêm vào giỏ".

- [ ] **Step 4: Tích hợp Banner vào đầu thực đơn trang `src/app/(customer)/customer/page.tsx`**

Đặt ngay dưới thanh chọn ngày, tự động reload gợi ý khi đổi ngày.

- [ ] **Step 5: Chạy test script và kiểm tra TypeScript**

Chạy: `npx tsx scripts/test-ai-recommendation.ts`  
Kỳ vọng: Trả về danh sách gợi ý hợp lệ với `matchScore` và lý do rõ ràng.

---

### Task 5: Phân Hệ AI Kitchen Demand Forecast & Admin Insights

**Files:**
- Modify: `src/app/actions/ai.ts`
- Create: `src/components/admin/KitchenForecastModal.tsx`
- Create: `src/components/admin/SmartKitchenInsightsWidget.tsx`
- Modify: `src/app/(admin)/admin/menu-builder/page.tsx`
- Modify: `src/app/(admin)/admin/page.tsx`
- Test: `scripts/test-ai-forecast.ts`

**Interfaces:**
- Consumes: `src/lib/gemini.ts` -> `generateKitchenDemandForecast`, `src/lib/prisma.ts`
- Produces: Server Action `getKitchenForecastAction(targetDate: string, dishIds: string[])`, `KitchenForecastModal`, `SmartKitchenInsightsWidget`.

- [ ] **Step 1: Viết test script cho Kitchen Forecast Action**

Tạo `scripts/test-ai-forecast.ts` kiểm thử truy vấn lịch sử 30 ngày và gọi Gemini dự báo số lượng theo thứ trong tuần.

- [ ] **Step 2: Hiện thực Server Action `getKitchenForecastAction` trong `src/app/actions/ai.ts`**

Logic:
1. Xác thực quyền `ADMIN` hoặc `STAFF`.
2. Lấy dữ liệu bán hàng của các ngày thứ tương ứng trong 30 ngày qua (`Order` & `OrderItem`).
3. Tổng hợp số suất bán trung bình của từng món.
4. Gửi Gemini Flash tính `suggestedQuantity`, `rationale`, `kitchenInsights`, `estimatedRevenue`.

- [ ] **Step 3: Tạo Component `src/components/admin/KitchenForecastModal.tsx`**

Modal hiển thị bảng dự báo:
- Tên món, Số lượng bán TB các tuần trước, Số lượng AI đề xuất, Lý do phân tích.
- Nhận định tổng quan của AI về ngày được chọn.
- Nút **"✅ Áp dụng tất cả vào thực đơn"**: Điền tự động `suggestedQuantity` vào ô `maxQuantity` của các món trong Menu Builder.

- [ ] **Step 4: Tích hợp nút "✨ AI Dự báo số lượng" vào `src/app/(admin)/admin/menu-builder/page.tsx`**

Đặt cạnh nút Lưu thực đơn ngày, bấm vào sẽ mở `KitchenForecastModal`.

- [ ] **Step 5: Tạo Component `SmartKitchenInsightsWidget.tsx` và gắn vào `src/app/(admin)/admin/page.tsx`**

Thẻ bento trên Admin Dashboard hiển thị nhận định thông minh từ AI về nhu cầu thị trường và tối ưu nguyên liệu.

---

### Task 6: Kiểm Thử Toàn Diện, Tối Ưu & Nghiệm Thu

**Files:**
- Create: `scripts/test-all-ai-features.ts`

- [ ] **Step 1: Chạy kịch bản kiểm thử tự động toàn diện `scripts/test-all-ai-features.ts`**

Kiểm tra lần lượt cả 3 module:
1. Core Gemini connection.
2. Chat API context RAG.
3. Personalized recommendation.
4. Kitchen demand forecast.

- [ ] **Step 2: Chạy kiểm tra TypeScript và Linting**

Chạy: `npm run build`  
Kỳ vọng: Build Next.js thành công 100%, không có lỗi type hoặc hydration.

- [ ] **Step 3: Kiểm thử thủ công luồng trải nghiệm người dùng trên trình duyệt**

1. Khách hàng: Mở trang `/customer`, tương tác với AI Chatbot, bấm thêm món vào giỏ hàng.
2. Khách hàng: Xem Banner gợi ý món cá nhân hóa.
3. Admin: Mở `/admin/menu-builder`, bấm "AI Dự báo số lượng", áp dụng vào thực đơn.
4. Admin: Mở `/admin`, xem widget "AI Smart Kitchen Insights".
