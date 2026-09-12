# Dish History Snapshot Isolation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Chuyển đổi cơ chế lưu trữ lịch sử món ăn sang dạng Snapshot toàn diện trên `OrderItem`, nới lỏng khóa ngoại `dishId` với `onDelete: SetNull`, và cho phép xóa triệt để món ăn trong Thư viện món mà không ảnh hưởng đến đơn hàng quá khứ.

**Architecture:** Mở rộng bảng `OrderItem` trong Prisma schema với `dishId String?`, `imageUrl String?`, `categoryName String?`, `snapshot Json?`. Cập nhật `createOrderAction` để ghi nhận toàn bộ thông tin món tại thời điểm đặt hàng. Cập nhật `deleteDishAction` để xóa vĩnh viễn món ăn khỏi kho dữ liệu và thực đơn tương lai mà không chặn hoặc ép buộc soft-delete "Ngừng kinh doanh". Cập nhật các Server Actions truy vấn đơn hàng (`orders.ts`, `analytics.ts`, `ai.ts`) để hiển thị dữ liệu mượt mà từ snapshot.

**Tech Stack:** Next.js App Router (Server Actions), Prisma ORM (PostgreSQL), Supabase, TypeScript.

## Global Constraints
- Khóa ngoại `OrderItem.dishId` phải là `String?` với `@relation(fields: [dishId], references: [id], onDelete: SetNull)`.
- Dữ liệu `OrderItem` phải chứa đầy đủ `dishName`, `price`, `imageUrl`, `categoryName`, `quantity`, `snapshot`.
- `deleteDishAction` xóa hoàn toàn bản ghi trong bảng `Dish` (Hard Delete), không còn cơ chế soft-delete "Ngừng kinh doanh" chặn người dùng.

---

### Task 1: Cập nhật Prisma Schema & Đồng Bộ Cơ Sở Dữ Liệu

**Files:**
- Modify: `prisma/schema.prisma:230-245`
- Script/Migration: Chạy Prisma DB push & script backfill dữ liệu cho OrderItem hiện tại

**Interfaces:**
- Consumes: Prisma schema `OrderItem` hiện tại
- Produces: `OrderItem` mới với `dishId String?`, `imageUrl String?`, `categoryName String?`, `snapshot Json?`

- [ ] **Step 1: Cập nhật Prisma Schema**
Sửa `model OrderItem` trong `prisma/schema.prisma`:
```prisma
model OrderItem {
  id           String   @id @default(uuid())
  orderId      String
  order        Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  dishId       String?
  dish         Dish?    @relation(fields: [dishId], references: [id], onDelete: SetNull)
  dishName     String   // Snapshot tên món tại thời điểm đặt
  price        Decimal  // Snapshot giá bán tại thời điểm đặt
  imageUrl     String?  // Snapshot ảnh món tại thời điểm đặt
  categoryName String?  // Snapshot tên danh mục món tại thời điểm đặt
  quantity     Int      @default(1)
  snapshot     Json?    // Snapshot dinh dưỡng & thông tin chi tiết (calo, protein, carbs, fat, tags)
  
  createdAt    DateTime @default(now())

  @@index([orderId])
}
```

- [ ] **Step 2: Đẩy schema lên database và generate Prisma Client**
Chạy `npx prisma db push` và `npx prisma generate`

- [ ] **Step 3: Tạo script backfill cho các OrderItem hiện có**
Tạo file `scripts/backfill-order-item-snapshots.ts` để cập nhật `imageUrl`, `categoryName`, `snapshot` cho các `OrderItem` cũ từ `Dish` tương ứng:
```typescript
import { prisma } from '../src/lib/prisma';

async function main() {
  const items = await prisma.orderItem.findMany({
    where: { imageUrl: null },
    include: { dish: { include: { category: true } } },
  });

  for (const item of items) {
    if (item.dish) {
      await prisma.orderItem.update({
        where: { id: item.id },
        data: {
          imageUrl: item.dish.imageUrl,
          categoryName: item.dish.category?.name || 'Món chính',
          snapshot: {
            name: item.dish.name,
            price: Number(item.dish.price),
            imageUrl: item.dish.imageUrl,
            categoryName: item.dish.category?.name || 'Món chính',
            calories: item.dish.calories,
            protein: item.dish.protein ? Number(item.dish.protein) : null,
            carbs: item.dish.carbs ? Number(item.dish.carbs) : null,
            fat: item.dish.fat ? Number(item.dish.fat) : null,
            tags: item.dish.tags,
          },
        },
      });
    }
  }
}
main();
```

---

### Task 2: Cập Nhật Server Actions `createOrderAction` và `deleteDishAction`

**Files:**
- Modify: `src/app/actions/orders.ts:215-285`
- Modify: `src/app/actions/dishes.ts:248-296`

**Interfaces:**
- Consumes: `payload` đặt hàng và `payload` xóa món
- Produces: `createOrderAction` lưu đầy đủ snapshot; `deleteDishAction` xóa sạch món ăn khỏi thư viện và set null `dishId`

