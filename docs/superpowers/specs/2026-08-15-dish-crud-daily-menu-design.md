# Dish CRUD & Daily Menu Management Specification

**Project:** Tiệm Ăn Smart  
**Date:** 2026-08-15  
**Status:** Approved  
**Author:** Antigravity AI  

---

## 1. Overview & Business Objectives

Hệ thống quản lý suất ăn doanh nghiệp **Tiệm Ăn Smart** yêu cầu cơ chế quản lý danh mục món ăn linh hoạt và quy trình lên thực đơn hàng ngày (Daily Menu) khép kín giữa Admin (chủ quán/vận hành) và Khách hàng (nhân viên văn phòng):

1. **Quản lý Thư viện món ăn (Dish Master Catalog / CRUD):**
   - Cho phép Admin thêm mới món ăn với đầy đủ thông tin: Tên, danh mục, giá bán, mô tả, calo, thành phần dinh dưỡng (protein, carbs, fat), tags phân loại.
   - Hỗ trợ 2 phương thức tải hình ảnh: Nhập đường dẫn URL ảnh hoặc tải tệp trực tiếp từ máy tính lên Supabase Storage bucket `dishes`.
   - Cho phép Admin chỉnh sửa thông tin món ăn hoặc xóa món ăn khỏi thư viện (với kiểm tra ràng buộc toàn vẹn dữ liệu).

2. **Lập & Xuất bản thực đơn hàng ngày (Daily Menu Builder):**
   - Admin chọn ngày cần lập thực đơn (mặc định là hôm nay, có thể chọn các ngày trong tuần `YYYY-MM-DD`).
   - Admin tích chọn các món từ Thư viện đưa vào thực đơn của ngày đang chọn, có thể bật/tắt Còn món/Hết món nhanh.
   - Khi bấm **"Lên menu / Đồng bộ & Xuất bản thực đơn"**, hệ thống sẽ lưu vào bảng `DailyMenuItem` trong CSDL PostgreSQL qua Server Action và đồng bộ tức thì (`revalidatePath`).

3. **Hiển thị Thực đơn hôm nay cho Khách hàng (Customer Daily Menu View):**
   - Trang giao diện khách hàng (`/customer`) tự động tải danh sách các món ăn thuộc thực đơn của **ngày hôm nay** (`today` theo giờ Việt Nam GMT+7).
   - Phân loại món ăn theo danh mục tabs và các thẻ dinh dưỡng (Giàu đạm, Ít calo, Món chay...).
   - Hiển thị tình trạng Còn món / Hết món, cho phép khách hàng chọn món đưa vào giỏ hàng và đặt hàng.
   - Hiển thị trạng thái chờ (Empty State) lịch sự nếu Admin chưa xuất bản thực đơn cho ngày hôm nay.

---

## 2. Architecture & Data Model

### 2.1 Database Schema (Prisma PostgreSQL)

- **`Category`**
  - `id`: String (UUID, Primary Key)
  - `name`: String (Tên danh mục, ví dụ: "Cơm Văn Phòng", "Bún / Phở / Mì", "Món Chay", "Đồ Uống & Tráng Miệng")
  - `slug`: String (Unique slug, ví dụ: "com-van-phong")
  - `displayOrder`: Int (Thứ tự sắp xếp)
  - `dishes`: Dish[]

- **`Dish`**
  - `id`: String (UUID, Primary Key)
  - `categoryId`: String (Foreign Key -> Category.id)
  - `name`: String (Tên món ăn)
  - `description`: String? (Mô tả chi tiết nguyên liệu, hương vị)
  - `price`: Decimal (Giá bán niêm yết VND)
  - `imageUrl`: String? (Đường dẫn ảnh món)
  - `isAvailable`: Boolean (Trạng thái mặc định còn/hết)
  - `calories`: Int? (Hàm lượng calo kcal)
  - `protein`: Decimal? (Protein g)
  - `carbs`: Decimal? (Carbohydrate g)
  - `fat`: Decimal? (Chất béo g)
  - `tags`: String[] (Mảng nhãn phân loại: `["giàu_đạm", "ít_calo", "món_chay", "bán_chạy"]`)
  - `menuItems`: DailyMenuItem[]
  - `orderItems`: OrderItem[]

- **`DailyMenuItem`**
  - `id`: String (UUID, Primary Key)
  - `date`: String (Định dạng chuẩn `YYYY-MM-DD`)
  - `dishId`: String (Foreign Key -> Dish.id, onDelete: Cascade)
  - `maxQuantity`: Int? (Số suất tối đa chuẩn bị)
  - `soldQuantity`: Int (Số suất đã đặt)
  - `isCutOff`: Boolean (Khóa đặt món sau giờ cut-off)
  - `createdAt`: DateTime
  - `@@unique([date, dishId])` (Mỗi món chỉ xuất hiện tối đa 1 lần trong 1 ngày)

