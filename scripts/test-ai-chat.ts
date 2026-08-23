import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { generateChatResponseStream, ChatDishContext } from '../src/lib/gemini';

async function testAIChatbot() {
  console.log('🤖 Testing AI Food Concierge Chatbot Logic...');

  // 1. Fetch some dishes for context
  const dishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    include: { category: true },
    take: 10
  });

  console.log(`Found ${dishes.length} dishes in database.`);

  const menuContext: ChatDishContext[] = dishes.map(d => ({
    id: d.id,
    name: d.name,
    price: Number(d.price),
    calories: d.calories,
    protein: d.protein ? Number(d.protein) : null,
    carbs: d.carbs ? Number(d.carbs) : null,
    fat: d.fat ? Number(d.fat) : null,
    tags: d.tags || [],
    categoryName: d.category?.name || 'Món chính',
    imageUrl: d.imageUrl,
    isAvailable: d.isAvailable,
    soldQuantity: 0
  }));

  // 2. Test user asking for a healthy / low calorie dish
  const userPrompt = 'Chào bot! Hôm nay tôi muốn ăn món nào thanh đạm, ít dầu mỡ hoặc eat clean, bạn gợi ý giúp tôi nhé?';
  console.log('\nUser asks:', userPrompt);

  const streamResult = await generateChatResponseStream({
    history: [],
    newMessage: userPrompt,
    menuContext,
    userFullName: 'Nguyễn Văn Test'
  });

  let fullResponse = '';
  process.stdout.write('AI Streaming: \n');
  for await (const chunk of streamResult.stream) {
    const text = chunk.text();
    fullResponse += text;
    process.stdout.write(text);
  }
  console.log('\n\n--- Done Streaming ---');

  // Verify DISH_IDS tag
  const dishIdMatch = fullResponse.match(/\[DISH_IDS:\s*([^\]]+)\]/i);
  if (dishIdMatch) {
    const extractedIds = dishIdMatch[1].split(',').map(s => s.trim());
    console.log('✅ Successfully extracted suggested Dish IDs:', extractedIds);
  } else {
    console.log('ℹ️ No [DISH_IDS] tag in response (or general chat response).');
  }
}

testAIChatbot()
  .then(() => {
    console.log('🎉 AI Chatbot Test Passed!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ AI Chatbot Test Failed:', err);
    process.exit(1);
  });
