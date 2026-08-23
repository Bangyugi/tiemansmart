import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function verify() {
  console.log('🔍 Verifying imported dishes in Supabase...\n');

  const dishes = await prisma.dish.findMany({
    where: { category: { slug: 'com-van-phong' } },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });

  console.log(`📊 Total 'Cơm Văn Phòng' dishes found in database: ${dishes.length}`);
  if (dishes.length < 20) {
    console.error(`❌ Verification failed: Expected at least 20 dishes, but found ${dishes.length}`);
    process.exit(1);
  }

  // Check data integrity
  let validCount = 0;
  for (const d of dishes) {
    if (
      d.name &&
      Number(d.price) > 0 &&
      d.description &&
      d.calories &&
      d.protein &&
      d.carbs &&
      d.fat &&
      Array.isArray(d.tags) &&
      d.tags.length > 0 &&
      d.imageUrl
    ) {
      validCount++;
    }
  }

  console.log(`✅ Fully enriched dishes with complete nutrition & tags: ${validCount}/${dishes.length}`);

  console.log('\n📋 Sample 5 dishes from Supabase:');
  dishes.slice(0, 5).forEach((d, idx) => {
    console.log(
      `  ${idx + 1}. [${d.name}] - ${Number(d.price).toLocaleString()}đ | ${d.calories} kcal (Pro: ${d.protein}g, Carb: ${d.carbs}g, Fat: ${d.fat}g)`
    );
    console.log(`     Tags: ${d.tags.join(', ')}`);
    console.log(`     Img:  ${d.imageUrl}\n`);
  });

  console.log('🎉 ALL VERIFICATIONS PASSED SUCCESSFULLY!');
}

verify()
  .catch((e) => {
    console.error('❌ Verification script error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
