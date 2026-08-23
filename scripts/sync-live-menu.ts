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

  const today = new Date();
  console.log('📅 Publishing daily menu for next 7 days...');

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateKey = `${yyyy}-${mm}-${dd}`;

    let addedCount = 0;
    for (const dish of dishes) {
      await prisma.dailyMenuItem.upsert({
        where: {
          date_dishId: {
            date: dateKey,
            dishId: dish.id,
          },
        },
        update: {
          isCutOff: false,
          maxQuantity: 100,
        },
        create: {
          date: dateKey,
          dishId: dish.id,
          maxQuantity: 100,
          isCutOff: false,
        },
      });
      addedCount++;
    }
    console.log(`  ✅ [${dateKey}] Published ${addedCount} dishes into daily menu.`);
  }

  console.log('\n🎉 Synchronization finished successfully!');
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
