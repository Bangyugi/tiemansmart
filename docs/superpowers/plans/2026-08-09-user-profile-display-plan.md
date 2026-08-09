# Dynamic User Account & Greeting Info Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all hardcoded user details ("Alex Johnson", "Alex", "alex.workspace@techglobal.io") with dynamic user profile data loaded from Supabase Auth & Prisma Database across customer dashboard, header popover, profile page, and admin sidebar.

**Architecture:** Server Actions (`getCurrentUserProfile`, `updateUserProfile`) fetching from Supabase `auth.getUser()` and Prisma `user` table (with `company` and `userPreference` joins), updating client components (`CustomerPage`, `UserProfilePopover`, `CustomerProfilePage`, `AdminLayout`) with dynamic states and time-appropriate greetings.

**Tech Stack:** Next.js 15 App Router, React 19, Supabase Auth, Prisma ORM, TypeScript, Framer Motion, Tailwind CSS.

## Global Constraints

- Preserve all existing UI layout, styling tokens (`bg-background-custom`, `primary`, `on-surface`), animations, and accessibility features.
- Auto-sync: If user exists in Supabase Auth but not yet in Prisma `User` table, automatically upsert Prisma `User` record from Supabase user metadata without throwing errors.
- Time-Appropriate Greeting: 05:00-11:59 -> "Chào buổi sáng", 12:00-17:59 -> "Chào buổi chiều", 18:00-04:59 -> "Chào buổi tối".
- Type Safety: Run `npx tsc --noEmit` to verify 0 TypeScript errors after each task.

---

### Task 1: Create `getCurrentUserProfile` and `updateUserProfile` Server Actions

**Files:**
- Modify: `src/app/actions/auth.ts`

**Interfaces:**
- Consumes: `@/lib/supabase/server`, `@/lib/prisma`.
- Produces: 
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
    buildingFloor?: string;
    deskNote?: string;
    preferences?: {
      favoriteTags: string[];
      dislikedTags: string[];
      note?: string;
    };
  }

  export async function getCurrentUserProfile(): Promise<UserProfile | null>
  export async function updateUserProfile(data: {
    fullName?: string;
    phone?: string;
    favoriteTags?: string[];
    dislikedTags?: string[];
    note?: string;
  }): Promise<{ success: boolean; error?: string }>
  ```

- [ ] **Step 1: Implement `getCurrentUserProfile` and `updateUserProfile` in `src/app/actions/auth.ts`**

Add the `UserProfile` export interface and server action functions to `src/app/actions/auth.ts`:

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
  buildingFloor?: string;
  deskNote?: string;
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
```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/actions/auth.ts
git commit -m "feat(auth): add getCurrentUserProfile and updateUserProfile server actions"
```

---

### Task 2: Update `UserProfilePopover` Component to Render Dynamic Data

**Files:**
- Modify: `src/components/ui/UserProfilePopover.tsx`

**Interfaces:**
- Consumes: `UserProfile` from `@/app/actions/auth`.
- Produces: `UserProfilePopover` with dynamic props `{ isOpen: boolean; onClose: () => void; userProfile: UserProfile | null }`.

- [ ] **Step 1: Update `UserProfilePopoverProps` and rendering logic in `UserProfilePopover.tsx`**

Modify `src/components/ui/UserProfilePopover.tsx`:
- Import `UserProfile` from `@/app/actions/auth`.
- Update props:
  ```ts
  interface UserProfilePopoverProps {
    isOpen: boolean;
    onClose: () => void;
    userProfile: UserProfile | null;
  }
  ```
- Use `userProfile.fullName` (fallback: "Người dùng"), `userProfile.email`, `userProfile.companyName` (fallback: "Thành viên Doanh nghiệp"), `userProfile.currentDebt` (fallback: 0), `userProfile.debtLimit` (fallback: 300000).

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/UserProfilePopover.tsx
git commit -m "feat(ui): bind dynamic user profile to UserProfilePopover"
```

---

### Task 3: Bind Dynamic Profile & Time-Based Greeting in Customer Dashboard (`/customer`)

**Files:**
- Modify: `src/app/(customer)/customer/page.tsx`

**Interfaces:**
- Consumes: `getCurrentUserProfile` from `@/app/actions/auth`, `UserProfilePopover`.
- Produces: Dynamic time-appropriate greeting ("Chào buổi sáng/chiều/tối, [Tên] 👋") and dynamic AI welcome prompt.

