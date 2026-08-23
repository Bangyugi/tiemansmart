import 'dotenv/config';
import { getDailyMenuAction, publishDailyMenuAction } from '../src/app/actions/menu';
import { getDishesAction } from '../src/app/actions/dishes';

async function test() {
  console.log('Testing Daily Menu Actions...');
  const dishes = await getDishesAction();
  if (dishes.length === 0) throw new Error('No dishes found in database');

  const testDate = '2026-08-15';
  console.log(`Setting up test daily menu for ${testDate}...`);

  const selectDishIds = dishes.slice(0, 3).map((d) => d.id);
  const publishRes = await publishDailyMenuAction(testDate, selectDishIds);
  if (!publishRes.success) {
    throw new Error('Failed to publish daily menu: ' + publishRes.error);
  }
  console.log('Successfully published daily menu:', publishRes.message);

  const menu = await getDailyMenuAction(testDate);
  console.log(`Retrieved ${menu.length} daily menu items for ${testDate}`);
  if (menu.length !== selectDishIds.length) {
    throw new Error(`Expected ${selectDishIds.length} items but got ${menu.length}`);
  }

  console.log('✅ ALL DAILY MENU SERVER ACTIONS PASSED VERIFICATION');
}

test().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
