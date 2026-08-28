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

async function publishFullMenuForToday() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayKey = `${yyyy}-${mm}-${dd}`;

  const allDishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    select: { id: true, name: true },
  });

  console.log(`Publishing all ${allDishes.length} active dishes to today's menu (${todayKey})...`);

  // Clear existing items for today and add all
  await prisma.dailyMenuItem.deleteMany({
    where: { date: todayKey },
  });

  await prisma.dailyMenuItem.createMany({
    data: allDishes.map((dish) => ({
      date: todayKey,
      dishId: dish.id,
      soldQuantity: 0,
      isCutOff: false,
    })),
  });

  console.log(`✅ Successfully published all ${allDishes.length} dishes to daily menu for ${todayKey}`);
}

publishFullMenuForToday()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
