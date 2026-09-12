'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { ActionResult } from '@/types/api';
import { PaymentRequestStatus, TransactionType, UserStatus, UserRole } from '@prisma/client';
import { revalidatePath } from 'next/cache';

export interface PaymentRequestDto {
  id: string;
  requestCode: string;
  userId: string;
  userName: string;
  userPhone: string;
  companyName: string;
  currentDebt: number;
  amount: number;
  transferContent: string;
  note?: string | null;
  status: PaymentRequestStatus;
  approvedAt?: Date | null;
  approvedByName?: string | null;
  rejectedReason?: string | null;
  rejectedAt?: Date | null;
  rejectedByName?: string | null;
  createdAt: Date;
}

export interface AdminPaymentRequestsSummaryDto {
  requests: PaymentRequestDto[];
  totalCount: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
}

export interface CustomerPaymentRequestItemDto {
  id: string;
  requestCode: string;
  amount: number;
  transferContent: string;
  note?: string | null;
  status: PaymentRequestStatus;
  rejectedReason?: string | null;
  createdAt: Date;
  approvedAt?: Date | null;
}

export interface DirectCashUserDto {
  id: string;
  fullName: string;
  phone: string;
  companyName: string;
  currentDebt: number;
  debtLimit: number;
}

function generatePaymentRequestCode(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PAY-${yyyy}${mm}${dd}-${randomSuffix}`;
}

/**
 * 1. Khách hàng gửi yêu cầu thanh toán (trạng thái PENDING)
 */
export async function requestDebtPaymentAction(input: {
  amount: number;
  note?: string;
}): Promise<ActionResult<{ requestId: string; requestCode: string; transferContent: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Vui lòng đăng nhập để gửi yêu cầu thanh toán.' };
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!user || user.status !== UserStatus.ACTIVE) {
      return { success: false, error: 'Tài khoản chưa được kích hoạt hoặc đang bị khóa.' };
    }

    const paymentAmount = Number(input.amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return { success: false, error: 'Vui lòng nhập số tiền thanh toán lớn hơn 0đ.' };
    }

    const requestCode = generatePaymentRequestCode();
    // Cú pháp chuyển khoản định dạng: TT <Số điện thoại> <Mã yêu cầu ngắn>
    const shortCode = requestCode.split('-').pop() || 'PAY';
    const transferContent = `TT ${user.phone} ${shortCode}`;

    const newRequest = await prisma.paymentRequest.create({
      data: {
        requestCode,
        userId: user.id,
        amount: paymentAmount,
        transferContent,
        note: input.note?.trim() || null,
        status: PaymentRequestStatus.PENDING,
      },
    });

    revalidatePath('/customer');
    revalidatePath('/admin/financial-reporting');
    revalidatePath('/admin');

    return {
      success: true,
      data: {
        requestId: newRequest.id,
        requestCode: newRequest.requestCode,
        transferContent,
      },
      message: 'Yêu cầu thanh toán đã được gửi tới Admin. Quản trị viên sẽ đối soát và cập nhật số dư trong ít phút.',
    };
  } catch (error: any) {
    console.error('[requestDebtPaymentAction] Error:', error);
    return { success: false, error: error?.message || 'Đã xảy ra lỗi khi tạo yêu cầu thanh toán. Vui lòng thử lại.' };
  }
}

/**
 * 2. Lấy danh sách yêu cầu thanh toán cho Khách hàng
 */
export async function getCustomerPaymentRequestsAction(): Promise<ActionResult<CustomerPaymentRequestItemDto[]>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const requests = await prisma.paymentRequest.findMany({
      where: { userId: authUser.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const result: CustomerPaymentRequestItemDto[] = requests.map((r) => ({
      id: r.id,
      requestCode: r.requestCode,
      amount: Number(r.amount),
      transferContent: r.transferContent,
      note: r.note,
      status: r.status,
      rejectedReason: r.rejectedReason,
      createdAt: r.createdAt,
      approvedAt: r.approvedAt,
    }));

    return { success: true, data: result };
  } catch (error) {
    console.error('[getCustomerPaymentRequestsAction] Error:', error);
    return { success: false, error: 'Lỗi tải lịch sử yêu cầu thanh toán.' };
  }
}

/**
 * 3. Lấy danh sách yêu cầu thanh toán cho Admin
 */
export async function getAdminPaymentRequestsAction(filter?: {
  status?: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';
  search?: string;
}): Promise<ActionResult<AdminPaymentRequestsSummaryDto>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const adminUser = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!adminUser || (adminUser.role !== UserRole.ADMIN && adminUser.role !== UserRole.STAFF)) {
      return { success: false, error: 'Bạn không có quyền quản trị.' };
    }

    // Đếm số lượng theo từng trạng thái
    const [pendingCount, approvedCount, rejectedCount] = await Promise.all([
      prisma.paymentRequest.count({ where: { status: PaymentRequestStatus.PENDING } }),
      prisma.paymentRequest.count({ where: { status: PaymentRequestStatus.APPROVED } }),
      prisma.paymentRequest.count({ where: { status: PaymentRequestStatus.REJECTED } }),
    ]);

    const whereClause: any = {};

    if (filter?.status && filter.status !== 'ALL') {
      whereClause.status = filter.status as PaymentRequestStatus;
    }

    if (filter?.search?.trim()) {
      const s = filter.search.trim();
      whereClause.OR = [
        { requestCode: { contains: s, mode: 'insensitive' } },
        { transferContent: { contains: s, mode: 'insensitive' } },
        { user: { fullName: { contains: s, mode: 'insensitive' } } },
        { user: { phone: { contains: s, mode: 'insensitive' } } },
        { user: { company: { name: { contains: s, mode: 'insensitive' } } } },
      ];
    }

    const requests = await prisma.paymentRequest.findMany({
      where: whereClause,
      include: {
        user: {
          include: { company: true },
        },
        approvedBy: true,
        rejectedBy: true,
      },
      orderBy: [
        // Sắp xếp: PENDING lên đầu tiên, sau đó theo thời gian tạo mới nhất
        { createdAt: 'desc' },
      ],
      take: 100,
    });

    // Sort: PENDING first, then by createdAt desc
    const sortedRequests = [...requests].sort((a, b) => {
      if (a.status === PaymentRequestStatus.PENDING && b.status !== PaymentRequestStatus.PENDING) return -1;
      if (a.status !== PaymentRequestStatus.PENDING && b.status === PaymentRequestStatus.PENDING) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const dtoList: PaymentRequestDto[] = sortedRequests.map((r) => ({
      id: r.id,
      requestCode: r.requestCode,
      userId: r.userId,
      userName: r.user.fullName,
      userPhone: r.user.phone,
      companyName: r.user.company.name,
      currentDebt: Number(r.user.currentDebt),
      amount: Number(r.amount),
      transferContent: r.transferContent,
      note: r.note,
      status: r.status,
      approvedAt: r.approvedAt,
      approvedByName: r.approvedBy?.fullName || null,
      rejectedReason: r.rejectedReason,
      rejectedAt: r.rejectedAt,
      rejectedByName: r.rejectedBy?.fullName || null,
      createdAt: r.createdAt,
    }));

    return {
      success: true,
      data: {
        requests: dtoList,
        totalCount: pendingCount + approvedCount + rejectedCount,
        pendingCount,
        approvedCount,
        rejectedCount,
      },
    };
  } catch (error) {
    console.error('[getAdminPaymentRequestsAction] Error:', error);
    return { success: false, error: 'Lỗi tải danh sách yêu cầu thanh toán cho Admin.' };
  }
}

/**
 * 4. Admin duyệt yêu cầu thanh toán (APPROVE)
 */
export async function approvePaymentRequestAction(input: {
  requestId: string;
  note?: string;
}): Promise<ActionResult<{ requestId: string; newDebt: number; approvedAmount: number }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const adminUser = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!adminUser || (adminUser.role !== UserRole.ADMIN && adminUser.role !== UserRole.STAFF)) {
      return { success: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
    }

    const paymentRequest = await prisma.paymentRequest.findUnique({
      where: { id: input.requestId },
      include: { user: true },
    });

    if (!paymentRequest) {
      return { success: false, error: 'Không tìm thấy yêu cầu thanh toán.' };
    }

    if (paymentRequest.status !== PaymentRequestStatus.PENDING) {
      return {
        success: false,
        error: `Yêu cầu này đã được xử lý trước đó (Trạng thái: ${paymentRequest.status === PaymentRequestStatus.APPROVED ? 'Đã duyệt' : 'Đã từ chối'}).`,
      };
    }

    const amountNum = Number(paymentRequest.amount);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái PENDING -> APPROVED có điều kiện để chống duyệt trùng
      const reqUpdate = await tx.paymentRequest.updateMany({
        where: {
          id: paymentRequest.id,
          status: PaymentRequestStatus.PENDING,
        },
        data: {
          status: PaymentRequestStatus.APPROVED,
          approvedAt: new Date(),
          approvedById: adminUser.id,
        },
      });

      if (reqUpdate.count === 0) {
        throw new Error('Yêu cầu thanh toán này đã được xử lý bởi quản trị viên khác.');
      }

      // 2. Đọc công nợ người dùng mới nhất trong transaction
      const freshUser = await tx.user.findUnique({
        where: { id: paymentRequest.userId },
        select: { currentDebt: true },
      });

      const userCurrentDebtNum = Number(freshUser?.currentDebt || 0);
      const actualPayAmount = Math.min(amountNum, userCurrentDebtNum > 0 ? userCurrentDebtNum : amountNum);

      // 3. Giảm nợ người dùng nguyên tử
      const updatedUser = await tx.user.update({
        where: { id: paymentRequest.userId },
        data: { currentDebt: { decrement: actualPayAmount } },
        select: { currentDebt: true },
      });

      // 4. Tạo bản ghi giao dịch nợ DebtTransaction (loại PAYMENT)
      const debtTx = await tx.debtTransaction.create({
        data: {
          userId: paymentRequest.userId,
          amount: actualPayAmount,
          type: TransactionType.PAYMENT,
          note: input.note?.trim() || `Admin duyệt thanh toán VietQR #${paymentRequest.requestCode} (${Math.round(actualPayAmount).toLocaleString('vi-VN')}đ)`,
          createdById: adminUser.id,
        },
      });

      // 5. Gán debtTransactionId vào PaymentRequest
      await tx.paymentRequest.update({
        where: { id: paymentRequest.id },
        data: { debtTransactionId: debtTx.id },
      });

      // 6. Ghi Audit Log
      await tx.auditLog.create({
        data: {
          userId: adminUser.id,
          action: 'APPROVE_PAYMENT_REQUEST',
          entity: 'PaymentRequest',
          entityId: paymentRequest.id,
          oldData: { status: 'PENDING', amount: amountNum, userDebt: userCurrentDebtNum },
          newData: { status: 'APPROVED', approvedAmount: actualPayAmount, newDebt: Number(updatedUser.currentDebt) },
        },
      });

      return {
        updatedReqId: paymentRequest.id,
        newDebt: Number(updatedUser.currentDebt),
        actualPayAmount,
      };
    });

    revalidatePath('/customer');
    revalidatePath('/admin/financial-reporting');
    revalidatePath('/admin');

    return {
      success: true,
      data: {
        requestId: result.updatedReqId,
        newDebt: result.newDebt,
        approvedAmount: result.actualPayAmount,
      },
      message: `Đã duyệt thanh toán ${Math.round(result.actualPayAmount).toLocaleString('vi-VN')}đ cho khách hàng ${paymentRequest.user.fullName}!`,
    };
  } catch (error: any) {
    console.error('[approvePaymentRequestAction] Error:', error);
    return { success: false, error: error?.message || 'Đã xảy ra lỗi khi duyệt thanh toán. Vui lòng thử lại.' };
  }
}