- [ ] **Step 1: Cập nhật `createOrderAction` trong `src/app/actions/orders.ts`**
Khi truy vấn `dishes`, thêm `include: { category: true }`.
Khi tạo `tx.orderItem.create`:
```typescript
await tx.orderItem.create({
  data: {
    orderId: order.id,
    dishId: dish.id,
    dishName: dish.name,
    price: dish.price,
    imageUrl: dish.imageUrl,
    categoryName: dish.category?.name || 'Món chính',
    quantity: item.quantity,
    snapshot: {
      name: dish.name,
      price: Number(dish.price),
      imageUrl: dish.imageUrl,
      categoryName: dish.category?.name || 'Món chính',
      calories: dish.calories,
      protein: dish.protein ? Number(dish.protein) : null,
      carbs: dish.carbs ? Number(dish.carbs) : null,
      fat: dish.fat ? Number(dish.fat) : null,
      tags: dish.tags,
    },
  },
});
```

- [ ] **Step 2: Cập nhật `deleteDishAction` trong `src/app/actions/dishes.ts`**
Loại bỏ việc chặn xóa hoặc soft-delete khi `orderItemsCount > 0`.
Thay bằng quy trình xóa triệt để:
```typescript
export async function deleteDishAction(id: string): Promise<{ success: boolean; softDeleted?: boolean; message?: string; error?: string }> {
  try {
    if (!id) return { success: false, error: 'Thiếu ID món ăn cần xóa.' };

    // 1. Xóa khỏi thực đơn ngày
    await prisma.dailyMenuItem.deleteMany({
      where: { dishId: id },
    });

    // 2. Xóa vector embedding nếu có
    await prisma.dishEmbedding.deleteMany({
      where: { dishId: id },
    });

    // 3. Cập nhật OrderItem trỏ dishId = null để đảm bảo an toàn khóa ngoại
    await prisma.orderItem.updateMany({
      where: { dishId: id },
      data: { dishId: null },
    });

    // 4. Xóa vĩnh viễn món ăn khỏi Thư viện món
    await prisma.dish.delete({
      where: { id },
    });

    safeRevalidatePath('/admin/menu-builder');
    safeRevalidatePath('/customer');

    return { success: true, message: 'Đã xóa món ăn khỏi thư viện thành công.' };
  } catch (error: any) {
    console.error('[deleteDishAction] Error:', error);
    return { success: false, error: error.message || 'Không thể xóa món ăn.' };
  }
}
```

---

### Task 3: Cập Nhật Server Actions Đọc Dữ Liệu Đơn Hàng & Thống Kê

**Files:**
- Modify: `src/app/actions/orders.ts:415-462` (`getCustomerOrdersAction`)
- Modify: `src/app/actions/orders.ts:518-650` (`getAdminDailyOrderSummaryAction`)

**Interfaces:**
- Consumes: Dữ liệu `OrderItem` chứa snapshot
- Produces: DTOs trả về giao diện khách hàng và admin luôn hiển thị tên, ảnh, danh mục từ snapshot

- [ ] **Step 1: Cập nhật `getCustomerOrdersAction` trong `src/app/actions/orders.ts`**
Ưu tiên lấy `imageUrl` và `categoryName` từ snapshot của `OrderItem`:
```typescript
items: o.orderItems.map((item) => ({
  id: item.id,
  dishId: item.dishId || '',
  dishName: item.dishName,
  price: Number(item.price),
  quantity: item.quantity,
  imageUrl: item.imageUrl || item.dish?.imageUrl || null,
  categoryName: item.categoryName || item.dish?.category?.name || 'Món chính',
}))
```

- [ ] **Step 2: Cập nhật `getAdminDailyOrderSummaryAction` trong `src/app/actions/orders.ts`**
Nhóm các món ăn trong báo cáo theo `item.dishId || item.dishName` và lấy ảnh/danh mục từ snapshot:
```typescript
const dishKey = item.dishId || item.dishName;
if (!dishMap.has(dishKey)) {
  dishMap.set(dishKey, {
    dishId: item.dishId || '',
    dishName: item.dishName,
    categoryName: item.categoryName || item.dish?.category?.name || 'Món chính',
    imageUrl: item.imageUrl || item.dish?.imageUrl || null,
    totalQuantity: 0,
    price: Number(item.price),
  });
}
const dishSummary = dishMap.get(dishKey)!;
dishSummary.totalQuantity += item.quantity;
```

---

### Task 4: Kiểm Thử Toàn Diện & Xác Minh Hệ Thống

**Files:**
- Create: `scripts/test-dish-snapshot-isolation.ts`

- [ ] **Step 1: Viết kịch bản kiểm thử tự động e2e**
1. Tạo món ăn thử nghiệm trong Thư viện món.
2. Đặt một đơn hàng chứa món này (kiểm tra `OrderItem` lưu đầy đủ snapshot ảnh, tên, giá, danh mục).
3. Thực hiện xóa món ăn thử nghiệm bằng `deleteDishAction` (xác nhận xóa thành công, không còn thông báo chuyển sang Ngừng kinh doanh).
4. Kiểm tra đơn hàng vừa đặt vẫn còn nguyên vẹn trong `getCustomerOrdersAction` và `getAdminDailyOrderSummaryAction`.
5. Dọn dẹp đơn hàng thử nghiệm.

- [ ] **Step 2: Chạy script kiểm thử và kiểm tra TypeScript build**
Chạy `npx tsx scripts/test-dish-snapshot-isolation.ts`
Chạy `npx tsc --noEmit`
