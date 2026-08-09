# Database Design Specification: Tiệm Ăn Smart

* **Project:** Tiệm Ăn Smart — Smart Office Lunch Order & Debt Management System
* **Author:** Antigravity AI & System Architecture Team
* **Date:** 2026-08-09
* **Status:** APPROVED BY USER
* **Stack:** Next.js 14+ (App Router), Supabase PostgreSQL, Prisma ORM, pgvector, Vercel AI SDK

---

## 1. Overview & Architecture Goals

This document specifies the complete, optimal, and domain-driven database architecture for **Tiệm Ăn Smart**. 

### Key Design Pillars:
1. **Zero Financial Leakage (Quản lý công nợ chặt chẽ):** Enforces strict `debtLimit` checking per user, tracks every balance mutation in `DebtTransaction`, and supports monthly `MonthlyStatement` batch reconciliation for enterprise partners.
2. **Operations Automation (Tự động hóa vận hành):** Supports exact `cut_off_time` (e.g. 10:00 AM) locks per daily menu, real-time status transitions (`OrderStatusLog`), and instant 1-Click contact buttons (Phone/Zalo) based on verified phone numbers.
3. **AI Engine Ready (Sẵn sàng cho AI & Recommendation):** Embeds `DishEmbedding` (pgvector 1536-dim) for RAG chatbot semantic search and `UserPreference` for personalized recommendations.
4. **Data Integrity & Auditability (Minh bạch dữ liệu):** Captures snapshot prices and names in `OrderItem` to protect past orders against dish edits, and records sensitive admin actions in `AuditLog`.

---

## 2. Complete Prisma Schema Definition

