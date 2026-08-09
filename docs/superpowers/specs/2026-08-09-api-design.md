# System-Wide API Specification & Architecture

**Project:** Tiệm Ăn Smart  
**Date:** 2026-08-09  
**Status:** Approved  

---

## 1. Architectural Strategy & Design Principles

This document defines the complete API specification for **Tiệm Ăn Smart**. The application follows a **Hybrid Architecture** optimized for Next.js 16 (App Router):

1. **Server Actions (`src/app/actions/*.ts`)**: Used for all UI form submissions, interactive state mutations, and transactional business logic (Order placement, Status transitions, User onboarding, Financial adjustments). Server Actions provide end-to-end TypeScript safety and automatic page revalidation (`revalidatePath`).
2. **Route Handlers (`src/app/api/v1/.../route.ts`)**: Used for RESTful endpoints, public data fetching, file downloads/exports (PDF/Excel statements), webhooks, and AI vector/search endpoints.
3. **Zod Input Validation (`src/lib/validations/*.ts`)**: All incoming payloads (arguments to Server Actions and body/query parameters in Route Handlers) are strictly validated using Zod schemas before execution.
4. **RBAC & Auth Guard (`src/lib/auth/guard.ts`)**: Reusable server-side auth guard `requireAuth({ roles })` enforcing session verification and role permissions (`ADMIN`, `STAFF`, `CUSTOMER`).

---

## 2. Standardized Response & Error Contracts

### 2.1 Server Action Result (`ActionResult<T>`)
All Server Actions return a standardized union type:

```typescript
// src/types/api.ts
export type ActionResult<T = void> =
  | {
      success: true;
      data: T;
      message?: string;
    }
  | {
      success: false;
      error: string;
      code?: string;
      details?: Record<string, string[]>;
    };
```

### 2.2 REST Route Handler Response (`ApiResponse<T>`)
All `/api/v1/*` Route Handlers return standard JSON responses with corresponding HTTP status codes:

```typescript
// src/types/api.ts
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}
```

### 2.3 HTTP Status Code Mapping
- `200 OK`: Request succeeded.
- `201 Created`: Resource successfully created.
- `400 Bad Request`: Validation failure or invalid input parameters.
- `401 Unauthorized`: Session missing or expired.
- `403 Forbidden`: Insufficient user role permissions (e.g. CUSTOMER calling ADMIN endpoint).
- `404 Not Found`: Target record does not exist.
- `422 Unprocessable Entity`: Business rule violation (e.g., placing order past 10:00 AM cut-off or exceeding debt limit).
- `500 Internal Server Error`: Unhandled server exception.

---

## 3. Security, Guard & Validation Standard

### 3.1 Authentication & Role Guard (`src/lib/auth/guard.ts`)
```typescript
import { createServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { UserRole, UserStatus } from "@prisma/client";

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  companyId: string;
  debtLimit: number;
  currentDebt: number;
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<AuthenticatedUser> {
  const supabase = await createServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id }
  });

  if (!user || user.status === UserStatus.LOCKED) {
    throw new Error("FORBIDDEN_USER_LOCKED");
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN_INSUFFICIENT_ROLE");
  }

  return {
    ...user,
    debtLimit: Number(user.debtLimit),
    currentDebt: Number(user.currentDebt),
  };
}
```

---

## 4. Server Actions Catalog (`src/app/actions/`)

### 4.1 Module 1: Auth & User Actions (`src/app/actions/auth.ts`, `src/app/actions/user.ts`)
- `signUpAction(data: RegisterInput): Promise<ActionResult<{ userId: string }>>`
  - Validates full name, email, phone, companyId, password.
  - Calls `supabase.auth.signUp()`.
  - Creates 1:1 `User` record in Prisma.
- `signInAction(data: LoginInput): Promise<ActionResult<{ role: UserRole }>>`
  - Authenticates with Supabase Auth.
  - Checks Prisma `User.status`.
- `signOutAction(): Promise<ActionResult>`
  - Clears Supabase session SSR cookies.
- `completeOnboardingAction(data: OnboardingInput): Promise<ActionResult>`
  - Fills required phone & company for OAuth Google users.
- `updateProfileAction(data: UpdateProfileInput): Promise<ActionResult>`
  - Updates user full name & avatar.
- `updateUserDebtLimitAction(userId: string, newLimit: number): Promise<ActionResult>` *(ADMIN)*
  - Updates maximum allowed debt ceiling for a customer.
- `updateUserStatusAction(userId: string, status: UserStatus): Promise<ActionResult>` *(ADMIN)*
  - Locks or activates a user account.

### 4.2 Module 2: Catalog & Daily Menu Actions (`src/app/actions/menu.ts`, `src/app/actions/dish.ts`)
- `createDishAction(data: DishInput): Promise<ActionResult<Dish>>` *(ADMIN)*
  - Creates dish with price, calories, macros, and tags.
- `updateDishAction(dishId: string, data: Partial<DishInput>): Promise<ActionResult<Dish>>` *(ADMIN)*
  - Updates dish specifications or price.
- `toggleDishAvailabilityAction(dishId: string): Promise<ActionResult<{ isAvailable: boolean }>>` *(ADMIN)*
  - Quick toggle for dish availability (in stock / sold out).
