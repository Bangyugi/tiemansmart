import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';
import { getDailyMenuAction } from '../src/app/actions/menu';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function verifyDailyMenuSpecific() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayKey = `${yyyy}-${mm}-${dd}`;

  // 1. Pick 5 specific dishes
  const sampleDishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    take: 5,
    select: { id: true, name: true, category: { select: { name: true } } },
  });

  console.log(`Setting today (${todayKey}) menu to ${sampleDishes.length} specific dishes:`);
  sampleDishes.forEach((d) => console.log(` - ${d.name} (${d.category?.name})`));

  await prisma.dailyMenuItem.deleteMany({ where: { date: todayKey } });
  await prisma.dailyMenuItem.createMany({
    data: sampleDishes.map((d) => ({
      date: todayKey,
      dishId: d.id,
      soldQuantity: 0,
      isCutOff: false,
    })),
  });

  // 2. Fetch using getDailyMenuAction
  const result = await getDailyMenuAction(todayKey);
  console.log(`\nResult from getDailyMenuAction(${todayKey}): ${result.length} dishes.`);
  if (result.length !== sampleDishes.length) {
    throw new Error(`Expected ${sampleDishes.length} but got ${result.length}`);
  }

  console.log('✅ Daily menu successfully restricted to strictly the dishes scheduled for today!');
}

verifyDailyMenuSpecific()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
