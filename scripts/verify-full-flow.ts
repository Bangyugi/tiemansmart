import 'dotenv/config';
import {
  getCategoriesAction,
  getDishesAction,
  createDishAction,
  updateDishAction,
  deleteDishAction,
} from '../src/app/actions/dishes';
import {
  getDailyMenuAction,
  publishDailyMenuAction,
} from '../src/app/actions/menu';

async function verifyFullFlow() {
  console.log('🚀 Starting End-to-End Dish & Menu Verification...');

  // 1. Categories
  const categories = await getCategoriesAction();
  console.log('1. Categories found:', categories.length);
  if (categories.length === 0) throw new Error('No categories found in database');

  // 2. Create Dish
  const testDishName = `__E2E_Dish_${Date.now()}__`;
  console.log(`2. Creating new test dish: "${testDishName}"...`);
  const createRes = await createDishAction({
    name: testDishName,
    categoryId: categories[0].id,
    price: 49000,
    description: 'E2E test description for Tiệm Ăn Smart workflow',
    calories: 460,
    protein: 32,
    carbs: 48,
    fat: 10,
    tags: ['bán_chạy', 'giàu_đạm'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c',
  });

  if (!createRes.success || !createRes.data) {
    throw new Error('Create dish failed: ' + createRes.error);
  }
  const dishId = createRes.data.id;
  console.log('   Created dish ID:', dishId);

  // 3. Update Dish
  console.log('3. Updating dish price and description...');
  const updateRes = await updateDishAction(dishId, {
    price: 52000,
    description: 'Updated E2E description',
  });
  if (!updateRes.success || !updateRes.data || updateRes.data.price !== 52000) {
    throw new Error('Update dish failed: ' + updateRes.error);
  }
  console.log('   Updated dish successfully');

  // 4. Publish to Daily Menu
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayKey = `${yyyy}-${mm}-${dd}`;

  console.log(`4. Publishing dish to today's menu (${todayKey})...`);
  const currentDailyItems = await getDailyMenuAction(todayKey);
  const currentDishIds = currentDailyItems.map((item) => item.dishId);
  const newDishIds = Array.from(new Set([...currentDishIds, dishId]));

  const publishRes = await publishDailyMenuAction(todayKey, newDishIds);
  if (!publishRes.success) {
    throw new Error('Publish daily menu failed: ' + publishRes.error);
  }
  console.log('   Published daily menu successfully:', publishRes.message);

  // 5. Verify in Customer View Daily Menu
  console.log('5. Verifying dish in customer daily menu...');
  const updatedDailyMenu = await getDailyMenuAction(todayKey);
  const foundInDaily = updatedDailyMenu.some((item) => item.dishId === dishId);
  if (!foundInDaily) {
    throw new Error('Newly created dish not found in customer daily menu!');
  }
  console.log('   Found dish in customer daily menu verified!');

  // 6. Delete Test Dish
  console.log('6. Cleaning up test dish...');
  const deleteRes = await deleteDishAction(dishId);
  if (!deleteRes.success) {
    throw new Error('Delete test dish failed: ' + deleteRes.error);
  }
  console.log('   Test dish deleted successfully');

  // 7. Verify removal from Daily Menu
  const finalDailyMenu = await getDailyMenuAction(todayKey);
  const stillInDaily = finalDailyMenu.some((item) => item.dishId === dishId);
  if (stillInDaily) {
    throw new Error('Deleted dish is still present in daily menu!');
  }
  console.log('   Confirmed dish removed from daily menu.');

  console.log('\n🎉 ======================================================');
  console.log('🎉 ALL END-TO-END FLOW VERIFICATION TESTS PASSED (100%)!');
  console.log('🎉 ======================================================\n');
}

verifyFullFlow().catch((err) => {
  console.error('❌ E2E Verification failed:', err);
  process.exit(1);
});