- `setDailyMenuAction(date: string, dishIds: string[]): Promise<ActionResult>` *(ADMIN)*
  - Upserts `DailyMenuItem` list for target date (format: YYYY-MM-DD).

### 4.3 Module 3: Order & Kitchen Actions (`src/app/actions/order.ts`)
- `createOrderAction(data: CreateOrderInput): Promise<ActionResult<{ orderCode: string }>>`
  - **Transaction Workflow (`prisma.$transaction`)**:
    1. Validates current time against `cut_off_time` setting (default 10:00 AM).
    2. Fetches customer `currentDebt` and `debtLimit`. Ensures `currentDebt + totalAmount <= debtLimit`.
    3. Verifies `DailyMenuItem` availability and increments `soldQuantity`.
    4. Generates readable `orderCode` (e.g., `TAS-20260809-001`).
    5. Inserts `Order` and `OrderItem` snapshots.
    6. Increases `User.currentDebt` by `totalAmount`.
    7. Inserts `DebtTransaction` record (`type: ORDER`, `amount: -totalAmount`).
    8. Inserts initial `OrderStatusLog` (`toStatus: PENDING`).
- `cancelOrderAction(orderId: string, reason: string): Promise<ActionResult>`
  - Validates order state (`PENDING` or `PREPARING` before cut-off).
  - Updates order status to `CANCELLED`.
  - Reverts user debt (`currentDebt -= totalAmount`).
  - Inserts `DebtTransaction` (`type: REFUND`, `amount: +totalAmount`).
- `updateOrderStatusAction(orderId: string, newStatus: OrderStatus): Promise<ActionResult>` *(ADMIN/STAFF)*
  - Transitions order state (`PENDING` $\rightarrow$ `PREPARING` $\rightarrow$ `DELIVERING` $\rightarrow$ `DELIVERED`).
  - Records transition in `OrderStatusLog`.

### 4.4 Module 4: Finance, Debt & Statement Actions (`src/app/actions/finance.ts`, `src/app/actions/statement.ts`)
- `recordPaymentAction(data: RecordPaymentInput): Promise<ActionResult>` *(ADMIN)*
  - Records manual bank transfer / cash payment from customer/company.
  - Reduces `User.currentDebt` by payment amount.
  - Creates `DebtTransaction` (`type: PAYMENT`, `amount: +paymentAmount`).
- `adjustDebtAction(data: AdjustDebtInput): Promise<ActionResult>` *(ADMIN)*
  - Manual admin balance correction with audit trail.
- `generateMonthlyStatementAction(companyId: string, monthYear: string): Promise<ActionResult<{ statementId: string }>>` *(ADMIN)*
  - Aggregates orders for partner company for period YYYY-MM.
  - Creates `MonthlyStatement` record with total order count & remaining debt.
- `updateStatementStatusAction(statementId: string, status: StatementStatus): Promise<ActionResult>` *(ADMIN)*
  - Updates statement workflow (`DRAFT` $\rightarrow$ `ISSUED` $\rightarrow$ `PAID`).

### 4.5 Module 5: System Settings Actions (`src/app/actions/settings.ts`)
- `updateSystemSettingAction(key: string, value: string): Promise<ActionResult>` *(ADMIN)*
  - Updates global key-value settings (e.g. `cut_off_time`, `default_debt_limit`).

---

## 5. REST Route Handlers Catalog (`src/app/api/v1/`)

| Method | Endpoint Path | Authorization | Purpose |
|---|---|---|---|
| **GET** | `/api/v1/companies` | Public | List active partner companies for signup select dropdown |
| **GET** | `/api/v1/users/me` | Authenticated | Fetch logged-in user profile, current debt & limit |
| **GET** | `/api/v1/users` | Admin | Search/list users with pagination & company filter |
| **GET** | `/api/v1/menu/today` | Public / Auth | Fetch daily menu for current date, stock & cut-off flag |
| **GET** | `/api/v1/menu` | Public / Auth | Query menu by `?date=YYYY-MM-DD` |
| **GET** | `/api/v1/dishes` | Public / Auth | List all dishes by category with nutrition info |
| **POST**| `/api/v1/ai/recommend` | Authenticated | Vector similarity search & AI meal recommendations |
| **GET** | `/api/v1/orders/my-orders` | Customer | Fetch logged-in user's order history |
| **GET** | `/api/v1/orders/kitchen` | Admin / Staff | Aggregated dish prep summary & company order lists |
| **GET** | `/api/v1/finance/debt-ledger` | Authenticated | Debt transaction logs (`?userId=` or personal) |
| **GET** | `/api/v1/statements` | Admin / Staff | List monthly accounting statements |
| **GET** | `/api/v1/statements/[id]/export` | Admin | Download PDF/Excel invoice statement |
| **GET** | `/api/v1/settings` | Public | Fetch system settings (e.g., cut-off time `10:00`) |
| **GET** | `/api/v1/analytics/summary` | Admin | Dashboard KPI summary (revenue, debt, orders) |

---

## 6. Verification & Implementation Strategy

1. **Type Safety & Schemas**: Create centralized Zod schemas in `src/lib/validations/` for all actions and APIs.
2. **Prisma Transactions**: Ensure order placement, cancellations, and debt adjustments execute inside atomic `prisma.$transaction()` calls to guarantee consistency.
3. **Automated API Testing**: Validate endpoints using automated HTTP integration tests and Next.js route handler tests.
