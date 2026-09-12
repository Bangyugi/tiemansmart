import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';
import { UserRole } from '@prisma/client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();

    if (!authUser) {
      return NextResponse.json(
        { success: false, error: 'Chưa đăng nhập.' },
        { status: 401 }
      );
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { role: true },
    });

    if (!dbUser || (dbUser.role !== UserRole.ADMIN && dbUser.role !== UserRole.STAFF)) {
      return NextResponse.json(
        { success: false, error: 'Bạn không có quyền tải lên hình ảnh món ăn.' },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'Không tìm thấy tệp tin hình ảnh.' },
        { status: 400 }
      );
    }

    // Validate size (tối đa 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: 'Kích thước ảnh tối đa là 5MB.' },
        { status: 400 }
      );
    }

    const rawExt = file.name.split('.').pop()?.toLowerCase() || '';
    const fileExt = ALLOWED_EXTS.includes(rawExt) ? rawExt : 'png';
    const contentType = ALLOWED_MIME_TYPES.includes(file.type) ? file.type : 'image/jpeg';

    if (!ALLOWED_MIME_TYPES.includes(file.type) && !ALLOWED_EXTS.includes(rawExt)) {
      return NextResponse.json(
        { success: false, error: 'Định dạng tệp không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP, GIF.' },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    const storageClient = adminClient || supabase;

    const fileName = `dish-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data: uploadData, error: uploadError } = await storageClient.storage
      .from('dishes')
      .upload(fileName, buffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error('[API /api/upload] Storage error:', uploadError);
      return NextResponse.json(
        { success: false, error: uploadError.message || 'Không thể tải ảnh lên kho lưu trữ.' },
        { status: 500 }
      );
    }

    const { data: urlData } = storageClient.storage.from('dishes').getPublicUrl(uploadData.path);

    return NextResponse.json({
      success: true,
      publicUrl: urlData.publicUrl,
    });
  } catch (error: any) {
    console.error('[API /api/upload] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Lỗi xử lý tải hình ảnh.' },
      { status: 500 }
    );
  }
}
