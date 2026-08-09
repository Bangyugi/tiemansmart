# Authentication, User Sync, RBAC & Google OAuth Design Specification

**Project:** Tiệm Ăn Smart  
**Date:** 2026-08-09  
**Status:** Approved  

---

## 1. Overview & Objectives

This specification outlines the technical design for the Authentication, User Management, RBAC (Role-Based Access Control), Token Management, and Google OAuth system for **Tiệm Ăn Smart**.

### Key Requirements
1. **Email/Password Registration & Login**: Full credentials flow with input validation (Vietnamese phone format, email format, password strength).
2. **Google OAuth**: One-click Google login using Supabase Auth provider.
3. **JWT Access Token & Refresh Token Management**: Managed via Supabase SSR Cookies (`@supabase/ssr`) with automatic session refresh in Next.js Middleware.
4. **User Synchronization with Prisma DB**: Map `auth.users` from Supabase Auth 1:1 with the `User` table in PostgreSQL via Prisma ORM.
5. **RBAC Authorization**: Route-level and server-side authorization separating `ADMIN` and `CUSTOMER` roles.
6. **OAuth Onboarding Flow**: Redirect Google OAuth users without complete profile data (Phone number, Partner Company) to `/onboarding` before granting app access.

---

## 2. Architecture & Technology Stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Auth Provider & Cookie Handler**: `@supabase/ssr` (Access Token + Refresh Token managed securely in HTTP-Only cookies)
- **Database & ORM**: PostgreSQL (Supabase) + Prisma ORM 7.x
- **Middleware**: Next.js Middleware for session refresh and RBAC protection

```mermaid
flowchart TD
    Client[Browser / Client] -->|Request| Middleware[Next.js Middleware]
    Middleware -->|Refresh Token / Read Session| SupabaseAuth[Supabase Auth SSR]
    Middleware -->|Authorize Role| RouteHandler[App Router / Server Actions]
    RouteHandler -->|CRUD User Profile| Prisma[Prisma ORM]
    Prisma -->|PostgreSQL DB| SupabaseDB[(Supabase DB)]
```

---

## 3. Data Models & Database Schema

The system leverages the existing Prisma schema for the `User` and `Company` models:

