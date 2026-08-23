'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { OrderStatus } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { DishItemDTO } from './dishes';

export interface DailyMenuItemDTO {
  id: string;
  date: string;
  dishId: string;
  maxQuantity: number | null;
  soldQuantity: number;
  isCutOff: boolean;
  dish: DishItemDTO;
  createdAt: Date;
}

export interface WeeklyDayPlanDto {
  date: string; // YYYY-MM-DD
  dayLabel: string; // "Hôm nay", "Thứ Hai", "Thứ Ba", ...
  dateLabel: string; // "24/08"
  isToday: boolean;
  items: DishItemDTO[];
  userOrder?: {
    orderId: string;
    orderCode: string;
    dishName: string;
    quantity: number;
    totalAmount: number;
    status: OrderStatus;
  } | null;
}

function safeRevalidatePath(path: string, type?: 'page' | 'layout') {
  try {
    revalidatePath(path, type);
  } catch {
    // Called outside Next.js request context (e.g. CLI script / testing)
  }
}

// 1. Lấy danh sách thực đơn của ngày cụ thể (YYYY-MM-DD)
export async function getDailyMenuAction(date: string): Promise<DailyMenuItemDTO[]> {
  try {
    if (!date) return [];

    const items = await prisma.dailyMenuItem.findMany({
      where: { date },
      include: {
        dish: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return items.map((item) => ({
      id: item.id,
      date: item.date,
      dishId: item.dishId,
      maxQuantity: item.maxQuantity,
      soldQuantity: item.soldQuantity,
      isCutOff: item.isCutOff,
      dish: {
        id: item.dish.id,
        categoryId: item.dish.categoryId,
        name: item.dish.name,
        description: item.dish.description,
        price: Number(item.dish.price),
        imageUrl: item.dish.imageUrl,
        isAvailable: item.dish.isAvailable,
        calories: item.dish.calories,
        protein: item.dish.protein ? Number(item.dish.protein) : null,
        carbs: item.dish.carbs ? Number(item.dish.carbs) : null,
        fat: item.dish.fat ? Number(item.dish.fat) : null,
        tags: item.dish.tags,
        category: item.dish.category
          ? {
              id: item.dish.category.id,
              name: item.dish.category.name,
              slug: item.dish.category.slug,
              displayOrder: item.dish.category.displayOrder,
            }
          : undefined,
        createdAt: item.dish.createdAt,
        updatedAt: item.dish.updatedAt,
      },
      createdAt: item.createdAt,
    }));
  } catch (error) {
    console.error('[getDailyMenuAction] Error:', error);
    return [];
  }
}

// 2. Xuất bản thực đơn cho một ngày cụ thể (Lên menu / Đồng bộ)
export async function publishDailyMenuAction(
  date: string,
  dishIds: string[]
): Promise<{ success: boolean; message?: string; count?: number; error?: string }> {
  try {
    const cleanDate = date?.trim();
    if (!cleanDate || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      return { success: false, error: 'Định dạng ngày không hợp lệ (yêu cầu YYYY-MM-DD).' };
    }

    const uniqueDishIds = Array.from(new Set(dishIds.filter(Boolean)));

    await prisma.$transaction(async (tx) => {
      // 1. Xóa các món không còn nằm trong danh sách đã chọn cho ngày này
      await tx.dailyMenuItem.deleteMany({
        where: {
          date: cleanDate,
          dishId: {
            notIn: uniqueDishIds,
          },
        },
      });

      // 2. Tìm các món đã có sẵn trong ngày
      const existingItems = await tx.dailyMenuItem.findMany({
        where: {
          date: cleanDate,
          dishId: {
            in: uniqueDishIds,
          },
        },
        select: { dishId: true },
      });

      const existingDishIds = new Set(existingItems.map((item) => item.dishId));
      const toCreateDishIds = uniqueDishIds.filter((id) => !existingDishIds.has(id));

      // 3. Thêm mới các món chưa có trong ngày
      if (toCreateDishIds.length > 0) {
        await tx.dailyMenuItem.createMany({
          data: toCreateDishIds.map((dishId) => ({
            date: cleanDate,
            dishId,
            soldQuantity: 0,
            isCutOff: false,
          })),
        });
      }
    });

    safeRevalidatePath('/admin/menu-builder');
    safeRevalidatePath('/customer');

    return {
      success: true,
      count: uniqueDishIds.length,
      message: `Đã cập nhật và xuất bản ${uniqueDishIds.length} món ăn vào thực đơn ngày ${cleanDate}!`,
    };
  } catch (error: any) {
    console.error('[publishDailyMenuAction] Error:', error);
    return { success: false, error: error.message || 'Không thể xuất bản thực đơn ngày.' };
  }
}

// 3. Lấy kế hoạch thực đơn trong tuần (7 ngày) kèm đơn đặt trước của user
export async function getWeeklyMenuPlansAction(): Promise<WeeklyDayPlanDto[]> {
  try {
    const today = new Date();
    const dayNames = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

    // 1. Tạo danh sách 7 ngày liên tiếp từ hôm nay
    const datesList: { date: string; dayLabel: string; dateLabel: string; isToday: boolean }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateKey = `${yyyy}-${mm}-${dd}`;
      const dayLabel = i === 0 ? 'Hôm nay' : dayNames[d.getDay()];
      const dateLabel = `${dd}/${mm}`;
      datesList.push({ date: dateKey, dayLabel, dateLabel, isToday: i === 0 });
    }

    const dateKeys = datesList.map((d) => d.date);

    // 2. Query DailyMenuItem cho tất cả các ngày trong tuần
    const dailyItems = await prisma.dailyMenuItem.findMany({
      where: {
        date: { in: dateKeys },
      },
      include: {
        dish: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Gom nhóm món theo ngày
    const dishesByDate = new Map<string, DishItemDTO[]>();
    for (const item of dailyItems) {
      if (!dishesByDate.has(item.date)) {
        dishesByDate.set(item.date, []);
      }
      dishesByDate.get(item.date)!.push({
        id: item.dish.id,
        categoryId: item.dish.categoryId,
        name: item.dish.name,
        description: item.dish.description,
        price: Number(item.dish.price),
        imageUrl: item.dish.imageUrl,
        isAvailable: item.dish.isAvailable,
        calories: item.dish.calories,
        protein: item.dish.protein ? Number(item.dish.protein) : null,
        carbs: item.dish.carbs ? Number(item.dish.carbs) : null,
        fat: item.dish.fat ? Number(item.dish.fat) : null,
        tags: item.dish.tags,
        category: item.dish.category
          ? {
              id: item.dish.category.id,
              name: item.dish.category.name,
              slug: item.dish.category.slug,
              displayOrder: item.dish.category.displayOrder,
            }
          : undefined,
        createdAt: item.dish.createdAt,
        updatedAt: item.dish.updatedAt,
      });
    }

    // 3. Query các đơn hàng của user hiện tại cho các ngày này
    const userOrdersByDate = new Map<string, {
      orderId: string;
      orderCode: string;
      dishName: string;
      quantity: number;
      totalAmount: number;
      status: OrderStatus;
    }>();

    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const orders = await prisma.order.findMany({
          where: {
            userId: user.id,
            date: { in: dateKeys },
            status: { not: OrderStatus.CANCELLED },
          },
          include: {
            orderItems: true,
          },
        });

        for (const order of orders) {
          const dishNames = order.orderItems.map((i) => `${i.dishName} (x${i.quantity})`).join(', ');
          const totalQty = order.orderItems.reduce((s, i) => s + i.quantity, 0);
          userOrdersByDate.set(order.date, {
            orderId: order.id,
            orderCode: order.orderCode,
            dishName: dishNames || 'Suất ăn cơm trưa',
            quantity: totalQty,
            totalAmount: Number(order.totalAmount),
            status: order.status,
          });
        }
      }
    } catch {
      // User not authenticated or running in non-request context
    }

    // 4. Ghép nối kết quả
    return datesList.map((d) => ({
      date: d.date,
      dayLabel: d.dayLabel,
      dateLabel: d.dateLabel,
      isToday: d.isToday,
      items: dishesByDate.get(d.date) || [],
      userOrder: userOrdersByDate.get(d.date) || null,
    }));
  } catch (error) {
    console.error('[getWeeklyMenuPlansAction] Error:', error);
    return [];
  }
}
