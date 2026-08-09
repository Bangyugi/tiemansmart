'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export interface UserProfileData {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  avatarUrl: string | null;
  role: string;
  status: string;
  debtLimit: number;
  currentDebt: number;
  companyName: string;
  companyAddress: string;
  deskLocation?: string;
  dietaryPreferences?: string[];
}

export async function getUserProfile(): Promise<{ data?: UserProfileData; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return { error: 'Chưa đăng nhập. Vui lòng đăng nhập lại.' }
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        company: true
      }
    })

    if (!dbUser) {
      return { error: 'Không tìm thấy thông tin tài khoản trên hệ thống.' }
    }

    const userMetadata = user.user_metadata || {}

    return {
      data: {
        id: dbUser.id,
        email: dbUser.email,
        phone: dbUser.phone,
        fullName: dbUser.fullName,
        avatarUrl: dbUser.avatarUrl,
        role: dbUser.role,
        status: dbUser.status,
        debtLimit: Number(dbUser.debtLimit),
        currentDebt: Number(dbUser.currentDebt),
        companyName: dbUser.company.name,
        companyAddress: dbUser.company.address,
        deskLocation: userMetadata.desk_location || '',
        dietaryPreferences: userMetadata.dietary_preferences || []
      }
    }
  } catch (error: any) {
    console.error('Error fetching user profile:', error)
    return { error: 'Không thể tải thông tin hồ sơ.' }
  }
}

export async function updateUserProfile(payload: {
  fullName: string;
  phone: string;
  deskLocation?: string;
  dietaryPreferences?: string[];
}): Promise<{ success?: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'Chưa đăng nhập.' }
    }

    if (!payload.fullName.trim()) {
      return { error: 'Họ và tên không được để trống.' }
    }

    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/
    if (!phoneRegex.test(payload.phone)) {
      return { error: 'Số điện thoại không hợp lệ (cần 10 chữ số, ví dụ 0901234567).' }
    }

    // Check duplicate phone if phone changed
    const existingUser = await prisma.user.findFirst({
      where: {
        phone: payload.phone,
        NOT: { id: user.id }
      }
    })

    if (existingUser) {
      return { error: 'Số điện thoại này đã được đăng ký bởi tài khoản khác.' }
    }

    // 1. Update Prisma User
    await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
      }
    })

    // 2. Update Supabase User Metadata
    await supabase.auth.updateUser({
      data: {
        full_name: payload.fullName.trim(),
        desk_location: payload.deskLocation?.trim() || '',
        dietary_preferences: payload.dietaryPreferences || []
      }
    })

    revalidatePath('/customer/profile')
    return { success: true }
  } catch (error: any) {
    console.error('Error updating user profile:', error)
    return { error: 'Có lỗi xảy ra khi cập nhật hồ sơ.' }
  }
}

export async function updateUserPassword(newPassword: string): Promise<{ success?: boolean; error?: string }> {
  try {
    if (!newPassword || newPassword.length < 6) {
      return { error: 'Mật khẩu mới phải có ít nhất 6 ký tự.' }
    }

    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })

    if (error) {
      return { error: error.message }
    }

    return { success: true }
  } catch (error: any) {
    console.error('Error updating password:', error)
    return { error: 'Không thể cập nhật mật khẩu.' }
  }
}
