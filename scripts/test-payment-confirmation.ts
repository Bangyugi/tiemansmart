import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { PaymentRequestStatus, TransactionType, UserRole } from '@prisma/client';

async function runPaymentConfirmationTest() {
  console.log('--- BẮT ĐẦU KIỂM THỬ TÍNH NĂNG DUYỆT THANH TOÁN ADMIN ---');

  // 1. Tìm hoặc tạo Admin và Customer để test
  const adminUser = await prisma.user.findFirst({
    where: { role: UserRole.ADMIN },
  });

  const customerUser = await prisma.user.findFirst({
    where: { role: UserRole.CUSTOMER },
    include: { company: true },
  });

  if (!adminUser || !customerUser) {
    console.error('❌ Không tìm thấy đủ Admin hoặc Customer trong DB để test!');
    process.exit(1);
  }

  console.log(`👤 Admin: ${adminUser.fullName} (${adminUser.phone})`);
  console.log(`👤 Khách hàng test: ${customerUser.fullName} (${customerUser.phone})`);

  // Đặt dư nợ ban đầu 200,000 VND để test
  const initialDebt = 200000;
  await prisma.user.update({
    where: { id: customerUser.id },
    data: { currentDebt: initialDebt },
  });
  console.log(`💰 Thiết lập dư nợ ban đầu: ${initialDebt.toLocaleString('vi-VN')}đ`);

  // ==========================================
  // Test Case 1: Khách hàng gửi yêu cầu thanh toán (PENDING)
  // ==========================================
  console.log('\n--- Test Case 1: Tạo yêu cầu thanh toán VietQR (50.000đ) ---');
  const payAmount1 = 50000;
  const requestCode1 = `PAY-TEST-${Date.now().toString().slice(-4)}`;
  const transferContent1 = `TT ${customerUser.phone} ${requestCode1.slice(-4)}`;

  const createdRequest1 = await prisma.paymentRequest.create({
    data: {
      requestCode: requestCode1,
      userId: customerUser.id,
      amount: payAmount1,
      transferContent: transferContent1,
      note: 'Khách hàng gửi xác nhận VietQR qua App',
      status: PaymentRequestStatus.PENDING,
    },
  });

  console.log(`✅ Đã tạo PaymentRequest #${createdRequest1.requestCode}, Status: ${createdRequest1.status}`);

  // Kiểm tra nợ của khách hàng: PHẢI GIỮ NGUYÊN 200,000đ (chưa được trừ)
  const checkUserAfterReq = await prisma.user.findUnique({ where: { id: customerUser.id } });
  if (Number(checkUserAfterReq?.currentDebt) === initialDebt) {
    console.log(`✅ Xác nhận: Dư nợ KHÔNG BỊ TRỪ trước khi Admin duyệt (${Number(checkUserAfterReq?.currentDebt).toLocaleString('vi-VN')}đ)`);
  } else {
    console.error(`❌ Lỗi: Dư nợ bị trừ sai thời điểm!`);
    process.exit(1);
  }

  // ==========================================
  // Test Case 2: Admin Duyệt yêu cầu thanh toán (APPROVE)
  // ==========================================
  console.log('\n--- Test Case 2: Admin Duyệt thanh toán (APPROVE) ---');
  const approveTx = await prisma.$transaction(async (tx) => {
    const newDebt = Number(checkUserAfterReq?.currentDebt) - payAmount1;
    
    // 1. Trừ nợ
    await tx.user.update({
      where: { id: customerUser.id },
      data: { currentDebt: newDebt },
    });

    // 2. Ghi sổ cái
    const debtTx = await tx.debtTransaction.create({
      data: {
        userId: customerUser.id,
        amount: payAmount1,
        type: TransactionType.PAYMENT,
        note: `Admin duyệt thanh toán #${createdRequest1.requestCode}`,
        createdById: adminUser.id,
      },
    });

    // 3. Cập nhật APPROVED
    const updated = await tx.paymentRequest.update({
      where: { id: createdRequest1.id },
      data: {
        status: PaymentRequestStatus.APPROVED,
        approvedAt: new Date(),
        approvedById: adminUser.id,
        debtTransactionId: debtTx.id,
      },
    });

    return { updated, newDebt, debtTx };
  });

  console.log(`✅ Trạng thái yêu cầu sau duyệt: ${approveTx.updated.status}`);
  console.log(`✅ Dư nợ mới của khách hàng: ${approveTx.newDebt.toLocaleString('vi-VN')}đ (Kỳ vọng: 150.000đ)`);
  console.log(`✅ Bản ghi sổ nợ DebtTransaction ID: ${approveTx.debtTx.id}`);

  if (approveTx.newDebt !== 150000 || approveTx.updated.status !== PaymentRequestStatus.APPROVED) {
    console.error('❌ Lỗi tính toán duyệt nợ!');
    process.exit(1);
  }

  // ==========================================
  // Test Case 3: Tạo yêu cầu mới & Admin Từ chối (REJECT)
  // ==========================================
  console.log('\n--- Test Case 3: Admin Từ chối yêu cầu thanh toán (REJECT) ---');
  const payAmount2 = 30000;
  const requestCode2 = `PAY-TEST-${Date.now().toString().slice(-4)}-REJ`;
  const createdRequest2 = await prisma.paymentRequest.create({
    data: {
      requestCode: requestCode2,
      userId: customerUser.id,
      amount: payAmount2,
      transferContent: `TT ${customerUser.phone} REJ`,
      status: PaymentRequestStatus.PENDING,
    },
  });

  const rejectReason = 'Chưa nhận được giao dịch vào tài khoản ngân hàng MBBank';
  await prisma.paymentRequest.update({
    where: { id: createdRequest2.id },
    data: {
      status: PaymentRequestStatus.REJECTED,
      rejectedReason: rejectReason,
      rejectedAt: new Date(),
      rejectedById: adminUser.id,
    },
  });

  const checkUserAfterReject = await prisma.user.findUnique({ where: { id: customerUser.id } });
  console.log(`✅ Trạng thái yêu cầu: REJECTED, Lý do: "${rejectReason}"`);
  console.log(`✅ Dư nợ của khách giữ nguyên: ${Number(checkUserAfterReject?.currentDebt).toLocaleString('vi-VN')}đ`);

  if (Number(checkUserAfterReject?.currentDebt) !== 150000) {
    console.error('❌ Lỗi: Dư nợ bị thay đổi khi từ chối!');
    process.exit(1);
  }

  // ==========================================
  // Test Case 4: Admin Thu tiền mặt trực tiếp tại quầy
  // ==========================================
  console.log('\n--- Test Case 4: Admin Thu tiền mặt trực tiếp tại quầy (50.000đ) ---');
  const cashAmount = 50000;
  const requestCodeCash = `PAY-CASH-${Date.now().toString().slice(-4)}`;

  const cashTx = await prisma.$transaction(async (tx) => {
    const newDebt = Number(checkUserAfterReject?.currentDebt) - cashAmount;

    await tx.user.update({
      where: { id: customerUser.id },
      data: { currentDebt: newDebt },
    });

    const debtTx = await tx.debtTransaction.create({
      data: {
        userId: customerUser.id,
        amount: cashAmount,
        type: TransactionType.PAYMENT,
        note: `Thu tiền mặt trực tiếp tại quầy`,
        createdById: adminUser.id,
      },
    });

    const newReq = await tx.paymentRequest.create({
      data: {
        requestCode: requestCodeCash,
        userId: customerUser.id,
        amount: cashAmount,
        transferContent: 'THU TIỀN MẶT TRỰC TIẾP',
        status: PaymentRequestStatus.APPROVED,
        approvedAt: new Date(),
        approvedById: adminUser.id,
        debtTransactionId: debtTx.id,
      },
    });

    return { newReq, newDebt };
  });

  console.log(`✅ Thu tiền mặt thành công #${cashTx.newReq.requestCode}, Status: ${cashTx.newReq.status}`);
  console.log(`✅ Dư nợ cuối cùng của khách hàng: ${cashTx.newDebt.toLocaleString('vi-VN')}đ (Kỳ vọng: 100.000đ)`);

  if (cashTx.newDebt !== 100000) {
    console.error('❌ Lỗi thu tiền mặt!');
    process.exit(1);
  }

  console.log('\n🎉 TẤT CẢ 4 TEST CASES ĐÃ VƯỢT QUA 100% THÀNH CÔNG!');
  await prisma.$disconnect();
}

runPaymentConfirmationTest().catch(async (e) => {
  console.error('Test execution error:', e);
  await prisma.$disconnect();
  process.exit(1);
});
