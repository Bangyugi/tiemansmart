import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ DATABASE_URL is not set in environment variables!');
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function importDishes() {
  console.log('🚀 Starting import dishes from comvanphong.com.vn into Supabase PostgreSQL...\n');

  // 1. Ensure Category "Cơm Văn Phòng" exists
  const category = await prisma.category.upsert({
    where: { slug: 'com-van-phong' },
    update: { name: 'Cơm Văn Phòng', displayOrder: 1 },
    create: {
      name: 'Cơm Văn Phòng',
      slug: 'com-van-phong',
      displayOrder: 1,
    },
  });
  console.log(`📁 Category confirmed: "${category.name}" (ID: ${category.id})\n`);

  // 2. Read dataset
  const filePath = path.join(process.cwd(), 'data', 'crawled-comvanphong-dishes.json');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Data file not found at: ${filePath}`);
  }

  const rawDishes = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  console.log(`📦 Loaded ${rawDishes.length} dishes from data file.\n`);

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of rawDishes) {
    const existing = await prisma.dish.findFirst({
      where: { name: item.name },
    });

    if (existing) {
      await prisma.dish.update({
        where: { id: existing.id },
        data: {
          categoryId: category.id,
          price: item.price,
          description: item.description,
          imageUrl: item.imageUrl,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          tags: item.tags,
          isAvailable: item.isAvailable ?? true,
        },
      });
      updatedCount++;
      console.log(`  🔄 [UPDATED] ${item.name.padEnd(35)} - ${item.price.toLocaleString()}đ | ${item.calories} kcal`);
    } else {
      await prisma.dish.create({
        data: {
          name: item.name,
          categoryId: category.id,
          price: item.price,
          description: item.description,
          imageUrl: item.imageUrl,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat,
          tags: item.tags,
          isAvailable: item.isAvailable ?? true,
        },
      });
      createdCount++;
      console.log(`  ✨ [CREATED] ${item.name.padEnd(35)} - ${item.price.toLocaleString()}đ | ${item.calories} kcal`);
    }
  }

  console.log('\n======================================================');
  console.log(`🎉 Import Summary:`);
  console.log(`   - Newly Created: ${createdCount}`);
  console.log(`   - Updated:       ${updatedCount}`);
  console.log(`   - Total Dishes:  ${rawDishes.length}`);
  console.log('======================================================\n');
}

importDishes()
  .catch((err) => {
    console.error('❌ Import failed with error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
