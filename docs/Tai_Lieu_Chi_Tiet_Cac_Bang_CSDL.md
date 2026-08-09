# TÀI LIỆU MÔ TẢ CHI TIẾT CÁC BẢNG TRONG CƠ SỞ DỮ LIỆU (DATA DICTIONARY)
## HỆ THỐNG QUẢN LÝ VÀ ĐẶT SUẤT CƠM VĂN PHÒNG THÔNG MINH — TIỆM ĂN SMART

* **Hệ quản trị CSDL:** PostgreSQL (triển khai trên Supabase Cloud)
* **ORM:** Prisma ORM 7.8.0
* **Tổng số bảng:** 14 Bảng (Models) & 6 Kiểu dữ liệu liệt kê (Enums)
* **Ngày cập nhật:** 09/08/2026

---

## 📑 MỤC LỤC

1. [DANH SÁCH CÁC KIỂU DỮ LIỆU LIỆT KÊ (ENUMS)](#1-danh-sách-các-kiểu-dữ-liệu-liệt-kê-enums)
2. [PHÂN HỆ 1: NGƯỜI DÙNG & DOANH NGHIỆP](#2-phân-hệ-1-người-dùng--doanh-nghiệp)
   - [2.1 Bảng Company (Doanh nghiệp đối tác)](#21-bảng-company-doanh-nghiệp-đối-tác)
   - [2.2 Bảng User (Khách hàng & Admin)](#22-bảng-user-khách-hàng--admin)
3. [PHÂN HỆ 2: MÓN ĂN, THỰC ĐƠN & AI](#3-phân-hệ-2-món-ăn-thực-đơn--ai)
   - [3.1 Bảng Category (Danh mục món)](#31-bảng-category-danh-mục-món)
   - [3.2 Bảng Dish (Kho Món ăn)](#32-bảng-dish-kho-món-ăn)
   - [3.3 Bảng DailyMenuItem (Thực đơn động theo ngày)](#33-bảng-dailymenuitem-thực-đơn-động-theo-ngày)
   - [3.4 Bảng DishEmbedding (Vector AI RAG)](#34-bảng-dishembedding-vector-ai-rag)
4. [PHÂN HỆ 3: ĐƠN HÀNG & VẬN HÀNH BẾP](#4-phân-hệ-3-đơn-hàng--vận-hành-bếp)
   - [4.1 Bảng Order (Đơn đặt cơm)](#41-bảng-order-đơn-đặt-cơm)
   - [4.2 Bảng OrderItem (Chi tiết món trong đơn)](#42-bảng-orderitem-chi-tiết-món-trong-đơn)
   - [4.3 Bảng OrderStatusLog (Lịch sử trạng thái đơn)](#43-bảng-orderstatuslog-lịch-sử-trạng-thái-đơn)
5. [PHÂN HỆ 4: SỔ NỢ, TÀI CHÍNH & HỆ THỐNG](#5-phân-hệ-4-sổ-nợ-tài-chính--hệ-thống)
   - [5.1 Bảng DebtTransaction (Nhật ký sổ nợ)](#51-bảng-debttransaction-nhật-ký-sổ-nợ)
   - [5.2 Bảng MonthlyStatement (Kỳ chốt nợ hàng tháng)](#52-bảng-monthlystatement-kỳ-chốt-nợ-hàng-tháng)
   - [5.3 Bảng SystemSetting (Cấu hình tham số hệ thống)](#53-bảng-systemsetting-cấu-hình-tham-số-hệ-thống)
   - [5.4 Bảng AuditLog (Nhật ký kiểm toán an toàn)](#54-bảng-auditlog-nhật-ký-kiểm-toán-an-toàn)
   - [5.5 Bảng UserPreference (Khẩu vị cá nhân cho AI)](#55-bảng-userpreference-khẩu-vị-cá-nhân-cho-ai)

---

## 1. DANH SÁCH CÁC KIỂU DỮ LIỆU LIỆT KÊ (ENUMS)

| Tên Enum | Các Giá Trị Có Thể Có (Values) | Giải Thích Nghiệp Vụ Ý Nghĩa |
| :--- | :--- | :--- |
| **`UserRole`** | `ADMIN`<br>`STAFF`<br>`CUSTOMER` | • `ADMIN`: Chủ cửa hàng / Quản trị viên<br>• `STAFF`: Nhân viên phụ bếp / Shipper giao hàng<br>• `CUSTOMER`: Khách đặt cơm (Nhân viên văn phòng) |
| **`UserStatus`** | `ACTIVE`<br>`PENDING_VERIFICATION`<br>`LOCKED` | • `ACTIVE`: Tài khoản hoạt động bình thường<br>• `PENDING_VERIFICATION`: Chờ xác minh số điện thoại<br>• `LOCKED`: Tạm khóa do nợ quá hạn mức hoặc vi phạm |
| **`OrderStatus`** | `PENDING`<br>`PREPARING`<br>`DELIVERING`<br>`DELIVERED`<br>`CANCELLED` | • `PENDING`: Đơn mới tạo, chờ bếp duyệt<br>• `PREPARING`: Bếp đang nấu / chuẩn bị suất ăn<br>• `DELIVERING`: Shipper đang vận chuyển<br>• `DELIVERED`: Đã giao tới công ty thành công<br>• `CANCELLED`: Đã hủy đơn |
| **`PaymentStatus`**| `UNPAID`<br>`PAID` | • `UNPAID`: Đặt trước trả sau (Ghi sổ nợ)<br>• `PAID`: Đã thanh toán tiền đủ |
| **`TransactionType`**| `ORDER`<br>`PAYMENT`<br>`ADJUSTMENT`<br>`REFUND` | • `ORDER`: Phát sinh nợ mới khi đặt cơm (-)<br>• `PAYMENT`: Trả tiền mặt / Chuyển khoản (+)<br>• `ADJUSTMENT`: Admin điều chỉnh nợ thủ công (+/-)<br>• `REFUND`: Hoàn tiền/hoàn nợ khi hủy đơn (+) |
| **`StatementStatus`**| `DRAFT`<br>`ISSUED`<br>`PAID`<br>`OVERDUE` | • `DRAFT`: Bản nháp kế toán đang tổng hợp<br>• `ISSUED`: Đã gửi hóa đơn chốt nợ cho công ty<br>• `PAID`: Công ty đã thanh toán đủ<br>• `OVERDUE`: Đã quá hạn thanh toán |

---

## 2. PHÂN HỆ 1: NGƯỜI DÙNG & DOANH NGHIỆP

### 2.1 Bảng `Company` (Doanh nghiệp đối tác)
* **Mô tả:** Lưu thông tin các doanh nghiệp, tòa nhà văn phòng hợp tác đặt cơm định kỳ.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã định danh duy nhất của doanh nghiệp |
| `name` | `String` | ❌ Không | `Index` | Tên công ty (VD: *FPT Software, Viettel Telecom*) |
| `address` | `String` | ❌ Không | - | Địa chỉ chi tiết nhận hàng (Tầng, Tòa nhà, Phường) |
| `contactPerson` | `String` | 🔄 Có | - | Họ tên người đại diện kế toán đối soát nợ |
| `contactPhone` | `String` | 🔄 Có | - | Số điện thoại người đại diện đối soát |
| `createdAt` | `DateTime` | ❌ Không | - | Thời gian tạo bản ghi (Default: `now()`) |
| `updatedAt` | `DateTime` | ❌ Không | - | Thời gian cập nhật lần cuối |

---

### 2.2 Bảng `User` (Khách hàng & Admin)
* **Mô tả:** Lưu thông tin tài khoản người dùng, hạn mức nợ và nợ hiện tại. Khóa chính map 1-1 với Supabase Auth.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String` | ❌ Không | `PK` | Khóa chính map 1-1 với `auth.users.id` từ Supabase |
| `email` | `String` | ❌ Không | `Unique, Index` | Địa chỉ Email đăng nhập |
| `phone` | `String` | ❌ Không | `Unique, Index` | **SĐT chính chủ** (dùng nút 1-Click Gọi/Chat Zalo) |
| `fullName` | `String` | ❌ Không | - | Họ và tên đầy đủ |
| `avatarUrl` | `String` | 🔄 Có | - | URL ảnh đại diện |
| `role` | `UserRole` | ❌ Không | - | Vai trò (`ADMIN`, `STAFF`, Default: `CUSTOMER`) |
| `status` | `UserStatus` | ❌ Không | - | Trạng thái tài khoản (Default: `ACTIVE`) |
| `debtLimit` | `Decimal` | ❌ Không | - | **Hạn mức nợ tối đa** (Default: `300000.00 VND`) |
| `currentDebt` | `Decimal` | ❌ Không | - | **Tổng số tiền đang nợ hiện tại** (Default: `0.00`) |
| `companyId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `Company(id)` |
| `createdAt` | `DateTime` | ❌ Không | - | Ngày tạo tài khoản |
| `updatedAt` | `DateTime` | ❌ Không | - | Ngày cập nhật gần nhất |

---

## 3. PHÂN HỆ 2: MÓN ĂN, THỰC ĐƠN & AI

### 3.1 Bảng `Category` (Danh mục món)
* **Mô tả:** Phân loại món ăn phục vụ hiển thị menu Web.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã danh mục |
| `name` | `String` | ❌ Không | - | Tên danh mục (VD: *Cơm Văn Phòng, Món Chay*) |
| `slug` | `String` | ❌ Không | `Unique` | Chuỗi SEO URL (VD: `com-van-phong`) |
| `displayOrder` | `Int` | ❌ Không | `Index` | Thứ tự ưu tiên hiển thị (Default: `0`) |
| `createdAt` | `DateTime` | ❌ Không | - | Ngày khởi tạo |
| `updatedAt` | `DateTime` | ❌ Không | - | Ngày cập nhật |

---

### 3.2 Bảng `Dish` (Kho Món ăn)
* **Mô tả:** Lưu thông tin chi tiết từng món ăn, giá niêm yết và hàm lượng dinh dưỡng cho AI.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã món ăn |
| `categoryId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `Category(id)` |
| `name` | `String` | ❌ Không | - | Tên món ăn (VD: *Cơm Gà Xối Mỡ Dòn Rụm*) |
| `description` | `String` | 🔄 Có | - | Mô tả thành phần, khẩu vị món |
| `price` | `Decimal` | ❌ Không | - | Giá bán niêm yết (VD: `45000.00 VND`) |
| `imageUrl` | `String` | 🔄 Có | - | Link hình ảnh món ăn |
| `isAvailable` | `Boolean` | ❌ Không | `Index` | Trạng thái kinh doanh (Default: `true`) |
| `calories` | `Int` | 🔄 Có | - | Hàm lượng calo (kcal) |
| `protein` | `Decimal` | 🔄 Có | - | Hàm lượng Protein (gam) |
| `carbs` | `Decimal` | 🔄 Có | - | Hàm lượng Carbs (gam) |
| `fat` | `Decimal` | 🔄 Có | - | Hàm lượng Chất béo Fat (gam) |
| `tags` | `String[]` | ❌ Không | - | Thẻ phân loại nhanh: `["eat_clean", "bán_chạy"]` |
| `createdAt` | `DateTime` | ❌ Không | - | Ngày tạo món |
| `updatedAt` | `DateTime` | ❌ Không | - | Ngày cập nhật |

---

### 3.3 Bảng `DailyMenuItem` (Thực đơn động theo ngày)
* **Mô tả:** Quản lý xem cụ thể ngày nào tiệm phục vụ những món ăn gì.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã thực đơn ngày |
| `date` | `String` | ❌ Không | `Index` | Ngày phục vụ (Định dạng `YYYY-MM-DD`) |
| `dishId` | `String` | ❌ Không | `FK` | Khóa ngoại tham chiếu `Dish(id)` (`onDelete: Cascade`) |
| `maxQuantity` | `Int` | 🔄 Có | - | Số suất tối đa bếp nấu (`null` = không giới hạn) |
| `soldQuantity` | `Int` | ❌ Không | - | Số suất đã được khách đặt real-time (Default: `0`) |
| `isCutOff` | `Boolean` | ❌ Không | - | Bật `true` khi khóa món sau 10:00 AM (Default: `false`) |
| `createdAt` | `DateTime` | ❌ Không | - | Ngày khởi tạo |

> 📌 **Ràng buộc duy nhất (Unique Constraint):** `[date, dishId]` — Đảm bảo 1 món không bị trùng lặp trong cùng 1 ngày.

---

### 3.4 Bảng `DishEmbedding` (Vector AI RAG)
* **Mô tả:** Lưu mã hóa vector 1536 chiều của món ăn phục vụ cho Chatbot AI tư vấn bằng ngôn ngữ tự nhiên.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã bản ghi vector |
| `dishId` | `String` | ❌ Không | `FK, Unique` | Khóa ngoại tham chiếu `Dish(id)` (`onDelete: Cascade`) |
| `content` | `String` | ❌ Không | - | Văn bản mô tả chuẩn hóa dùng vectorize |
| `embedding` | `vector(1536)` | 🔄 Có | - | Vector embedding trong `pgvector` (Supabase) |
| `updatedAt` | `DateTime` | ❌ Không | - | Ngày cập nhật vector |

---

## 4. PHÂN HỆ 3: ĐƠN HÀNG & VẬN HÀNH BẾP

### 4.1 Bảng `Order` (Đơn đặt cơm)
* **Mô tả:** Quản lý đơn hàng đặt suất ăn của khách.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã đơn hàng ID hệ thống |
| `orderCode` | `String` | ❌ Không | `Unique` | Mã đơn đọc được (VD: `TAS-20260809-001`) |
| `userId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `User(id)` |
| `companyId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `Company(id)` (Lưu gom đơn) |
| `date` | `String` | ❌ Không | `Index` | Ngày nhận cơm (`YYYY-MM-DD`) |
| `status` | `OrderStatus` | ❌ Không | `Index` | Trạng thái đơn (Default: `PENDING`) |
| `paymentStatus` | `PaymentStatus` | ❌ Không | - | Trạng thái nợ (Default: `UNPAID`) |
| `totalAmount` | `Decimal` | ❌ Không | - | Tổng giá trị đơn hàng (VND) |
| `note` | `String` | 🔄 Có | - | Ghi chú của khách khi đặt món |
| `cancelledReason` | `String` | 🔄 Có | - | Lý do hủy đơn (nếu hủy) |
| `cancelledAt` | `DateTime` | 🔄 Có | - | Thời điểm hủy đơn |
| `createdAt` | `DateTime` | ❌ Không | - | Thời điểm đặt đơn |
| `updatedAt` | `DateTime` | ❌ Không | - | Cập nhật gần nhất |

---

### 4.2 Bảng `OrderItem` (Chi tiết món trong đơn)
* **Mô tả:** Lưu chi tiết danh sách từng món ăn có trong 1 đơn hàng.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã chi tiết món trong đơn |
| `orderId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `Order(id)` (`onDelete: Cascade`) |
| `dishId` | `String` | ❌ Không | `FK` | Khóa ngoại tham chiếu `Dish(id)` |
| `dishName` | `String` | ❌ Không | - | **Snapshot tên món** tại thời điểm đặt |
| `price` | `Decimal` | ❌ Không | - | **Snapshot giá bán** tại thời điểm đặt |
| `quantity` | `Int` | ❌ Không | - | Số lượng suất ăn (Default: `1`) |
| `createdAt` | `DateTime` | ❌ Không | - | Ngày khởi tạo |

---

### 4.3 Bảng `OrderStatusLog` (Lịch sử trạng thái đơn)
* **Mô tả:** Lưu vết nhật ký chuyển đổi trạng thái đơn real-time (Bếp nhận đơn ➔ Nấu ➔ Giao ➔ Hoàn thành).

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã nhật ký |
| `orderId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `Order(id)` (`onDelete: Cascade`) |
| `fromStatus` | `OrderStatus` | ❌ Không | - | Trạng thái trước khi chuyển |
| `toStatus` | `OrderStatus` | ❌ Không | - | Trạng thái sau khi chuyển |
| `changedById` | `String` | 🔄 Có | `FK` | Người thao tác (Admin/Shipper/Hệ thống) |
| `note` | `String` | 🔄 Có | - | Ghi chú thêm |
| `createdAt` | `DateTime` | ❌ Không | - | Thời điểm chuyển trạng thái |

---

## 5. PHÂN HỆ 4: SỔ NỢ, TÀI CHÍNH & HỆ THỐNG

### 5.1 Bảng `DebtTransaction` (Nhật ký sổ nợ)
* **Mô tả:** Lưu vết toàn bộ các giao dịch làm tăng/giảm số tiền nợ của từng tài khoản khách hàng.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã giao dịch nợ |
| `userId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `User(id)` |
| `orderId` | `String` | 🔄 Có | `FK, Index` | Tham chiếu `Order(id)` nếu nợ do đặt cơm |
| `statementId` | `String` | 🔄 Có | `FK, Index` | Tham chiếu `MonthlyStatement(id)` nếu thanh toán nợ kỳ |
| `amount` | `Decimal` | ❌ Không | - | **Số âm (-):** Phát sinh nợ mới.<br>**Số dương (+):** Trả tiền giảm nợ. |
| `type` | `TransactionType`| ❌ Không | - | Loại giao dịch (`ORDER`, `PAYMENT`, `ADJUSTMENT`, `REFUND`) |
| `note` | `String` | 🔄 Có | - | Nội dung ghi chú (VD: *Chuyển khoản QR Techcombank*) |
| `createdById` | `String` | 🔄 Có | `FK` | Admin/Nhân viên duyệt số tiền |
| `createdAt` | `DateTime` | ❌ Không | `Index` | Thời điểm phát sinh giao dịch |

---

### 5.2 Bảng `MonthlyStatement` (Kỳ chốt nợ hàng tháng)
* **Mô tả:** Tổng hợp bảng kê công nợ hàng tháng của từng doanh nghiệp/cá nhân để xuất file PDF/Excel gửi kế toán.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã báo cáo chốt nợ |
| `statementCode` | `String` | ❌ Không | `Unique` | Mã hiển thị (VD: `STMT-FPT-202607`) |
| `companyId` | `String` | ❌ Không | `FK, Index` | Khóa ngoại tham chiếu `Company(id)` |
| `userId` | `String` | 🔄 Có | `FK, Index` | Tham chiếu `User(id)` (nếu xuất báo cáo cá nhân) |
| `monthYear` | `String` | ❌ Không | `Index` | Kỳ đối soát (Định dạng `YYYY-MM`) |
| `startDate` | `String` | ❌ Không | - | Ngày bắt đầu kỳ (Định dạng `YYYY-MM-DD`) |
| `endDate` | `String` | ❌ Không | - | Ngày kết thúc kỳ (Định dạng `YYYY-MM-DD`) |
| `totalOrders` | `Int` | ❌ Không | - | Tổng số suất cơm đã tiêu thụ trong tháng |
| `totalAmount` | `Decimal` | ❌ Không | - | Tổng tiền nợ phát sinh trong kỳ |
| `paidAmount` | `Decimal` | ❌ Không | - | Số tiền công ty/khách đã thanh toán (Default: `0.00`) |
| `remainingAmount` | `Decimal` | ❌ Không | - | Số tiền nợ còn lại |
| `status` | `StatementStatus`| ❌ Không | - | Trạng thái (`DRAFT`, `ISSUED`, `PAID`, `OVERDUE`) |
| `fileUrl` | `String` | 🔄 Có | - | Link tải file PDF/Excel bảng kê chi tiết |
| `issuedAt` | `DateTime` | 🔄 Có | - | Ngày xuất báo cáo |
| `paidAt` | `DateTime` | 🔄 Có | - | Ngày hoàn thành thanh toán |
| `createdAt` | `DateTime` | ❌ Không | - | Ngày khởi tạo |
| `updatedAt` | `DateTime` | ❌ Không | - | Cập nhật gần nhất |

---

### 5.3 Bảng `SystemSetting` (Cấu hình tham số hệ thống)
* **Mô tả:** Lưu trữ các cấu hình vận hành động toàn hệ thống.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String` | ❌ Không | `PK` | Key tên tham số (`cut_off_time`, `default_debt_limit`) |
| `value` | `String` | ❌ Không | - | Giá trị cấu hình (VD: `"10:00"`, `"300000"`) |
| `description` | `String` | 🔄 Có | - | Mô tả giải thích ý nghĩa tham số |
| `updatedById` | `String` | 🔄 Có | `FK` | Admin cập nhật |
| `updatedAt` | `DateTime` | ❌ Không | - | Thời điểm cập nhật |

---

### 5.4 Bảng `AuditLog` (Nhật ký kiểm toán an toàn)
* **Mô tả:** Lưu vết toàn bộ các hành động nhạy cảm trên hệ thống để phục vụ kiểm toán và chống thất thoát nội bộ.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã bản ghi kiểm toán |
| `userId` | `String` | 🔄 Có | `FK, Index` | Người thực hiện thao tác |
| `action` | `String` | ❌ Không | `Index` | Tên hành động (VD: `ADJUST_DEBT`, `LOCK_USER`) |
| `entity` | `String` | ❌ Không | - | Tên bảng bị tác động (`User`, `Order`...) |
| `entityId` | `String` | 🔄 Có | - | ID bản ghi bị thay đổi |
| `oldData` | `Json` | 🔄 Có | - | Dữ liệu cũ trước khi sửa |
| `newData` | `Json` | 🔄 Có | - | Dữ liệu mới sau khi sửa |
| `createdAt` | `DateTime` | ❌ Không | - | Thời điểm thực hiện |

---

### 5.5 Bảng `UserPreference` (Khẩu vị cá nhân cho AI)
* **Mô tả:** Lưu thói quen ăn uống, món khoái khẩu hoặc dị ứng của từng khách hàng để AI gợi ý cá nhân hóa.

| Tên Trường (Column) | Kiểu Dữ Liệu | Nullable | Khóa / Index | Mô Tả Ý Nghĩa & Mặc Định |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `String (UUID)` | ❌ Không | `PK` | Mã khẩu vị |
| `userId` | `String` | ❌ Không | `FK, Unique` | Khóa ngoại tham chiếu `User(id)` (`onDelete: Cascade`) |
| `favoriteTags` | `String[]` | ❌ Không | - | Mảng thẻ ưa thích: `["eat_clean", "cơm", "gà"]` |
| `dislikedTags` | `String[]` | ❌ Không | - | Mảng thẻ không thích/dị ứng: `["cay", "hải_sản"]` |
| `note` | `String` | 🔄 Có | - | Ghi chú cá nhân riêng cho AI |
| `updatedAt` | `DateTime` | ❌ Không | - | Thời điểm cập nhật |

---

## 6. SƠ ĐỒ MỐI QUAN HỆ GIỮA CÁC BẢNG (DATABASE RELATIONS)

- **`Company` 1 ── N `User`**: Một công ty có nhiều nhân viên đặt cơm.
- **`Company` 1 ── N `Order`**: Một công ty nhận nhiều đơn hàng gom chung.
- **`Company` 1 ── N `MonthlyStatement`**: Một công ty nhận các hóa đơn chốt nợ hàng tháng.
- **`User` 1 ── N `Order`**: Một khách hàng đặt nhiều đơn qua các ngày.
- **`User` 1 ── N `DebtTransaction`**: Một khách hàng có lịch sử sổ nợ phát sinh & trả tiền.
- **`User` 1 ── 1 `UserPreference`**: Mỗi khách hàng có 1 hồ sơ khẩu vị riêng cho AI.
- **`Category` 1 ── N `Dish`**: Một danh mục chứa nhiều món ăn.
- **`Dish` 1 ── N `DailyMenuItem`**: Một món ăn có thể xuất hiện trong thực đơn nhiều ngày.
- **`Dish` 1 ── 1 `DishEmbedding`**: Mỗi món ăn có 1 vector embedding cho AI RAG.
- **`Order` 1 ── N `OrderItem`**: Một đơn hàng chứa chi tiết nhiều món ăn.
- **`Order` 1 ── N `OrderStatusLog`**: Một đơn hàng lưu vết lịch sử các bước vận hành.
- **`MonthlyStatement` 1 ── N `DebtTransaction`**: Báo cáo tháng tổng hợp từ nhiều giao dịch sổ nợ.
