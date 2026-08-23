# Crawl and Import Dishes from comvanphong.com.vn Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thu thập dữ liệu thực đơn 20 món cơm văn phòng từ comvanphong.com.vn, làm giàu thông tin dinh dưỡng, AI tags, mô tả và nhập trực tiếp vào Supabase Database qua Prisma.

**Architecture:** Tạo file lưu trữ dữ liệu nguồn `data/crawled-comvanphong-dishes.json` được cấu trúc hóa, xây dựng script an toàn `scripts/import-crawled-dishes.ts` sử dụng Prisma Client để upsert món ăn vào danh mục `com-van-phong`, sau đó kiểm thử toàn diện dữ liệu trong cơ sở dữ liệu.

**Tech Stack:** TypeScript, Node.js (tsx), Prisma Client, PostgreSQL (Supabase), JSON.

## Global Constraints

- Không làm mất hay ghi đè sai lệch dữ liệu danh mục hiện tại.
- Quá trình nạp món ăn phải có tính chất Idempotent (chạy nhiều lần không sinh ra bản ghi trùng lặp).
- Các chỉ số `calories`, `protein`, `carbs`, `fat`, `tags`, `price` và `imageUrl` phải đầy đủ, hợp lệ theo schema `Dish`.

---

### Task 1: Create Enriched Dishes Dataset File

**Files:**
- Create: `data/crawled-comvanphong-dishes.json`
- Test: `scripts/test-dishes-json.ts`

**Interfaces:**
- Produces: JSON dataset của 20 món cơm văn phòng với kiểu dữ liệu:
  ```typescript
  export interface EnrichedDishItem {
    name: string;
    categorySlug: string;
    price: number;
    description: string;
    imageUrl: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    tags: string[];
    isAvailable: boolean;
  }
  ```

- [ ] **Step 1: Write validation test script for JSON dataset**

```typescript
// scripts/test-dishes-json.ts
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
  if (!dish.name || !dish.price || !dish.categorySlug || !dish.calories || !dish.tags) {
    console.error(`FAIL: Invalid dish item:`, dish);
    process.exit(1);
  }
}

console.log(`PASS: Validated ${data.length} dishes successfully.`);
```

- [ ] **Step 2: Run test to verify it fails before dataset creation**

Run: `npx tsx scripts/test-dishes-json.ts`
Expected: FAIL with "Dataset file does not exist"

- [ ] **Step 3: Create dataset file `data/crawled-comvanphong-dishes.json`**

Tạo file `data/crawled-comvanphong-dishes.json` chứa 20 món ăn đầy đủ dinh dưỡng, mô tả, ảnh CDN, giá tiền và AI tags.

- [ ] **Step 4: Run test to verify dataset validity**

Run: `npx tsx scripts/test-dishes-json.ts`
Expected: PASS with "Validated 20 dishes successfully."

- [ ] **Step 5: Clean up temporary test script & commit**

```bash
git add data/crawled-comvanphong-dishes.json
```

---

### Task 2: Build Database Import Script

**Files:**
- Create: `scripts/import-crawled-dishes.ts`

**Interfaces:**
- Consumes: `data/crawled-comvanphong-dishes.json`
- Produces: Dữ liệu được nạp vào bảng `Category` và `Dish` trong PostgreSQL qua Prisma Client.

- [ ] **Step 1: Write idempotent database import script**

```typescript
// scripts/import-crawled-dishes.ts
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const connectionString = process.env.DATABASE_URL;
const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function importDishes() {
  console.log('🚀 Starting import dishes from comvanphong.com.vn into Supabase...');

  const category = await prisma.category.upsert({
    where: { slug: 'com-van-phong' },
    update: { name: 'Cơm Văn Phòng' },
    create: {
      name: 'Cơm Văn Phòng',
      slug: 'com-van-phong',
      displayOrder: 1,
    },
  });
  console.log(`✅ Category confirmed: ${category.name} (ID: ${category.id})`);

  const filePath = path.join(process.cwd(), 'data', 'crawled-comvanphong-dishes.json');
  const dishes = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of dishes) {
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
      console.log(`  🔄 Updated: ${item.name} (${item.price.toLocaleString()}đ)`);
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
      console.log(`  ✨ Created: ${item.name} (${item.price.toLocaleString()}đ)`);
    }
  }

  console.log(`\n🎉 Import Complete! Created: ${createdCount}, Updated: ${updatedCount}, Total Processed: ${dishes.length}`);
}

importDishes()
  .catch((err) => {
    console.error('❌ Import failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
```

---

### Task 3: Execute Import & Verify Database Integrity

**Files:**
- Execute: `npx tsx scripts/import-crawled-dishes.ts`
- Create verification test: `scripts/verify-imported-dishes.ts`

- [ ] **Step 1: Execute import script to insert into Supabase**

Run: `npx tsx scripts/import-crawled-dishes.ts`
Expected: Output indicates all 20 dishes processed successfully.

- [ ] **Step 2: Write and run verification script**

```typescript
// scripts/verify-imported-dishes.ts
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
  const dishes = await prisma.dish.findMany({
    where: { category: { slug: 'com-van-phong' } },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
  });

  console.log(`🔍 Total 'Cơm Văn Phòng' dishes in DB: ${dishes.length}`);
  if (dishes.length < 20) {
    console.error('❌ Verification failed: Expected at least 20 dishes');
    process.exit(1);
  }

  console.log('✅ Sample 3 items in DB:');
  dishes.slice(0, 3).forEach((d) => {
    console.log(` - [${d.id}] ${d.name}: ${Number(d.price).toLocaleString()}đ | ${d.calories} kcal | Tags: ${d.tags.join(', ')}`);
  });

  console.log('✅ ALL VERIFICATIONS PASSED!');
}

verify()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
```

Run: `npx tsx scripts/verify-imported-dishes.ts`
Expected: PASS with all verifications confirmed.
