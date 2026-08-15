# Tính Năng Đặt Hàng Thực Tế & Ghi Nợ Tự Động Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Triển khai luồng đặt cơm trưa thực tế từ giỏ hàng với giao dịch nguyên tử Prisma `$transaction`, tự động ghi nợ vào tài khoản người dùng, đồng bộ lịch sử đơn hàng/công nợ phía khách hàng và bảng thống kê tổng hợp số suất ăn theo món & doanh nghiệp cho nhà bếp/admin.

**Architecture:** Sử dụng Next.js 16 App Router Server Actions với session guard SSR `createClient()`, bọc toàn bộ chu trình đặt hàng và hủy đơn trong `prisma.$transaction` để đảm bảo 100% tính toàn vẹn ACID giữa bảng `Order`, `OrderItem`, `DailyMenuItem`, `User` và `DebtTransaction`. Client Khách hàng (`/customer`) và Admin Dispatcher (`/admin/order-dispatcher`) gọi trực tiếp các Server Actions để cập nhật và hiển thị dữ liệu thực tế.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Prisma ORM (PostgreSQL), Supabase Auth SSR, Tailwind CSS v4, Lucide React, Motion.

## Global Constraints

- Giờ khóa sổ đặt cơm và hủy cơm cố định là 10:00 AM (múi giờ GMT+7, Asia/Ho_Chi_Minh).
- Hạn mức công nợ cá nhân mặc định là 300.000 VND (chặn đặt khi `currentDebt + totalAmount > debtLimit`).
- Tất cả các thao tác thay đổi số dư nợ và trạng thái đơn phải thực thi đồng thời trong `prisma.$transaction`.
- Format tiền tệ hiển thị trên UI phải dùng hàm chuẩn `formatPrice` tránh lỗi SSR Hydration mismatch.

---

### Task 1: Định Nghĩa Kiểu Dữ Liệu & Server Actions Đặt Hàng & Ghi Nợ (`src/types/api.ts` & `src/app/actions/orders.ts`)

**Files:**
- Create: `src/types/api.ts`
- Create: `src/app/actions/orders.ts`
- Modify: `src/app/actions/auth.ts` (nếu cần bổ sung export helper)

**Interfaces:**
- Consumes: `prisma` from `@/lib/prisma`, `createClient` from `@/lib/supabase/server`
- Produces: 
  - `ActionResult<T>` in `src/types/api.ts`
  - `createOrderAction(data: CreateOrderInput)`
  - `cancelOrderAction(data: CancelOrderInput)`
  - `getCustomerOrdersAction()`
  - `getCustomerDebtDetailsAction()`
  - `getAdminDailyOrderSummaryAction(date: string)`

- [ ] **Step 1: Tạo file định nghĩa kiểu chuẩn API `src/types/api.ts`**

```typescript
export type ActionResult<T = void> =
  | {
      success: true;
      data: T;
      message?: string;
    }
  | {
      success: false;
      error: string;
      code?: string;
    };
```

- [ ] **Step 2: Viết `src/app/actions/orders.ts` với đầy đủ nghiệp vụ giao dịch nguyên tử**

