import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { generateKitchenDemandForecast } from '../src/lib/gemini';

async function testForecast() {
  console.log('📊 Testing AI Kitchen Demand Forecast Logic...');

  // Fetch sample dishes
  const dishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    take: 5
  });

  const menuDishes = dishes.map(d => ({
    id: d.id,
    name: d.name,
    price: Number(d.price)
  }));

  const targetDate = '2026-08-24'; // Monday
  const dayOfWeekName = 'Thứ Hai';

  // Sample sales history for past Mondays
  const historicalSalesByDayOfWeek = [
    { date: '2026-08-03', dishName: menuDishes[0]?.name || 'Cơm Gà', quantity: 38 },
    { date: '2026-08-10', dishName: menuDishes[0]?.name || 'Cơm Gà', quantity: 42 },
    { date: '2026-08-17', dishName: menuDishes[0]?.name || 'Cơm Gà', quantity: 45 },
    { date: '2026-08-10', dishName: menuDishes[1]?.name || 'Món Cá', quantity: 25 },
    { date: '2026-08-17', dishName: menuDishes[1]?.name || 'Món Cá', quantity: 28 }
  ];

  console.log(`Sending forecast request for target date: ${targetDate} (${dayOfWeekName})...`);
  const result = await generateKitchenDemandForecast({
    targetDate,
    dayOfWeekName,
    historicalSalesByDayOfWeek,
    menuDishes
  });

  console.log('✅ AI Forecast Result:');
  console.log('Target Date:', result.targetDate);
  console.log('Insights:', result.kitchenInsights);
  console.log('Estimated Revenue:', result.estimatedRevenue.toLocaleString(), 'VNĐ');
  console.log('Items Forecast:');
  for (const it of result.items) {
    console.log(`- ${it.dishName}: Đề xuất ${it.suggestedQuantity} suất (${it.minQuantity} - ${it.maxQuantity}). Lý do: ${it.rationale}`);
  }
}

testForecast()
  .then(() => {
    console.log('🎉 AI Kitchen Forecast Test Passed!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Error during forecast test:', err);
    process.exit(1);
  });
