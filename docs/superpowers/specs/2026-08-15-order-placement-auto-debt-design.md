# Thiết Kế Kỹ Thuật: Tính Năng Đặt Hàng Thực Tế & Ghi Nợ Tự Động

**Dự án:** Tiệm Ăn Smart  
**Ngày lập:** 2026-08-15  
**Trạng thái:** Đã duyệt (Approved)  

---

## 1. Bối Cảnh & Mục Tiêu

### 1.1 Bối Cảnh Nghiệp Vụ
Tiệm Ăn Smart phục vụ cơm trưa văn phòng B2B cho các doanh nghiệp đối tác (FPT Software, Viettel, VNG, TechCorp...). 
- Khách hàng (nhân viên văn phòng) đặt cơm trưa thông qua hạn mức nợ cá nhân được cấp (mặc định 300.000đ).
- Hệ thống áp dụng giờ khóa sổ đặt cơm cố định: **10:00 AM** mỗi ngày. Khách chỉ có thể đặt hoặc hủy suất ăn trước 10:00 AM.
- Sau 10:00 AM, hệ thống tự động khóa tính năng đặt/hủy. Nhà bếp và Admin sẽ xem bảng thống kê tổng hợp số lượng món ăn theo từng món và theo từng doanh nghiệp để chế biến và giao hàng đồng loạt, không cần thao tác cập nhật trạng thái đơn lẻ từng món.

### 1.2 Mục Tiêu Kỹ Thuật
1. Chuyển đổi toàn bộ luồng giỏ hàng, đặt hàng và quản lý công nợ từ mock state sang dữ liệu thực tế kết nối PostgreSQL qua Prisma ORM.
2. Đảm bảo tính toàn vẹn dữ liệu giao dịch tài chính (ACID) 100% bằng Prisma `$transaction`: Đặt hàng đồng thời ghi nợ và cập nhật số lượng món đã bán; Hủy đơn đồng thời hoàn nợ.
3. Đồng bộ giao diện Khách hàng (`/customer`): hiển thị số nợ thực tế, lịch sử đơn hàng thực tế, lịch sử biến động số dư nợ và hỗ trợ hủy đơn trước 10:00 AM.
4. Nâng cấp trang Admin Dispatcher (`/admin/order-dispatcher`): tổng hợp số suất ăn theo món để nhà bếp nấu hàng loạt và gom đơn theo công ty đối tác để shipper đóng gói giao hàng.

---

## 2. Kiến Trúc & Server Actions

Hệ thống sử dụng Next.js 16 App Router Server Actions với session guard SSR `requireAuth`:

```
┌─────────────────────────────────────────────────────────────┐
│                 Client UI Layer (Next.js)                  │
│   /customer (Shop, Orders, Wallet)  │ /admin/order-dispatcher│
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
               ▼                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Server Actions Layer                      │
│   src/app/actions/orders.ts       src/app/actions/debt.ts   │
│   - createOrderAction             - getCustomerDebtSummary  │
│   - cancelOrderAction             - getDebtTransactions     │
│   - getCustomerOrdersAction                                 │
│   - getAdminDailySummaryAction                              │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│             Prisma ORM Atomic $transaction                  │
│   [Order] ── [OrderItem] ── [DailyMenuItem] ── [User.debt]  │
│                           └── [DebtTransaction]             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Quy Trình Giao Dịch & Nghiệp Vụ Chi Tiết

### 3.1 Luồng Đặt Hàng & Ghi Nợ Tự Động (`createOrderAction`)

- **Input:**
  ```typescript
  interface CreateOrderItemInput {
    dishId: string;
    quantity: number;
  }
  interface CreateOrderInput {
    date: string; // Định dạng YYYY-MM-DD
    items: CreateOrderItemInput[];
    note?: string;
  }
  ```

- **Quy trình kiểm tra (Pre-checks):**
  1. **Xác thực phiên (Auth Guard)**: Lấy `user` hiện tại qua `requireAuth([UserRole.CUSTOMER, UserRole.ADMIN, UserRole.STAFF])`. Kiểm tra `user.status === ACTIVE`.
  2. **Kiểm tra giờ khóa sổ (Cut-off Check)**:
     - Giờ khóa sổ mặc định: 10:00 AM (múi giờ GMT+7).
     - Nếu ngày đặt là hôm nay và thời gian hiện tại sau 10:00 AM $\rightarrow$ Trả về lỗi: *"Đã quá giờ nhận đặt cơm hôm nay (10:00 AM)."*
  3. **Kiểm tra thực đơn ngày & Giá món ăn**:
     - Lấy danh sách `DailyMenuItem` và `Dish` tương ứng cho `date`.
     - Xác thực các món yêu cầu có trong thực đơn ngày và đang mở bán (`isAvailable === true`).
     - Tính tổng tiền đơn hàng: `totalAmount = sum(dish.price * item.quantity)`.
  4. **Kiểm tra Hạn mức nợ (Debt Limit Guard)**:
     - Tính `newDebt = Number(user.currentDebt) + totalAmount`.
     - Nếu `newDebt > Number(user.debtLimit)` $\rightarrow$ Trả về lỗi: *"Tổng công nợ mới vượt quá hạn mức cho phép (300.000đ). Vui lòng thanh toán bớt nợ trước khi tiếp tục."*

- **Giao dịch nguyên tử (`prisma.$transaction`):**
  1. **Sinh mã đơn hàng thân thiện (`orderCode`)**: Định dạng `TAS-YYYYMMDD-XXXX` (ví dụ: `TAS-20260815-4F8A`).
  2. **Tạo bản ghi `Order`**:
     - `orderCode`: Mã vừa sinh.
     - `userId`: `user.id`.
     - `companyId`: `user.companyId`.
     - `date`: `date`.
     - `status`: `OrderStatus.PENDING`.
     - `paymentStatus`: `PaymentStatus.UNPAID`.
     - `totalAmount`: `totalAmount`.
     - `note`: `note` (nếu có).
  3. **Tạo các bản ghi `OrderItem`**:
     - Lưu snapshot `dishId`, `dishName: dish.name`, `price: dish.price`, `quantity`.
  4. **Cập nhật số lượng đã bán**:
     - Tăng `soldQuantity` trong `DailyMenuItem` tương ứng cho từng món.
  5. **Cập nhật nợ người dùng**:
     - Tăng `User.currentDebt = newDebt`.
  6. **Ghi log biến động nợ `DebtTransaction`**:
     - `userId`: `user.id`.
     - `orderId`: `order.id`.
     - `amount`: `-totalAmount` (số âm phát sinh nợ).
     - `type`: `TransactionType.ORDER`.
     - `note`: `Đặt cơm trưa đơn hàng #${orderCode}`.
  7. **Ghi log trạng thái `OrderStatusLog`**:
     - `orderId`: `order.id`.
     - `fromStatus`: `OrderStatus.PENDING`.
     - `toStatus`: `OrderStatus.PENDING`.
     - `changedById`: `user.id`.
     - `note`: `Khách hàng tạo đơn hàng mới`.