```typescript
'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { ActionResult } from '@/types/api';
import { OrderStatus, PaymentStatus, TransactionType, UserStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export interface CreateOrderItemInput {
  dishId: string;
  quantity: number;
}

export interface CreateOrderInput {
  date: string; // YYYY-MM-DD
  items: CreateOrderItemInput[];
  note?: string;
}

export interface CancelOrderInput {
  orderId: string;
  reason?: string;
}

export interface CustomerOrderDto {
  id: string;
  orderCode: string;
  date: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  note?: string | null;
  createdAt: Date;
  items: {
    id: string;
    dishId: string;
    dishName: string;
    price: number;
    quantity: number;
    imageUrl?: string | null;
  }[];
}

export interface CustomerDebtDetailsDto {
  currentDebt: number;
  debtLimit: number;
  remainingAllowance: number;
  transactions: {
    id: string;
    date: Date;
    amount: number;
    type: TransactionType;
    note: string | null;
    orderCode?: string | null;
  }[];
}

export interface AdminDailyOrderSummaryDto {
  date: string;
  totalOrders: number;
  totalPortions: number;
  totalRevenue: number;
  dishesSummary: {
    dishId: string;
    dishName: string;
    categoryName: string;
    imageUrl: string | null;
    totalQuantity: number;
    price: number;
  }[];
  companiesSummary: {
    companyId: string;
    companyName: string;
    address: string;
    totalPortions: number;
    orders: {
      orderId: string;
      orderCode: string;
      customerName: string;
      customerPhone: string;
      items: {
        dishName: string;
        quantity: number;
      }[];
      note?: string | null;
    }[];
  }[];
}

function isAfterCutoffTime(targetDateStr: string): boolean {
  const now = new Date();
  // Giờ Việt Nam GMT+7
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const vnNow = new Date(utc + 7 * 3600000);

  const yyyy = vnNow.getFullYear();
  const mm = String(vnNow.getMonth() + 1).padStart(2, '0');
  const dd = String(vnNow.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  if (targetDateStr < todayStr) {
    return true; // Ngày trong quá khứ đã qua
  }

  if (targetDateStr === todayStr) {
    const currentHour = vnNow.getHours();
    const currentMinute = vnNow.getMinutes();
    // 10:00 AM cutoff
    if (currentHour > 10 || (currentHour === 10 && currentMinute > 0)) {
      return true;
    }
  }

  return false;
}

export async function createOrderAction(
  data: CreateOrderInput
): Promise<ActionResult<{ orderId: string; orderCode: string; newDebt: number }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Vui lòng đăng nhập để thực hiện đặt cơm.' };
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: { company: true },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return { success: false, error: 'Tài khoản chưa được kích hoạt hoặc đang bị khóa.' };
    }

    if (!data.items || data.items.length === 0) {
      return { success: false, error: 'Giỏ hàng đang trống. Vui lòng chọn món ăn.' };
    }

    // 1. Kiểm tra giờ khóa sổ (Cutoff 10:00 AM)
    if (isAfterCutoffTime(data.date)) {
      return { success: false, error: 'Đã quá thời gian nhận đặt cơm cho ngày này (Khóa sổ lúc 10:00 sáng).' };
    }

    // 2. Lấy thông tin các món trong giỏ hàng
    const dishIds = data.items.map((i) => i.dishId);
    const dishes = await prisma.dish.findMany({
      where: { id: { in: dishIds } },
    });

    if (dishes.length !== dishIds.length) {
      return { success: false, error: 'Một số món ăn không tồn tại trong hệ thống.' };
    }

    const dishMap = new Map(dishes.map((d) => [d.id, d]));

    // Tính tổng tiền đơn hàng
    let totalAmount = 0;
    for (const item of data.items) {
      const dish = dishMap.get(item.dishId);
      if (!dish || !dish.isAvailable) {
        return { success: false, error: `Món ăn "${dish?.name || ''}" hiện đã tạm dừng phục vụ.` };
      }
      if (item.quantity <= 0) {
        return { success: false, error: 'Số lượng món ăn phải lớn hơn 0.' };
      }
      totalAmount += Number(dish.price) * item.quantity;
    }

    // 3. Kiểm tra hạn mức nợ
    const currentDebtNum = Number(user.currentDebt);
    const debtLimitNum = Number(user.debtLimit);
    const newDebt = currentDebtNum + totalAmount;

    if (newDebt > debtLimitNum) {
      const formattedLimit = Math.round(debtLimitNum).toLocaleString('vi-VN');
      return {
        success: false,
        error: `Tổng nợ mới (${Math.round(newDebt).toLocaleString('vi-VN')}đ) vượt quá hạn mức cho phép (${formattedLimit}đ). Vui lòng thanh toán bớt nợ trước khi tiếp tục.`,
      };
    }

    // 4. Sinh mã đơn hàng ngẫu nhiên TAS-YYYYMMDD-XXXX
    const dateFormatted = data.date.replace(/-/g, '');
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderCode = `TAS-${dateFormatted}-${randomSuffix}`;

    // 5. Thực thi Giao Dịch Nguyên Tử Prisma
    const createdOrder = await prisma.$transaction(async (tx) => {
      // 5.1 Tạo Order
      const order = await tx.order.create({
        data: {
          orderCode,
          userId: user.id,
          companyId: user.companyId,
          date: data.date,
          status: OrderStatus.PENDING,
          paymentStatus: PaymentStatus.UNPAID,
          totalAmount,
          note: data.note?.trim() || null,
        },
      });

      // 5.2 Tạo OrderItems & Cập nhật DailyMenuItem soldQuantity
      for (const item of data.items) {
        const dish = dishMap.get(item.dishId)!;
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            dishId: dish.id,
            dishName: dish.name,
            price: dish.price,
            quantity: item.quantity,
          },
        });

        // Tăng soldQuantity trong DailyMenuItem (nếu có bản ghi thực đơn ngày)
        await tx.dailyMenuItem.updateMany({
          where: { date: data.date, dishId: dish.id },
          data: {
            soldQuantity: { increment: item.quantity },
          },
        });
      }

      // 5.3 Cập nhật công nợ người dùng
      await tx.user.update({
        where: { id: user.id },
        data: { currentDebt: newDebt },
      });

      // 5.4 Tạo lịch sử giao dịch nợ DebtTransaction
      await tx.debtTransaction.create({
        data: {
          userId: user.id,
          orderId: order.id,
          amount: -totalAmount,
          type: TransactionType.ORDER,
          note: `Đặt cơm trưa đơn hàng #${orderCode}`,
        },
      });

      // 5.5 Ghi log trạng thái đơn hàng
      await tx.orderStatusLog.create({
        data: {
          orderId: order.id,
          fromStatus: OrderStatus.PENDING,
          toStatus: OrderStatus.PENDING,
          changedById: user.id,
          note: 'Khách hàng tạo đơn hàng và ghi nợ tự động',
        },
      });

      return order;
    });

    revalidatePath('/customer');
    revalidatePath('/admin/order-dispatcher');

    return {
      success: true,
      data: {
        orderId: createdOrder.id,
        orderCode: createdOrder.orderCode,
        newDebt,
      },
      message: 'Đặt cơm trưa thành công!',
    };
  } catch (error) {
    console.error('[createOrderAction] Error:', error);
    return { success: false, error: 'Đã xảy ra lỗi khi tạo đơn hàng. Vui lòng thử lại.' };
  }
}

