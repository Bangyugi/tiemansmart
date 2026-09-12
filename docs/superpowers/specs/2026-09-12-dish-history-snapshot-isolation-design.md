# Thiết Kế Kỹ Thuật: Lưu Trữ Lịch Sử Món Ăn Bằng Snapshot & Độc Lập Hóa Khỏi Món Ăn Thực Tế (Snapshot Isolation)

## 1. Tổng Quan & Bối Cảnh
Hiện tại, khi khách hàng đặt hàng, bảng `OrderItem` liên kết trực tiếp với bảng `Dish` thông qua khóa ngoại bắt buộc `dishId String`.
Khi Quản trị viên (Admin) thực hiện thao tác **Xóa món ăn** khỏi Thư viện món trong trang `/admin/menu-builder`, hàm `deleteDishAction` phát hiện món ăn đã từng có trong lịch sử đơn hàng (`orderItemsCount > 0`), từ đó chặn xóa vĩnh viễn và tự động đổi trạng thái sang `isAvailable = false` ("Ngừng kinh doanh để bảo toàn dữ liệu").

Điều này dẫn đến các bất cập:
- Admin không thể xóa triệt để món ăn đã lỗi thời hoặc tạo nhầm khỏi thư viện.
- Phụ thuộc dữ liệu giữa bảng danh mục món kinh doanh hiện tại và dữ liệu lịch sử đơn hàng quá khứ.
- Nếu sau này xóa được món thì đơn hàng cũ có nguy cơ bị gãy giao diện hoặc mất hình ảnh, danh mục.

## 2. Mục Tiêu
1. **Snapshot Độc Lập**: Bảng `OrderItem` lưu giữ toàn bộ dữ liệu snapshot của món ăn tại thời điểm đặt (`dishName`, `price`, `imageUrl`, `categoryName`, cùng `snapshot` JSON chi tiết calo, protein, carbs, fat, tags,...).
2. **Khóa Ngoại Linh Hoạt**: Chuyển `OrderItem.dishId` sang kiểu `String?` với `onDelete: SetNull`.
3. **Cho phép Hard Delete trong Thư Viện Món**: Admin có thể xóa vĩnh viễn bất kỳ món nào khỏi Thư viện. Dữ liệu lịch sử đơn hàng, hóa đơn, báo cáo doanh thu, đối soát kế toán và hiển thị khách hàng được bảo toàn 100% qua snapshot.
4. **Tương thích ngược**: Cập nhật các bản ghi `OrderItem` hiện có bằng dữ liệu snapshot từ món ăn tương ứng trước khi cập nhật ràng buộc.

---

## 3. Thiết Kế Chi Tiết

### 3.1 Cập nhật Prisma Schema (`prisma/schema.prisma`)
```prisma
model OrderItem {
  id           String   @id @default(uuid())
  orderId      String
  order        Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  dishId       String?  // Cho phép null khi món gốc bị xóa
  dish         Dish?    @relation(fields: [dishId], references: [id], onDelete: SetNull)
  
  // Snapshot dữ liệu món tại thời điểm đặt
  dishName     String   // Tên món ăn
  price        Decimal  // Đơn giá bán
  imageUrl     String?  // URL ảnh đại diện món ăn
  categoryName String?  // Tên danh mục (ví dụ: Cơm Văn Phòng, Món Chay,...)
  quantity     Int      @default(1)
  snapshot     Json?    // Chi tiết dinh dưỡng (calo, protein, carbs, fat, tags)
  
  createdAt    DateTime @default(now())

  @@index([orderId])
}
```

### 3.2 Cập nhật Luồng Tạo Đơn Hàng (`src/app/actions/orders.ts`)
Trong hàm `createOrderAction`:
- Truy vấn các món được chọn kèm quan hệ `category`.
- Khi tạo từng `tx.orderItem.create`:
  - `dishId: dish.id`
  - `dishName: dish.name`
  - `price: dish.price`
  - `imageUrl: dish.imageUrl`
  - `categoryName: dish.category?.name || 'Món chính'`
  - `quantity: item.quantity`
  - `snapshot`: `{ name: dish.name, price: Number(dish.price), imageUrl: dish.imageUrl, categoryName: dish.category?.name, calories: dish.calories, protein: dish.protein, carbs: dish.carbs, fat: dish.fat, tags: dish.tags }`

### 3.3 Cập nhật Luồng Xóa Món Ăn (`src/app/actions/dishes.ts`)
Trong hàm `deleteDishAction`:
- Bỏ cơ chế kiểm tra `orderItemsCount > 0` và bỏ hành vi chuyển sang `isAvailable = false`.
- Thực hiện:
  1. Gỡ bỏ món khỏi các thực đơn ngày (`prisma.dailyMenuItem.deleteMany({ where: { dishId: id } })`).
  2. Gỡ bỏ vector embeddings nếu có (`prisma.dishEmbedding.deleteMany({ where: { dishId: id } })`).
  3. Cập nhật `dishId = null` trên các `OrderItem` liên quan (`prisma.orderItem.updateMany({ where: { dishId: id }, data: { dishId: null } })`).
  4. Xóa vĩnh viễn món ăn khỏi bảng `Dish` (`prisma.dish.delete({ where: { id } })`).
  5. Revalidate cache đường dẫn `/admin/menu-builder` và `/customer`.
  6. Trả về thông báo thành công: `"Đã xóa món ăn khỏi thư viện thành công."`

### 3.4 Hiển Thị Lịch Sử & Báo Cáo
- `getCustomerOrdersAction`: Lấy `imageUrl` và `categoryName` ưu tiên từ snapshot `item.imageUrl || item.dish?.imageUrl || null`.
- `getAdminDailyOrderSummaryAction`: Gom nhóm thống kê theo `item.dishId || item.dishName`, hiển thị tên món, ảnh và danh mục từ snapshot.
- Báo cáo tài chính, xuất CSV đối soát: Tiếp tục sử dụng `item.dishName` và snapshot giá mà không phụ thuộc vào việc món ăn còn tồn tại trong kho hay không.

---

## 4. Kế Hoạch Xác Minh (Verification Plan)
1. **Migration / DB Push**: Chạy `npx prisma db push` (hoặc migrate) cập nhật schema. Đồng bộ snapshot cho các `OrderItem` cũ nếu thiếu.
2. **Kiểm thử Đặt hàng**: Tạo đơn hàng mới và kiểm tra bản ghi `OrderItem` được lưu đầy đủ `imageUrl`, `categoryName`, `snapshot`.
3. **Kiểm thử Xóa món có đơn hàng**: Xóa món ăn đã từng có đơn hàng thành công, xác nhận món biến mất khỏi Thư viện món.
4. **Kiểm thử Lịch sử đơn hàng & Dashboard**: Kiểm tra trang Khách hàng (`/customer`), Báo cáo Điều phối (`/admin/order-dispatcher`) và Báo cáo Tài chính (`/admin/financial-reporting`) hiển thị trơn tru, đầy đủ tên, ảnh, giá món đã xóa.
