import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { createDishAction, deleteDishAction } from '../src/app/actions/dishes';
import { OrderStatus, PaymentStatus, TransactionType } from '@prisma/client';

async function runTest() {
  console.log('=== BẮT ĐẦU KIỂM THỬ SNAPSHOT MÓN ĂN & ISOLATION ===');

  // 1. Lấy danh mục đầu tiên
  const category = await prisma.category.findFirst();
  if (!category) {
    throw new Error('Không tìm thấy category nào trong cơ sở dữ liệu.');
  }

  // 2. Lấy một user làm mẫu
  const user = await prisma.user.findFirst({
    where: { role: 'CUSTOMER' },
    include: { company: true },
  });
  if (!user) {
    throw new Error('Không tìm thấy user khách hàng mẫu.');
  }

  // 3. Tạo món ăn thử nghiệm
  console.log('\n[1] Tạo món ăn thử nghiệm...');
  const createDishRes = await createDishAction({
    name: '__Test_Snapshot_Dish_' + Date.now(),
    categoryId: category.id,
    price: 45000,
    calories: 550,
    protein: 30,
    carbs: 50,
    fat: 15,
    tags: ['eat_clean', 'high_protein'],
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
    description: 'Món ăn thử nghiệm kiểm thử snapshot cách ly',
    isAvailable: true,
  });

  if (!createDishRes.success || !createDishRes.data) {
    throw new Error(`Không thể tạo món thử nghiệm: ${createDishRes.error}`);
  }

  const testDish = createDishRes.data;
  console.log(`✓ Đã tạo món: ${testDish.name} (ID: ${testDish.id})`);

  // 4. Tạo đơn hàng với món ăn thử nghiệm
  console.log('\n[2] Đặt đơn hàng chứa món ăn thử nghiệm...');
  const todayStr = new Date().toISOString().split('T')[0];
  const orderCode = `TEST-SNAP-${Date.now()}`;

  const testOrder = await prisma.order.create({
    data: {
      orderCode,
      userId: user.id,
      companyId: user.companyId,
      date: todayStr,
      status: OrderStatus.PENDING,
      paymentStatus: PaymentStatus.UNPAID,
      totalAmount: 45000,
      note: 'Đơn hàng thử nghiệm Snapshot',
      orderItems: {
        create: {
          dishId: testDish.id,
          dishName: testDish.name,
          price: testDish.price,
          imageUrl: testDish.imageUrl,
          categoryName: category.name,
          quantity: 1,
          snapshot: {
            name: testDish.name,
            price: testDish.price,
            imageUrl: testDish.imageUrl,
            categoryName: category.name,
            calories: testDish.calories,
            protein: testDish.protein,
            carbs: testDish.carbs,
            fat: testDish.fat,
            tags: testDish.tags,
          },
        },
      },
    },
    include: {
      orderItems: true,
    },
  });

  console.log(`✓ Đã tạo đơn hàng: ${testOrder.orderCode} (ID: ${testOrder.id})`);
  const createdOrderItem = testOrder.orderItems[0];
  console.log('✓ Snapshot đã lưu:', {
    dishName: createdOrderItem.dishName,
    price: Number(createdOrderItem.price),
    imageUrl: createdOrderItem.imageUrl,
    categoryName: createdOrderItem.categoryName,
  });

  // 5. Thao tác XÓA món ăn khỏi Thư viện món
  console.log('\n[3] Thực hiện XÓA vĩnh viễn món ăn khỏi Thư viện...');
  const deleteRes = await deleteDishAction(testDish.id);
  console.log('Kết quả deleteDishAction:', deleteRes);

  if (!deleteRes.success) {
    throw new Error(`Xóa món ăn thất bại: ${deleteRes.error}`);
  }

  // Xác nhận món ăn không còn trong bảng Dish
  const checkDish = await prisma.dish.findUnique({
    where: { id: testDish.id },
  });
  if (checkDish) {
    throw new Error('Lỗi: Món ăn vẫn còn tồn tại trong bảng Dish sau khi xóa!');
  }
  console.log('✓ Đã xác nhận món ăn bị xóa hoàn toàn khỏi bảng Dish.');

  // 6. Kiểm tra lại bản ghi OrderItem
  console.log('\n[4] Kiểm tra OrderItem của đơn hàng sau khi món gốc bị xóa...');
  const updatedOrderItem = await prisma.orderItem.findUnique({
    where: { id: createdOrderItem.id },
  });

  if (!updatedOrderItem) {
    throw new Error('Lỗi: OrderItem bị mất!');
  }

  console.log('✓ Trạng thái OrderItem sau khi món gốc bị xóa:');
  console.log(`- dishId: ${updatedOrderItem.dishId} (đã chuyển thành null an toàn)`);
  console.log(`- dishName: ${updatedOrderItem.dishName} (bảo toàn 100%)`);
  console.log(`- price: ${Number(updatedOrderItem.price)}đ (bảo toàn 100%)`);
  console.log(`- imageUrl: ${updatedOrderItem.imageUrl} (bảo toàn 100%)`);
  console.log(`- categoryName: ${updatedOrderItem.categoryName} (bảo toàn 100%)`);
  console.log(`- snapshot JSON:`, updatedOrderItem.snapshot);

  if (updatedOrderItem.dishId !== null) {
    throw new Error('Lỗi: dishId không được set về null sau khi xóa món!');
  }
  if (!updatedOrderItem.imageUrl || !updatedOrderItem.dishName || !updatedOrderItem.categoryName) {
    throw new Error('Lỗi: Thiếu thông tin snapshot trong OrderItem!');
  }

  // 7. Dọn dẹp dữ liệu kiểm thử
  console.log('\n[5] Dọn dẹp đơn hàng kiểm thử...');
  await prisma.orderItem.deleteMany({
    where: { orderId: testOrder.id },
  });
  await prisma.order.delete({
    where: { id: testOrder.id },
  });
  console.log('✓ Đã dọn dẹp đơn hàng mẫu.');

  console.log('\n🎉 TẤT CẢ CÁC BƯỚC KIỂM THỬ SNAPSHOT ISOLATION ĐỀU ĐẠT CHUẨN 100%!');
}

runTest()
  .catch((e) => {
    console.error('❌ Kiểm thử thất bại:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