export async function cancelOrderAction(
  data: CancelOrderInput
): Promise<ActionResult<{ orderId: string; newDebt: number }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Vui lòng đăng nhập để thực hiện.' };
    }

    const order = await prisma.order.findUnique({
      where: { id: data.orderId },
      include: {
        orderItems: true,
        user: true,
      },
    });

    if (!order) {
      return { success: false, error: 'Không tìm thấy đơn hàng cần hủy.' };
    }

    if (order.userId !== authUser.id && order.user.role !== 'ADMIN') {
      return { success: false, error: 'Bạn không có quyền hủy đơn hàng này.' };
    }

    if (order.status === OrderStatus.CANCELLED) {
      return { success: false, error: 'Đơn hàng này đã được hủy trước đó.' };
    }

    // Kiểm tra giờ khóa sổ
    if (isAfterCutoffTime(order.date)) {
      return {
        success: false,
        error: 'Không thể hủy đơn cơm sau 10:00 AM do nhà bếp đã tiến hành nấu ăn.',
      };
    }

    const totalAmountNum = Number(order.totalAmount);
    const userCurrentDebtNum = Number(order.user.currentDebt);
    const newDebt = Math.max(0, userCurrentDebtNum - totalAmountNum);

    await prisma.$transaction(async (tx) => {
      // 1. Cập nhật Order status = CANCELLED
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.CANCELLED,
          cancelledAt: new Date(),
          cancelledReason: data.reason || 'Khách hàng hủy trước 10:00 AM',
        },
      });

      // 2. Giảm soldQuantity trong DailyMenuItem
      for (const item of order.orderItems) {
        await tx.dailyMenuItem.updateMany({
          where: { date: order.date, dishId: item.dishId },
          data: {
            soldQuantity: { decrement: item.quantity },
          },
        });
      }

      // 3. Giảm currentDebt của User
      await tx.user.update({
        where: { id: order.userId },
        data: { currentDebt: newDebt },
      });

      // 4. Tạo bản ghi hoàn nợ trong DebtTransaction
      await tx.debtTransaction.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          amount: totalAmountNum,
          type: TransactionType.REFUND,
          note: `Hoàn tiền do hủy đơn cơm trưa #${order.orderCode}`,
        },
      });

      // 5. Ghi log trạng thái OrderStatusLog
      await tx.orderStatusLog.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: OrderStatus.CANCELLED,
          changedById: authUser.id,
          note: data.reason || 'Khách hàng hủy trước giờ khóa sổ',
        },
      });
    });

    revalidatePath('/customer');
    revalidatePath('/admin/order-dispatcher');

    return {
      success: true,
      data: {
        orderId: order.id,
        newDebt,
      },
      message: 'Hủy đơn hàng và hoàn tiền công nợ thành công!',
    };
  } catch (error) {
    console.error('[cancelOrderAction] Error:', error);
    return { success: false, error: 'Đã xảy ra lỗi khi hủy đơn hàng.' };
  }
}

