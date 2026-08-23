import 'dotenv/config';
import { getCategoriesAction, getDishesAction, createDishAction, updateDishAction, deleteDishAction } from '../src/app/actions/dishes';

async function test() {
  console.log('Testing Dish Actions...');
  const categories = await getCategoriesAction();
  console.log('Categories count:', categories.length);
  if (categories.length === 0) throw new Error('No categories found');

  const initialDishes = await getDishesAction();
  console.log('Initial dishes count:', initialDishes.length);

  // Test creating a new dish
  const newDishRes = await createDishAction({
    name: '__Test Auto Dish__',
    categoryId: categories[0].id,
    price: 55000,
    description: 'Test description for automated dish action testing',
    calories: 450,
    protein: 30,
    carbs: 45,
    fat: 12,
    tags: ['test', 'giàu_đạm'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
  });

  if (!newDishRes.success || !newDishRes.data) {
    throw new Error('Failed to create dish: ' + (newDishRes.error || 'Unknown error'));
  }
  console.log('Created test dish ID:', newDishRes.data.id);

  // Test updating dish
  const updateRes = await updateDishAction(newDishRes.data.id, {
    name: '__Test Auto Dish Updated__',
    price: 60000,
  });
  if (!updateRes.success) {
    throw new Error('Failed to update dish: ' + updateRes.error);
  }
  console.log('Successfully updated test dish');

  // Test deleting dish
  const deleteRes = await deleteDishAction(newDishRes.data.id);
  if (!deleteRes.success) {
    throw new Error('Failed to delete dish: ' + deleteRes.error);
  }
  console.log('Successfully deleted test dish');
  console.log('✅ ALL DISH SERVER ACTIONS PASSED VERIFICATION');
}

test().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
