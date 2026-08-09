# BÁO CÁO BÀN GIAO VÀ HƯỚNG DẪN PHÁT TRIỂN HỆ THỐNG
## DỰ ÁN: TIỆM ĂN SMART - ĐẶT CƠM VĂN PHÒNG THÔNG MINH

Tài liệu này tổng hợp toàn bộ các kết quả phát triển giao diện (Frontend) đã hoàn thành cho dự án **Tiệm Ăn Smart** và cung cấp lộ trình hướng dẫn chi tiết cho lập trình viên Backend để tích hợp Cơ sở dữ liệu, xác thực người dùng và tích hợp trí tuệ nhân tạo (AI).

---

## 1. Bản Đồ Giao Diện Đã Phát Trình (Page Map)

Toàn bộ giao diện đã được cấu trúc tối ưu trong Next.js App Router và biên dịch thành công 100%:

| Phân hệ | Đường dẫn (URL) | Tệp tin nguồn | Chức năng chi tiết |
| :--- | :--- | :--- | :--- |
| **Hệ thống** | `/` | [`src/app/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/page.tsx) | Trang chủ Landing Page giới thiệu dịch vụ Bento sạch. |
| **Xác thực** | `/login` | [`src/app/(auth)/login/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(auth)/login/page.tsx) | Đăng nhập bảo mật, Split-screen, toggle mật khẩu. |
| **Xác thực** | `/register` | [`src/app/(auth)/register/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(auth)/register/page.tsx) | Đăng ký, đo độ mạnh mật khẩu, tìm kiếm doanh nghiệp đối tác. |
| **Khách hàng** | `/customer` | [`src/app/(customer)/customer/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(customer)/customer/page.tsx) | Trung tâm khách hàng: đặt cơm, lịch tuần, ví nợ, Chatbot AI. |
| **Quản trị** | `/admin` | [`src/app/(admin)/admin/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(admin)/admin/page.tsx) | Dashboard tổng quan Admin, Bento metrics, Cảnh báo nợ gấp. |
| **Quản trị** | `/admin/menu-builder` | [`src/app/(admin)/admin/menu-builder/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(admin)/admin/menu-builder/page.tsx) | Lập thực đơn ngày bằng AI gợi ý (shimmer), tối ưu Calo. |
| **Quản trị** | `/admin/order-dispatcher` | [`src/app/(admin)/admin/order-dispatcher/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(admin)/admin/order-dispatcher/page.tsx) | Live Order Feed nhận đơn trực tiếp, nút nhắc nợ qua Zalo. |
| **Quản trị** | `/admin/financial-reporting` | [`src/app/(admin)/admin/financial-reporting/page.tsx`](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/(admin)/admin/financial-reporting/page.tsx) | Báo cáo tài chính, Biểu đồ cột/đường SVG an toàn SSR. |

---

## 2. Quy Chuẩn Thẩm Mỹ & Thiết Kế (UI/UX Standards)

Dự án áp dụng chặt chẽ các chỉ dẫn thiết kế hiện đại từ **Material 3** và **Bento Grid Layout**, cấu hình trực tiếp qua Tailwind v4:
* **Màu sắc chủ đạo (Brand Color):** Đồng nhất sử dụng màu xanh lá cây lục bảo **Emerald Green (`--color-primary: #006948`)** làm tông màu nhấn của thương hiệu. Tất cả các icon đa sắc màu trước đó đã được quy chuẩn hóa về tông xanh này để tạo cảm giác ngon miệng, sạch sẽ và chuyên nghiệp.
* **Bento Grid:** Định dạng các khối thông tin thành các ô vuông bo góc (`rounded-2xl`), đổ bóng mờ nhẹ (`shadow-sm`) và có viền mảnh tinh tế (`border border-outline-variant/20`), giúp người dùng tập trung tối đa vào dữ liệu.
* **Hiệu ứng chuyển động (Tailwind Custom Animations):**
  * `animate-float`: Trôi nổi nhẹ nhàng (dành cho logo, hình ảnh trang login).
  * `animate-shimmer`: Hiệu ứng quét ánh sáng lấp lánh (dành cho Skeleton khi AI đang tạo thực đơn).
  * `animate-glow`: Viền phát sáng lơ lửng (dành cho nút Chatbot AI nổi ở góc màn hình).
  * `animate-shake`: Rung lắc form khi nhập liệu sai (đăng ký/đăng nhập).

---

## 3. Các Logic Nghiệp Vụ Giả Lập Đã Cài Đặt (Interactive Simulated Logic)

Các trang giao diện không phải là ảnh tĩnh mà chứa đầy đủ các tương tác logic thực tế bằng Client State:

1. **Khóa sổ đặt cơm (Cut-off Time):** Tự động đếm ngược đến 10:00 sáng. Khách hàng có thể tích chọn nút *"Simulate Khóa sổ"* để thử nghiệm luồng khóa sổ thực tế. Khi đã khóa sổ, hệ thống sẽ ẩn nút đặt cơm và báo lỗi nếu bấm hủy đơn hàng cũ.
2. **Ví công nợ & Hạn mức 300.000đ:** Giỏ hàng sẽ tính toán nợ cũ cộng với đơn hàng mới dự kiến. Nếu vượt quá 300.000đ, nút **"Xác nhận đặt đơn nợ"** sẽ bị vô hiệu hóa kèm cảnh báo đỏ.
3. **Thanh toán nợ qua QR:** Tab Ví công nợ tích hợp hộp thoại quét QR chuyển khoản. Người dùng bấm chuyển khoản sẽ kích hoạt loader xác thực trong 1.5 giây, sau đó reset nợ về 0đ và tự động chuyển trạng thái đơn cơm sang *"Đã giao hàng"*.
4. **Mô phỏng Trợ lý AI (Popover Chat):** Chatbot nổi góc dưới bên phải màn hình. Trên Mobile mở dạng slide-up sheet, trên Desktop mở popover. Có hỗ trợ các chips gợi ý câu hỏi nhanh và nút đặt món ăn được đề xuất trực tiếp từ bong bóng chat của AI.
5. **Biểu đồ SVG thích ứng SSR:** Biểu đồ doanh nghiệp được vẽ trực tiếp bằng thẻ `<svg>` nội tuyến. Điều này giải quyết triệt để lỗi Hydration Mismatch đặc trưng của Next.js khi vẽ biểu đồ qua Canvas/Recharts.

---

## 4. Hướng Dẫn Bước Tiếp Theo Cho Backend Developer

Để hoàn thành một sản phẩm chạy thực tế (Production-ready), lập trình viên Backend cần thực hiện theo các bước tích hợp sau:

### ⚙️ Bước 4.1: Đồng Bộ Cơ Sở Dữ Liệu Với Prisma Schema

Tạo tệp [`prisma/schema.prisma`](file:///c:/Users/ADMIN/Desktop/tiemansmart/prisma/schema.prisma) để phản ánh các bảng thông tin đã hiển thị trên Mockup:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum UserRole {
  CUSTOMER
  ADMIN
}

enum OrderStatus {
  PENDING
  PREPARING
  DELIVERING
  DELIVERED
  CANCELLED
}

enum TransactionType {
  CHARGE
  PAYMENT
}

model Company {
  id        String   @id @default(uuid())
  name      String   @unique
  users     User[]
  createdAt DateTime @default(now())
}

model User {
  id           String            @id // Khớp với ID UUID từ Supabase Auth
  email        String            @unique
  fullName     String
  phone        String            @unique
  role         UserRole          @default(CUSTOMER)
  companyId    String
  company      Company           @relation(fields: [companyId], references: [id])
  debtLimit    Float             @default(300000)
  currentDebt  Float             @default(0)
  orders       Order[]
  transactions DebtTransaction[]
  createdAt    DateTime          @default(now())
}

model Dish {
  id          String      @id @default(uuid())
  name        String
  description String
  price       Float
  calories    Int
  tags        String[]
  imageUrl    String
  available   Boolean     @default(true)
  category    String      // e.g. "protein", "vegan", "low_cal"
  createdAt   DateTime    @default(now())
}

model Order {
  id          String      @id @default(dbgenerated("'ORD-' || nextval('order_seq')")) // Hoặc sinh chuỗi random ngắn
  userId      String
  user        User        @relation(fields: [userId], references: [id])
  status      OrderStatus @default(PENDING)
  totalAmount Float
  items       OrderItem[]
  createdAt   DateTime    @default(now())
}

model OrderItem {
  id       String @id @default(uuid())
  orderId  String
  order    Order  @relation(fields: [orderId], references: [id], onDelete: Cascade)
  dishName String // Lưu tĩnh tên món đề phòng món ăn bị xóa/sửa giá
  price    Float
  quantity Int
}

model DebtTransaction {
  id        String          @id @default(uuid())
  userId    String
  user      User            @relation(fields: [userId], references: [id])
  amount    Float           // Số âm đối với nợ tăng, số dương đối với thanh toán nợ
  desc      String
  type      TransactionType
  createdAt DateTime        @default(now())
}
```

Chạy lệnh để tạo database table trên Supabase Postgres:
```bash
npx prisma db push
```

---

### 🔑 Bước 4.2: Tích Hợp Xác Thực Supabase Auth

1. **Cấu hình Next.js App Router với Supabase:**
   * Sử dụng thư viện `@supabase/ssr` để tự động đính kèm Token trong Cookies.
   * Viết Middleware bảo vệ trang quản trị admin (`/admin/*`) bằng cách kiểm tra Role lưu trong bảng `User` sau khi xác thực từ Supabase Auth.
2. **Server Actions Đăng Ký Tài Khoản:**
   * Khi người dùng Submit Form đăng ký, gọi `supabase.auth.signUp()`.
   * Nếu tạo tài khoản Auth thành công, lập tức gọi `prisma.user.create()` để lưu trữ thông tin mở rộng (Số điện thoại chính chủ và ID Doanh nghiệp đối tác).

---

### ⏰ Bước 4.3: Viết API/Server Actions Thực Hiện Logic Khóa Sổ & Chặn Nợ

Tại file xử lý tạo đơn hàng trên Server (Server Action hoặc API route):

```typescript
import { db } from "@/lib/db"; // Prisma client instance

export async function createOrder(userId: string, items: { id: string, quantity: number }[]) {
  // 1. Kiểm tra giờ khóa sổ (Cut-off Time)
  const now = new Date();
  if (now.getHours() >= 10) {
    throw new Error("Hệ thống đã khóa sổ đặt cơm hôm nay vào lúc 10:00 sáng!");
  }

  // 2. Lấy thông tin user và hạn mức nợ
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { company: true }
  });
  if (!user) throw new Error("Không tìm thấy thông tin tài khoản!");

  // 3. Tính toán tổng tiền đơn hàng mới
  let totalAmount = 0;
  const orderItemsData = [];

  for (const item of items) {
    const dish = await db.dish.findUnique({ where: { id: item.id } });
    if (!dish || !dish.available) throw new Error(`Món ăn không tồn tại hoặc đã hết hàng.`);
    totalAmount += dish.price * item.quantity;
    orderItemsData.push({
      dishName: dish.name,
      price: dish.price,
      quantity: item.quantity
    });
  }

  // 4. Kiểm tra xem có vượt quá hạn mức nợ tuần 300k hay không
  if (user.currentDebt + totalAmount > user.debtLimit) {
    throw new Error(`Đã vượt quá hạn mức nợ tối đa cho phép. Vui lòng thanh toán số nợ cũ (${user.currentDebt.toLocaleString()}đ) trước khi đặt thêm.`);
  }

  // 5. Thực hiện Transaction nguyên tử: Tạo đơn hàng, Tạo lịch sử nợ, và Cập nhật nợ tích lũy của user
  return await db.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId,
        totalAmount,
        status: "PREPARING",
        items: {
          create: orderItemsData
        }
      }
    });

    await tx.debtTransaction.create({
      data: {
        userId,
        amount: -totalAmount,
        desc: `Đặt cơm trưa #${order.id}`,
        type: "CHARGE"
      }
    });

    await tx.user.update({
      where: { id: userId },
      data: {
        currentDebt: {
          increment: totalAmount
        }
      }
    });

    return order;
  });
}
```

---

### 🤖 Bước 4.4: Tích Hợp Chatbot RAG Cơm Trưa AI Thực Tế

1. Cài đặt Vercel AI SDK: `npm install ai @ai-sdk/openai`
2. Tạo API Route `src/app/api/chat/route.ts`:
   * Khi nhận câu hỏi tư vấn thực đơn của khách hàng, tiến hành truy vấn danh sách món ăn đang mở bán trong ngày từ Prisma:
     `const availableDishes = await db.dish.findMany({ where: { available: true } });`
   * Truyền danh sách này vào làm **Context** trong `system prompt` để giới hạn câu trả lời của mô hình LLM.
   * Sử dụng hàm `streamText` để trả về phản hồi dạng chữ chạy (streaming) thời gian thực lên giao diện Chatbot Popover.

### 📱 Bước 4.5: Kết Nối Zalo API Thực Tế Gửi Nhắc Nợ
* Tại Trang Quản trị Điều phối đơn hàng, nút "Zalo nhắc nợ" sẽ được kết nối tới một API Route gửi tin nhắn Zalo ZNS (Zalo Notification Service) thông qua **Zalo Cloud API**.
* Sử dụng Access Token của Zalo Official Account (OA) để gửi thông báo nhắc nợ tự động trực tiếp vào số điện thoại đã được xác thực của khách hàng.

---

Hệ thống giao diện hiện tại đã được cấu trúc vô cùng sạch sẽ, tường minh và sẵn sàng để lập trình viên Backend kế thừa và hoàn thiện. Chúc dự án Tiệm Ăn Smart vận hành thành công!
