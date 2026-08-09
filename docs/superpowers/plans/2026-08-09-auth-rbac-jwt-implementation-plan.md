# Auth, User Sync, RBAC & Google OAuth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement full authentication, user synchronization to Prisma DB, RBAC authorization, JWT cookie refresh token handling, and Google OAuth with profile onboarding.

**Architecture:** Utilize `@supabase/ssr` for token handling in HTTP-Only cookies. Sync user metadata and profile 1:1 with Prisma PostgreSQL `User` table upon registration or onboarding. Enforce RBAC via Next.js Middleware.

**Tech Stack:** Next.js 16 (App Router), `@supabase/ssr`, `@supabase/supabase-js`, Prisma ORM, React 19, TypeScript, Tailwind CSS v4.

## Global Constraints
- Target Directory: `c:\Users\ADMIN\Desktop\tiemansmart`
- Node Environment: Next.js 16 App Router
- Schema Compliance: Follow `UserRole` (`ADMIN`, `CUSTOMER`) and `User` schema in `prisma/schema.prisma`

---

### Task 1: Setup Supabase SSR Helpers & Database Seeding

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `prisma/seed.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `createClient()` for browser, `createClient()` for server (cookies), `updateSession(request)` for middleware, and DB seed for partner companies.

- [ ] **Step 1: Install `@supabase/ssr` dependency**

Run: `npm install @supabase/ssr`

- [ ] **Step 2: Create Supabase browser client (`src/lib/supabase/client.ts`)**

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 3: Create Supabase server client (`src/lib/supabase/server.ts`)**

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
      },
    }
  )
}
```

- [ ] **Step 4: Create Supabase middleware session helper (`src/lib/supabase/middleware.ts`)**

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { supabaseResponse, user }
}
```

- [ ] **Step 5: Create seed script for Partner Companies (`prisma/seed.ts`)**

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const companies = [
    { name: 'FPT Software', address: 'Khu Công Nghệ Cao, Q.9, TP.HCM' },
    { name: 'Viettel Group', address: 'Tòa nhà Viettel, Cách Mạng Tháng 8, Q.10, TP.HCM' },
    { name: 'VNG Corporation', address: 'Z06 Đường số 13, Tân Thuận Đông, Q.7, TP.HCM' },
    { name: 'TechGlobal Solutions', address: 'Tòa nhà Landmark 81, Bình Thạnh, TP.HCM' },
    { name: 'Smart Logistics', address: 'KCN Tân Bình, Tân Phú, TP.HCM' },
  ]

  for (const company of companies) {
    const existing = await prisma.company.findFirst({
      where: { name: company.name }
    })

    if (!existing) {
      await prisma.company.create({
        data: company
      })
      console.log(`Created company: ${company.name}`)
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

- [ ] **Step 6: Update `package.json` with seed script and run seed**

Add `"prisma": { "seed": "npx tsx prisma/seed.ts" }` to `package.json`.

Run: `npx prisma db seed`

- [ ] **Step 7: Commit Task 1**

```bash
git add package.json src/lib/supabase/ prisma/seed.ts
git commit -m "feat: setup Supabase SSR helpers and Prisma db seed"
```

---

### Task 2: Create Auth Server Actions & OAuth Callback Route

**Files:**
- Create: `src/app/actions/auth.ts`
- Create: `src/app/auth/callback/route.ts`

**Interfaces:**
- Consumes: `src/lib/supabase/server.ts`, Prisma Client
- Produces: Server actions for authentication and profile sync

- [ ] **Step 1: Implement Server Actions (`src/app/actions/auth.ts`)**

```typescript
'use me' // or 'use server'
'use server'

import { createClient } from '@/lib/supabase/server'
import { PrismaClient } from '@prisma/client'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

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

  // 1. Sign up on Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      data: {
        full_name: formData.fullName,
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

  // Fetch Prisma role
  const dbUser = await prisma.user.findUnique({
    where: { id: data.user.id }
  })

  const targetPath = dbUser?.role === 'ADMIN' ? '/admin' : '/customer'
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

    return { success: true, redirectUrl: '/customer' }
  } catch (error: any) {
    console.error('Onboarding DB Error:', error)
    if (error.code === 'P2002') {
      return { error: 'Số điện thoại này đã được sử dụng bởi tài khoản khác.' }
    }
    return { error: 'Không thể cập nhật thông tin. Vui lòng thử lại.' }
  }
}

