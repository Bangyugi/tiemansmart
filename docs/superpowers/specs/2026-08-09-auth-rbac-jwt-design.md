# Authentication, User Sync, RBAC & Google OAuth Design Specification

**Project:** Tiệm Ăn Smart  
**Date:** 2026-08-09  
**Status:** Approved  

---

## 1. Overview & Objectives

This specification outlines the technical design for the Authentication, User Management, Role-Based Access Control (RBAC), Token Management, Account Suspension Guard, and Password Reset system for **Tiệm Ăn Smart**.

### Key Requirements
1. **Email & Phone Registration / Login**: Credentials flow with input validation (Vietnamese phone format, email format, password strength) supporting login by either Email or Phone.
2. **Google OAuth & Onboarding Flow**: One-click Google login using Supabase Auth provider with automatic redirection to `/onboarding` for users lacking complete profile data (Phone number, Partner Company).
3. **JWT Access Token & User Metadata Management**: Managed via Supabase SSR Cookies (`@supabase/ssr`). User metadata (`role`, `status`, `onboarded`) is synchronized into Supabase Auth User Metadata to enable **0-latency JWT checks** inside Next.js Middleware.
4. **User Synchronization with Prisma DB**: Map `auth.users` from Supabase Auth 1:1 with the `User` table in PostgreSQL via Prisma ORM.
5. **RBAC Authorization & Suspension Protection**: Route-level middleware guard separating `ADMIN` and `CUSTOMER` roles, and redirecting `SUSPENDED` users immediately to a dedicated `/blocked` page.
6. **Password Reset Flow**: Standard Supabase password recovery through `/forgot-password` and `/reset-password`.
7. **Admin Seeding**: Automated creation of the default `ADMIN` account in `prisma/seed.ts`.

---

## 2. Architecture & Technology Stack

- **Framework**: Next.js 14+ (App Router) + TypeScript
- **Auth Provider & Cookie Handler**: `@supabase/ssr` (Access Token + Refresh Token + User Metadata in HTTP-Only cookies)
- **Database & ORM**: PostgreSQL (Supabase) + Prisma ORM
- **Middleware**: Next.js Middleware for zero-latency JWT metadata parsing, session refresh, and RBAC route protection

```mermaid
flowchart TD
    Client[Browser / Client] -->|Request| Middleware[Next.js Middleware]
    Middleware -->|Parse JWT Metadata role/status/onboarded| SupabaseAuth[Supabase Auth SSR]
    Middleware -->|Route Guard| RouteHandler[App Router / Server Actions]
    RouteHandler -->|Sync Profile & Metadata| Prisma[Prisma ORM]
    Prisma -->|PostgreSQL DB| SupabaseDB[(Supabase DB)]
```

---

## 3. Data Models & Database Schema

### 3.1 `UserRole` & `UserStatus` Enums
```prisma
enum UserRole {
  ADMIN
  CUSTOMER
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  INACTIVE
}
```

### 3.2 `User` Model
```prisma
model User {
  id          String     @id // Maps 1:1 with Supabase auth.users ID
  email       String     @unique
  phone       String     @unique
  fullName    String
  role        UserRole   @default(CUSTOMER)
  status      UserStatus @default(ACTIVE)
  
  debtLimit   Decimal    @default(300000.00)
  currentDebt Decimal    @default(0.00)
  
  companyId   String
  company     Company    @relation(fields: [companyId], references: [id])
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

---

## 4. Authentication Flows & User Metadata Synchronization

### 4.1 User Metadata Schema
Supabase Auth `user_metadata` will contain:
```json
{
  "full_name": "Nguyễn Văn A",
  "role": "CUSTOMER",
  "status": "ACTIVE",
  "onboarded": true
}
```

### 4.2 Email & Password Registration
1. **User Form Submission**: User inputs `fullName`, `email`, `phone`, `companyId`, `password`.
2. **Supabase Sign Up**: `signUpWithEmail` Server Action calls `supabase.auth.signUp({ email, password, options: { data: { full_name, role: 'CUSTOMER', status: 'ACTIVE', onboarded: true } } })`.
3. **Prisma User Sync**: Inserts a new `User` record into Prisma with `id = authData.user.id`, `email`, `phone`, `fullName`, `companyId`, `role = CUSTOMER`, `status = ACTIVE`.
4. **Redirect**: Redirects user to `/customer`.

### 4.3 Email or Phone Login
1. **User Form Submission**: User inputs `identity` (email or phone) and `password`.
2. **Credential Auth**: If `identity` is phone, resolve `email` from Prisma DB first. Then call `supabase.auth.signInWithPassword({ email, password })`.
3. **Metadata Check & Redirect**:
   - If `metadata.status === 'SUSPENDED'` -> Redirect to `/blocked`.
   - If `metadata.role === 'ADMIN'` -> Redirect to `/admin`.
   - Else -> Redirect to `/customer`.

### 4.4 Google OAuth & Onboarding
1. **Initiate OAuth**: User clicks "Đăng nhập với Google" -> `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: '/auth/callback' } })`.
2. **Auth Callback Route (`src/app/auth/callback/route.ts`)**:
   - Exchanges code for session.
   - Checks if Prisma `User` record exists and contains `phone` and `companyId`.
   - **Missing profile data**: Redirects to `/onboarding`.
   - **Complete profile**: Syncs metadata `onboarded: true` and redirects to `/admin` or `/customer`.
3. **Onboarding Page (`src/app/(auth)/onboarding/page.tsx`)**:
   - Form requests SĐT and Doanh nghiệp đối tác (`companyId`).
   - `completeOnboarding` Server Action upserts Prisma `User` record and calls `supabase.auth.updateUser({ data: { role: 'CUSTOMER', status: 'ACTIVE', onboarded: true } })`.
   - Redirects to `/customer`.

### 4.5 Password Reset Flow
1. **Forgot Password (`src/app/(auth)/forgot-password/page.tsx`)**:
   - User inputs email -> Server Action calls `supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reset-password` })`.
