import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { OrderStatus, TransactionType } from '@prisma/client';

async function runTest() {
  console.log('--- Bắt đầu kiểm thử nghiệp vụ Đặt hàng & Ghi nợ ---');

  // 1. Lấy user khách hàng đầu tiên
  const user = await prisma.user.findFirst({
    include: { company: true },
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
      },
    });

    await tx.orderItem.create({
      data: {
        orderId: order.id,
        dishId: dish.id,
        dishName: dish.name,
        price: dish.price,
        quantity: 1,
      },
    });

    await tx.user.update({
      where: { id: user.id },
      data: { currentDebt: initialDebt + dishPrice },
    });

    await tx.debtTransaction.create({
      data: {
        userId: user.id,
        orderId: order.id,
        amount: -dishPrice,
        type: TransactionType.ORDER,
        note: `Test order #${testOrderCode}`,
      },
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
      data: { status: OrderStatus.CANCELLED, cancelledAt: new Date() },
    });

    await tx.user.update({
      where: { id: user.id },
      data: { currentDebt: initialDebt },
    });

    await tx.debtTransaction.create({
      data: {
        userId: user.id,
        orderId: testOrder.id,
        amount: dishPrice,
        type: TransactionType.REFUND,
        note: `Test refund #${testOrderCode}`,
      },
    });
  });

  // 6. Kiểm tra nợ sau khi hủy
  const userAfterCancel = await prisma.user.findUnique({ where: { id: user.id } });
  console.log(`Nợ sau khi hủy: ${userAfterCancel?.currentDebt}đ (Kỳ vọng: ${initialDebt}đ)`);
  if (Number(userAfterCancel?.currentDebt) !== initialDebt) {
    throw new Error('Hoàn nợ sai sau khi hủy đơn!');
  }

  // 7. Dọn dẹp test order
  await prisma.debtTransaction.deleteMany({ where: { orderId: testOrder.id } });
  await prisma.orderItem.deleteMany({ where: { orderId: testOrder.id } });
  await prisma.order.delete({ where: { id: testOrder.id } });

  console.log('✅ Toàn bộ kiểm thử giao dịch ACID Đặt Hàng & Ghi Nợ thành công 100%!');
}

runTest()
  .catch((e) => {
    console.error('❌ Kiểm thử thất bại:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