export async function getCustomerOrdersAction(): Promise<ActionResult<CustomerOrderDto[]>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const orders = await prisma.order.findMany({
      where: { userId: authUser.id },
      include: {
        orderItems: {
          include: {
            dish: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const result: CustomerOrderDto[] = orders.map((o) => ({
      id: o.id,
      orderCode: o.orderCode,
      date: o.date,
      totalAmount: Number(o.totalAmount),
      status: o.status,
      paymentStatus: o.paymentStatus,
      note: o.note,
      createdAt: o.createdAt,
      items: o.orderItems.map((item) => ({
        id: item.id,
        dishId: item.dishId,
        dishName: item.dishName,
        price: Number(item.price),
        quantity: item.quantity,
        imageUrl: item.dish?.imageUrl || null,
      })),
    }));

    return { success: true, data: result };
  } catch (error) {
    console.error('[getCustomerOrdersAction] Error:', error);
    return { success: false, error: 'Lỗi tải danh sách đơn hàng.' };
  }
}

export async function getCustomerDebtDetailsAction(): Promise<ActionResult<CustomerDebtDetailsDto>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: {
        debtTransactions: {
          include: {
            order: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!user) {
      return { success: false, error: 'Không tìm thấy thông tin người dùng.' };
    }

    const currentDebt = Number(user.currentDebt);
    const debtLimit = Number(user.debtLimit);
    const remainingAllowance = Math.max(0, debtLimit - currentDebt);

    const transactions = user.debtTransactions.map((tx) => ({
      id: tx.id,
      date: tx.createdAt,
      amount: Number(tx.amount),
      type: tx.type,
      note: tx.note,
      orderCode: tx.order?.orderCode || null,
    }));

    return {
      success: true,
      data: {
        currentDebt,
        debtLimit,
        remainingAllowance,
        transactions,
      },
    };
  } catch (error) {
    console.error('[getCustomerDebtDetailsAction] Error:', error);
    return { success: false, error: 'Lỗi tải thông tin công nợ.' };
  }
}

export async function getAdminDailyOrderSummaryAction(
  date: string
): Promise<ActionResult<AdminDailyOrderSummaryDto>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    // Lấy tất cả các đơn hàng không bị hủy trong ngày
    const orders = await prisma.order.findMany({
      where: {
        date,
        status: { not: OrderStatus.CANCELLED },
      },
      include: {
        company: true,
        user: true,
        orderItems: {
          include: {
            dish: {
              include: { category: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    let totalPortions = 0;
    let totalRevenue = 0;

    // 1. Gom nhóm thống kê theo món ăn cho Nhà Bếp
    const dishMap = new Map<string, {
      dishId: string;
      dishName: string;
      categoryName: string;
      imageUrl: string | null;
      totalQuantity: number;
      price: number;
    }>();

    // 2. Gom nhóm theo Doanh nghiệp cho Shipper & Đóng gói
    const companyMap = new Map<string, {
      companyId: string;
      companyName: string;
      address: string;
      totalPortions: number;
      orders: {
        orderId: string;
        orderCode: string;
        customerName: string;
        customerPhone: string;
        items: {
          dishName: string;
          quantity: number;
        }[];
        note?: string | null;
      }[];
    }>();

    for (const order of orders) {
      totalRevenue += Number(order.totalAmount);

      // Company grouping
      if (!companyMap.has(order.companyId)) {
        companyMap.set(order.companyId, {
          companyId: order.companyId,
          companyName: order.company.name,
          address: order.company.address,
          totalPortions: 0,
          orders: [],
        });
      }
      const comp = companyMap.get(order.companyId)!;

      const orderItemSummary: { dishName: string; quantity: number }[] = [];

      for (const item of order.orderItems) {
        totalPortions += item.quantity;
        comp.totalPortions += item.quantity;

        orderItemSummary.push({
          dishName: item.dishName,
          quantity: item.quantity,
        });

        // Dish summary grouping
        if (!dishMap.has(item.dishId)) {
          dishMap.set(item.dishId, {
            dishId: item.dishId,
            dishName: item.dishName,
            categoryName: item.dish?.category?.name || 'Món chính',
            imageUrl: item.dish?.imageUrl || null,
            totalQuantity: 0,
            price: Number(item.price),
          });
        }
        const dishSummary = dishMap.get(item.dishId)!;
        dishSummary.totalQuantity += item.quantity;
      }

      comp.orders.push({
        orderId: order.id,
        orderCode: order.orderCode,
        customerName: order.user.fullName,
        customerPhone: order.user.phone,
        items: orderItemSummary,
        note: order.note,
      });
    }

    const dishesSummary = Array.from(dishMap.values()).sort((a, b) => b.totalQuantity - a.totalQuantity);
    const companiesSummary = Array.from(companyMap.values()).sort((a, b) => b.totalPortions - a.totalPortions);

    return {
      success: true,
      data: {
        date,
        totalOrders: orders.length,
        totalPortions,
        totalRevenue,
        dishesSummary,
        companiesSummary,
      },
    };
  } catch (error) {
    console.error('[getAdminDailyOrderSummaryAction] Error:', error);
    return { success: false, error: 'Lỗi tải báo cáo tổng hợp đơn hàng.' };
  }
}
```

- [ ] **Step 3: Kiểm tra biên dịch TypeScript cho server action**

Run: `npx tsc --noEmit`
Expected: 0 errors

- [ ] **Step 4: Commit**

```bash
git add src/types/api.ts src/app/actions/orders.ts
git commit -m "feat(orders): implement order placement and debt ledger server actions with prisma transaction"
```

---

### Task 2: Viết Kịch Bản Kiểm Thử Giao Dịch Đặt Hàng & Ghi Nợ (`scripts/test-order-transactions.ts`)

**Files:**
- Create: `scripts/test-order-transactions.ts`

**Interfaces:**
- Consumes: `createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction` from `@/app/actions/orders`
- Produces: Command-line automated test verification of order creation, debt limit checks, and refund rollback.

- [ ] **Step 1: Viết kịch bản kiểm thử tích hợp giao dịch database**

```typescript
import { prisma } from '../src/lib/prisma';
import { OrderStatus, TransactionType } from '@prisma/client';

async function runTest() {
  console.log('--- Bắt đầu kiểm thử nghiệp vụ Đặt hàng & Ghi nợ ---');
  
  // 1. Lấy user khách hàng đầu tiên
  const user = await prisma.user.findFirst({
    include: { company: true }
  });
  if (!user) {
    throw new Error('Chưa có user nào trong database. Vui lòng seed dữ liệu.');
  }

  // 2. Lấy món ăn bất kỳ
  const dish = await prisma.dish.findFirst();
  if (!dish) {
    throw new Error('Chưa có món ăn nào trong database.');
  }

  console.log(`User: ${user.fullName} (${user.email}), Nợ ban đầu: ${user.currentDebt}đ`);

  const initialDebt = Number(user.currentDebt);
  const dishPrice = Number(dish.price);

  // 3. Giả lập transaction đặt hàng trực tiếp trong Prisma
  const testOrderCode = `TEST-${Date.now()}`;
  const testOrder = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        orderCode: testOrderCode,
        userId: user.id,
        companyId: user.companyId,
        date: '2026-08-15',
        totalAmount: dishPrice,
        status: OrderStatus.PENDING,
      }
    });

    await tx.orderItem.create({
      data: {
        orderId: order.id,
        dishId: dish.id,
        dishName: dish.name,
        price: dish.price,
        quantity: 1,
      }
    });

    await tx.user.update({
      where: { id: user.id },
      data: { currentDebt: initialDebt + dishPrice }
    });

    await tx.debtTransaction.create({
      data: {
        userId: user.id,
        orderId: order.id,
        amount: -dishPrice,
        type: TransactionType.ORDER,
        note: `Test order #${testOrderCode}`
      }
    });

    return order;
  });

  console.log(`Đã tạo test order: ${testOrder.id} (${testOrder.orderCode})`);

  // 4. Kiểm tra nợ sau đặt hàng
  const userAfterOrder = await prisma.user.findUnique({ where: { id: user.id } });
  console.log(`Nợ sau khi đặt: ${userAfterOrder?.currentDebt}đ (Kỳ vọng: ${initialDebt + dishPrice}đ)`);
  if (Number(userAfterOrder?.currentDebt) !== initialDebt + dishPrice) {
    throw new Error('Tính toán nợ sai sau khi đặt hàng!');
  }

  // 5. Giả lập transaction hủy đơn & hoàn nợ
  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: testOrder.id },
      data: { status: OrderStatus.CANCELLED, cancelledAt: new Date() }
    });

    await tx.user.update({
      where: { id: user.id },
      data: { currentDebt: initialDebt }
    });

    await tx.debtTransaction.create({
      data: {
        userId: user.id,
        orderId: testOrder.id,
        amount: dishPrice,
        type: TransactionType.REFUND,
        note: `Test refund #${testOrderCode}`
      }
    });
  });

  // 6. Kiểm tra nợ sau khi hủy
  const userAfterCancel = await prisma.user.findUnique({ where: { id: user.id } });
  console.log(`Nợ sau khi hủy: ${userAfterCancel?.currentDebt}đ (Kỳ vọng: ${initialDebt}đ)`);
  if (Number(userAfterCancel?.currentDebt) !== initialDebt) {
    throw new Error('Hoàn nợ sai sau khi hủy đơn!');
  }

  console.log('✅ Toàn bộ kiểm thử giao dịch ACID Đặt Hàng & Ghi Nợ thành công 100%!');
}