- [ ] **Step 1: Add profile state, fetch profile on mount, and render time-based greeting in `/customer/page.tsx`**

1. Import `getCurrentUserProfile`, `UserProfile` from `@/app/actions/auth`.
2. Add `const [userProfile, setUserProfile] = useState<UserProfile | null>(null);` inside `CustomerPage`.
3. Fetch user profile inside `useEffect`:
   ```ts
   useEffect(() => {
     async function loadUser() {
       const profile = await getCurrentUserProfile();
       if (profile) {
         setUserProfile(profile);
         const firstName = profile.fullName.split(" ").slice(-1)[0] || profile.fullName;
         setMessages((prev) =>
           prev.map((msg, i) =>
             i === 0
               ? {
                   ...msg,
                   text: `Xin chào ${firstName}! Hôm nay bạn muốn ăn trưa gì? Tôi có thể đề xuất các món ăn giàu dinh dưỡng và ít calo phù hợp với bạn!`
                 }
               : msg
           )
         );
       }
     }
     loadUser();
   }, []);
   ```
4. Create helper for greeting:
   ```ts
   const getGreetingTime = () => {
     const hour = new Date().getHours();
     if (hour >= 5 && hour < 12) return "Chào buổi sáng";
     if (hour >= 12 && hour < 18) return "Chào buổi chiều";
     return "Chào buổi tối";
   };
   ```
5. Update line 550 from `"Chào buổi sáng, Alex 👋"` to:
   ```tsx
   <h2 className="text-2xl font-bold text-on-surface tracking-tight">
     {getGreetingTime()}, {userProfile ? (userProfile.fullName.split(" ").slice(-1)[0] || userProfile.fullName) : "Khách hàng"} 👋
   </h2>
   ```
6. Update `UserProfilePopover` call:
   ```tsx
   <UserProfilePopover
     isOpen={isProfilePopoverOpen}
     onClose={() => setIsProfilePopoverOpen(false)}
     userProfile={userProfile}
   />
   ```

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/\(customer\)/customer/page.tsx
git commit -m "feat(customer): add dynamic profile loading and time-based greeting"
```

---

### Task 4: Bind Dynamic Profile & Enable Saving in Customer Profile Page (`/customer/profile`)

**Files:**
- Modify: `src/app/(customer)/customer/profile/page.tsx`

**Interfaces:**
- Consumes: `getCurrentUserProfile`, `updateUserProfile` from `@/app/actions/auth`.
- Produces: Pre-filled interactive bento profile forms that persist to Prisma DB.

- [ ] **Step 1: Load user profile on mount & handle save actions in `src/app/(customer)/customer/profile/page.tsx`**

1. Import `getCurrentUserProfile`, `updateUserProfile` from `@/app/actions/auth`.
2. Fetch `getCurrentUserProfile()` on mount and update state (`fullName`, `phone`, `email`, `company`, `building`, `currentDebt`, `debtLimit`, `preferences`, `kitchenNote`).
3. Update `handleSavePersonal` to call `updateUserProfile({ fullName, phone })`.
4. Update `handleSaveDietary` to call `updateUserProfile({ favoriteTags, dislikedTags, note: kitchenNote })`.

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/\(customer\)/customer/profile/page.tsx
git commit -m "feat(profile): connect CustomerProfilePage to real DB data with saving actions"
```

---

### Task 5: Bind Dynamic Admin Info in Admin Sidebar Layout (`/admin/layout.tsx`)

**Files:**
- Modify: `src/app/(admin)/admin/layout.tsx`

**Interfaces:**
- Consumes: `getCurrentUserProfile` from `@/app/actions/auth`.
- Produces: Live admin user name and email in admin layout sidebar.

- [ ] **Step 1: Load user profile on mount in `src/app/(admin)/admin/layout.tsx`**

1. Convert or add state to `AdminLayout`:
   ```ts
   const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);

   useEffect(() => {
     async function loadAdmin() {
       const profile = await getCurrentUserProfile();
       if (profile) setAdminProfile(profile);
     }
     loadAdmin();
   }, []);
   ```
2. Render `adminProfile?.fullName || "Admin User"` and `adminProfile?.email || "admin@tiemansmart.vn"`.

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add src/app/\(admin\)/admin/layout.tsx
git commit -m "feat(admin): display dynamic admin user info in layout sidebar"
```
