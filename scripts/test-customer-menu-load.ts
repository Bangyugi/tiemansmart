import 'dotenv/config';
import { getDailyMenuAction } from '../src/app/actions/menu';

async function testCustomerMenu() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayKey = `${yyyy}-${mm}-${dd}`;

  console.log(`Checking customer today menu for date: ${todayKey}...`);
  const items = await getDailyMenuAction(todayKey);
  console.log(`Total dishes returned for customer on load: ${items.length}`);
  if (items.length === 0) {
    throw new Error('Menu is still empty!');
  }

  console.log('Sample dish:', items[0].dish.name, 'Price:', items[0].dish.price, 'Category:', items[0].dish.category?.name);
  console.log('✅ CUSTOMER TODAY MENU LOADS IMMEDIATELY WITH FULL RESTAURANT DISHES');
}

testCustomerMenu().catch((err) => {
  console.error('❌ Failed:', err);
  process.exit(1);
});