---

### 3.2 Luồng Hủy Đơn & Hoàn Nợ (`cancelOrderAction`)

- **Input:**
  ```typescript
  interface CancelOrderInput {
    orderId: string;
    reason?: string;
  }
  ```

- **Quy trình kiểm tra (Pre-checks):**
  1. **Xác thực quyền**: `user` phải là người tạo đơn (`order.userId === user.id`) hoặc là `ADMIN`.
  2. **Kiểm tra trạng thái**: Đơn hàng không ở trạng thái `CANCELLED`.
  3. **Kiểm tra giờ khóa sổ**: Nếu ngày đặt là hôm nay và hiện tại đã qua 10:00 AM $\rightarrow$ Trả về lỗi: *"Không thể hủy đơn sau giờ khóa sổ (10:00 AM) vì nhà bếp đã tiến hành nấu ăn."*

- **Giao dịch nguyên tử (`prisma.$transaction`):**
  1. **Cập nhật `Order`**:
     - `status = OrderStatus.CANCELLED`.
     - `cancelledAt = new Date()`.
     - `cancelledReason = reason || "Khách hàng hủy trước 10:00 AM"`.
  2. **Hoàn nợ cho `User`**:
     - Giảm `User.currentDebt = Math.max(0, Number(user.currentDebt) - Number(order.totalAmount))`.
  3. **Hoàn trả số lượng món `DailyMenuItem`**:
     - Giảm `soldQuantity` theo số lượng từng món trong đơn.
  4. **Ghi log hoàn nợ `DebtTransaction`**:
     - `userId`: `order.userId`.
     - `orderId`: `order.id`.
     - `amount`: `+Number(order.totalAmount)` (số dương hoàn nợ).
     - `type`: `TransactionType.REFUND`.
     - `note`: `Hoàn nợ do hủy đơn hàng #${order.orderCode}`.
  5. **Ghi log trạng thái `OrderStatusLog`**:
     - `fromStatus`: `order.status`, `toStatus`: `OrderStatus.CANCELLED`.

---

## 4. Đặc Tả Dữ Liệu & Server Actions API

### 4.1 Danh Sách Server Actions (`src/app/actions/orders.ts`)

