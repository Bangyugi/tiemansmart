# Kế Hoạch Loại Bỏ Mock Data & Sử Dụng 100% Dữ Liệu DB Thật

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Loại bỏ toàn bộ mock data, state giả lập mặc định và đồng bộ 100% dữ liệu thực từ Supabase PostgreSQL.

**Architecture:** Làm sạch dữ liệu rác trong database, đồng bộ xuất bản thực đơn các món thật vào bảng `dailyMenuItem`, cập nhật các component UI (`customer/page.tsx`, `customer/profile/page.tsx`) sử dụng state động và dynamic notification từ database.

---

### Task 1: Clean DB Test Dishes & Seed Full Real Weekly Menu

**Files:**
- Create: `scripts/sync-live-menu.ts`

- [ ] **Step 1: Write sync script to remove test dishes and publish 20 real dishes for this week**

```typescript
// scripts/sync-live-menu.ts
import { prisma } from '../src/lib/prisma';
import 'dotenv/config';

async function sync() {
  console.log('🧹 Cleaning temporary test dishes...');
  await prisma.dish.deleteMany({
    where: { name: { contains: 'Test Auto Dish' } },
  });

  const dishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    orderBy: { createdAt: 'desc' },
  });

  console.log(`📦 Found ${dishes.length} real active dishes in DB.`);

  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dateKey = d.toISOString().split('T')[0];

    for (const dish of dishes) {
      await prisma.dailyMenuItem.upsert({
        where: {
          date_dishId: {
            date: dateKey,
            dishId: dish.id,
          },
        },
        update: {},
        create: {
          date: dateKey,
          dishId: dish.id,
          maxQuantity: 100,
        },
      });
    }
    console.log(`  ✅ Published menu for date: ${dateKey}`);
  }
}

sync()
  .then(() => console.log('🎉 Menu synchronized successfully.'))
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

- [ ] **Step 2: Execute sync script**

Run: `npx tsx scripts/sync-live-menu.ts`

---

### Task 2: Remove Hardcoded Defaults & Add Dynamic Notifications in Customer Page

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

- [ ] **Step 1: Replace hardcoded profile states ("Alex", fake phone, etc.) with empty strings and DB dynamic values**
- [ ] **Step 2: Replace mock notification array with dynamic notifications derived from `userOrders` and `currentDebt`**
- [ ] **Step 3: Test and verify Customer Page state loading**

---

### Task 3: Remove Hardcoded Defaults in Customer Profile Page

**Files:**
- Modify: `src/app/(customer)/customer/profile/page.tsx`

- [ ] **Step 1: Replace hardcoded strings ("Bitexco", fake desk notes, default allergies) with empty defaults and real user preference data**
- [ ] **Step 2: Verify Customer Profile Page with TypeScript typecheck**

---

### Task 4: Full System Verification

- [ ] **Step 1: Run TypeScript typecheck `tsc --noEmit`**
- [ ] **Step 2: Run verification script to check DB and actions consistency**
