# HƯỚNG DẪN BƯỚC TIẾP THEO (NEXT STEPS GUIDE)
## DỰ ÁN: HỆ THỐNG ĐẶT CƠM THÔNG MINH - TIỆM ĂN SMART

Tài liệu này hướng dẫn chi tiết các bước tiếp theo sau khi đã hoàn thành **Base Setup** thành công. Hãy làm theo trình tự dưới đây để xây dựng hệ thống một cách tối ưu, chuyên nghiệp và sạch sẽ nhất.

---

## 1. Thiết lập Cấu hình Kết nối Cơ sở dữ liệu & Supabase

### Bước 1.1: Tạo Project trên Supabase
1. Truy cập [Supabase Dashboard](https://supabase.com/dashboard) và tạo một dự án mới (ví dụ: `tiem-an-smart`).
2. Vào phần **Project Settings** -> **Database**:
   - Lấy **Connection string** (chọn chuẩn URI, cổng `5432`). Đây chính là `DATABASE_URL` dùng cho Prisma.
3. Vào phần **Project Settings** -> **API**:
   - Lấy **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`).
   - Lấy **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`).

### Bước 1.2: Cập nhật tệp `.env`
Điền các thông tin vừa lấy được vào tệp tin [`.env`](file:///c:/Users/ADMIN/Desktop/tiemansmart/.env) ở thư mục gốc của bạn.

### Bước 1.3: Đồng bộ Database Schema (Prisma Migration)
Do chúng ta đang trong giai đoạn phát triển ban đầu (Development), bạn có thể đẩy trực tiếp Schema lên database để thử nghiệm nhanh bằng lệnh:
```bash
npx prisma db push
```
Khi database đã ổn định và chuẩn bị deploy Production, hãy chuyển sang dùng hệ thống Migration để theo vết lịch sử thay đổi:
```bash
npx prisma migrate dev --name init_db
```

---

## 2. Thiết lập UI & Components (Shadcn/ui & Tailwind v4)

Dự án sử dụng **Tailwind CSS v4** mới nhất. Do đó, việc cấu hình Shadcn UI có một số điểm lưu ý đặc biệt:

### Bước 2.1: Cài đặt các Component thư viện hỗ trợ
Cài đặt `lucide-react` để sử dụng bộ icon hiện đại:
```bash
npm install lucide-react
```

### Bước 2.2: Thiết lập các UI Components cốt lõi
Để duy trì code sạch và dễ tái sử dụng, hãy cài đặt các component cơ bản của Shadcn UI như **Button**, **Input**, **Dialog**, **Table**, **Badge**, **Card**. 
> [!NOTE]
> Do Tailwind CSS v4 cấu hình trực tiếp qua tệp [globas.css](file:///c:/Users/ADMIN/Desktop/tiemansmart/src/app/globals.css) (CSS-first), bạn có thể copy-paste mã nguồn components của Shadcn vào thư mục `src/components/ui/` và chỉnh sửa các biến màu để ăn khớp với các custom colors trong `--color-*` đã khai báo ở globals.css.

---

## 3. Quản lý Đăng ký, Xác thực & Phân quyền (Authentication & Authorization)

Project Brief yêu cầu: **Khách đăng ký tài khoản bắt buộc cập nhật Số điện thoại chính chủ, chọn đúng doanh nghiệp đối tác**.

### Luồng Đăng ký & Đồng bộ User (Đề xuất tối ưu)
Để tránh lỗ hổng bảo mật và giữ code sạch, ta thực hiện đồng bộ tài khoản từ Supabase Auth sang bảng `User` trong Postgres thông qua **Next.js Server Actions**:

```mermaid
sequenceDiagram
    participant Client as Client (Trình duyệt)
    participant Action as Server Action (Next.js)
    participant Auth as Supabase Auth
    participant DB as Postgres (Prisma)

    Client->>Action: Điền Form (Email, Password, SĐT, Doanh nghiệp, Họ tên)
    Action->>Auth: Gọi supabase.auth.signUp()
    Auth-->>Action: Trả về authUser (chứa ID từ Supabase)
    alt Đăng ký Auth thành công
        Action->>DB: prisma.user.create() lưu thông tin mở rộng (SĐT, Company, nợ mặc định)
        DB-->>Action: Lưu thành công
        Action-->>Client: Trả về trạng thái đăng ký thành công & Yêu cầu xác nhận Email
    else Lỗi đăng ký
        Auth-->>Action: Trả về lỗi
        Action-->>Client: Hiển thị thông báo lỗi
    end
```

### Cách triển khai cụ thể:
1. **Middleware bảo vệ Route (`src/middleware.ts`)**:
   - Viết Middleware sử dụng `@supabase/ssr` để kiểm tra session của người dùng.
   - Nếu người dùng cố truy cập `/admin/*` mà không có role `ADMIN` -> Redirect về `/login`.
   - Nếu người dùng truy cập `/customer/*` mà chưa đăng nhập -> Redirect về `/login`.

---

## 4. Hiện thực hóa Logic Nghiệp vụ Cốt lõi (Core Business Logic)

### Bước 4.1: Thiết lập giờ khóa sổ (Cut-off Time)
Project Brief quy định: **Khóa tính năng đặt/hủy món của ngày hiện tại sau 10:00 sáng**.

Hãy tạo một file tiện ích `src/lib/date-utils.ts`:
```typescript
import { parse, isAfter, startOfDay, format } from "date-of-fns"; // Hoặc dùng đối tượng Date mặc định

/**
 * Kiểm tra xem đơn hàng cho một ngày cụ thể có bị khóa hay không.
 * @param orderDateString Định dạng YYYY-MM-DD của đơn đặt cơm
 * @returns true nếu đã quá giờ khóa sổ (sau 10:00 sáng của ngày đặt cơm), ngược lại false
 */
export function isOrderLocked(orderDateString: string): boolean {
  const now = new Date();
  const todayString = now.toISOString().split("T")[0]; // YYYY-MM-DD
  
  // Nếu ngày đặt cơm là ngày trong tương lai -> Chưa khóa
  if (orderDateString > todayString) {
    return false;
  }
  
  // Nếu ngày đặt cơm đã qua (quá khứ) -> Khóa hoàn toàn
  if (orderDateString < todayString) {
    return true;
  }
  
  // Nếu ngày đặt cơm là hôm nay -> So sánh giờ hiện tại với Cut-off Time (10:00)
  const cutoffHour = 10;
  const cutoffMinute = 0;
  
  const cutoffTime = new Date();
  cutoffTime.setHours(cutoffHour, cutoffMinute, 0, 0);
  
  return now > cutoffTime;
}
```
*Áp dụng logic này trong Server Actions xử lý `createOrder` hoặc `cancelOrder` để đảm bảo phía client không thể bypass qua API.*

### Bước 4.2: Kiểm soát hạn mức nợ (Debt Limit & Block Booking)
Quy định: **Nếu nợ vượt quá hạn mức (ví dụ: 300,000 VND), tự động chặn không cho đặt đơn mới**.

Trước khi tạo đơn hàng mới, trong Server Action `createOrder`:
1. Truy vấn thông tin user bao gồm `debtLimit` và `currentDebt`.
2. Kiểm tra: `currentDebt + newOrderAmount > debtLimit`.
3. Nếu vượt quá hạn mức, ném lỗi và từ chối tạo đơn hàng.
4. **Cơ chế cập nhật Debt**:
   - Khi đơn hàng được đặt ở trạng thái `UNPAID` -> Cộng tiền đơn hàng vào `currentDebt` của User và ghi nhận một bản ghi `DebtTransaction` với type `ORDER` (số tiền âm).
   - Khi Admin xác nhận Khách thanh toán nợ -> Tạo `DebtTransaction` với type `PAYMENT` (số tiền dương), đồng thời trừ số tiền tương ứng khỏi `currentDebt`.
   - Điều này đảm bảo dữ liệu công nợ luôn được tính toán nhất quán (Eventual consistency) và có lịch sử đối soát rõ ràng.

---

## 5. Tích hợp Mô-đun AI (Vercel AI SDK & Ollama/OpenAI)

### Bước 5.1: Cấu hình Vercel AI SDK
Cài đặt SDK để xây dựng giao diện chatbot real-time streaming:
```bash
npm install ai @ai-sdk/openai
```

### Bước 5.2: Triển khai RAG cho Chatbot tư vấn món ăn (AI Chatbot)
Để AI không trả lời lan man ngoài thực đơn thực tế:
1. **Lấy dữ liệu thực đơn hiện tại**: Khi khách hỏi, Server Action hoặc API Route sẽ truy vấn danh sách món ăn đang có trong cơ sở dữ liệu (`Dish.findMany({ where: { isAvailable: true } })`).
2. **Gửi làm Context**: Đưa danh sách món ăn này vào phần system prompt của mô hình AI:
   ```text
   Bạn là trợ lý ảo của Tiệm Ăn Smart. Bạn CHỈ được phép tư vấn món ăn dựa trên danh sách thực đơn dưới đây.
   Nếu khách hỏi món không có trong thực đơn, hãy từ chối lịch sự và gợi ý các món tương tự đang có sẵn.
   
   DANH SÁCH THỰC ĐƠN:
   [Dữ liệu món ăn từ DB]
   ```
3. Trả về luồng stream sử dụng hàm `streamText` từ Vercel AI SDK giúp phản hồi tức thì lên giao diện Chatbot.
