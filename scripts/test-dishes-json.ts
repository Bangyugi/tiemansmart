import fs from 'fs';
import path from 'path';

const filePath = path.join(process.cwd(), 'data', 'crawled-comvanphong-dishes.json');

if (!fs.existsSync(filePath)) {
  console.error('FAIL: Dataset file does not exist');
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
if (!Array.isArray(data) || data.length < 20) {
  console.error(`FAIL: Expected at least 20 dishes, got ${data?.length}`);
  process.exit(1);
}

for (const dish of data) {
  if (!dish.name || !dish.price || !dish.categorySlug || !dish.calories || !dish.tags || !Array.isArray(dish.tags)) {
    console.error(`FAIL: Invalid dish item:`, dish);
    process.exit(1);
  }
}

console.log(`PASS: Validated ${data.length} dishes successfully.`);