```prisma
// ==========================================
// Generator & Datasource Configuration
// ==========================================
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  directUrl  = env("DIRECT_URL")
  extensions = [pgvector(map: "vector")]
}

// ==========================================
// Enums & Types
// ==========================================
enum UserRole {
  ADMIN       // Chủ cửa hàng / Quản trị hệ thống
  STAFF       // Nhân viên vận hành tiệm ăn
  CUSTOMER    // Khách hàng (nhân viên văn phòng đối tác)
}

enum UserStatus {
  ACTIVE                // Đang hoạt động bình thường
  PENDING_VERIFICATION  // Chờ xác minh số điện thoại mới
  LOCKED                // Tạm khóa tài khoản do vượt nợ hoặc vi phạm
}

enum OrderStatus {
  PENDING      // Chờ nhà bếp xác nhận
  PREPARING    // Đang chuẩn bị / nấu ăn
  DELIVERING   // Đang giao hàng
  DELIVERED    // Đã giao hàng thành công
  CANCELLED    // Đã hủy đơn
}

enum PaymentStatus {
  UNPAID       // Chưa thanh toán (Ghi nợ)
  PAID         // Đã thanh toán đủ
}

enum TransactionType {
  ORDER        // Phát sinh nợ từ đơn hàng mới (-)
  PAYMENT      // Thanh toán nợ qua CK/tiền mặt (+)
  ADJUSTMENT   // Admin điều chỉnh nợ thủ công (+/-)
  REFUND       // Hoàn tiền/hoàn nợ khi hủy đơn (+)
}

enum StatementStatus {
  DRAFT        // Bản nháp đang tổng hợp
  ISSUED       // Đã xuất gửi công ty đối soát
  PAID         // Doanh nghiệp/khách đã thanh toán đủ
  OVERDUE      // Quá hạn thanh toán
}

// ==========================================
// Module 1: Identity & Organization
// ==========================================

/// Doanh nghiệp đối tác (ví dụ: FPT Software, Viettel, ...)
model Company {
  id                String             @id @default(uuid())
  name              String             // Tên doanh nghiệp
  address           String             // Địa chỉ nhận hàng chi tiết (Tầng, Tòa nhà)
  contactPerson     String?            // Người đại diện đối soát nợ
  contactPhone      String?            // SĐT đại diện đối soát
  
  users             User[]
  orders            Order[]
  monthlyStatements MonthlyStatement[]
  
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt

  @@index([name])
}

/// Người dùng hệ thống (Khách hàng & Admin)
model User {
  id                String             @id // Map 1-1 với Supabase Auth `auth.users.id`
  email             String             @unique
  phone             String             @unique // SĐT chính chủ dùng cho 1-Click Call/Zalo
  fullName          String
  avatarUrl         String?
  role              UserRole           @default(CUSTOMER)
  status            UserStatus         @default(ACTIVE)
  
  // Quản lý công nợ cá nhân
  debtLimit         Decimal            @default(300000.00) // Hạn mức nợ mặc định: 300,000 VND
  currentDebt       Decimal            @default(0.00)      // Tổng nợ hiện tại chưa trả

  // Quan hệ doanh nghiệp
  companyId         String
  company           Company            @relation(fields: [companyId], references: [id])
  
  orders            Order[]
  debtTransactions  DebtTransaction[]  @relation("UserTransactions")
  createdTxns       DebtTransaction[]  @relation("AdminCreatedTransactions")
  statusLogs        OrderStatusLog[]
  monthlyStatements MonthlyStatement[]
  auditLogs         AuditLog[]
  preference        UserPreference?
  updatedSettings   SystemSetting[]
  
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt

  @@index([companyId])
  @@index([phone])
  @@index([email])
}

// ==========================================
// Module 2: Catalog, Menu & AI Support
// ==========================================

/// Danh mục món ăn (Cơm, Bún/Phở, Đồ uống, Món chay...)
model Category {
  id           String   @id @default(uuid())
  name         String   // Tên danh mục
  slug         String   @unique // SEO slug (ví dụ: com-van-phong)
  displayOrder Int      @default(0) // Thứ tự hiển thị trên Menu
  dishes       Dish[]

  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([displayOrder])
}

/// Chi tiết món ăn kinh doanh
model Dish {
  id           String          @id @default(uuid())
  categoryId   String
  category     Category        @relation(fields: [categoryId], references: [id])
  name         String
  description  String?
  price        Decimal         // Giá bán niêm yết
  imageUrl     String?
  isAvailable  Boolean         @default(true) // Còn món / Hết món
  
  // Thông tin dinh dưỡng & AI Tags
  calories     Int?            // Hàm lượng calo (kcal)
  protein      Decimal?        // Protein (g)
  carbs        Decimal?        // Carbs (g)
  fat          Decimal?        // Fat (g)
  tags         String[]        // Thẻ phân loại: ["ít_dầu_mỡ", "eat_clean", "cay_nhẹ"]
  
  menuItems    DailyMenuItem[]
  orderItems   OrderItem[]
  embedding    DishEmbedding?
  
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt

  @@index([categoryId])
  @@index([isAvailable])
}

/// Thực đơn động phục vụ theo ngày
model DailyMenuItem {
  id           String   @id @default(uuid())
  date         String   // Định dạng YYYY-MM-DD
  dishId       String
  dish         Dish     @relation(fields: [dishId], references: [id], onDelete: Cascade)
  maxQuantity  Int?     // Số suất tối đa chuẩn bị (null = không giới hạn)
  soldQuantity Int      @default(0) // Số suất đã được đặt real-time
  isCutOff     Boolean  @default(false) // Tự động khóa sau 10:00 AM

  createdAt    DateTime @default(now())
  
  @@unique([date, dishId]) // Một món không bị trùng lặp trong cùng một ngày
  @@index([date])
}

/// Vector Embedding lưu trữ cho AI Chatbot RAG (pgvector)
model DishEmbedding {
  id        String                 @id @default(uuid())
  dishId    String                 @unique
  dish      Dish                   @relation(fields: [dishId], references: [id], onDelete: Cascade)
  content   String                 // Văn bản tổng hợp thông tin món dùng vectorize
  embedding Unsupported("vector")? // Pgvector 1536 dim cho OpenAI / Vercel AI SDK
  
  updatedAt DateTime               @updatedAt
}

// ==========================================
// Module 3: Order Management & Operations
// ==========================================

/// Đơn hàng đặt suất ăn
model Order {
  id              String            @id @default(uuid())
  orderCode       String            @unique // Mã đơn đọc được (TAS-20260809-001)
  userId          String
  user            User              @relation(fields: [userId], references: [id])
  companyId       String
  company         Company           @relation(fields: [companyId], references: [id])
  
  date            String            // Ngày nhận suất ăn (YYYY-MM-DD)
  status          OrderStatus       @default(PENDING)
  paymentStatus   PaymentStatus     @default(UNPAID)
  totalAmount     Decimal           // Tổng tiền đơn hàng
  note            String?           // Ghi chú của khách khi đặt món
  cancelledReason String?           // Lý do hủy đơn
  cancelledAt     DateTime?         // Thời điểm hủy đơn
  
  orderItems      OrderItem[]
  statusLogs      OrderStatusLog[]
  transactions    DebtTransaction[]
  
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt

  @@index([date, status])
  @@index([companyId, date])
  @@index([userId, date])
}

/// Chi tiết từng món ăn trong đơn
model OrderItem {
  id        String   @id @default(uuid())
  orderId   String
  order     Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  dishId    String
  dish      Dish     @relation(fields: [dishId], references: [id])
  dishName  String   // Snapshot tên món tại thời điểm đặt
  price     Decimal  // Snapshot giá bán tại thời điểm đặt
  quantity  Int      @default(1)
  
  createdAt DateTime @default(now())

  @@index([orderId])
}

/// Nhật ký chuyển đổi trạng thái đơn (Realtime & Audit)
model OrderStatusLog {
  id          String      @id @default(uuid())
  orderId     String
  order       Order       @relation(fields: [orderId], references: [id], onDelete: Cascade)
  fromStatus  OrderStatus
  toStatus    OrderStatus
  changedById String?
  changedBy   User?       @relation(fields: [changedById], references: [id])
  note        String?
  
  createdAt   DateTime    @default(now())

  @@index([orderId])
}

// ==========================================
// Module 4: Finance, Debt Ledger & System
// ==========================================

/// Nhật ký biến động công nợ
model DebtTransaction {
  id          String           @id @default(uuid())
  userId      String
  user        User             @relation("UserTransactions", fields: [userId], references: [id])
  orderId     String?
  order       Order?           @relation(fields: [orderId], references: [id], onDelete: SetNull)
  statementId String?
  statement   MonthlyStatement? @relation(fields: [statementId], references: [id], onDelete: SetNull)
  
  amount      Decimal          // Âm (-) khi phát sinh nợ đơn hàng, Dương (+) khi thanh toán
  type        TransactionType
  note        String?          // Ghi chú (Ví dụ: Chuyển khoản QR Techcombank)
  createdById String?
  createdBy   User?            @relation("AdminCreatedTransactions", fields: [createdById], references: [id])
  
  createdAt   DateTime         @default(now())

  @@index([userId, createdAt])
  @@index([orderId])
  @@index([statementId])
}

/// Báo cáo chốt nợ định kỳ hàng tháng (Kế toán đối soát)
model MonthlyStatement {
  id              String            @id @default(uuid())
  statementCode   String            @unique // STMT-FPT-202607
  companyId       String
  company         Company           @relation(fields: [companyId], references: [id])
  userId          String?
  user            User?             @relation(fields: [userId], references: [id])
  
  monthYear       String            // Định dạng YYYY-MM
  startDate       String            // Ngày bắt đầu kỳ (YYYY-MM-DD)
  endDate         String            // Ngày kết thúc kỳ (YYYY-MM-DD)
  totalOrders     Int               // Tổng số suất ăn đặt trong kỳ
  totalAmount     Decimal           // Tổng tiền nợ phát sinh
  paidAmount      Decimal           @default(0.00) // Số tiền đã đối soát trả
  remainingAmount Decimal           // Số tiền còn nợ
  status          StatementStatus   @default(DRAFT)
  fileUrl         String?           // File PDF/Excel đối soát đã xuất
  
  issuedAt        DateTime?
  paidAt          DateTime?
  transactions    DebtTransaction[]
  
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt

  @@index([companyId, monthYear])
  @@index([userId, monthYear])
}

/// Tham số cấu hình động toàn hệ thống
model SystemSetting {
  id          String   @id // Key tên tham số (vd: cut_off_time, default_debt_limit)
  value       String   // Giá trị lưu trữ (vd: "10:00", "300000")
  description String?  // Mô tả ý nghĩa tham số
  updatedById String?
  updatedBy   User?    @relation(fields: [updatedById], references: [id])
  
  updatedAt   DateTime @updatedAt
}

/// Nhật ký kiểm toán an toàn dữ liệu
model AuditLog {
  id        String   @id @default(uuid())
  userId    String?
  user      User?    @relation(fields: [userId], references: [id])
  action    String   // Ví dụ: ADJUST_DEBT, LOCK_USER, UPDATE_SETTING
  entity    String   // Tên bảng bị tác động (User, DebtTransaction...)
  entityId  String?
  oldData   Json?
  newData   Json?
  
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([action])
}

/// Khẩu vị & Đánh giá cá nhân phục vụ AI Recommendation
model UserPreference {
  id           String   @id @default(uuid())
  userId       String   @unique
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  favoriteTags String[] // ["eat_clean", "cơm", "gà"]
  dislikedTags String[] // ["cay", "hải_sản"]
  note         String?
  
  updatedAt    DateTime @updatedAt
}
```