---

## 3. Server Actions & Business Logic

### 3.1 Dish Management Actions (`src/app/actions/dishes.ts`)

- `getCategoriesAction()`:
  - Lấy danh sách danh mục phân loại sắp xếp theo `displayOrder`.
  - Trả về: `Category[]`.

- `getDishesAction(params?: { search?: string; categoryId?: string })`:
  - Lấy danh sách toàn bộ món ăn trong thư viện của Admin, hỗ trợ tìm kiếm theo tên/mô tả và lọc theo danh mục.
  - Kèm thông tin Category của từng món.

- `createDishAction(payload: DishInputPayload)`:
  - Kiểm tra quyền Admin (`requireAdminRole`).
  - Validate dữ liệu đầu vào (Tên không rỗng, giá > 0, categoryId hợp lệ).
  - Tạo bản ghi mới trong bảng `Dish`.
  - Revalidate cache: `revalidatePath('/admin/menu-builder')` và `revalidatePath('/customer')`.

- `updateDishAction(id: string, payload: DishInputPayload)`:
  - Kiểm tra quyền Admin.
  - Cập nhật thông tin món ăn theo `id`.
  - Revalidate cache.

- `deleteDishAction(id: string)`:
  - Kiểm tra quyền Admin.
  - Kiểm tra nếu món ăn đã tồn tại trong các đơn hàng (`OrderItem`):
    - Nếu đã có đơn hàng trong quá khứ: Cập nhật `isAvailable = false` (hoặc soft-delete) để bảo toàn dữ liệu lịch sử đơn hàng.
    - Nếu chưa có đơn hàng: Xóa trực tiếp khỏi bảng `Dish` (kèm cascade xóa `DailyMenuItem` tương ứng).
  - Revalidate cache.

- `uploadDishImageAction(formData: FormData)`:
  - Nhận tệp hình ảnh từ client.
  - Sử dụng Supabase Storage API (`supabase.storage.from('dishes').upload(...)`).
  - Lấy Public URL của ảnh đã upload và trả về cho client.

### 3.2 Daily Menu Actions (`src/app/actions/menu.ts`)

- `getDailyMenuAction(date: string)`:
  - Lấy danh sách các `DailyMenuItem` của ngày `date` (`YYYY-MM-DD`).
  - Bao gồm `dish` (kèm `category`).
  - Trả về danh sách món đã lên thực đơn cho ngày đó.

- `publishDailyMenuAction(date: string, dishIds: string[])`:
  - Kiểm tra quyền Admin.
  - Sử dụng Prisma Transaction:
    1. Xóa các `DailyMenuItem` cũ của ngày `date` không còn nằm trong danh sách `dishIds`.
    2. Thêm mới các `DailyMenuItem` cho các `dishId` mới chọn.
  - Revalidate cache: `revalidatePath('/admin/menu-builder')` và `revalidatePath('/customer')`.
  - Trả về kết quả thành công kèm thông báo.

---

## 4. UI/UX Specification

### 4.1 Admin Menu Builder (`/admin/menu-builder`)

1. **Thư viện món ăn (Dish Master Library Panel):**
   - Nút **"+ Thêm món mới"** nổi bật.
   - Khi bấm: Mở Modal Dialog Thêm món với các trường:
     - Tên món, Danh mục (Dropdown lấy từ DB), Giá bán niêm yết (VNĐ).
     - Mô tả món ăn.
     - Dinh dưỡng: Calo (kcal), Protein (g), Carbs (g), Fat (g).
     - Tags: Giàu đạm, Ít calo, Món chay, Bán chạy, v.v.
     - Hình ảnh món ăn: 
       - Tab 1: Dán đường dẫn URL.
       - Tab 2: Chọn tệp ảnh tải lên từ máy tính (tự động upload lên Supabase Storage và hiển thị ảnh xem trước).
   - Danh sách món trong thư viện hiển thị thẻ card gọn gàng với ảnh, tên, giá, calo, nút Sửa (mở Modal Chỉnh sửa), nút Xóa (mở Modal Xác nhận xóa), và nút **"+" (Thêm vào thực đơn ngày)**.
   - Bộ lọc tìm kiếm nhanh theo từ khóa và danh mục (Tất cả, Giàu đạm, Món chay...).

