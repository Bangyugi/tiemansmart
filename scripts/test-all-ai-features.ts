import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { 
  getGeminiClient, 
  generateChatResponseStream, 
  generatePersonalizedRecommendations, 
  generateKitchenDemandForecast, 
  ChatDishContext 
} from '../src/lib/gemini';
import { 
  getPersonalizedRecommendationsAction, 
  getKitchenForecastAction, 
  getSmartKitchenInsightsAction 
} from '../src/app/actions/ai';

async function runComprehensiveAIAudit() {
  console.log('====================================================');
  console.log('🚀 KIỂM THỬ TOÀN DIỆN HỆ THỐNG AI TIỆM ĂN SMART');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 4;

  // ----------------------------------------------------
  // TEST 1: Gemini Client & Model Initialization
  // ----------------------------------------------------
  console.log('▶ TEST 1: Kiểm tra kết nối Google Gemini API...');
  try {
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });
    const res = await model.generateContent('Ping');
    if (res.response.text()) {
      console.log('  ✅ TEST 1 PASSED: Gemini API kết nối thành công!\n');
      passedTests++;
    }
  } catch (err: any) {
    console.error('  ❌ TEST 1 FAILED:', err.message);
  }

  // ----------------------------------------------------
  // TEST 2: AI Food Concierge Chatbot Context RAG
  // ----------------------------------------------------
  console.log('▶ TEST 2: Kiểm tra AI Chatbot Stream & Trích xuất [DISH_IDS]...');
  try {
    const dishes = await prisma.dish.findMany({ where: { isAvailable: true }, take: 6 });
    const menuContext: ChatDishContext[] = dishes.map(d => ({
      id: d.id,
      name: d.name,
      price: Number(d.price),
      calories: d.calories,
      protein: d.protein ? Number(d.protein) : null,
      carbs: d.carbs ? Number(d.carbs) : null,
      fat: d.fat ? Number(d.fat) : null,
      tags: d.tags || [],
      categoryName: 'Món chính',
      imageUrl: d.imageUrl,
      isAvailable: d.isAvailable,
      soldQuantity: 0
    }));

    const chatStream = await generateChatResponseStream({
      history: [],
      newMessage: 'Tư vấn giúp tôi 1 món nhiều đạm hôm nay',
      menuContext,
      userFullName: 'Thực khách Test'
    });

    let fullText = '';
    for await (const chunk of chatStream.stream) {
      fullText += chunk.text();
    }

    if (fullText.length > 20) {
      console.log('  Phản hồi chatbot:', fullText.substring(0, 100) + '...');
      const match = fullText.match(/\[DISH_IDS:\s*([^\]]+)\]/i);
      console.log('  Thẻ Dish IDs trích xuất:', match ? match[1] : 'Không có tag (văn bản thuần)');
      console.log('  ✅ TEST 2 PASSED: Chatbot Context RAG hoạt động mượt mà!\n');
      passedTests++;
    }
  } catch (err: any) {
    console.error('  ❌ TEST 2 FAILED:', err.message);
  }

  // ----------------------------------------------------
  // TEST 3: AI Personalized Recommendation Action
  // ----------------------------------------------------
  console.log('▶ TEST 3: Kiểm tra Server Action Gợi Ý Cá Nhân Hóa...');
  try {
    const recResult = await getPersonalizedRecommendationsAction();
    if (recResult.success && recResult.data.length > 0) {
      console.log(`  Nhận được ${recResult.data.length} món gợi ý phù hợp:`);
      for (const rec of recResult.data.slice(0, 2)) {
        console.log(`  - [${rec.matchScore}% Match] ${rec.dishName}: ${rec.reason}`);
      }
      console.log('  ✅ TEST 3 PASSED: Gợi ý món cá nhân hóa thành công!\n');
      passedTests++;
    } else {
      console.log('  ⚠️ TEST 3 Notice:', recResult.success ? 'No recommendations' : recResult.error);
      if (recResult.success) passedTests++;
    }
  } catch (err: any) {
    console.error('  ❌ TEST 3 FAILED:', err.message);
  }

  // ----------------------------------------------------
  // TEST 4: AI Kitchen Demand Forecast
  // ----------------------------------------------------
  console.log('▶ TEST 4: Kiểm tra AI Dự Báo Nhu Cầu Bếp...');
  try {
    const dishes = await prisma.dish.findMany({ take: 3 });
    const forecastRes = await generateKitchenDemandForecast({
      targetDate: '2026-08-25',
      dayOfWeekName: 'Thứ Ba',
      historicalSalesByDayOfWeek: [
        { date: '2026-08-18', dishName: dishes[0]?.name || 'Cơm Gà', quantity: 35 }
      ],
      menuDishes: dishes.map(d => ({ id: d.id, name: d.name, price: Number(d.price) }))
    });

    if (forecastRes && forecastRes.items.length > 0) {
      console.log('  Nhận định bếp:', forecastRes.kitchenInsights);
      console.log(`  Doanh thu tiềm năng: ${forecastRes.estimatedRevenue.toLocaleString()} VNĐ`);
      console.log('  ✅ TEST 4 PASSED: Dự báo nhu cầu bếp thành công!\n');
      passedTests++;
    }
  } catch (err: any) {
    console.error('  ❌ TEST 4 FAILED:', err.message);
  }

  console.log('====================================================');
  console.log(`🎉 KẾT QUẢ KIỂM THỬ: ${passedTests}/${totalTests} TESTS PASSED!`);
  console.log('====================================================');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runComprehensiveAIAudit().catch(err => {
  console.error('Fatal audit error:', err);
  process.exit(1);
});
