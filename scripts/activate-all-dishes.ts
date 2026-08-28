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

async function activateAllDishes() {
  const countBefore = await prisma.dish.count({ where: { isAvailable: true } });
  console.log(`Dishes currently available: ${countBefore}`);

  // Activate all non-test dishes
  const updateRes = await prisma.dish.updateMany({
    where: {
      NOT: {
        OR: [
          { name: { contains: 'Test Auto Dish' } },
          { name: { startsWith: '__Test' } },
        ],
      },
    },
    data: {
      isAvailable: true,
    },
  });
  console.log(`Updated ${updateRes.count} dishes to isAvailable = true`);

  const activeDishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    select: { id: true, name: true, price: true, category: { select: { name: true } } },
  });
  console.log(`Total active dishes now: ${activeDishes.length}`);
  activeDishes.forEach((d, idx) => console.log(` ${idx + 1}. ${d.name} (${Number(d.price).toLocaleString()}đ) - ${d.category?.name}`));
}

activateAllDishes()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
