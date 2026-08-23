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

async function sync() {
  console.log('🧹 Deactivating test dishes...');
  await prisma.dish.updateMany({
    where: {
      OR: [
        { name: { contains: 'Test Auto Dish' } },
        { name: { startsWith: '__Test' } },
      ],
    },
    data: {
      isAvailable: false,
    },
  });

  const allDishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    orderBy: { createdAt: 'desc' },
  });

  const dishes = allDishes.filter((d) => !d.name.includes('Test') && !d.name.startsWith('__'));
  console.log(`\n📦 Total valid active dishes in DB: ${dishes.length}`);

  console.log('✨ Dishes cleaned and activated. Daily menu is kept empty for admin to configure.');
}

sync()
  .catch((err) => {
    console.error('❌ Sync failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
