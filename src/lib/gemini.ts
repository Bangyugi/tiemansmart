import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || '';

let genAIInstance: GoogleGenerativeAI | null = null;

export function getGeminiClient(): GoogleGenerativeAI {
  if (!genAIInstance) {
    if (!apiKey) {
      console.warn('⚠️ GEMINI_API_KEY is not configured in environment variables.');
    }
    genAIInstance = new GoogleGenerativeAI(apiKey);
  }
  return genAIInstance;
}

export const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

// ==========================================
// Types & DTOs
// ==========================================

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

// Clean markdown json format (e.g. ```json ... ```)
function cleanJsonOutput(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

// ==========================================
// 1. Chatbot Context RAG & Generation
// ==========================================

export async function generateChatResponseStream(params: {
  history: { role: 'user' | 'model'; content: string }[];
  newMessage: string;
  menuContext: ChatDishContext[];
  userFullName?: string;
}) {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: DEFAULT_GEMINI_MODEL });

  const availableDishesSummary = params.menuContext
    .map((d, index) => {
      const remaining = d.maxQuantity !== null && d.maxQuantity !== undefined 
        ? Math.max(0, d.maxQuantity - d.soldQuantity) 
        : 'Không giới hạn';
      const nutrition = [
        d.calories ? `${d.calories} kcal` : null,
        d.protein ? `${d.protein}g đạm` : null,
        d.tags.length > 0 ? `Tags: [${d.tags.join(', ')}]` : null,
      ].filter(Boolean).join(' | ');

      return `${index + 1}. [ID: ${d.id}] "${d.name}" - ${d.price.toLocaleString('vi-VN')} VNĐ (Danh mục: ${d.categoryName}) | Còn lại: ${remaining} | ${nutrition}`;
    })
    .join('\n');

  const systemInstruction = `Bạn là Trợ lý Ẩm Thực Thông Minh AI của "Tiệm Ăn Smart" - chuyên phục vụ suất cơm trưa văn phòng chất lượng cao, dinh dưỡng và chuẩn vị.
Khách hàng đang trò chuyện với bạn${params.userFullName ? ` tên là "${params.userFullName}"` : ''}.

THỰC ĐƠN HÔM NAY ĐANG CÓ SẴN TRÊN HỆ THỐNG:
${availableDishesSummary || 'Hiện tại hôm nay chưa có món nào được mở bán.'}

NGUYÊN TẮC TƯ VẤN BẮT BUỘC:
1. Bạn chỉ tư vấn và gợi ý các món ăn CÓ TRONG THỰC ĐƠN HÔM NAY ở danh sách trên. Tuyệt đối không bịa ra món không có trong danh sách.
2. Giọng điệu: Thân thiện, chu đáo, nhiệt tình, lịch sự và súc tích (phong cách chuyên gia dinh dưỡng & ẩm thực văn phòng).
3. Nếu khách hỏi món ít calo / eat clean / giảm cân: Tìm các món có tag "eat_clean", "ít_dầu_mỡ", calo thấp, nhiều rau/đạm nạc.
4. Nếu khách hỏi món theo ngân sách (vd: dưới 45k): Lọc các món có giá <= số tiền khách yêu cầu.
5. Nếu khách hỏi món chay: Tìm các món thuộc danh mục chay hoặc có tag "chay".
6. ĐẶC BIỆT - KHI GỢI Ý HOẶC NHẮC TỚI CÁC MÓN ĂN:
Ở cuối câu trả lời của bạn, hãy LUÔN LUÔN đính kèm một dòng chứa ID của các món bạn gợi ý theo đúng cú pháp sau:
[DISH_IDS: dish_id_1, dish_id_2]
(Ví dụ: Nếu gợi ý món Cơm Gà Nướng có ID 'abc-123', ở cuối phản hồi ghi: [DISH_IDS: abc-123]). Frontend sẽ tự động hiển thị thẻ món tương tác để khách hàng bấm thêm vào giỏ hàng.
Nếu không có món nào phù hợp hoặc câu hỏi chào hỏi chung, không cần ghi thẻ [DISH_IDS].
7. Nếu khách hỏi chủ đề ngoài ẩm thực/đặt cơm: Khéo léo từ chối và hướng khách quay lại việc chọn món trưa ngon miệng.`;

  const chat = model.startChat({
    history: [
      {
        role: 'user',
        parts: [{ text: `System Context: ${systemInstruction}` }]
      },
      {
        role: 'model',
        parts: [{ text: 'Tôi đã hiểu rõ vai trò Trợ lý Ẩm Thực Tiệm Ăn Smart và nắm toàn bộ thực đơn hôm nay. Tôi sẵn sàng tư vấn cho quý khách!' }]
      },
      ...params.history.map(h => ({
        role: h.role,
        parts: [{ text: h.content }]
      }))
    ]
  });

  return await chat.sendMessageStream(params.newMessage);
}

