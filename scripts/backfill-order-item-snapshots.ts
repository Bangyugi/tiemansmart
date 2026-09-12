import 'dotenv/config';
import { prisma } from '../src/lib/prisma';

async function main() {
  console.log('--- Backfilling OrderItem snapshots ---');
  const items = await prisma.orderItem.findMany({
    include: {
      dish: {
        include: {
          category: true,
        },
      },
    },
  });

  console.log(`Found ${items.length} order items in total.`);
  let updatedCount = 0;

  for (const item of items) {
    if (!item.imageUrl || !item.categoryName || !item.snapshot) {
      const dish = item.dish;
      const imageUrl = item.imageUrl || dish?.imageUrl || null;
      const categoryName = item.categoryName || dish?.category?.name || 'Món chính';
      const snapshot = item.snapshot || (dish ? {
        name: dish.name,
        price: Number(dish.price),
        imageUrl: dish.imageUrl,
        categoryName: dish.category?.name || 'Món chính',
        calories: dish.calories,
        protein: dish.protein ? Number(dish.protein) : null,
        carbs: dish.carbs ? Number(dish.carbs) : null,
        fat: dish.fat ? Number(dish.fat) : null,
        tags: dish.tags,
      } : {
        name: item.dishName,
        price: Number(item.price),
        imageUrl: imageUrl,
        categoryName: categoryName,
      });

      await prisma.orderItem.update({
        where: { id: item.id },
        data: {
          imageUrl,
          categoryName,
          snapshot,
        },
      });
      updatedCount++;
    }
  }

  console.log(`Successfully backfilled snapshot for ${updatedCount} order items.`);
}

main()
  .catch((e) => {
    console.error('Backfill error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
