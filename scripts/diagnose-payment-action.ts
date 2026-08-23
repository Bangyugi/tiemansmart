import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { PaymentRequestStatus, UserStatus } from '@prisma/client';

async function diagnose() {
  console.log('--- CHẨN ĐOÁN CHI TIẾT TẤT CẢ USER VÀ PAYMENT REQUESTS ---');
  const users = await prisma.user.findMany({
    include: { company: true, paymentRequests: true },
  });

  console.log(`Tìm thấy ${users.length} users trong DB:`);
  for (const u of users) {
    console.log(`- ID: ${u.id} | Email: ${u.email} | Phone: ${u.phone} | Name: ${u.fullName} | Role: ${u.role} | Status: ${u.status} | Debt: ${u.currentDebt} | Requests: ${u.paymentRequests.length}`);
  }

  const allReqs = await prisma.paymentRequest.findMany({
    include: { user: true },
  });
  console.log(`\nTổng số PaymentRequest trong DB: ${allReqs.length}`);
  for (const r of allReqs) {
    console.log(`- Request #${r.requestCode} | User: ${r.user.fullName} (${r.userId}) | Amount: ${r.amount} | Status: ${r.status} | TransferContent: ${r.transferContent}`);
  }
}

diagnose().then(() => prisma.$disconnect());