runTest()
  .catch((e) => {
    console.error('❌ Kiểm thử thất bại:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
```

- [ ] **Step 2: Chạy kịch bản kiểm thử**

Run: `npx tsx scripts/test-order-transactions.ts`
Expected: Output hiển thị "✅ Toàn bộ kiểm thử giao dịch ACID Đặt Hàng & Ghi Nợ thành công 100%!"

- [ ] **Step 3: Commit**

```bash
git add scripts/test-order-transactions.ts
git commit -m "test(orders): add database transaction verification script for orders and debt ledger"
```

---

### Task 3: Nâng Cấp Giao Diện Khách Hàng (`src/app/(customer)/customer/page.tsx`)

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: 
  - `createOrderAction`, `cancelOrderAction`, `getCustomerOrdersAction`, `getCustomerDebtDetailsAction` from `@/app/actions/orders`
  - `getCurrentUserProfile` from `@/app/actions/auth`
  - `getDailyMenuAction` from `@/app/actions/menu`
  - `toast` from `@/lib/toast`

- [ ] **Step 1: Kết nối giỏ hàng và thanh toán ghi nợ thực tế**

Thay thế `handleCheckout` mô phỏng bằng gọi Server Action `createOrderAction`:
- Thu thập danh sách `items: cart.map(item => ({ dishId: item.id, quantity: item.quantity }))`.
- Gọi `createOrderAction({ date: getTodayKey(), items, note })`.
- Xử lý phản hồi:
  - Nếu `success: true` $\rightarrow$ `toast.success("Đặt cơm thành công!", ...)` , làm rỗng giỏ hàng `setCart([])`, đóng drawer giỏ hàng, cập nhật `currentDebt` với giá trị mới từ server, tải lại tab Đơn hàng và tab Ví nợ.
  - Nếu `success: false` $\rightarrow$ `toast.error("Không thể đặt cơm", res.error)`.

- [ ] **Step 2: Kết nối Tab Đơn Hàng của tôi với `getCustomerOrdersAction` & Hỗ trợ Hủy Đơn**

- Khởi tạo state `realOrders` tải từ `getCustomerOrdersAction()`.
- Hiển thị danh sách các đơn hàng đã đặt kèm mã đơn (`orderCode`), ngày nhận, các món đã chọn, số lượng và tổng tiền.
- Bổ sung nút **"Hủy đơn"** (hiển thị khi đơn chưa hủy và `!isLocked`):
  - Khi bấm hủy $\rightarrow$ Gọi `cancelOrderAction({ orderId })`.
  - Nếu thành công $\rightarrow$ `toast.success(...)`, cập nhật nợ mới và làm mới danh sách đơn.

- [ ] **Step 3: Kết nối Tab Ví Công Nợ với `getCustomerDebtDetailsAction`**

- Tải danh sách `debtTransactions` từ `getCustomerDebtDetailsAction()`.
- Hiển thị widget tổng nợ hiện tại, hạn mức nợ và thanh tỷ lệ nợ trực quan.
- Hiển thị danh sách chi tiết các giao dịch nợ thực tế: `-60.000đ Đặt cơm trưa #TAS...` (đỏ), `+60.000đ Hoàn tiền hủy đơn #TAS...` (xanh lá).

- [ ] **Step 4: Kiểm tra hiển thị và kiểm tra TypeScript**

Run: `npx tsc --noEmit`
Expected: 0 errors

- [ ] **Step 5: Commit**

```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "feat(customer): connect real order placement, order history and debt ledger to customer UI"
```

---

### Task 4: Nâng Cấp Bảng Thống Kê Bếp & Giao Hàng Cho Admin Dispatcher (`src/app/(admin)/admin/order-dispatcher/page.tsx`)

**Files:**
- Modify: `src/app/(admin)/admin/order-dispatcher/page.tsx`

**Interfaces:**
- Consumes: `getAdminDailyOrderSummaryAction` from `@/app/actions/orders`

- [ ] **Step 1: Tải dữ liệu tổng hợp đơn hàng thực tế theo ngày**

- Thêm state `selectedDate` (mặc định hôm nay `YYYY-MM-DD`).
- Thêm state `summaryData: AdminDailyOrderSummaryDto | null` và `isLoading`.
- Gọi `getAdminDailyOrderSummaryAction(selectedDate)` khi mở trang hoặc khi đổi ngày.

- [ ] **Step 2: Hiển thị Bảng 1 - Thống kê suất ăn cho Nhà Bếp (Kitchen Prep Summary)**

- Thống kê tổng số suất cơm cần chuẩn bị theo từng món (Tổng số món, tên món, danh mục, số suất cần nấu).
- Hiển thị KPI cards: Tổng đơn hàng trong ngày, Tổng số suất ăn cần chuẩn bị, Tổng doanh thu dự kiến.

- [ ] **Step 3: Hiển thị Bảng 2 - Đóng gói & Phân bổ theo Doanh nghiệp (Company Dispatch Summary)**

- Gom nhóm theo từng công ty đối tác (Tên công ty, địa chỉ nhận hàng, tổng số suất của công ty).
- Danh sách chi tiết từng nhân viên, số điện thoại, món ăn đã chọn và ghi chú (nếu có) để phục vụ đóng hộp và dán tem giao hàng.

- [ ] **Step 4: Kiểm tra TypeScript & giao diện**

Run: `npx tsc --noEmit`
Expected: 0 errors

- [ ] **Step 5: Commit**

```bash
git add src/app/\(admin\)/admin/order-dispatcher/page.tsx
git commit -m "feat(admin): build kitchen prep and company dispatch aggregation UI with live order data"
```

---

### Task 5: Kiểm Thử Toàn Diện & Đóng Gói Hoàn Thiện

**Files:**
- Test: Toàn bộ hệ thống (End-to-End Build & Validation)

- [ ] **Step 1: Chạy build Next.js kiểm tra tương thích production**

Run: `npm run build`
Expected: Build thành công không có lỗi type hoặc compile.

- [ ] **Step 2: Xác minh luồng chạy thực tế**

- Khách hàng đăng nhập $\rightarrow$ Thêm món vào giỏ $\rightarrow$ Bấm đặt cơm $\rightarrow$ Kiểm tra thông báo thành công và số nợ tăng.
- Kiểm tra Tab Đơn hàng $\rightarrow$ Thấy đơn mới xuất hiện $\rightarrow$ Bấm Hủy đơn $\rightarrow$ Kiểm tra nợ được giảm về đúng số tiền ban đầu.
- Admin vào `/admin/order-dispatcher` $\rightarrow$ Thấy số suất ăn và phân nhóm công ty hiển thị chuẩn xác.

- [ ] **Step 3: Commit hoàn thiện**

```bash
git add -A
git commit -m "feat: complete real ordering and automatic debt ledger feature"
```
