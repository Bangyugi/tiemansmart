# Authentication, Authorization, RBAC & Suspension Guard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete user registration, login (email/phone), Google OAuth onboarding, zero-latency JWT metadata-based RBAC middleware guard, password recovery, and suspended user alert for Tiệm Ăn Smart.

**Architecture:** Hybrid Supabase Auth JWT User Metadata Sync (`role`, `status`, `onboarded`) + Prisma PostgreSQL DB profile storage + Next.js App Router Server Actions & Middleware.

**Tech Stack:** Next.js 14+ (App Router), TypeScript, `@supabase/ssr`, Prisma ORM, Tailwind CSS, Lucide React.

## Global Constraints

- User Roles: `ADMIN` | `CUSTOMER`
- User Statuses: `ACTIVE` | `SUSPENDED` | `INACTIVE`
- Public Routes: `/`, `/login`, `/register`, `/auth/callback`, `/forgot-password`, `/reset-password`
- Suspended Route: `/blocked`
- User Metadata Keys: `full_name`, `role`, `status`, `onboarded`

---

### Task 1: Update Supabase Middleware & Root Middleware Guard (`middleware.ts`)

**Files:**
- Modify: `src/lib/supabase/middleware.ts`
- Modify: `middleware.ts`

**Interfaces:**
- Consumes: Supabase session user & `user.user_metadata`
- Produces: Protected route authorization matrix with 0-latency JWT checks

- [ ] **Step 1: Update `src/lib/supabase/middleware.ts` to return user metadata**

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

- [ ] **Step 2: Update `middleware.ts` to enforce RBAC and suspension rules**