### 3.1 `UserRole` & `UserStatus` Enums
```prisma
enum UserRole {
  ADMIN
  CUSTOMER
}

enum UserStatus {
  ACTIVE
  PENDING_VERIFICATION
  LOCKED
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
  
  orders       Order[]
  transactions DebtTransaction[]
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

### 3.3 `Company` Model
```prisma
model Company {
  id        String   @id @default(uuid())
  name      String   // e.g., FPT Software, Viettel Group
  address   String?
  users     User[]
  orders    Order[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## 4. Authentication Flows & Mechanics

### 4.1 Email & Password Registration
1. **User Form Submission**: User inputs `fullName`, `email`, `phone`, `companyId`, `password`.
2. **Supabase Sign Up**: Server Action calls `supabase.auth.signUp({ email, password })`.
3. **Prisma User Sync**: If sign-up succeeds, Server Action inserts a new `User` record into Prisma with `id = auth.users.id`, `email`, `phone`, `fullName`, `companyId`, `role = CUSTOMER`.
4. **Response & Redirect**: Returns success notification or redirects user to `/login` or `/customer`.

### 4.2 Email & Password Login
1. **User Form Submission**: User inputs `identity` (email or phone) and `password`.
2. **Credential Auth**: If `identity` is email, call `supabase.auth.signInWithPassword({ email, password })`.
3. **Prisma Profile Fetch**: Query `User` by `id` or `email` from Prisma DB to check `role` (`ADMIN` / `CUSTOMER`) and `status`.
4. **Session Cookie & Redirect**: Set HTTP-Only session cookies. Redirect `ADMIN` to `/admin`, `CUSTOMER` to `/customer`.

### 4.3 Google OAuth Login
1. **Initiate OAuth**: User clicks "Đăng nhập với Google". Client calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: '/auth/callback' } })`.
2. **Google Redirect**: User authenticates with Google. Google redirects back to `/auth/callback?code=...`.
3. **Auth Callback Route (`src/app/auth/callback/route.ts`)**:
   - Exchange code for session (`supabase.auth.exchangeCodeForSession(code)`).
   - Fetch Supabase session user details (`id`, `email`, `user_metadata`).
   - Query Prisma DB for `User` record by `id`.
   - **Case A (User Record Missing or Incomplete)**: Redirect to `/onboarding`.
   - **Case B (User Record Complete)**: Redirect to `/admin` if `ADMIN`, or `/customer` if `CUSTOMER`.

### 4.4 Google OAuth Onboarding Flow
1. **Onboarding Page (`src/app/(auth)/onboarding/page.tsx`)**:
   - Displays user's Google name & email (read-only).
   - Form requests: **Số điện thoại** (`phone`) and **Doanh nghiệp đối tác** (`companyId`).
2. **Submit Onboarding**:
   - Server Action validates inputs.
   - Upserts `User` record into Prisma with `id`, `email`, `fullName`, `phone`, `companyId`, `role = CUSTOMER`, `status = ACTIVE`.
3. **Completion**: Redirects to `/customer`.

---

## 5. RBAC Middleware & Security

### 5.1 Route Rules
- **Public Routes**: `/`, `/login`, `/register`, `/auth/callback`
- **Onboarding Route**: `/onboarding` (accessible only to authenticated users missing Prisma profile data)
- **Customer Routes**: `/customer/*` (requires session, `role = CUSTOMER` or `ADMIN`)
- **Admin Routes**: `/admin/*` (requires session, `role = ADMIN`)

### 5.2 Middleware Execution Order
```mermaid
flowchart TD
    Req[Incoming Request] --> Refresh[Refresh Supabase Session Cookies]
    Refresh --> AuthCheck{Is Authenticated?}
    AuthCheck -->|No| PublicCheck{Is Public Route?}
    PublicCheck -->|Yes| Next[Allow Next Response]
    PublicCheck -->|No| ToLogin[Redirect to /login]
    
    AuthCheck -->|Yes| PrismaCheck{Has Prisma Profile?}
    PrismaCheck -->|No| OnboardingCheck{Is /onboarding?}
    OnboardingCheck -->|Yes| Next
    OnboardingCheck -->|No| ToOnboarding[Redirect to /onboarding]
    
    PrismaCheck -->|Yes| RoleCheck{Check Route Authorization}
    RoleCheck -->|Is /admin and Not ADMIN| AccessDenied[Redirect to /customer or 403]
    RoleCheck -->|Authorized| Next
```

---

## 6. Implementation Plan & File Structure

### Files to Create / Update:
1. `src/lib/supabase/client.ts`: Supabase browser client for client components.
2. `src/lib/supabase/server.ts`: Supabase server client utilizing `cookies()` for Server Components, Actions, and Route Handlers.
3. `src/lib/supabase/middleware.ts`: Middleware helper for updating Supabase auth cookies.
4. `middleware.ts`: Next.js Root Middleware enforcing RBAC rules and onboarding checks.
5. `src/app/actions/auth.ts`: Server Actions for `signUp`, `signIn`, `googleSignIn`, `completeOnboarding`, `signOut`, and `getCompanies`.
6. `src/app/auth/callback/route.ts`: OAuth callback route handler.
7. `src/app/(auth)/login/page.tsx`: Updated with Supabase login integration.
8. `src/app/(auth)/register/page.tsx`: Updated with Supabase sign-up and Prisma company select integration.
9. `src/app/(auth)/onboarding/page.tsx`: New onboarding page for Google OAuth users.
10. `prisma/seed.ts`: Seed script for populating partner companies (`Company` model).

---

## 7. Verification & Testing Strategy

1. **Automated / Unit Testing**:
   - Seed default partner companies into DB.
   - Verify Prisma `User` schema relationships and enum defaults.
2. **Manual E2E Verification**:
   - Register new user via Email/Password -> verify record created in Prisma DB.
   - Login with invalid password -> verify error message displayed.
   - Login with valid user credentials -> verify redirect to `/customer`.
   - Admin login -> verify access to `/admin` routes.
   - Non-admin attempting `/admin` access -> verify blocked/redirected.
   - Google OAuth registration -> verify redirect to `/onboarding` and successful profile completion.