// ==========================================
// 2. AI Personalized Recommendation
// ==========================================

export async function generatePersonalizedRecommendations(params: {
  userFullName?: string;
  favoriteTags: string[];
  dislikedTags: string[];
  pastOrderHistory: { dishName: string; count: number }[];
  todayMenu: ChatDishContext[];
}): Promise<RecommendationResult[]> {
  if (!params.todayMenu || params.todayMenu.length === 0) {
    return [];
  }

  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ 
    model: DEFAULT_GEMINI_MODEL,
    generationConfig: {
      temperature: 0.2,
      responseMimeType: 'application/json'
    }
  });

  const prompt = `Bạn là hệ thống AI Gợi Ý Món Ăn Cá Nhân Hóa (Food Recommender System) của Tiệm Ăn Smart.
Nhiệm vụ của bạn là phân tích khẩu vị và lịch sử của khách hàng để xếp hạng và chọn ra TOP 2-4 món ăn phù hợp nhất từ THỰC ĐƠN HÔM NAY.

THÔNG TIN KHÁCH HÀNG:
- Tên: ${params.userFullName || 'Khách hàng thân thiết'}
- Thẻ món yêu thích (Favorite Tags): ${JSON.stringify(params.favoriteTags)}
- Thẻ món không thích/dị ứng (Disliked Tags): ${JSON.stringify(params.dislikedTags)}
- Lịch sử đặt món gần đây: ${JSON.stringify(params.pastOrderHistory)}

THỰC ĐƠN HÔM NAY:
${JSON.stringify(
  params.todayMenu.map(d => ({
    dishId: d.id,
    dishName: d.name,
    price: d.price,
    calories: d.calories,
    protein: d.protein,
    tags: d.tags,
    category: d.categoryName
  }))
)}

QUY TẮC ĐÁNH GIÁ:
1. Tuyệt đối KHÔNG gợi ý món có chứa tag trong "Disliked Tags" (nếu có).
2. Ưu tiên cao (matchScore 85 - 99) cho các món có tag trùng với "Favorite Tags" hoặc tương tự các món khách thường xuyên đặt.
3. Nếu khách hàng mới (chưa có tags và lịch sử): Chọn các món đặc sắc, cân bằng dinh dưỡng, phổ biến nhất với matchScore 90 - 95.
4. "reason" (lý do gợi ý): Viết ngắn gọn 1 câu hấp dẫn (dưới 15 từ), nêu bật điểm hợp khẩu vị (Ví dụ: "Món gà ít dầu mỡ, chuẩn vị yêu thích của bạn", "Đậm đà, nhiều đạm nạp năng lượng buổi chiều").

YÊU CẦU ĐỊNH DẠNG JSON ĐẦU RA:
Trả về mảng JSON đúng theo cấu trúc sau (và không kèm bất kỳ giải thích nào khác):
[
  {
    "dishId": "id-của-món-trong-thực-đơn",
    "matchScore": 95,
    "reason": "Lý do ngắn gọn thuyết phục"
  }
]`;

  try {
    const result = await model.generateContent(prompt);
    const text = cleanJsonOutput(result.response.text());
    const parsed = JSON.parse(text) as RecommendationResult[];
    
    // Filter to valid dish IDs in today's menu
    const validIds = new Set(params.todayMenu.map(d => d.id));
    return parsed.filter(item => validIds.has(item.dishId));
  } catch (error) {
    console.error('Error generating AI recommendations:', error);
    // Fallback heuristic: Return first 2-3 dishes
    return params.todayMenu.slice(0, 3).map((d, i) => ({
      dishId: d.id,
      matchScore: 90 - i * 5,
      reason: 'Món ăn đặc sắc hôm nay được nhiều thực khách yêu thích'
    }));
  }
}

// ==========================================
// 3. AI Kitchen Demand Forecast & Admin Insights
// ==========================================