```typescript
import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request)
  const path = request.nextUrl.pathname

  const isPublicPath =
    path === '/' ||
    path === '/login' ||
    path === '/register' ||
    path === '/forgot-password' ||
    path === '/reset-password' ||
    path.startsWith('/auth/callback')

  // 1. Unauthenticated users attempting to access protected routes -> redirect to /login
  if (!user && !isPublicPath) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (user) {
    const metadata = user.user_metadata || {}
    const role = metadata.role || 'CUSTOMER'
    const status = metadata.status || 'ACTIVE'
    const onboarded = metadata.onboarded ?? true

    // 2. Suspended users -> redirect to /blocked
    if (status === 'SUSPENDED' && path !== '/blocked') {
      const url = request.nextUrl.clone()
      url.pathname = '/blocked'
      return NextResponse.redirect(url)
    }

    // 3. Active users visiting /blocked -> redirect to home/dashboard
    if (status === 'ACTIVE' && path === '/blocked') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(url)
    }

    // 4. Users missing onboarding data -> redirect to /onboarding
    if (!onboarded && path !== '/onboarding' && path !== '/blocked') {
      const url = request.nextUrl.clone()
      url.pathname = '/onboarding'
      return NextResponse.redirect(url)
    }

    // 5. Already onboarded users visiting /onboarding -> redirect to dashboard
    if (onboarded && path === '/onboarding') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(url)
    }

    // 6. Logged in users trying to access login/register -> redirect to dashboard
    if (path === '/login' || path === '/register') {
      const url = request.nextUrl.clone()
      url.pathname = role === 'ADMIN' ? '/admin' : '/customer'
      return NextResponse.redirect(url)
    }

    // 7. Role-Based Access Control (RBAC)
    if (path.startsWith('/admin') && role !== 'ADMIN') {
      const url = request.nextUrl.clone()
      url.pathname = '/customer'
      return NextResponse.redirect(url)
    }

    if (path.startsWith('/customer') && role === 'ADMIN') {
      const url = request.nextUrl.clone()
      url.pathname = '/admin'
      return NextResponse.redirect(url)
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

- [ ] **Step 3: Commit Task 1**

```bash
git add middleware.ts src/lib/supabase/middleware.ts
git commit -m "feat(auth): implement zero-latency JWT metadata RBAC middleware guard"
```

---

### Task 2: Server Actions Update for User Metadata Sync & Password Reset

**Files:**
- Modify: `src/app/actions/auth.ts`

**Interfaces:**
- Consumes: Supabase Auth SDK & Prisma Client
- Produces: `signUpWithEmail`, `signInWithEmail`, `completeOnboarding`, `forgotPasswordAction`, `resetPasswordAction`

- [ ] **Step 1: Update Server Actions in `src/app/actions/auth.ts`**

Include `forgotPasswordAction` and `resetPasswordAction`, sync metadata during `signUpWithEmail` and `completeOnboarding`.

- [ ] **Step 2: Commit Task 2**

```bash
git add src/app/actions/auth.ts
git commit -m "feat(auth): add user metadata sync and password recovery server actions"
```

---

### Task 3: Update OAuth Callback Route (`src/app/auth/callback/route.ts`)

**Files:**
- Modify: `src/app/auth/callback/route.ts`

**Interfaces:**
- Consumes: Supabase auth code exchange
- Produces: OAuth session exchange with profile & metadata validation

- [ ] **Step 1: Update `src/app/auth/callback/route.ts` logic**

Ensure callback exchanges session code, checks Prisma DB profile, updates Supabase metadata `onboarded: true` if complete, and redirects to `/onboarding`, `/blocked`, `/admin`, or `/customer`.

- [ ] **Step 2: Commit Task 3**

```bash
git add src/app/auth/callback/route.ts
git commit -m "feat(auth): update OAuth callback route with profile sync and metadata updates"
```

---

### Task 4: Create Account Suspended Page (`src/app/(auth)/blocked/page.tsx`)

**Files:**
- Create: `src/app/(auth)/blocked/page.tsx`

**Interfaces:**
- Consumes: `signOutAction`
- Produces: Suspended account notification screen

- [ ] **Step 1: Create `src/app/(auth)/blocked/page.tsx`**

Build visual alert UI for suspended users with clear message, hotline/Zalo contact action, and sign-out button.

- [ ] **Step 2: Commit Task 4**

```bash
git add src/app/\(auth\)/blocked/page.tsx
git commit -m "feat(auth): add account suspended notification page"
```

---

### Task 5: Create Forgot Password & Reset Password Pages

**Files:**
- Create: `src/app/(auth)/forgot-password/page.tsx`
- Create: `src/app/(auth)/reset-password/page.tsx`

**Interfaces:**
- Consumes: `forgotPasswordAction` & `resetPasswordAction`
- Produces: Complete password recovery UI flow

- [ ] **Step 1: Create `src/app/(auth)/forgot-password/page.tsx`**
- [ ] **Step 2: Create `src/app/(auth)/reset-password/page.tsx`**
- [ ] **Step 3: Commit Task 5**

```bash
git add src/app/\(auth\)/forgot-password/page.tsx src/app/\(auth\)/reset-password/page.tsx
git commit -m "feat(auth): add forgot password and reset password views"
```

---

### Task 6: Database Admin Account Seeding (`prisma/seed.ts`)

**Files:**
- Modify: `prisma/seed.ts`

**Interfaces:**
- Consumes: Prisma models `Company`, `User`, `SystemSetting`, `Category`
- Produces: Seeded Admin user & partner companies

- [ ] **Step 1: Add partner companies and default Admin account seeding to `prisma/seed.ts`**

- [ ] **Step 2: Commit Task 6**

```bash
git add prisma/seed.ts
git commit -m "feat(database): seed partner companies and baseline admin account"
```

---

### Task 7: Build & End-to-End Verification

**Files:**
- Test: All auth routes and middleware

- [ ] **Step 1: Validate Next.js build**

Run: `npm run build`
Expected: Success with no TypeScript or linting errors.

- [ ] **Step 2: Commit Task 7**

```bash
git commit --allow-empty -m "chore(auth): complete authentication and RBAC verification"
```