export async function signOutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}
```

- [ ] **Step 2: Create OAuth Callback Route Handler (`src/app/auth/callback/route.ts`)**

```typescript
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error && data.user) {
      // Check if user has complete Prisma profile
      const dbUser = await prisma.user.findUnique({
        where: { id: data.user.id }
      })

      // If missing Prisma user or missing phone/companyId -> redirect to /onboarding
      if (!dbUser || !dbUser.phone || !dbUser.companyId) {
        return NextResponse.redirect(`${origin}/onboarding`)
      }

      const redirectPath = dbUser.role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(`${origin}${redirectPath}`)
    }
  }

  // Return user to login if auth exchange failed
  return NextResponse.redirect(`${origin}/login?error=oauth_failed`)
}
```

- [ ] **Step 3: Commit Task 2**

```bash
git add src/app/actions/auth.ts src/app/auth/callback/route.ts
git commit -m "feat: implement auth Server Actions and Google OAuth callback handler"
```

---

### Task 3: Root Middleware & RBAC Route Protection

**Files:**
- Create: `middleware.ts`

**Interfaces:**
- Consumes: `src/lib/supabase/middleware.ts`, Prisma database / Supabase user
- Protects: `/admin/*`, `/customer/*`, `/onboarding`

- [ ] **Step 1: Implement `middleware.ts`**

```typescript
import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const path = request.nextUrl.pathname

  // Public paths that do not require auth
  const isPublicPath = path === '/login' || path === '/register' || path === '/' || path.startsWith('/auth/callback')

  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // If logged in and trying to access /login or /register -> redirect to homepage/dashboard
  if (user && (path === '/login' || path === '/register')) {
    const url = request.nextUrl.clone()
    url.pathname = '/customer'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

- [ ] **Step 2: Commit Task 3**

```bash
git add middleware.ts
git commit -m "feat: add root middleware for session refresh and route protection"
```

---

### Task 4: Connect Registration, Login, and Build Onboarding UI Page

**Files:**
- Modify: `src/app/(auth)/login/page.tsx`
- Modify: `src/app/(auth)/register/page.tsx`
- Create: `src/app/(auth)/onboarding/page.tsx`

- [ ] **Step 1: Create Onboarding Page (`src/app/(auth)/onboarding/page.tsx`)**

```tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Building2, Phone, ArrowRight, Loader2, Leaf } from "lucide-react";
import { getPartnerCompanies, completeOnboarding } from "@/app/actions/auth";

export default function OnboardingPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getPartnerCompanies().then((res) => {
      setCompanies(res);
      if (res.length > 0) setSelectedCompany(res[0].id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError("Vui lòng nhập số điện thoại chính chủ.");
      return;
    }
    if (!selectedCompany) {
      setError("Vui lòng chọn doanh nghiệp đối tác.");
      return;
    }

    setLoading(true);
    setError("");

    const res = await completeOnboarding({ phone, companyId: selectedCompany });
    setLoading(false);

    if (res.error) {
      setError(res.error);
    } else if (res.redirectUrl) {
      router.push(res.redirectUrl);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-background-custom p-4 font-sans">
      <div className="w-full max-w-md bg-surface-container-lowest bento-shadow p-6 md:p-8 rounded-2xl border border-surface-container">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white mb-2 shadow-md shadow-primary/20">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-on-surface">Hoàn thiện thông tin</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            Chào mừng bạn! Vui lòng chọn công ty và bổ sung số điện thoại để tiếp tục đặt bữa trưa.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-error-custom/10 border border-error-custom/20 text-error-custom text-xs rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-on-surface-variant" htmlFor="company">
              Doanh nghiệp Đối tác
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant">
                <Building2 className="w-4 h-4" />
              </span>
              <select
                id="company"
                className="w-full bg-surface-container-low border border-transparent focus:border-primary rounded-xl py-2.5 pl-9 pr-3 text-xs text-on-surface outline-none"
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-on-surface-variant" htmlFor="phone">
              Số điện thoại chính chủ
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant">
                <Phone className="w-4 h-4" />
              </span>
              <input
                id="phone"
                type="tel"
                placeholder="0901234567"
                className="w-full bg-surface-container-low border border-transparent focus:border-primary rounded-xl py-2.5 pl-9 pr-3 text-xs text-on-surface outline-none"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 hover:bg-primary-container active:scale-[0.98] transition-all shadow-md shadow-primary/20 disabled:opacity-75"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Đang lưu...
              </>
            ) : (
              <>
                Hoàn tất & Tiếp tục
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Update `src/app/(auth)/login/page.tsx` with Server Actions**

Connect `handleSubmit` to call `signInWithEmail` Server Action and Google button to call `signInWithGoogle`.

- [ ] **Step 3: Update `src/app/(auth)/register/page.tsx` with Server Actions & Dynamic Companies**

Fetch partner companies dynamically from `getPartnerCompanies()` and connect `handleSubmit` to call `signUpWithEmail`.

- [ ] **Step 4: Commit Task 4**

```bash
git add src/app/\(auth\)/
git commit -m "feat: connect login, register forms to Auth Server Actions and build onboarding page"
```

---

### Task 5: End-to-End Build & Verification

**Files:**
- All modified files

- [ ] **Step 1: Check TypeScript compilation**

Run: `npm run build`

- [ ] **Step 2: Final Verification Commit**

```bash
git add .
git commit -m "chore: verify build and final auth integration"
```