export async function generateKitchenDemandForecast(params: {
  targetDate: string;
  dayOfWeekName: string;
  historicalSalesByDayOfWeek: {
    date: string;
    dishName: string;
    quantity: number;
  }[];
  menuDishes: { id: string; name: string; price: number }[];
}): Promise<KitchenForecastResult> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({
    model: DEFAULT_GEMINI_MODEL,
    generationConfig: {
      temperature: 0.3,
      responseMimeType: 'application/json'
    }
  });

  const prompt = `Bạn là Chuyên gia AI Dự Báo Nhu Cầu & Tối Ưu Bếp (Kitchen Demand & Inventory AI) của Tiệm Ăn Smart.
Admin đang chuẩn bị thực đơn cho ngày: ${params.targetDate} (${params.dayOfWeekName}).

DỮ LIỆU LỊCH SỬ BÁN HÀNG CỦA CÁC NGÀY (${params.dayOfWeekName}) TRONG 30 NGÀY QUA:
${JSON.stringify(params.historicalSalesByDayOfWeek)}

DANH SÁCH MÓN ĐANG LÊN THỰC ĐƠN CHO NGÀY ${params.targetDate}:
${JSON.stringify(params.menuDishes)}

NHIỆM VỤ CỦA BẠN:
1. Phân tích số lượng bán trong quá khứ của từng món.
2. Dự báo số lượng suất ăn chuẩn bị tối ưu (suggestedQuantity) cho từng món, kèm cận dưới an toàn (minQuantity) và cận trên tối đa (maxQuantity).
3. Đưa ra "rationale" (lý do dự báo) ngắn gọn cho từng món.
4. Đưa ra "kitchenInsights" (Nhận định bếp tổng quan): Phân tích xu hướng ngày ${params.dayOfWeekName}, cảnh báo nguyên liệu, thời điểm cao điểm (khoảng 2-3 câu).
5. Tính ước lượng tổng doanh thu dự kiến (estimatedRevenue = tổng của suggestedQuantity * price).

YÊU CẦU ĐỊNH DẠNG JSON ĐẦU RA:
Trả về JSON đúng cấu trúc:
{
  "targetDate": "${params.targetDate}",
  "items": [
    {
      "dishId": "id-mon",
      "dishName": "ten-mon",
      "suggestedQuantity": 35,
      "minQuantity": 25,
      "maxQuantity": 45,
      "rationale": "Lịch sử bán trung bình 32 suất, xu hướng tăng 10% vào ${params.dayOfWeekName}"
    }
  ],
  "kitchenInsights": "Nhận định ngắn gọn về xu hướng tiêu thụ và chuẩn bị nguyên liệu...",
  "estimatedRevenue": 1500000
}`;

  try {
    const result = await model.generateContent(prompt);
    const text = cleanJsonOutput(result.response.text());
    const parsed = JSON.parse(text) as KitchenForecastResult;
    return parsed;
  } catch (error) {
    console.error('Error generating kitchen forecast:', error);
    // Fallback heuristic calculation
    const fallbackItems: KitchenForecastItem[] = params.menuDishes.map(d => {
      const sales = params.historicalSalesByDayOfWeek.filter(s => s.dishName.toLowerCase() === d.name.toLowerCase());
      const avg = sales.length > 0 
        ? Math.round(sales.reduce((sum, s) => sum + s.quantity, 0) / sales.length) 
        : 30;
      return {
        dishId: d.id,
        dishName: d.name,
        suggestedQuantity: avg,
        minQuantity: Math.max(10, avg - 10),
        maxQuantity: avg + 15,
        rationale: sales.length > 0 
          ? `Dựa trên số lượng bán trung bình ${avg} suất ở các tuần trước.` 
          : 'Dự báo tiêu chuẩn cho món mới trên thực đơn.'
      };
    });

    const estRev = fallbackItems.reduce((sum, it) => {
      const dish = params.menuDishes.find(d => d.id === it.dishId);
      return sum + it.suggestedQuantity * (dish?.price || 40000);
    }, 0);

    return {
      targetDate: params.targetDate,
      items: fallbackItems,
      kitchenInsights: `Dự báo dựa trên số liệu bán hàng trung bình các ngày ${params.dayOfWeekName}. Nên chủ động chuẩn bị nguyên liệu sớm trước 9:30 AM.`,
      estimatedRevenue: estRev
    };
  }
}
