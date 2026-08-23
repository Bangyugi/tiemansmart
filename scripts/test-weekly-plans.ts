import 'dotenv/config';
import { getWeeklyMenuPlansAction } from '../src/app/actions/menu';

async function runWeeklyPlansTests() {
  console.log('🧪 Running Weekly Menu Plans Actions Tests...\n');

  console.log('1. Testing getWeeklyMenuPlansAction()...');
  const plans = await getWeeklyMenuPlansAction();

  if (!Array.isArray(plans)) {
    throw new Error('Test 1 Failed: Expected getWeeklyMenuPlansAction to return an array');
  }

  if (plans.length !== 7) {
    throw new Error(`Test 1 Failed: Expected 7 days in weekly plans, got ${plans.length}`);
  }

  console.log(`   ✅ Successfully retrieved ${plans.length} days of weekly plans.`);

  // Verify structure of first item
  const firstDay = plans[0];
  console.log('2. Verifying plan structure for first day:');
  console.log(`   - Date: ${firstDay.date} (${firstDay.dayLabel} - ${firstDay.dateLabel})`);
  console.log(`   - Is Today: ${firstDay.isToday}`);
  console.log(`   - Dishes count: ${firstDay.items.length}`);
  console.log(`   - User Order: ${firstDay.userOrder ? firstDay.userOrder.dishName : 'None'}`);

  if (!firstDay.date || !firstDay.dayLabel || !firstDay.dateLabel || !Array.isArray(firstDay.items)) {
    throw new Error('Test 2 Failed: Day plan object missing required properties');
  }

  console.log('\n🎉 ALL WEEKLY PLANS UNIT TESTS PASSED!');
}

runWeeklyPlansTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
