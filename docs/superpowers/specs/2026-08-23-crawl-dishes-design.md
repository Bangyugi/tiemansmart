# Thiết Kế Cào Dữ Liệu Và Bổ Sung Thực Đơn Từ comvanphong.com.vn

- **Ngày thực hiện:** 2026-08-23
- **Chủ đề:** Crawl dữ liệu thực đơn món ăn từ comvanphong.com.vn & Tự động làm giàu dữ liệu dinh dưỡng/AI tags đưa vào Database TiemAnSmart.

---

## 1. Mục Tiêu & Phạm Vi
1. Thu thập toàn bộ danh sách 20 món ăn cơm văn phòng đặc trưng từ website `https://comvanphong.com.vn/`.
2. Tự động bổ sung thông tin chuẩn hóa theo cấu trúc bảng `Dish` trong Prisma:
   - **Mô tả hấp dẫn (`description`):** Thành phần, khẩu vị, đồ ăn kèm.
   - **Chỉ số dinh dưỡng:** `calories`, `protein`, `carbs`, `fat`.
   - **AI Tags (`tags`):** Từ khóa phục vụ AI Chatbot phân loại và gợi ý món ăn.
   - **Giá tiền (`price`):** Đồng bộ giá niêm yết (40.000đ - 45.000đ).
   - **Hình ảnh (`imageUrl`):** Ảnh gốc món ăn chất lượng cao từ CDN `comvanphong.com.vn`.
3. Tạo script `scripts/import-crawled-dishes.ts` an toàn (idempotent / upsert theo tên món) để nạp thẳng vào PostgreSQL/Supabase qua Prisma.
4. Cập nhật `prisma/seed.ts` để đồng bộ dữ liệu mẫu cho hệ thống.

---

## 2. Kiến Trúc Dữ Liệu (Schema Mapping)

| Thuộc tính `Dish` (Prisma) | Nguồn dữ liệu | Ví dụ |
| :--- | :--- | :--- |
| `name` | Crawled từ comvanphong.com.vn | `"Cơm thịt băm trưng mắm tép"` |
| `price` | Crawled từ comvanphong.com.vn | `40000` |
| `imageUrl` | Crawled từ comvanphong.com.vn | `"https://comvanphong.com.vn/upload/product/1755661984com-thit-bam-trung-mam-tep.jpg"` |
| `categoryId` | Slug map tới `'com-van-phong'` | ID của category Cơm Văn Phòng |
| `description` | Tự động làm giàu (Enriched) | `"Thịt heo băm nhỏ rang xém thơm lừng, xào cùng mắm tép cốt..."` |
| `calories` | Tự động tính toán dinh dưỡng | `560` (kcal) |
| `protein` | Tự động tính toán dinh dưỡng | `28` (g) |
| `carbs` | Tự động tính toán dinh dưỡng | `68` (g) |
| `fat` | Tự động tính toán dinh dưỡng | `18` (g) |
| `tags` | AI Tagging chuẩn hóa | `["thịt_heo", "đậm_đà", "bán_chạy", "cơm_trưa"]` |
| `isAvailable` | Mặc định | `true` |

---

## 3. Danh Sách 20 Món Ăn Bổ Sung

1. **Cơm thịt băm trưng mắm tép** (40.000đ) - Calo: 560kcal, Pro: 28g, Carbs: 68g, Fat: 18g
2. **Cơm tôm rang lá chanh** (40.000đ) - Calo: 510kcal, Pro: 32g, Carbs: 65g, Fat: 12g
3. **Cơm thịt rang xém cạnh sốt cà chua** (40.000đ) - Calo: 620kcal, Pro: 26g, Carbs: 65g, Fat: 28g
4. **Cơm thịt quay vừng lá chanh** (45.000đ) - Calo: 650kcal, Pro: 30g, Carbs: 65g, Fat: 30g
5. **Cơm thịt chân giò luộc** (40.000đ) - Calo: 540kcal, Pro: 34g, Carbs: 65g, Fat: 16g
6. **Cơm cá chiên giềng mẻ** (40.000đ) - Calo: 520kcal, Pro: 30g, Carbs: 65g, Fat: 14g
7. **Cơm thịt chân giò nấu giả cầy** (40.000đ) - Calo: 630kcal, Pro: 32g, Carbs: 65g, Fat: 26g
8. **Cơm chả lá lốt** (40.000đ) - Calo: 570kcal, Pro: 27g, Carbs: 65g, Fat: 22g
9. **Cơm sườn sốt nước cam** (40.000đ) - Calo: 610kcal, Pro: 29g, Carbs: 70g, Fat: 22g
10. **Cơm đùi gà kho nước dừa** (45.000đ) - Calo: 640kcal, Pro: 36g, Carbs: 65g, Fat: 24g
11. **Cơm Ngô xào bơ thịt băm** (40.000đ) - Calo: 550kcal, Pro: 24g, Carbs: 78g, Fat: 16g
12. **Cơm cá kho tiêu** (45.000đ) - Calo: 530kcal, Pro: 33g, Carbs: 65g, Fat: 14g
13. **Cơm thịt viên nướng zim tiêu** (40.000đ) - Calo: 580kcal, Pro: 28g, Carbs: 66g, Fat: 22g
14. **Cơm gà xào nấm** (40.000đ) - Calo: 520kcal, Pro: 35g, Carbs: 65g, Fat: 12g
15. **Cơm thịt kho nước dừa** (40.000đ) - Calo: 660kcal, Pro: 27g, Carbs: 65g, Fat: 32g
16. **Cơm cánh gà rang muối** (40.000đ) - Calo: 620kcal, Pro: 32g, Carbs: 65g, Fat: 24g
17. **Cơm bò hầm khoai tây** (45.000đ) - Calo: 590kcal, Pro: 36g, Carbs: 72g, Fat: 18g
18. **Cơm sườn sốt chua ngọt** (45.000đ) - Calo: 630kcal, Pro: 30g, Carbs: 68g, Fat: 25g
19. **Cơm bò xào cần tỏi** (45.000đ) - Calo: 540kcal, Pro: 35g, Carbs: 64g, Fat: 14g
20. **Cơm đậu nhồi thịt sốt cà chua** (40.000đ) - Calo: 520kcal, Pro: 26g, Carbs: 65g, Fat: 18g

---

## 4. Kế Hoạch Triển Khai & Kiểm Thử
1. **File lưu trữ JSON:** Tạo `data/crawled-comvanphong-dishes.json` chứa đầy đủ metadata sạch.
2. **Script Import:** Tạo `scripts/import-crawled-dishes.ts` kết nối Prisma:
   - Đảm bảo danh mục `Cơm Văn Phòng` (`com-van-phong`) tồn tại.
   - Tìm kiếm món theo tên (findFirst / upsert) để không gây trùng lặp.
   - Bổ sung/cập nhật đầy đủ calo, dinh dưỡng, tags, giá tiền, ảnh.
3. **Thực thi script & Xác thực:**
   - Chạy lệnh `npx tsx scripts/import-crawled-dishes.ts`.
   - Kiểm tra số lượng món ăn được thêm mới / cập nhật trong database.
   - Kiểm tra hiển thị tương thích trên menu giao diện khách hàng và trang quản trị món ăn của TiemAnSmart.