2. **Khu vực Lập thực đơn theo ngày (Daily Menu Canvas):**
   - Thanh chọn ngày (Hôm nay, Thứ 2 - Thứ 6 / Ngày trong tuần định dạng `YYYY-MM-DD`).
   - Danh sách các món ăn đã được chọn cho ngày đó.
   - Thao tác trên từng món:
     - Nút gạt Còn/Hết món nhanh (`isAvailable`).
     - Nút Xóa món khỏi thực đơn ngày.
   - Khối **AI Smart Optimizer**: Tự động tính toán tổng calo, giá trung bình và kiểm tra độ cân bằng dinh dưỡng (protein, món chay).
   - Nút **"Lên menu / Đồng bộ & Xuất bản thực đơn"**: Lưu toàn bộ danh sách món vào CSDL và gửi Toast thông báo thành công.

### 4.2 Customer Menu View (`/customer`)

1. **Hiển thị Thực đơn Hôm nay:**
   - Khi khách hàng truy cập `/customer`, hệ thống tự động xác định ngày hiện tại (`YYYY-MM-DD` theo GMT+7) và gọi `getDailyMenuAction(today)`.
   - Header hiển thị ngày hôm nay (ví dụ: *"Thực đơn hôm nay - Thứ Hai, 15/08/2026"*).
   - Danh mục phân loại dạng Tabs: *"Tất cả", "Cơm văn phòng", "Bún / Phở / Mì", "Món chay", "Đồ uống & Tráng miệng"*.
   - Thẻ món ăn hiển thị:
     - Hình ảnh sắc nét, tỉ lệ chuẩn, badge tags nổi bật.
     - Tên món ăn, mô tả ngắn gọn, lượng calo kèm icon ngọn lửa.
     - Giá bán định dạng rõ ràng (ví dụ: `45.000đ`).
     - Trạng thái Còn món / Hết món.
     - Nút **"Thêm vào giỏ"** hoặc bộ tăng giảm số lượng (+ / -).
2. **Trạng thái Trống (Empty State):**
   - Nếu ngày hôm nay Admin chưa xuất bản thực đơn nào: Hiển thị giao diện đồ họa thông báo thân thiện: *"Bếp đang chuẩn bị thực đơn tươi ngon cho hôm nay, vui lòng quay lại sau ít phút!"* thay vì trang trắng.

---

## 5. Security & Edge Cases Handling

1. **Xác thực quyền Admin (RBAC):**
   - Tất cả các thao tác Thêm, Sửa, Xóa món ăn và Xuất bản thực đơn đều được kiểm tra quyền `ADMIN` ở phía Server thông qua `getCurrentUserProfile` hoặc Supabase Auth session.
2. **Bảo toàn dữ liệu lịch sử (Data Integrity):**
   - Không cho phép xóa vĩnh viễn (hard delete) món ăn nếu món đó đã từng được đặt trong các đơn hàng quá khứ (`OrderItem`). Thay vào đó sẽ chuyển trạng thái `isAvailable = false` và thông báo rõ ràng cho Admin.
3. **Múi giờ & Định dạng ngày chuẩn:**
   - Ngày được chuẩn hóa theo định dạng `YYYY-MM-DD` theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`, UTC+7) để đảm bảo đồng bộ chính xác giữa máy chủ và người dùng.
4. **Xử lý upload ảnh:**
   - Giới hạn kích thước tệp tối đa 5MB, định dạng cho phép: `.jpg`, `.jpeg`, `.png`, `.webp`.

---

## 6. Verification & Testing Plan

1. **Kiểm thử Admin CRUD Thư viện món:**
   - Thêm món mới với URL ảnh -> Kiểm tra hiển thị trong thư viện.
   - Thêm món mới với Upload ảnh từ máy -> Kiểm tra ảnh upload thành công lên Supabase Storage và hiển thị.
   - Sửa thông tin món ăn (giá, tên, mô tả) -> Kiểm tra dữ liệu được cập nhật ngay.
   - Xóa món ăn -> Kiểm tra thông báo xác nhận và xóa khỏi danh sách.
2. **Kiểm thử Lập thực đơn & Xuất bản:**
   - Chọn ngày hôm nay, tích chọn 3 món từ thư viện -> Bấm "Lên menu / Đồng bộ & Xuất bản".
   - Kiểm tra dữ liệu được ghi vào bảng `DailyMenuItem` trong PostgreSQL.
3. **Kiểm thử Giao diện Khách hàng:**
   - Mở trang `/customer` -> Xác nhận hiển thị đúng 3 món vừa được Admin xuất bản cho ngày hôm nay.
   - Kiểm tra lọc theo Danh mục, lọc theo Tags, và thêm món vào Giỏ hàng hoạt động mượt mà.
   - Xóa hết món trong ngày hôm nay ở Admin -> Kiểm tra trang Khách hàng hiển thị đúng Empty State.
