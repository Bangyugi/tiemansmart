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

export interface DailyCutoffStatusDto {
  date: string;
  isLocked: boolean;
  isManual: boolean;
  manualStatus?: 'LOCKED' | 'OPEN';
  lockedAt?: string;
  message: string;
}

function safeRevalidatePath(path: string, type?: 'page' | 'layout') {
  try {
    revalidatePath(path, type);
  } catch {
    // Called outside Next.js request context (e.g. CLI script / testing)
  }
}

// 1. Lấy danh sách thực đơn của ngày cụ thể (YYYY-MM-DD)
export async function getDailyMenuAction(
  date: string,
  options?: { fallbackToAvailableDishes?: boolean }
): Promise<DailyMenuItemDTO[]> {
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

    if (items.length > 0) {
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
    }

    // Nếu chưa cấu hình thực đơn riêng cho ngày này, tự động hiển thị toàn bộ món ăn khả dụng của Tiệm
    if (options?.fallbackToAvailableDishes !== false) {
      const activeDishes = await prisma.dish.findMany({
        where: { isAvailable: true },
        include: {
          category: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return activeDishes.map((dish) => ({
        id: `auto-${dish.id}`,
        date,
        dishId: dish.id,
        maxQuantity: null,
        soldQuantity: 0,
        isCutOff: false,
        dish: {
          id: dish.id,
          categoryId: dish.categoryId,
          name: dish.name,
          description: dish.description,
          price: Number(dish.price),
          imageUrl: dish.imageUrl,
          isAvailable: dish.isAvailable,
          calories: dish.calories,
          protein: dish.protein ? Number(dish.protein) : null,
          carbs: dish.carbs ? Number(dish.carbs) : null,
          fat: dish.fat ? Number(dish.fat) : null,
          tags: dish.tags,
          category: dish.category
            ? {
                id: dish.category.id,
                name: dish.category.name,
                slug: dish.category.slug,
                displayOrder: dish.category.displayOrder,
              }
            : undefined,
          createdAt: dish.createdAt,
          updatedAt: dish.updatedAt,
        },
        createdAt: dish.createdAt,
      }));
    }

    return [];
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
      message:
        uniqueDishIds.length > 0
          ? `Đã cập nhật và xuất bản ${uniqueDishIds.length} món ăn vào thực đơn ngày ${cleanDate}!`
          : `Đã dọn sạch thực đơn ngày ${cleanDate} thành công (0 món).`,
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

    // Query active dishes as fallback
    const allActiveDishes = await prisma.dish.findMany({
      where: { isAvailable: true },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });

    const defaultDishesDTO: DishItemDTO[] = allActiveDishes.map((dish) => ({
      id: dish.id,
      categoryId: dish.categoryId,
      name: dish.name,
      description: dish.description,
      price: Number(dish.price),
      imageUrl: dish.imageUrl,
      isAvailable: dish.isAvailable,
      calories: dish.calories,
      protein: dish.protein ? Number(dish.protein) : null,
      carbs: dish.carbs ? Number(dish.carbs) : null,
      fat: dish.fat ? Number(dish.fat) : null,
      tags: dish.tags,
      category: dish.category
        ? {
            id: dish.category.id,
            name: dish.category.name,
            slug: dish.category.slug,
            displayOrder: dish.category.displayOrder,
          }
        : undefined,
      createdAt: dish.createdAt,
      updatedAt: dish.updatedAt,
    }));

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
    return datesList.map((d) => {
      const scheduledDishes = dishesByDate.get(d.date);
      const items = scheduledDishes && scheduledDishes.length > 0 ? scheduledDishes : defaultDishesDTO;
      return {
        date: d.date,
        dayLabel: d.dayLabel,
        dateLabel: d.dateLabel,
        isToday: d.isToday,
        items,
        userOrder: userOrdersByDate.get(d.date) || null,
      };
    });
  } catch (error) {
    console.error('[getWeeklyMenuPlansAction] Error:', error);
    return [];
  }
}

// 4. Lấy trạng thái khóa sổ nhận đơn của một ngày
export async function getDailyCutoffStatusAction(date?: string): Promise<DailyCutoffStatusDto> {
  try {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    const targetDate = (date || todayStr).trim();

    // 1. Kiểm tra SystemSetting cho ngày này
    const setting = await prisma.systemSetting.findUnique({
      where: { id: `cutoff_status_${targetDate}` },
    });

    if (setting) {
      if (setting.value === 'LOCKED') {
        return {
          date: targetDate,
          isLocked: true,
          isManual: true,
          manualStatus: 'LOCKED',
          lockedAt: setting.updatedAt.toISOString(),
          message: 'Hệ thống đã được Quản trị viên chủ động khóa sổ nhận đơn.',
        };
      }
      if (setting.value === 'OPEN') {
        return {
          date: targetDate,
          isLocked: false,
          isManual: true,
          manualStatus: 'OPEN',
          lockedAt: setting.updatedAt.toISOString(),
          message: 'Hệ thống đang mở nhận đơn (Admin đã mở lại nhận đơn).',
        };
      }
    }

    // 2. Kiểm tra cờ isCutOff trên DailyMenuItem
    const cutOffCount = await prisma.dailyMenuItem.count({
      where: { date: targetDate, isCutOff: true },
    });
    if (cutOffCount > 0) {
      return {
        date: targetDate,
        isLocked: true,
        isManual: true,
        message: 'Thực đơn ngày này đã được chốt và khóa sổ.',
      };
    }

    // 3. Xử lý theo thời gian mặc định
    if (targetDate < todayStr) {
      return {
        date: targetDate,
        isLocked: true,
        isManual: false,
        message: 'Ngày này đã qua thời gian phục vụ.',
      };
    }

    if (targetDate > todayStr) {
      return {
        date: targetDate,
        isLocked: false,
        isManual: false,
        message: 'Đang mở nhận đơn đặt trước theo kế hoạch.',
      };
    }

    // 4. Nếu là hôm nay: mặc định kiểm tra mốc 10:00 sáng
    const currentHour = now.getHours();
    if (currentHour >= 10) {
      return {
        date: targetDate,
        isLocked: true,
        isManual: false,
        message: 'Hệ thống đã tự động khóa sổ lúc 10:00 sáng.',
      };
    }

    return {
      date: targetDate,
      isLocked: false,
      isManual: false,
      message: 'Đang nhận đơn (Tự động khóa sổ lúc 10:00 sáng).',
    };
  } catch (error) {
    console.error('[getDailyCutoffStatusAction] Error:', error);
    return {
      date: date || '',
      isLocked: false,
      isManual: false,
      message: 'Không thể kiểm tra trạng thái khóa sổ.',
    };
  }
}

// 5. Admin chuyển đổi trạng thái Khóa / Mở nhận đơn theo ngày
export async function toggleDailyCutoffAction(
  date: string,
  lock: boolean
): Promise<{ success: boolean; isLocked?: boolean; message?: string; error?: string }> {
  try {
    const cleanDate = date?.trim();
    if (!cleanDate || !/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      return { success: false, error: 'Định dạng ngày không hợp lệ (YYYY-MM-DD).' };
    }

    // 1. Xác thực quyền Admin
    const supabase = await createClient();
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Vui lòng đăng nhập với tài khoản Quản trị viên.' };
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!dbUser || dbUser.role !== 'ADMIN') {
      return { success: false, error: 'Bạn không có quyền thay đổi trạng thái khóa sổ hệ thống.' };
    }

    // 2. Cập nhật SystemSetting
    await prisma.systemSetting.upsert({
      where: { id: `cutoff_status_${cleanDate}` },
      update: {
        value: lock ? 'LOCKED' : 'OPEN',
        description: lock
          ? `Chủ động khóa sổ nhận đơn ngày ${cleanDate} bởi Admin`
          : `Chủ động mở lại nhận đơn ngày ${cleanDate} bởi Admin`,
        updatedById: dbUser.id,
      },
      create: {
        id: `cutoff_status_${cleanDate}`,
        value: lock ? 'LOCKED' : 'OPEN',
        description: lock
          ? `Chủ động khóa sổ nhận đơn ngày ${cleanDate} bởi Admin`
          : `Chủ động mở lại nhận đơn ngày ${cleanDate} bởi Admin`,
        updatedById: dbUser.id,
      },
    });

    // 3. Cập nhật tất cả DailyMenuItem của ngày này
    await prisma.dailyMenuItem.updateMany({
      where: { date: cleanDate },
      data: { isCutOff: lock },
    });

    // 4. Ghi AuditLog
    try {
      await prisma.auditLog.create({
        data: {
          userId: dbUser.id,
          action: lock ? 'MANUAL_CUTOFF_LOCK' : 'MANUAL_CUTOFF_UNLOCK',
          entity: 'SystemSetting',
          entityId: `cutoff_status_${cleanDate}`,
          newData: {
            date: cleanDate,
            status: lock ? 'LOCKED' : 'OPEN',
            adminName: dbUser.fullName,
            adminEmail: dbUser.email,
          },
        },
      });
    } catch {
      // Bỏ qua lỗi audit log nếu có
    }

    // 5. Revalidate cache cho các trang liên quan
    safeRevalidatePath('/admin/order-dispatcher');
    safeRevalidatePath('/admin/menu-builder');
    safeRevalidatePath('/customer');

    return {
      success: true,
      isLocked: lock,
      message: lock
        ? `Đã khóa sổ nhận đơn cho ngày ${cleanDate}. Khách hàng không thể đặt thêm hoặc hủy đơn cho ngày này.`
        : `Đã mở lại nhận đơn cho ngày ${cleanDate}. Khách hàng có thể tiếp tục đặt món.`,
    };
  } catch (error: any) {
    console.error('[toggleDailyCutoffAction] Error:', error);
    return {
      success: false,
      error: error.message || 'Không thể cập nhật trạng thái khóa sổ.',
    };
  }
}
