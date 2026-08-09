# Design Specification: Dynamic User Account & Greeting Info Display

**Date:** 2026-08-09  
**Status:** Approved  
**Author:** Antigravity AI  

---

## 1. Executive Summary

This design replaces all remaining hardcoded user account details ("Alex Johnson", "Alex", "alex.workspace@techglobal.io") across `Tiệm Ăn Smart` with dynamic user profile data fetched from Supabase Auth & Prisma Database.

Upon user authentication (via Email or Google OAuth), the application dynamically displays:
1. Time-appropriate greetings ("Chào buổi sáng", "Chào buổi chiều", "Chào buổi tối") with the logged-in user's actual name on the main customer dashboard (`/customer`).
2. Personalized AI Assistant welcome messages.
3. Real user credentials, partner company name, and current debt statistics in the Header Quick Popover menu (`UserProfilePopover`).
4. Fully editable user account details and dietary preferences in the Bento Customer Profile page (`/customer/profile`).
5. Real logged-in administrator credentials in the Admin sidebar layout (`/admin`).

---

## 2. System Architecture & Data Flow

### 2.1 Backend Server Actions (`src/app/actions/auth.ts`)

Two new primary Server Actions will be exported:

1. `getCurrentUserProfile()`
   - Obtains authenticated user session via `supabase.auth.getUser()`.
   - Queries Prisma `User` model with relation includes:
     ```ts
     include: {
       company: true,
       preference: true
     }
     ```
   - **Auto-sync Fallback**: If the user signed in via Google OAuth or Email and does not yet exist in Prisma `User` table, automatically upserts a Prisma `User` record using Supabase user metadata (`full_name`, `email`, `avatar_url`). If `companyId` is missing, defaults to an available default Company record (e.g. `FPT Software` or first partner company).
   - Returns a structured `UserProfile` DTO:
     ```ts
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
     ```

2. `updateUserProfile(payload)`
   - Validates authenticated user.
   - Updates `User` fields in Prisma: `fullName`, `phone`.
   - Upserts `UserPreference` record in Prisma: `favoriteTags`, `dislikedTags`, `note`.
   - Returns `{ success: true, user: UserProfile }` or `{ error: string }`.

---

## 3. UI Component Modifications

### 3.1 Main Customer Page (`src/app/(customer)/customer/page.tsx`)
- Fetches `getCurrentUserProfile()` on client mount.
- Generates dynamic greeting function:
  ```ts
  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Chào buổi sáng";
    if (hour >= 12 && hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };
  ```
- Renders: `{getGreetingTime()}, {userProfile.fullName.split(" ").slice(-1)[0] || userProfile.fullName} 👋`
- Updates AI assistant welcome prompt to reference real user name.
- Passes live `userProfile` object to `UserProfilePopover`.

### 3.2 Header Avatar Popover (`src/components/ui/UserProfilePopover.tsx`)
- Updates `UserProfilePopoverProps` interface to accept `userProfile: UserProfile | null`.
- Dynamically renders avatar photo (falls back to SVG placeholder if null), `fullName`, `email`, `companyName`, `currentDebt`, and `debtLimit`.

### 3.3 Customer Profile Page (`src/app/(customer)/customer/profile/page.tsx`)
- Replaces static default states with live data loaded from `getCurrentUserProfile()`.
- Form inputs bind directly to state populated from database record.
- "Lưu thông tin" & "Cập nhật khẩu vị" forms invoke `updateUserProfile(...)` to persist modifications directly to DB.

### 3.4 Admin Sidebar Layout (`src/app/(admin)/admin/layout.tsx`)
- Fetches `getCurrentUserProfile()` on mount.
- Displays real administrator name & email instead of hardcoded `"Admin User"`.

---

## 4. Verification Plan

### 4.1 Automated & Compilation Verification
- Run `npx tsc --noEmit` to ensure TypeScript type safety across all components and actions.
- Run Next.js build or dev check.

### 4.2 Manual Verification Checklist
1. Log in with a test customer account -> Verify greeting shows actual user name and correct time of day.
2. Open Header Avatar Popover -> Verify real email, company name, and debt stats display.
3. Navigate to `/customer/profile` -> Verify inputs pre-fill with database values. Edit full name / preferences -> Click Save -> Refresh page -> Verify updated values persist.
4. Log in with an Admin account -> Verify admin sidebar displays admin's real name and email.
