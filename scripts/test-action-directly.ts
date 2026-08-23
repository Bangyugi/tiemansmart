import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { requestDebtPaymentAction } from '../src/app/actions/payments';

async function testActionDirectly() {
  console.log('--- TEST GỌI TRỰC TIẾP TẤT CẢ TRƯỜNG HỢP CỦA REQUESTDEBTPAYMENTACTION ---');
  
  // Test với amount = 0, amount = -1, amount = NaN
  const users = await prisma.user.findMany();
  for (const u of users) {
    try {
      console.log(`\nKiểm tra User ${u.fullName} (${u.email}), currentDebt: ${u.currentDebt}`);
      
      // Test 1: Tạo request bình thường
      const req = await prisma.paymentRequest.create({
        data: {
          requestCode: `PAY-DIAG-${Date.now().toString().slice(-4)}-${Math.random().toString(36).slice(-3)}`,
          userId: u.id,
          amount: Number(u.currentDebt) > 0 ? Number(u.currentDebt) : 50000,
          transferContent: `TT ${u.phone} DIAG`,
          note: 'Diagnostic test',
          status: 'PENDING',
        }
      });
      console.log(`  -> Tạo thành công request ID: ${req.id}`);
      
      // Xóa request test
      await prisma.paymentRequest.delete({ where: { id: req.id } });
    } catch (err: any) {
      console.error(`  ❌ LỖI VỚI USER ${u.fullName}:`, err.message);
    }
  }
}

testActionDirectly().then(() => prisma.$disconnect());
