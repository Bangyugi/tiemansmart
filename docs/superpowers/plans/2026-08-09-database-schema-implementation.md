# Database Schema Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement and apply the complete 14-table PostgreSQL schema for Tiệm Ăn Smart using Prisma ORM and Supabase PostgreSQL.

**Architecture:** Domain-Driven Modular Schema divided into 4 key modules (Identity & Org, Catalog & AI, Order & Operations, Finance & Settings), enabling Zero Financial Leakage, 10:00 AM Cut-off lock, pgvector RAG support, and audit trails.

**Tech Stack:** Next.js 14, Supabase PostgreSQL, Prisma ORM (@prisma/client, prisma CLI), pgvector extension.

## Global Constraints

- Prisma generator: `prisma-client-js` with `postgresqlExtensions` preview feature.
- Datasource: `postgresql` with `pgvector(map: "vector")` extension.
- Environment variables: `DATABASE_URL` (pooled connection) and `DIRECT_URL` (direct connection for migrations).
- Primary keys: UUID for business models, String (Supabase Auth ID match) for User model, String for SystemSetting key ID.

---

### Task 1: Update `prisma/schema.prisma`

**Files:**
- Modify: `prisma/schema.prisma`

**Interfaces:**
- Produces: Complete Prisma schema with 14 models: `Company`, `User`, `Category`, `Dish`, `DailyMenuItem`, `DishEmbedding`, `Order`, `OrderItem`, `OrderStatusLog`, `DebtTransaction`, `MonthlyStatement`, `SystemSetting`, `AuditLog`, `UserPreference` and 6 enums.

- [ ] **Step 1: Write the updated schema to `prisma/schema.prisma`**

Write complete schema with all enums and models matching spec `docs/superpowers/specs/2026-08-09-database-design.md`.

- [ ] **Step 2: Commit**

```bash
git add prisma/schema.prisma
git commit -m "feat(database): define complete 14-table Prisma schema for Tiệm Ăn Smart"
```

---

### Task 2: Validate Prisma Schema Syntax

**Files:**
- Test: `prisma/schema.prisma`

**Interfaces:**
- Consumes: `prisma/schema.prisma`
- Produces: Validated schema DDL

- [ ] **Step 1: Run Prisma Validate**

Run: `npx prisma validate`
Expected: "The schema at prisma/schema.prisma is valid."

- [ ] **Step 2: Commit**

```bash
git commit --allow-empty -m "chore(database): validate Prisma schema syntax successfully"
```

---

### Task 3: Create Seed Script for Initial System Settings and Categories

**Files:**
- Modify: `prisma/seed.ts`
- Modify: `package.json` (add `"prisma": { "seed": "tsx prisma/seed.ts" }`)

**Interfaces:**
- Consumes: Prisma models `SystemSetting`, `Category`, `Company`, `User`
- Produces: Seeded baseline database records

- [ ] **Step 1: Write seed logic in `prisma/seed.ts`**

```typescript
import { PrismaClient, UserRole, UserStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial system settings...');
  await prisma.systemSetting.upsert({
    where: { id: 'cut_off_time' },
    update: { value: '10:00' },
    create: { id: 'cut_off_time', value: '10:00', description: 'Giờ khóa sổ đặt cơm trong ngày' },
  });

  await prisma.systemSetting.upsert({
    where: { id: 'default_debt_limit' },
    update: { value: '300000' },
    create: { id: 'default_debt_limit', value: '300000', description: 'Hạn mức nợ mặc định (VND)' },
  });

  console.log('Seeding default categories...');
  const categories = [
    { name: 'Cơm Văn Phòng', slug: 'com-van-phong', displayOrder: 1 },
    { name: 'Bún / Phở / Mì', slug: 'bun-pho-mi', displayOrder: 2 },
    { name: 'Món Chay', slug: 'mon-chay', displayOrder: 3 },
    { name: 'Đồ Uống & Tráng Miệng', slug: 'do-uong-trang-mieng', displayOrder: 4 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, displayOrder: cat.displayOrder },
      create: cat,
    });
  }

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 2: Commit**

```bash
git add prisma/seed.ts package.json
git commit -m "feat(database): create seed script for system settings and categories"
```

---

### Task 4: Execute Database Migration and Client Generation

**Files:**
- Modify: PostgreSQL DB tables via Prisma CLI
- Modify: `node_modules/@prisma/client`

**Interfaces:**
- Consumes: `prisma/schema.prisma` and `.env` (DATABASE_URL / DIRECT_URL)
- Produces: PostgreSQL tables in Supabase & updated Type-safe Prisma Client

- [ ] **Step 1: Generate Prisma Client**

Run: `npx prisma generate`
Expected: PASS - "Generated Prisma Client"

- [ ] **Step 2: Push Schema to Database or Run Migration**

Run: `npx prisma db push`
Expected: PASS - "Your database is now in sync with your Prisma schema."

- [ ] **Step 3: Run Database Seed**

Run: `npx prisma db seed`
Expected: PASS - "Seed completed successfully!"

- [ ] **Step 4: Commit**

```bash
git commit --allow-empty -m "feat(database): push 14-table schema to database and run seed"
```