/**
 * 5. Admin từ chối yêu cầu thanh toán (REJECT)
 */
export async function rejectPaymentRequestAction(input: {
  requestId: string;
  reason: string;
}): Promise<ActionResult<{ requestId: string }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const adminUser = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!adminUser || (adminUser.role !== UserRole.ADMIN && adminUser.role !== UserRole.STAFF)) {
      return { success: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
    }

    if (!input.reason?.trim()) {
      return { success: false, error: 'Vui lòng cung cấp lý do từ chối.' };
    }

    const paymentRequest = await prisma.paymentRequest.findUnique({
      where: { id: input.requestId },
      include: { user: true },
    });

    if (!paymentRequest) {
      return { success: false, error: 'Không tìm thấy yêu cầu thanh toán.' };
    }

    if (paymentRequest.status !== PaymentRequestStatus.PENDING) {
      return {
        success: false,
        error: `Yêu cầu này đã được xử lý trước đó.`,
      };
    }

    await prisma.$transaction(async (tx) => {
      await tx.paymentRequest.update({
        where: { id: paymentRequest.id },
        data: {
          status: PaymentRequestStatus.REJECTED,
          rejectedReason: input.reason.trim(),
          rejectedAt: new Date(),
          rejectedById: adminUser.id,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: adminUser.id,
          action: 'REJECT_PAYMENT_REQUEST',
          entity: 'PaymentRequest',
          entityId: paymentRequest.id,
          oldData: { status: 'PENDING' },
          newData: { status: 'REJECTED', reason: input.reason.trim() },
        },
      });
    });

    revalidatePath('/customer');
    revalidatePath('/admin/financial-reporting');
    revalidatePath('/admin');

    return {
      success: true,
      data: { requestId: paymentRequest.id },
      message: `Đã từ chối yêu cầu thanh toán #${paymentRequest.requestCode}.`,
    };
  } catch (error) {
    console.error('[rejectPaymentRequestAction] Error:', error);
    return { success: false, error: 'Đã xảy ra lỗi khi từ chối yêu cầu thanh toán.' };
  }
}

