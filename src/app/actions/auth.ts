'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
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
  const cleanFullName = formData.fullName?.trim()
  const cleanEmail = formData.email?.trim().toLowerCase()
  const cleanPhone = formData.phone?.trim().replace(/\s+/g, '')
  const cleanCompanyId = formData.companyId?.trim()
  const password = formData.password

  // -------------------------------------------------------------
  // LỚP 1: SERVER-SIDE INPUT VALIDATION
  // -------------------------------------------------------------
  if (!cleanFullName) {
    return { error: 'Vui lòng nhập họ và tên.' }
  }

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { error: 'Email công việc không hợp lệ.' }
  }

  if (!cleanPhone || !/^(0[3|5|7|8|9])+([0-9]{8})$/.test(cleanPhone)) {
    return { error: 'Số điện thoại Việt Nam không hợp lệ (ví dụ: 0901234567).' }
  }

  if (!cleanCompanyId) {
    return { error: 'Vui lòng chọn doanh nghiệp đối tác.' }
  }

  if (!password || password.length < 8) {
    return { error: 'Mật khẩu phải chứa ít nhất 8 ký tự.' }
  }

  // Kiểm tra tính tồn tại của Doanh nghiệp
  const companyExists = await prisma.company.findUnique({
    where: { id: cleanCompanyId }
  })
  if (!companyExists) {
    return { error: 'Doanh nghiệp đối tác không tồn tại trên hệ thống.' }
  }

  // -------------------------------------------------------------
  // LỚP 2: CSDL PRE-CHECK (Email & SĐT uniqueness) & ORPHAN CLEANUP
  // -------------------------------------------------------------
  const existingPrismaUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email: cleanEmail },
        { phone: cleanPhone }
      ]
    }
  })

  if (existingPrismaUser) {
    if (existingPrismaUser.email === cleanEmail) {
      return { error: 'Email này đã được sử dụng bởi một tài khoản khác.' }
    }
    if (existingPrismaUser.phone === cleanPhone) {
      return { error: 'Số điện thoại này đã được sử dụng bởi một tài khoản khác.' }
    }
  }

  const supabase = await createClient()
  const adminClient = createAdminClient()

  // Dọn dẹp tài khoản mồ côi trên Supabase Auth (nếu có từ lần đăng ký lỗi trước)
  if (adminClient) {
    try {
      const { data: usersData } = await adminClient.auth.admin.listUsers()
      const orphanAuthUser = usersData?.users?.find(
        (u) => u.email?.toLowerCase() === cleanEmail
      )
      if (orphanAuthUser) {
        const checkPrisma = await prisma.user.findUnique({
          where: { id: orphanAuthUser.id }
        })
        if (!checkPrisma) {
          console.log(`[SignUp] Dọn dẹp user mồ côi trên Supabase Auth: ${orphanAuthUser.id} (${cleanEmail})`)
          await adminClient.auth.admin.deleteUser(orphanAuthUser.id)
        }
      }
    } catch (orphanErr) {
      console.warn('[SignUp] Cảnh báo kiểm tra user mồ côi:', orphanErr)
    }
  }

  // -------------------------------------------------------------
  // LỚP 3: TAỌ AUTH USER & SAFE ROLLBACK
  // -------------------------------------------------------------
  let authUser: any = null
  let authError: any = null

  if (adminClient) {
    // Dùng Admin API (Service Role) để tạo user trực tiếp, tự động confirm email
    const { data: adminData, error: adminErr } = await adminClient.auth.admin.createUser({
      email: cleanEmail,
      password: password,
      email_confirm: true,
      user_metadata: {
        full_name: cleanFullName,
        role: 'CUSTOMER',
        status: 'ACTIVE',
        onboarded: true,
      }
    })
    authUser = adminData?.user
    authError = adminErr
  } else {
    // Fallback: Dùng Client SignUp mặc định
    const { data: authData, error: err } = await supabase.auth.signUp({
      email: cleanEmail,
      password: password,
      options: {
        data: {
          full_name: cleanFullName,
          role: 'CUSTOMER',
          status: 'ACTIVE',
          onboarded: true,
        }
      }
    })
    authUser = authData?.user
    authError = err
  }

  if (authError || !authUser) {
    return { error: authError?.message || 'Đăng ký tài khoản không thành công. Vui lòng thử lại.' }
  }

  // Đồng bộ sang Prisma CSDL
  try {
    await prisma.user.upsert({
      where: { id: authUser.id },
      update: {
        email: cleanEmail,
        fullName: cleanFullName,
        phone: cleanPhone,
        companyId: cleanCompanyId,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
      create: {
        id: authUser.id,
        email: cleanEmail,
        fullName: cleanFullName,
        phone: cleanPhone,
        companyId: cleanCompanyId,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      }
    })
  } catch (dbError: any) {
    console.error('[SignUp] Lỗi đồng bộ profile Prisma CSDL:', dbError)

    // AUTOMATIC ROLLBACK: Xóa tài khoản Supabase Auth vừa tạo
    if (adminClient && authUser?.id) {
      try {
        await adminClient.auth.admin.deleteUser(authUser.id)
        console.log(`[SignUp Rollback] Đã xóa tài khoản Supabase Auth ${authUser.id} do lỗi đồng bộ CSDL.`)
      } catch (rollbackErr) {
        console.error('[SignUp Rollback Error] Không thể xóa user Supabase Auth:', rollbackErr)
      }
    }

    if (dbError.code === 'P2002') {
      return { error: 'Số điện thoại hoặc Email đã tồn tại trên hệ thống.' }
    }
    return { error: 'Không thể khởi tạo dữ liệu người dùng. Quá trình đăng ký đã được hoàn tác.' }
  }

  return { success: true }
}

