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

async function checkDailyMenuItems() {
  const items = await prisma.dailyMenuItem.findMany({
    include: { dish: { select: { name: true } } },
    orderBy: { date: 'desc' },
  });

  console.log(`Total DailyMenuItem rows in DB: ${items.length}`);
  items.forEach((item) => {
    console.log(` - Date: ${item.date} | Dish: ${item.dish.name} (DishId: ${item.dishId})`);
  });
}

checkDailyMenuItems()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