---

## 3. Entity-Relationship & Data Flow Diagram

```mermaid
erDiagram
    COMPANY ||--o{ USER : "employs"
    COMPANY ||--o{ ORDER : "receives deliveries"
    COMPANY ||--o{ MONTHLY_STATEMENT : "receives invoices"
    
    USER ||--o{ ORDER : "places"
    USER ||--o{ DEBT_TRANSACTION : "incurs/pays balance"
    USER ||--o| USER_PREFERENCE : "has diet profile"
    
    CATEGORY ||--o{ DISH : "classifies"
    DISH ||--o{ DAILY_MENU_ITEM : "offered in"
    DISH ||--o{ ORDER_ITEM : "included in"
    DISH ||--o| DISH_EMBEDDING : "vectorized in"
    
    ORDER ||--o{ ORDER_ITEM : "contains"
    ORDER ||--o{ ORDER_STATUS_LOG : "tracks status"
    ORDER ||--o{ DEBT_TRANSACTION : "triggers balance entry"
    
    MONTHLY_STATEMENT ||--o{ DEBT_TRANSACTION : "aggregates"
```

---

## 4. Verification & Testing Plan

1. **Migration Verification:** Run `npx prisma validate` and `npx prisma db push` / `npx prisma migrate dev` to ensure error-free Postgres SQL DDL execution.
2. **Type Safety Test:** Verify generated `@prisma/client` types for all 14 models and relations.
3. **PGVector Extension Check:** Verify that Supabase PostgreSQL enables `vector` extension cleanly for AI Chatbot queries.
