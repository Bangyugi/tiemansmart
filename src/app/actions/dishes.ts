'use server';

import { prisma } from '@/lib/prisma';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { revalidatePath } from 'next/cache';

export interface DishInputPayload {
  name: string;
  categoryId: string;
  price: number;
  description?: string;
  imageUrl?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  tags?: string[];
  isAvailable?: boolean;
}

export interface DishItemDTO {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  tags: string[];
  category?: {
    id: string;
    name: string;
    slug: string;
    displayOrder: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// 1. Lấy danh sách toàn bộ danh mục món ăn
export async function getCategoriesAction() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    return categories;
  } catch (error) {
    console.error('[getCategoriesAction] Error:', error);
    return [];
  }
}

// 2. Lấy danh sách món ăn thư viện (cho Admin hoặc tìm kiếm)
export async function getDishesAction(filter?: { search?: string; categoryId?: string }): Promise<DishItemDTO[]> {
  try {
    const whereClause: any = {};

    if (filter?.categoryId && filter.categoryId !== 'All') {
      whereClause.categoryId = filter.categoryId;
    }

    if (filter?.search?.trim()) {
      whereClause.OR = [
        { name: { contains: filter.search.trim(), mode: 'insensitive' } },
        { description: { contains: filter.search.trim(), mode: 'insensitive' } },
      ];
    }

    const dishes = await prisma.dish.findMany({
      where: whereClause,
      include: {
        category: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return dishes.map((d) => ({
      id: d.id,
      categoryId: d.categoryId,
      name: d.name,
      description: d.description,
      price: Number(d.price),
      imageUrl: d.imageUrl,
      isAvailable: d.isAvailable,
      calories: d.calories,
      protein: d.protein ? Number(d.protein) : null,
      carbs: d.carbs ? Number(d.carbs) : null,
      fat: d.fat ? Number(d.fat) : null,
      tags: d.tags,
      category: d.category
        ? {
            id: d.category.id,
            name: d.category.name,
            slug: d.category.slug,
            displayOrder: d.category.displayOrder,
          }
        : undefined,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));
  } catch (error) {
    console.error('[getDishesAction] Error:', error);
    return [];
  }
}

function safeRevalidatePath(path: string, type?: 'page' | 'layout') {
  try {
    revalidatePath(path, type);
  } catch {
    // Called outside Next.js request context (e.g. CLI script / testing)
  }
}

// 3. Tạo món ăn mới
export async function createDishAction(payload: DishInputPayload): Promise<{
  success: boolean;
  data?: DishItemDTO;
  error?: string;
}> {
  try {
    const cleanName = payload.name?.trim();
    if (!cleanName) {
      return { success: false, error: 'Tên món ăn không được để trống.' };
    }

    if (!payload.categoryId) {
      return { success: false, error: 'Vui lòng chọn danh mục cho món ăn.' };
    }

    const price = Number(payload.price);
    if (isNaN(price) || price < 0) {
      return { success: false, error: 'Giá bán món ăn không hợp lệ.' };
    }

    const created = await prisma.dish.create({
      data: {
        name: cleanName,
        categoryId: payload.categoryId,
        price: price,
        description: payload.description?.trim() || null,
        imageUrl: payload.imageUrl?.trim() || null,
        calories: payload.calories !== undefined ? Number(payload.calories) : null,
        protein: payload.protein !== undefined ? Number(payload.protein) : null,
        carbs: payload.carbs !== undefined ? Number(payload.carbs) : null,
        fat: payload.fat !== undefined ? Number(payload.fat) : null,
        tags: payload.tags || [],
        isAvailable: payload.isAvailable ?? true,
      },
      include: {
        category: true,
      },
    });

    safeRevalidatePath('/admin/menu-builder');
    safeRevalidatePath('/customer');

    return {
      success: true,
      data: {
        id: created.id,
        categoryId: created.categoryId,
        name: created.name,
        description: created.description,
        price: Number(created.price),
        imageUrl: created.imageUrl,
        isAvailable: created.isAvailable,
        calories: created.calories,
        protein: created.protein ? Number(created.protein) : null,
        carbs: created.carbs ? Number(created.carbs) : null,
        fat: created.fat ? Number(created.fat) : null,
        tags: created.tags,
        category: created.category,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      },
    };
  } catch (error: any) {
    console.error('[createDishAction] Error:', error);
    return { success: false, error: error.message || 'Không thể tạo món ăn mới.' };
  }
}

// 4. Cập nhật thông tin món ăn
export async function updateDishAction(
  id: string,
  payload: Partial<DishInputPayload>
): Promise<{ success: boolean; data?: DishItemDTO; error?: string }> {
  try {
    if (!id) {
      return { success: false, error: 'Thiếu ID món ăn cần cập nhật.' };
    }

    const updateData: any = {};
    if (payload.name !== undefined) updateData.name = payload.name.trim();
    if (payload.categoryId !== undefined) updateData.categoryId = payload.categoryId;
    if (payload.price !== undefined) updateData.price = Number(payload.price);
    if (payload.description !== undefined) updateData.description = payload.description.trim() || null;
    if (payload.imageUrl !== undefined) updateData.imageUrl = payload.imageUrl.trim() || null;
    if (payload.calories !== undefined) updateData.calories = payload.calories !== null ? Number(payload.calories) : null;
    if (payload.protein !== undefined) updateData.protein = payload.protein !== null ? Number(payload.protein) : null;
    if (payload.carbs !== undefined) updateData.carbs = payload.carbs !== null ? Number(payload.carbs) : null;
    if (payload.fat !== undefined) updateData.fat = payload.fat !== null ? Number(payload.fat) : null;
    if (payload.tags !== undefined) updateData.tags = payload.tags;
    if (payload.isAvailable !== undefined) updateData.isAvailable = payload.isAvailable;

    const updated = await prisma.dish.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    safeRevalidatePath('/admin/menu-builder');
    safeRevalidatePath('/customer');

    return {
      success: true,
      data: {
        id: updated.id,
        categoryId: updated.categoryId,
        name: updated.name,
        description: updated.description,
        price: Number(updated.price),
        imageUrl: updated.imageUrl,
        isAvailable: updated.isAvailable,
        calories: updated.calories,
        protein: updated.protein ? Number(updated.protein) : null,
        carbs: updated.carbs ? Number(updated.carbs) : null,
        fat: updated.fat ? Number(updated.fat) : null,
        tags: updated.tags,
        category: updated.category,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    };
  } catch (error: any) {
    console.error('[updateDishAction] Error:', error);
    return { success: false, error: error.message || 'Không thể cập nhật món ăn.' };
  }
}

// 5. Xóa món ăn khỏi Thư viện (Kiểm tra ràng buộc đơn hàng lịch sử)
export async function deleteDishAction(id: string): Promise<{ success: boolean; softDeleted?: boolean; message?: string; error?: string }> {
  try {
    if (!id) return { success: false, error: 'Thiếu ID món ăn cần xóa.' };

    // Kiểm tra xem món ăn đã có trong đơn hàng nào chưa
    const orderItemsCount = await prisma.orderItem.count({
      where: { dishId: id },
    });

    if (orderItemsCount > 0) {
      // Đã có trong đơn hàng: Soft-delete bằng cách chuyển isAvailable = false
      await prisma.dish.update({
        where: { id },
        data: { isAvailable: false },
      });

      // Xóa khỏi các thực đơn ngày tương lai nếu có
      await prisma.dailyMenuItem.deleteMany({
        where: { dishId: id },
      });

      safeRevalidatePath('/admin/menu-builder');
      safeRevalidatePath('/customer');

      return {
        success: true,
        softDeleted: true,
        message: 'Món ăn đã có lịch sử đơn hàng. Hệ thống đã tự động chuyển sang trạng thái Ngừng kinh doanh để bảo toàn dữ liệu.',
      };
    }

    // Chưa từng có đơn hàng: Xóa trực tiếp
    await prisma.dailyMenuItem.deleteMany({
      where: { dishId: id },
    });

    await prisma.dish.delete({
      where: { id },
    });

    safeRevalidatePath('/admin/menu-builder');
    safeRevalidatePath('/customer');

    return { success: true, message: 'Đã xóa món ăn khỏi thư viện thành công.' };
  } catch (error: any) {
    console.error('[deleteDishAction] Error:', error);
    return { success: false, error: error.message || 'Không thể xóa món ăn.' };
  }
}

// 6. Upload hình ảnh món ăn lên Supabase Storage bucket `dishes`
export async function uploadDishImageAction(formData: FormData): Promise<{ success: boolean; publicUrl?: string; error?: string }> {
  try {
    const file = formData.get('file') as File | null;
    if (!file) {
      return { success: false, error: 'Không tìm thấy tệp tin hình ảnh.' };
    }

    // Validate size (tối đa 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: 'Kích thước ảnh tối đa là 5MB.' };
    }

    const adminClient = createAdminClient();
    const supabase = adminClient || (await createClient());

    // Đảm bảo bucket `dishes` tồn tại
    if (adminClient) {
      const { data: buckets } = await adminClient.storage.listBuckets();
      const bucketExists = buckets?.some((b) => b.name === 'dishes');
      if (!bucketExists) {
        await adminClient.storage.createBucket('dishes', { public: true });
      }
    }

    // Tạo tên file unique
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `dish-${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('dishes')
      .upload(fileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: true,
      });

    if (uploadError) {
      console.error('[uploadDishImageAction] Storage error:', uploadError);
      return { success: false, error: uploadError.message || 'Không thể tải ảnh lên kho lưu trữ.' };
    }

    const { data: urlData } = supabase.storage.from('dishes').getPublicUrl(uploadData.path);

    return {
      success: true,
      publicUrl: urlData.publicUrl,
    };
  } catch (error: any) {
    console.error('[uploadDishImageAction] Error:', error);
    return { success: false, error: error.message || 'Lỗi xử lý tải hình ảnh.' };
  }
}