/**
 * 6. Admin thu tiền mặt trực tiếp tại quầy
 */
export async function adminDirectCashPaymentAction(input: {
  userId: string;
  amount: number;
  note?: string;
}): Promise<ActionResult<{ requestId: string; newDebt: number; paidAmount: number }>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const adminUser = await prisma.user.findUnique({
      where: { id: authUser.id },
    });

    if (!adminUser || (adminUser.role !== UserRole.ADMIN && adminUser.role !== UserRole.STAFF)) {
      return { success: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: input.userId },
      include: { company: true },
    });

    if (!targetUser) {
      return { success: false, error: 'Không tìm thấy người dùng.' };
    }

    const paymentAmount = Number(input.amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      return { success: false, error: 'Số tiền thanh toán không hợp lệ.' };
    }

    const userCurrentDebtNum = Number(targetUser.currentDebt);
    const actualPayAmount = Math.min(paymentAmount, userCurrentDebtNum > 0 ? userCurrentDebtNum : paymentAmount);
    const newDebt = Math.max(0, userCurrentDebtNum - actualPayAmount);
    const requestCode = generatePaymentRequestCode();

    const result = await prisma.$transaction(async (tx) => {
      // 1. Trừ nợ
      await tx.user.update({
        where: { id: targetUser.id },
        data: { currentDebt: newDebt },
      });

      // 2. Tạo bản ghi giao dịch nợ
      const debtTx = await tx.debtTransaction.create({
        data: {
          userId: targetUser.id,
          amount: actualPayAmount,
          type: TransactionType.PAYMENT,
          note: input.note?.trim() || `Thu tiền mặt trực tiếp tại quầy (${Math.round(actualPayAmount).toLocaleString('vi-VN')}đ)`,
          createdById: adminUser.id,
        },
      });

      // 3. Tạo bản ghi PaymentRequest ở trạng thái APPROVED
      const newReq = await tx.paymentRequest.create({
        data: {
          requestCode,
          userId: targetUser.id,
          amount: actualPayAmount,
          transferContent: 'THU TIỀN MẶT TRỰC TIẾP',
          note: input.note?.trim() || 'Thanh toán tiền mặt tại quầy',
          status: PaymentRequestStatus.APPROVED,
          approvedAt: new Date(),
          approvedById: adminUser.id,
          debtTransactionId: debtTx.id,
        },
      });

      // 4. Audit Log
      await tx.auditLog.create({
        data: {
          userId: adminUser.id,
          action: 'DIRECT_CASH_PAYMENT',
          entity: 'PaymentRequest',
          entityId: newReq.id,
          newData: { userId: targetUser.id, amount: actualPayAmount, newDebt },
        },
      });

      return { newReq, newDebt };
    });

    revalidatePath('/customer');
    revalidatePath('/admin/financial-reporting');
    revalidatePath('/admin');

    return {
      success: true,
      data: {
        requestId: result.newReq.id,
        newDebt: result.newDebt,
        paidAmount: actualPayAmount,
      },
      message: `Đã thu tiền mặt ${Math.round(actualPayAmount).toLocaleString('vi-VN')}đ của khách hàng ${targetUser.fullName}!`,
    };
  } catch (error) {
    console.error('[adminDirectCashPaymentAction] Error:', error);
    return { success: false, error: 'Đã xảy ra lỗi khi xử lý thu tiền mặt.' };
  }
}

/**
 * 7. Lấy danh sách khách hàng để Admin chọn thu tiền mặt
 */
export async function getDirectCashUsersListAction(): Promise<ActionResult<DirectCashUserDto[]>> {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const users = await prisma.user.findMany({
      where: {
        role: UserRole.CUSTOMER,
        status: UserStatus.ACTIVE,
      },
      include: {
        company: true,
      },
      orderBy: [
        { currentDebt: 'desc' },
        { fullName: 'asc' },
      ],
      take: 100,
    });

    const result: DirectCashUserDto[] = users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      phone: u.phone,
      companyName: u.company.name,
      currentDebt: Number(u.currentDebt),
      debtLimit: Number(u.debtLimit),
    }));

    return { success: true, data: result };
  } catch (error) {
    console.error('[getDirectCashUsersListAction] Error:', error);
    return { success: false, error: 'Lỗi tải danh sách khách hàng.' };
  }
}
