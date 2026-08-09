'use server'

import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function getPartnerCompanies() {
  try {
    return await prisma.company.findMany({
      orderBy: { name: 'asc' }
    })
  } catch (error) {
    console.error('Error fetching partner companies:', error)
    return []
  }
}

export async function signUpWithEmail(formData: {
  fullName: string
  email: string
  phone: string
  companyId: string
  password: string
}) {
  const supabase = await createClient()

  // 1. Sign up on Supabase Auth with User Metadata for zero-latency JWT middleware checks
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      data: {
        full_name: formData.fullName,
        role: 'CUSTOMER',
        status: 'ACTIVE',
        onboarded: true,
      }
    }
  })

  if (authError || !authData.user) {
    return { error: authError?.message || 'Đăng ký không thành công. Vui lòng thử lại.' }
  }

  // 2. Sync to Prisma DB
  try {
    await prisma.user.create({
      data: {
        id: authData.user.id,
        email: formData.email,
        fullName: formData.fullName,
        phone: formData.phone,
        companyId: formData.companyId,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      }
    })
  } catch (dbError: any) {
    console.error('Prisma User Sync Error:', dbError)
    if (dbError.code === 'P2002') {
      return { error: 'Số điện thoại hoặc Email đã tồn tại trên hệ thống.' }
    }
    return { error: 'Đăng ký Supabase thành công nhưng không thể đồng bộ profile CSDL.' }
  }

  return { success: true }
}

export async function signInWithEmail(formData: {
  identity: string
  password: string
}) {
  const supabase = await createClient()
  let emailToUse = formData.identity

  // If identity is phone, resolve email from Prisma
  if (!formData.identity.includes('@')) {
    const user = await prisma.user.findUnique({
      where: { phone: formData.identity }
    })
    if (!user) {
      return { error: 'Không tìm thấy tài khoản với số điện thoại này.' }
    }
    emailToUse = user.email
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailToUse,
    password: formData.password
  })

  if (error || !data.user) {
    return { error: 'Mật khẩu hoặc thông tin đăng nhập không chính xác.' }
  }

  // Fetch user role & status from metadata or Prisma
  let dbUser = await prisma.user.findUnique({
    where: { id: data.user.id }
  })

  // If user metadata is missing role/status, sync with dbUser or set defaults
  const userRole = dbUser?.role || data.user.user_metadata?.role || 'CUSTOMER'
  const userStatus = dbUser?.status || data.user.user_metadata?.status || 'ACTIVE'

  if (
    data.user.user_metadata?.role !== userRole ||
    data.user.user_metadata?.status !== userStatus ||
    !data.user.user_metadata?.onboarded
  ) {
    await supabase.auth.updateUser({
      data: {
        role: userRole,
        status: userStatus,
        onboarded: true,
      }
    })
  }

  if (userStatus === 'SUSPENDED' || userStatus === 'LOCKED') {
    return { success: true, redirectUrl: '/blocked' }
  }

  const targetPath = userRole === 'ADMIN' ? '/admin' : '/customer'
  return { success: true, redirectUrl: targetPath }
}

export async function signInWithGoogle() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
    }
  })

  if (error) {
    return { error: error.message }
  }

  if (data.url) {
    redirect(data.url)
  }
}

export async function completeOnboarding(formData: {
  phone: string
  companyId: string
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Chưa đăng nhập. Vui lòng đăng nhập lại.' }
  }

  try {
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Khách hàng'

    // 1. Sync Prisma DB
    await prisma.user.upsert({
      where: { id: user.id },
      update: {
        phone: formData.phone,
        companyId: formData.companyId,
      },
      create: {
        id: user.id,
        email: user.email!,
        fullName,
        phone: formData.phone,
        companyId: formData.companyId,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      }
    })

    // 2. Update Supabase User Metadata with onboarded flag
    await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        role: 'CUSTOMER',
        status: 'ACTIVE',
        onboarded: true,
      }
    })

    return { success: true, redirectUrl: '/customer' }
  } catch (error: any) {
    console.error('Onboarding DB Error:', error)
    if (error.code === 'P2002') {
      return { error: 'Số điện thoại này đã được sử dụng bởi tài khoản khác.' }
    }
    return { error: 'Không thể cập nhật thông tin. Vui lòng thử lại.' }
  }
}

export async function forgotPasswordAction(email: string) {
  const supabase = await createClient()
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function resetPasswordAction(password: string) {
  const supabase = await createClient()

  const { error } = await supabase.auth.updateUser({
    password: password
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function signOutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  avatarUrl?: string;
  role: 'ADMIN' | 'STAFF' | 'CUSTOMER';
  status: string;
  debtLimit: number;
  currentDebt: number;
  companyId: string;
  companyName: string;
  companyAddress: string;
  preferences?: {
    favoriteTags: string[];
    dislikedTags: string[];
    note?: string;
  };
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    let dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        company: true,
        preference: true,
      }
    });

    // Auto-sync user if Prisma record does not exist yet
    if (!dbUser) {
      const defaultCompany = await prisma.company.findFirst();
      if (!defaultCompany) return null;

      const metaName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Khách hàng';
      const metaPhone = user.user_metadata?.phone || user.phone || '090' + Math.floor(1000000 + Math.random() * 9000000);

      dbUser = await prisma.user.create({
        data: {
          id: user.id,
          email: user.email!,
          fullName: metaName,
          phone: metaPhone,
          companyId: defaultCompany.id,
          role: (user.user_metadata?.role as any) || 'CUSTOMER',
          status: 'ACTIVE',
        },
        include: {
          company: true,
          preference: true,
        }
      });
    }

    return {
      id: dbUser.id,
      email: dbUser.email,
      fullName: dbUser.fullName,
      phone: dbUser.phone,
      avatarUrl: dbUser.avatarUrl || user.user_metadata?.avatar_url,
      role: dbUser.role as 'ADMIN' | 'STAFF' | 'CUSTOMER',
      status: dbUser.status,
      debtLimit: Number(dbUser.debtLimit),
      currentDebt: Number(dbUser.currentDebt),
      companyId: dbUser.companyId,
      companyName: dbUser.company.name,
      companyAddress: dbUser.company.address,
      preferences: dbUser.preference ? {
        favoriteTags: dbUser.preference.favoriteTags,
        dislikedTags: dbUser.preference.dislikedTags,
        note: dbUser.preference.note || undefined,
      } : undefined
    };
  } catch (error) {
    console.error('Error fetching current user profile:', error);
    return null;
  }
}

export async function updateUserProfile(data: {
  fullName?: string;
  phone?: string;
  favoriteTags?: string[];
  dislikedTags?: string[];
  note?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { success: false, error: 'Chưa đăng nhập.' };

    if (data.fullName || data.phone) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          ...(data.fullName ? { fullName: data.fullName } : {}),
          ...(data.phone ? { phone: data.phone } : {}),
        }
      });
    }

    if (data.favoriteTags || data.dislikedTags || data.note !== undefined) {
      await prisma.userPreference.upsert({
        where: { userId: user.id },
        update: {
          ...(data.favoriteTags ? { favoriteTags: data.favoriteTags } : {}),
          ...(data.dislikedTags ? { dislikedTags: data.dislikedTags } : {}),
          ...(data.note !== undefined ? { note: data.note } : {}),
        },
        create: {
          userId: user.id,
          favoriteTags: data.favoriteTags || [],
          dislikedTags: data.dislikedTags || [],
          note: data.note,
        }
      });
    }

    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error: any) {
    console.error('Error updating user profile:', error);
    return { success: false, error: error.message || 'Không thể cập nhật hồ sơ.' };
  }
}