2. **Reset Password (`src/app/(auth)/reset-password/page.tsx`)**:
   - User enters new password -> Server Action calls `supabase.auth.updateUser({ password })`.

---

## 5. RBAC Middleware & Security Matrix (`middleware.ts`)

| Route | Unauthenticated | CUSTOMER (Active) | ADMIN (Active) | Google User (Unonboarded) | Status `SUSPENDED` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/login`, `/register` | ✅ Allow | 🔄 Redirect `/customer` | 🔄 Redirect `/admin` | 🔄 Redirect `/onboarding` | 🔄 Redirect `/blocked` |
| `/onboarding` | 🔄 Redirect `/login` | 🔄 Redirect `/customer` | 🔄 Redirect `/admin` | ✅ Allow | 🔄 Redirect `/blocked` |
| `/customer/*` | 🔄 Redirect `/login` | ✅ Allow | 🔄 Redirect `/admin` | 🔄 Redirect `/onboarding` | 🔄 Redirect `/blocked` |
| `/admin/*` | 🔄 Redirect `/login` | ⛔ Redirect `/customer` | ✅ Allow | 🔄 Redirect `/onboarding` | 🔄 Redirect `/blocked` |
| `/blocked` | 🔄 Redirect `/login` | 🔄 Redirect `/customer` | 🔄 Redirect `/admin` | 🔄 Redirect `/onboarding` | ✅ Allow |
| `/forgot-password`, `/reset-password` | ✅ Allow | ✅ Allow | ✅ Allow | ✅ Allow | ✅ Allow |

---

## 6. Implementation Plan & Deliverables

1. **`src/lib/supabase/middleware.ts` & `middleware.ts`**: Update root middleware to parse `user_metadata` for `role`, `status`, and `onboarded` without DB calls.
2. **`src/app/actions/auth.ts`**: Update Server Actions (`signUpWithEmail`, `signInWithEmail`, `completeOnboarding`, `forgotPassword`, `resetPassword`) with user metadata syncing.
3. **`src/app/auth/callback/route.ts`**: Ensure code exchange handles metadata sync and redirection logic.
4. **`src/app/(auth)/blocked/page.tsx`**: Create premium UI for suspended user alert with contact actions.
5. **`src/app/(auth)/forgot-password/page.tsx` & `src/app/(auth)/reset-password/page.tsx`**: Password recovery UI & Server Actions.
6. **`prisma/seed.ts`**: Seed baseline Admin user and partner companies.

---

## 7. Verification Strategy

1. **Prisma Validate & Seed**: Verify seed creates default Admin (`admin@tiemansmart.vn`) and partner companies.
2. **RBAC Middleware Test**: Test navigating to `/admin` as `CUSTOMER` user -> verify redirect to `/customer`.
3. **OAuth Onboarding Test**: Test registering via Google without phone -> verify redirect to `/onboarding`.
4. **Suspension Test**: Set user `status = SUSPENDED` -> verify immediate redirect to `/blocked`.
5. **Password Reset Test**: Trigger password recovery email -> verify token callback and password update.