```typescript
// 1. Tạo đơn hàng và ghi nợ
export async function createOrderAction(
  data: CreateOrderInput
): Promise<ActionResult<{ orderId: string; orderCode: string; newDebt: number }>>;

// 2. Hủy đơn hàng và hoàn nợ
export async function cancelOrderAction(
  data: CancelOrderInput
): Promise<ActionResult<{ orderId: string; newDebt: number }>>;

// 3. Lấy danh sách đơn hàng của khách hàng hiện tại
export async function getCustomerOrdersAction(): Promise<ActionResult<CustomerOrderDto[]>>;

// 4. Lấy dữ liệu công nợ & lịch sử giao dịch của khách hàng
export async function getCustomerDebtDetailsAction(): Promise<ActionResult<CustomerDebtDetailsDto>>;

// 5. Thống kê nhà bếp & phân bổ giao hàng cho Admin Dispatcher
export async function getAdminDailyOrderSummaryAction(
  date: string
): Promise<ActionResult<AdminDailyOrderSummaryDto>>;
```

### 4.2 Cấu Trúc Dữ Liệu Trả Về (DTOs)

```typescript
export interface CustomerOrderDto {
  id: string;
  orderCode: string;
  date: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  note?: string | null;
  createdAt: Date;
  items: {
    id: string;
    dishId: string;
    dishName: string;
    price: number;
    quantity: number;
  }[];
}

export interface CustomerDebtDetailsDto {
  currentDebt: number;
  debtLimit: number;
  remainingAllowance: number;
  transactions: {
    id: string;
    date: Date;
    amount: number;
    type: TransactionType;
    note: string | null;
    orderCode?: string | null;
  }[];
}

export interface AdminDailyOrderSummaryDto {
  date: string;
  totalOrders: number;
  totalPortions: number;
  totalRevenue: number;
  // Bảng 1: Thống kê số suất theo từng món cho nhà bếp
  dishesSummary: {
    dishId: string;
    dishName: string;
    categoryName: string;
    totalQuantity: number;
    price: number;
  }[];
  // Bảng 2: Thống kê đóng gói theo công ty cho Shipper
  companiesSummary: {
    companyId: string;
    companyName: string;
    address: string;
    totalPortions: number;
    orders: {
      orderId: string;
      orderCode: string;
      customerName: string;
      customerPhone: string;
      items: {
        dishName: string;
        quantity: number;
      }[];
      note?: string | null;
    }[];
  }[];
}
```

---

## 5. Cải Tiến Giao Diện Người Dùng (UI/UX)

### 5.1 Trang Khách Hàng (`/customer`)
- **Header & Bento Card**: Hiển thị số nợ thực tế `currentDebt` và hạn mức `debtLimit` nạp từ server.
- **Giỏ hàng (Cart Drawer)**:
  - Nút thanh toán: Hiển thị rõ *"Xác nhận đặt cơm (Ghi nợ)"*.
  - Kiểm tra điều kiện nợ trực quan ngay trên client và xác thực chặt chẽ ở server.
- **Tab Đơn hàng (Orders Tab)**:
  - Nạp danh sách đơn hàng thực tế qua `getCustomerOrdersAction()`.
  - Hiển thị nút *"Hủy đơn"* (có modal hoặc toast xác nhận) trước 10:00 AM.
- **Tab Ví công nợ (Wallet Tab)**:
  - Hiển thị danh sách lịch sử biến động số dư thực tế từ `DebtTransaction`.

### 5.2 Trang Admin Dispatcher (`/admin/order-dispatcher`)
- Thống kê thời gian thực theo ngày được chọn (mặc định hôm nay).
- Cung cấp 2 tab hiển thị trực quan:
  1. **Tab "Bếp Nấu (Kitchen Prep)"**: Danh sách các món cần nấu với tổng số suất cụ thể.
  2. **Tab "Đóng Gói & Giao Hàng (Packing & Delivery)"**: Nhóm theo từng công ty kèm địa chỉ và danh sách từng nhân viên.

---

## 6. Kế Hoạch Kiểm Thử & Xác Minh (Verification Plan)

1. **Kiểm thử Đặt Hàng & Ghi Nợ**:
   - Đặt đơn hàng thành công khi nợ trong hạn mức & trước 10:00 AM $\rightarrow$ Kiểm tra `Order`, `OrderItem`, `User.currentDebt`, `DebtTransaction`.
   - Cố tình đặt vượt hạn mức ($> 300.000đ$) $\rightarrow$ Hệ thống từ chối với thông báo chính xác.
   - Thử đặt sau giờ khóa sổ $\rightarrow$ Hệ thống từ chối.
2. **Kiểm thử Hủy Đơn & Hoàn Nợ**:
   - Hủy đơn trước 10:00 AM $\rightarrow$ `Order.status === CANCELLED`, `User.currentDebt` giảm về đúng số tiền, bản ghi `DebtTransaction(type: REFUND)` được tạo.
   - Thử hủy đơn sau 10:00 AM $\rightarrow$ Hệ thống chặn không cho phép.
3. **Kiểm thử Đồng Bộ Admin Dispatcher**:
   - Sau khi các tài khoản khách đặt đơn, truy cập `/admin/order-dispatcher` kiểm tra số lượng món và phân nhóm công ty khớp 100% với dữ liệu database.