export async function signInWithEmail(formData: {
  identity: string
  password: string
}) {
  const supabase = await createClient()
  let emailToUse = formData.identity?.trim() || ''

  // If identity is phone, resolve email from Prisma
  if (!emailToUse.includes('@')) {
    const cleanPhone = emailToUse.replace(/\s+/g, '')
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: cleanPhone },
          { phone: emailToUse }
        ]
      }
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

  const cleanPhone = formData.phone?.trim().replace(/\s+/g, '')
  const cleanCompanyId = formData.companyId?.trim()

  if (!cleanPhone || !/^(0[3|5|7|8|9])+([0-9]{8})$/.test(cleanPhone)) {
    return { error: 'Số điện thoại Việt Nam không hợp lệ (ví dụ: 0901234567).' }
  }

  if (!cleanCompanyId) {
    return { error: 'Vui lòng chọn doanh nghiệp đối tác.' }
  }

  try {
    const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Khách hàng'

    // 1. Sync Prisma DB
    await prisma.user.upsert({
      where: { id: user.id },
      update: {
        phone: cleanPhone,
        companyId: cleanCompanyId,
      },
      create: {
        id: user.id,
        email: user.email!,
        fullName,
        phone: cleanPhone,
        companyId: cleanCompanyId,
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

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        company: true,
        preference: true,
      }
    });

    // Return null if user record is not yet created in Prisma (e.g. pending onboarding)
    if (!dbUser || !dbUser.company) return null;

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

export async function changePasswordAction(data: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const cleanCurrentPassword = data.currentPassword?.trim();
    const cleanNewPassword = data.newPassword?.trim();

    if (!cleanCurrentPassword || !cleanNewPassword) {
      return { success: false, error: 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.' };
    }

    if (cleanNewPassword.length < 8) {
      return { success: false, error: 'Mật khẩu mới phải chứa ít nhất 8 ký tự.' };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return { success: false, error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' };
    }

    // 1. Xác thực mật khẩu hiện tại
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: cleanCurrentPassword,
    });

    if (signInError) {
      return { success: false, error: 'Mật khẩu hiện tại không chính xác.' };
    }

    // 2. Cập nhật mật khẩu mới
    const { error: updateError } = await supabase.auth.updateUser({
      password: cleanNewPassword,
    });

    if (updateError) {
      return { success: false, error: updateError.message || 'Không thể cập nhật mật khẩu mới.' };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Error changing password:', error);
    return { success: false, error: error.message || 'Lỗi xử lý đổi mật khẩu.' };
  }
}

export async function uploadUserAvatarAction(formData: FormData): Promise<{
  success: boolean;
  avatarUrl?: string;
  error?: string;
}> {
  try {
    const file = formData.get('file') as File | null;
    if (!file) {
      return { success: false, error: 'Không tìm thấy tệp tin hình ảnh.' };
    }

    // Validate size (tối đa 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: 'Kích thước ảnh tối đa là 5MB.' };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: 'Chưa đăng nhập.' };
    }

    const adminClient = createAdminClient();
    const storageClient = adminClient || supabase;

    // Đảm bảo bucket `avatars` tồn tại
    if (adminClient) {
      const { data: buckets } = await adminClient.storage.listBuckets();
      const bucketExists = buckets?.some((b) => b.name === 'avatars');
      if (!bucketExists) {
        await adminClient.storage.createBucket('avatars', { public: true });
      }
    }

    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `avatar-${user.id}-${Date.now()}.${fileExt}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data: uploadData, error: uploadError } = await storageClient.storage
      .from('avatars')
      .upload(fileName, buffer, {
        contentType: file.type || 'image/jpeg',
        upsert: true,
      });

    if (uploadError) {
      console.error('[uploadUserAvatarAction] Storage error:', uploadError);
      return { success: false, error: uploadError.message || 'Không thể tải ảnh lên kho lưu trữ.' };
    }

    const { data: urlData } = storageClient.storage.from('avatars').getPublicUrl(uploadData.path);
    const publicUrl = urlData.publicUrl;

    // Cập nhật CSDL Prisma
    await prisma.user.update({
      where: { id: user.id },
      data: { avatarUrl: publicUrl },
    });

    // Cập nhật Supabase Auth Metadata
    await supabase.auth.updateUser({
      data: { avatar_url: publicUrl },
    });

    revalidatePath('/', 'layout');
    return { success: true, avatarUrl: publicUrl };
  } catch (error: any) {
    console.error('Error uploading user avatar:', error);
    return { success: false, error: error.message || 'Lỗi xử lý tải ảnh đại diện.' };
  }
}


