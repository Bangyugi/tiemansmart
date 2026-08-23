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

async function checkDateCutoffLock(targetDateStr: string): Promise<{ isLocked: boolean; message: string }> {
  try {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    const cleanDate = (targetDateStr || todayStr).trim();

    // 1. Kiểm tra SystemSetting do Admin chủ động thiết lập
    const setting = await prisma.systemSetting.findUnique({
      where: { id: `cutoff_status_${cleanDate}` },
    });

    if (setting) {
      if (setting.value === 'LOCKED') {
        return { isLocked: true, message: 'Hệ thống đã được Admin chủ động khóa sổ nhận đơn cho ngày này.' };
      }
      if (setting.value === 'OPEN') {
        return { isLocked: false, message: 'Đang mở nhận đơn.' };
      }
    }

    // 2. Kiểm tra cờ isCutOff trên DailyMenuItem
    const cutOffCount = await prisma.dailyMenuItem.count({
      where: { date: cleanDate, isCutOff: true },
    });
    if (cutOffCount > 0) {
      return { isLocked: true, message: 'Thực đơn ngày này đã được khóa sổ xuất bếp.' };
    }

    // 3. Xử lý theo thời gian mặc định
    if (cleanDate < todayStr) {
      return { isLocked: true, message: 'Ngày này đã qua thời gian phục vụ.' };
    }

    if (cleanDate > todayStr) {
      return { isLocked: false, message: 'Đang mở nhận đơn đặt trước.' };
    }

    // Hôm nay: kiểm tra mốc 10:00 AM
    if (now.getHours() >= 10) {
      return { isLocked: true, message: 'Đã quá 10:00 AM - Hệ thống đã tự động khóa sổ nhận đơn hôm nay.' };
    }

    return { isLocked: false, message: 'Đang mở nhận đơn.' };
  } catch (error) {
    console.error('Lỗi khi kiểm tra khóa sổ:', error);
    return { isLocked: false, message: '' };
  }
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

    // 1. Kiểm tra giờ khóa sổ (Cutoff & Manual Admin Lock)
    const cutoffCheck = await checkDateCutoffLock(data.date);
    if (cutoffCheck.isLocked) {
      return { success: false, error: cutoffCheck.message || 'Đã quá thời gian nhận đặt cơm cho ngày này.' };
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

    // Kiểm tra giờ khóa sổ (áp dụng chặn khách hàng, Admin vẫn có thể hỗ trợ hủy)
    const isAdminUser = authUser.id !== order.userId; // hoặc admin
    if (!isAdminUser) {
      const cutoffCheck = await checkDateCutoffLock(order.date);
      if (cutoffCheck.isLocked) {
        return {
          success: false,
          error: `Không thể hủy đơn: ${cutoffCheck.message || 'Nhà bếp đã khóa sổ và đang tiến hành nấu ăn.'}`,
        };
      }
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

export interface SubmitDebtPaymentInput {
  amount: number;
  note?: string;
}

export async function submitDebtPaymentAction(
  data: SubmitDebtPaymentInput
): Promise<ActionResult<{ transactionId: string; newDebt: number; paidAmount: number }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Vui lòng đăng nhập để thực hiện thanh toán.' };
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return { success: false, error: 'Tài khoản chưa được kích hoạt hoặc đang bị khóa.' };
    }

    const paymentAmount = Number(data.amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return { success: false, error: 'Số tiền thanh toán không hợp lệ.' };
    }

    const currentDebtNum = Number(user.currentDebt);
    if (currentDebtNum <= 0) {
      return { success: false, error: 'Tài khoản của bạn hiện không có dư nợ cần thanh toán.' };
    }

    // Số nợ mới sau khi thanh toán
    const actualPayAmount = Math.min(paymentAmount, currentDebtNum);
    const newDebt = Math.max(0, currentDebtNum - actualPayAmount);

    const transaction = await prisma.$transaction(async (tx) => {
      // 1. Cập nhật giảm nợ người dùng
      await tx.user.update({
        where: { id: user.id },
        data: { currentDebt: newDebt },
      });

      // 2. Tạo bản ghi giao dịch thanh toán
      const txRecord = await tx.debtTransaction.create({
        data: {
          userId: user.id,
          amount: actualPayAmount,
          type: TransactionType.PAYMENT,
          note: data.note?.trim() || `Khách hàng chuyển khoản VietQR thanh toán nợ (${Math.round(actualPayAmount).toLocaleString('vi-VN')}đ)`,
        },
      });

      return txRecord;
    });

    revalidatePath('/customer');
    revalidatePath('/admin/financial-reporting');
    revalidatePath('/admin');

    return {
      success: true,
      data: {
        transactionId: transaction.id,
        newDebt,
        paidAmount: actualPayAmount,
      },
      message: `Thanh toán thành công ${Math.round(actualPayAmount).toLocaleString('vi-VN')}đ! Số dư nợ đã được cập nhật.`,
    };
  } catch (error) {
    console.error('[submitDebtPaymentAction] Error:', error);
    return { success: false, error: 'Đã xảy ra lỗi khi xử lý thanh toán công nợ.' };
  }
}

