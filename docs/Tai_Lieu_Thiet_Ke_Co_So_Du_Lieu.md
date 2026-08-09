# TÀI LIỆU MÔ TẢ KIẾN TRÚC & THIẾT KẾ CƠ SỞ DỮ LIỆU
## HỆ THỐNG QUẢN LÝ VÀ ĐẶT SUẤT CƠM VĂN PHÒNG THÔNG MINH — TIỆM ĂN SMART

* **Dành cho:** Chủ tiệm ăn, Ban quản lý & Khách hàng Doanh nghiệp đối tác
* **Mục đích:** Giải thích chi tiết cấu trúc lưu trữ dữ liệu của hệ thống bằng ngôn ngữ nghiệp vụ dễ hiểu (không dùng thuật ngữ IT phức tạp)
* **Ngày lập:** 09/08/2026
* **Trạng thái:** Đã phê duyệt & Đã triển khai hoàn tất trên hệ thống

---

## 1. LỜI MỞ ĐẦU: TẠI SAO TIỆM ĂN SMART CẦN CƠ SỞ DỮ LIỆU CHUYÊN NGHIỆP?

Trong vận hành cơm văn phòng truyền thống, việc dùng **nhóm chat (Zalo/Messenger)** và **file Excel thủ công** gây ra 4 rủi ro vô cùng lớn:
1. **Tranh chấp & Thất thoát công nợ:** Khách nợ quá tay, nhảy việc bùng nợ, cuối tháng lội tin nhắn tính nhầm tiền.
2. **Sai sót đơn hàng giờ cao điểm (9h00 - 10h30):** Trùng đơn, sót đơn, nhầm món.
3. **Lãng phí nguyên liệu:** Khách hủy đơn muộn sau khi tiệm đã mua thực phẩm và bật bếp nấu.
4. **Tốn thời gian gom đơn:** Chủ tiệm mất cả tiếng đồng hồ để nhặt từng tin nhắn xem công ty A đặt bao nhiêu suất để đi giao.

**Cơ sở dữ liệu (Database)** của **Tiệm Ăn Smart** được thiết kế giống như **"Bộ 4 Cuốn Sổ Kế Toán & Vận Hành Thông Minh"**, giúp số hóa 100% quy trình, triệt tiêu hoàn toàn các thất thoát trên và vận hành tự động.

---

## 2. BẢNG TỔNG QUAN 4 "CUỐN SỔ QUẢN LÝ" CHÍNH

Hệ thống lưu trữ của Tiệm Ăn Smart được chia làm **4 phân hệ nghiệp vụ** cốt lõi với tổng cộng **14 bảng dữ liệu**:

```
 ┌─────────────────────────────────────────────────────────────────────────┐
 │                   HỆ THỐNG DỮ LIỆU TIỆM ĂN SMART                        │
 └─────────────────────────────────────────────────────────────────────────┘
        │                     │                     │                     │
        ▼                     ▼                     ▼                     ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│  PHÂN HỆ 1:   │     │  PHÂN HỆ 2:   │     │  PHÂN HỆ 3:   │     │  PHÂN HỆ 4:   │
│ KHÁCH HÀNG &  │     │ THỰC ĐƠN & AI │     │ ĐƠN HÀNG &    │     │  SỔ NỢ & CẤU  │
│  DOANH NGHIỆP │     │  GỢI Ý MÓN    │     │ VẬN HÀNH BẾP  │     │  HÌNH TÀI CHÍNH│
└───────────────┘     └───────────────┘     └───────────────┘     └───────────────┘
```

---

## 3. CHI TIẾT 14 "BẢNG DỮ LIỆU" THEO NGÔN NGỮ NGHIỆP VỤ

### 🏛️ PHÂN HỆ 1: QUẢN LÝ KHÁCH HÀNG & DOANH NGHIỆP (2 Bảng)

#### Bảng 1: Danh sách Doanh nghiệp Đối tác (`Company`)
* **Mục đích:** Lưu danh sách các công ty/tòa nhà mà tiệm đang phục vụ (Ví dụ: FPT Software, Viettel, VNG...).
* **Dữ liệu lưu trữ:** Tên công ty, địa chỉ giao hàng chi tiết (Tầng, Tòa nhà), Tên & Số điện thoại của người đại diện kế toán đối soát nợ.
* **Lợi ích thực tế:** Giúp gom toàn bộ đơn hàng của nhân viên cùng một công ty lại với nhau để Shipper đi giao trong 1 chuyến duy nhất.

#### Bảng 2: Danh sách Tài khoản Khách hàng & Admin (`User`)
* **Mục đích:** Quản lý thông tin chi tiết từng khách hàng đặt cơm và nhân viên quản trị.
* **Dữ liệu lưu trữ:** Họ tên, Email, **Số điện thoại chính chủ**, Công ty đang làm việc, **Hạn mức nợ tối đa** (ví dụ: `300.000đ`), **Số tiền đang nợ hiện tại**.
* **Lợi ích thực tế:** 
  - Tích hợp nút **1-Click Gọi điện / Nhắn Zalo** ngay cạnh tên khách để nhắc nợ tức thì.
  - Tự động khóa không cho đặt cơm nếu số nợ hiện tại vượt quá hạn mức `300.000đ`.

---

### 🥗 PHÂN HỆ 2: QUẢN LÝ THỰC ĐƠN & TRÍ TUỆ NHÂN TẠO AI (4 Bảng)

#### Bảng 3: Danh mục Món ăn (`Category`)
* **Mục đích:** Phân loại món ăn trên giao diện Web.
* **Dữ liệu lưu trữ:** Tên danh mục (*Cơm Văn Phòng, Bún/Phở/Mì, Món Chay, Đồ Uống & Tráng Miệng*), thứ tự ưu tiên hiển thị.

#### Bảng 4: Kho Món ăn & Dinh dưỡng (`Dish`)
* **Mục đích:** Lưu thông tin chi tiết của tất cả các món ăn mà tiệm có thể chế biến.
* **Dữ liệu lưu trữ:** Tên món, hình ảnh, mô tả, giá niêm yết, chỉ số dinh dưỡng (**Calo, Protein, Carbs, Chất béo**) và các Thẻ tính chất món (`["eat_clean", "ít_dầu_mỡ", "cay_nhẹ", "bán_chạy"]`).
* **Lợi ích thực tế:** Cung cấp dữ liệu chính xác cho phân hệ AI tư vấn món ăn theo nhu cầu sức khỏe của khách hàng (ví dụ: tìm món giảm cân dưới 450 calo).

#### Bảng 5: Thực đơn Thay đổi Theo Ngày (`DailyMenuItem`)
* **Mục đích:** Quản lý xem ngày hôm nay/tuần này tiệm sẽ nấu những món gì.
* **Dữ liệu lưu trữ:** Ngày phục vụ (ví dụ: `2026-08-09`), Món ăn, Số lượng suất tối đa nhà bếp chuẩn bị, Số lượng suất đã bán real-time, **Trạng thái Khóa sổ (`isCutOff`)**.
* **Lợi ích thực tế:** Giúp nhà bếp kiểm soát chính xác số lượng suất ăn cần nấu, tránh tình trạng hết món nhưng khách vẫn đặt được.

#### Bảng 6: Trí tuệ Nhân tạo Trợ lý Chọn món (`DishEmbedding`)
* **Mục đích:** Lưu dữ liệu mã hóa thông minh (Vector) của các món ăn.
* **Lợi ích thực tế:** Phục vụ cho **Chatbot AI**. Khi khách gõ câu hỏi tự nhiên như *"Hôm nay có món nào thanh mát không cay dưới 50k không?"*, AI sẽ hiểu ngay ngữ nghĩa và gợi ý chính xác món ăn phù hợp.

---

### 🚚 PHẦN HỆ 3: QUẢN LÝ ĐƠN HÀNG & ĐIỀU PHỐI VẬN HÀNH BẾP (3 Bảng)

#### Bảng 7: Sổ Đơn hàng (`Order`)
* **Mục đích:** Quản lý toàn bộ các đơn đặt cơm của khách hàng.
* **Dữ liệu lưu trữ:** Mã đơn hàng (ví dụ: `TAS-20260809-001`), Người đặt, Công ty nhận, Ngày nhận cơm, Tổng tiền đơn, Trạng thái đơn (*Chờ bếp ➔ Đang nấu ➔ Đang giao ➔ Đã giao*), Ghi chú của khách (*"Nhiều cơm, không lấy ớt"*).
* **Lợi ích thực tế:** Màn hình Admin điều phối hiển thị dạng bảng Kanban trực quan, tự động sắp xếp đơn theo từng công ty để bếp nấu và ship đi đúng giờ.

#### Bảng 8: Chi tiết Món ăn Trong Đơn (`OrderItem`)
* **Mục đích:** Lưu danh sách các món ăn cụ thể mà khách chọn trong từng đơn.
* **Dữ liệu lưu trữ:** Tên món, số lượng, **Giá tiền tại thời điểm đặt (Price Snapshot)**.
* **Lợi ích thực tế:** **Bảo vệ tính minh bạch tài chính**. Dù 3 tháng sau tiệm có tăng giá món từ 45k lên 50k thì lịch sử đơn hàng cũ vẫn giữ nguyên giá 45k, không bao giờ làm sai lệch số nợ cũ của khách.

#### Bảng 9: Nhật ký Chuyển Trạng thái Đơn (`OrderStatusLog`)
* **Mục đích:** Ghi lại thời gian chính xác từng bước xử lý đơn hàng.
* **Dữ liệu lưu trữ:** Đơn hàng nào, đổi từ trạng thái nào sang trạng thái nào, ai đổi (Admin hay Shipper), đổi lúc mấy giờ.
* **Lợi ích thực tế:** Khách hàng theo dõi được suất cơm của mình đang ở giai đoạn nào (đang nấu hay đang trên đường giao) theo thời gian thực (Realtime).

---

### 💰 PHẦN HỆ 4: QUẢN LÝ SỔ NỢ, CHỐT NỢ HÀNG THÁNG & CẤU HÌNH (5 Bảng)

#### Bảng 10: Nhật ký Sổ Nợ Biến động (`DebtTransaction`)
* **Mục đích:** Giống như cuốn sổ cái ghi chép từng đồng tiền nợ phát sinh hoặc tiền khách đã trả.
* **Dữ liệu lưu trữ:** 
  - **Số tiền âm (-45.000đ):** Phát sinh khi khách đặt 1 suất cơm trả sau.
  - **Số tiền dương (+300.000đ):** Khi khách hoặc kế toán công ty chuyển khoản/trả tiền mặt.
  - Hình thức thanh toán, Ghi chú (*"Chuyển khoản Vietcombank qua QR"*), Người xác nhận thu tiền.
* **Lợi ích thực tế:** Rõ ràng, minh bạch 100%. Chủ tiệm hay khách hàng đều xem được dòng tiền biến động từng ngày, không lo cãi nhau về công nợ.

#### Bảng 11: Báo cáo Chốt Nợ Hàng Tháng (`MonthlyStatement`)
* **Mục đích:** Tổng hợp công nợ vào ngày cuối tháng để gửi đối soát cho Kế toán Doanh nghiệp.
* **Dữ liệu lưu trữ:** Mã báo cáo (ví dụ: `STMT-FPT-202607`), Công ty/Nhân viên, Kỳ chốt nợ (Tháng 07/2026), Tổng số suất cơm đã ăn trong tháng, Tổng tiền nợ, Số tiền đã trả, Link tải file PDF/Excel bảng kê chi tiết.
* **Lợi ích thực tế:** Chủ tiệm chỉ cần bấm 1 nút là hệ thống tự xuất file Excel/PDF chi tiết từng ngày nhân viên nào ăn món gì, tổng tiền bao nhiêu để gửi kế toán đối tác chuyển tiền.

#### Bảng 12: Cấu hình Tham số Động Hệ thống (`SystemSetting`)
* **Mục đích:** Lưu các cài đặt quy định vận hành của tiệm.
* **Dữ liệu lưu trữ:**
  - `cut_off_time`: **10:00 AM** (Giờ khóa sổ đặt/hủy món).
  - `default_debt_limit`: **300.000 VND** (Hạn mức nợ tối đa).
  - `support_zalo_phone`: **0987654321** (SĐT Zalo hỗ trợ).
* **Lợi ích thực tế:** Chủ tiệm có thể dễ dàng thay đổi giờ khóa sổ (ví dụ đổi thành 10:15 AM) ngay trên trang Admin mà không cần sửa code.

#### Bảng 13: Nhật ký Kiểm toán An toàn Dữ liệu (`AuditLog`)
* **Mục đích:** Ghi lại vết tất cả các thao tác nhạy cảm trên hệ thống.
* **Dữ liệu lưu trữ:** Ai đã bấm điều chỉnh nợ thủ công, ai khóa tài khoản khách, ai sửa giá món ăn, thời gian thực hiện.
* **Lợi ích thực tế:** Chống thất thoát nội bộ, đảm bảo tính an toàn và minh bạch tuyệt đối cho chủ tiệm.

#### Bảng 14: Hồ sơ Khẩu vị Cá nhân (`UserPreference`)
* **Mục đích:** Lưu thói quen ăn uống của từng khách hàng.
* **Dữ liệu lưu trữ:** Danh sách món/thẻ yêu thích (*cơm, gà, eat clean*), danh sách món không thích/dị ứng (*cay, hải sản*).
* **Lợi ích thực tế:** Giúp AI gợi ý món ăn chuẩn xác theo đúng gu của từng nhân viên văn phòng.

---

## 4. TÓM TẮT CÁC CƠ CHẾ BẢO VỆ TIỆM ĂN & KHÁCH HÀNG

| Cơ chế Bảo vệ | Mô tả Ngắn gọn | Giá trị Mang lại cho Tiệm Ăn |
| :--- | :--- | :--- |
| 🛡️ **Khóa Nợ Tự Động (Debt Limit)** | Hệ thống chặn đặt đơn nếu nợ quá 300.000đ. | **Triệt tiêu 100% rủi ro bị bùng nợ** khi nhân viên nghỉ việc hoặc đặt quá tay. |
| ⏰ **Khóa Sổ Giờ Vàng (Cut-off 10:00 AM)** | Khóa tính năng đặt/hủy món sau 10:00 sáng. | Bếp chủ động số lượng nấu, **không bị lãng phí thực phẩm** do hủy đơn muộn. |
| 📞 **Liên lạc Nhắc Nợ 1-Click** | Đồng bộ SĐT chính chủ với nút Gọi / Chat Zalo. | Chủ tiệm **nhắc nợ cực kỳ văn minh & nhanh chóng** chỉ với 1 cú chạm. |
| 📊 **Tự động Xuất Bảng kê Đối soát** | Gom đơn & xuất file Excel chốt nợ theo công ty. | **Tiết kiệm 95% thời gian làm sổ sách cuối tháng**, kế toán công ty duyệt chi nhanh. |
| 🤖 **AI Chatbot & Gợi ý Thông minh** | AI đọc menu & calo tư vấn chọn món nhanh. | Tăng trải nghiệm khách hàng, **tăng số lượng đơn hàng bán ra mỗi ngày**. |

---

## 5. KẾT LUẬN

Hệ thống cơ sở dữ liệu của **Tiệm Ăn Smart** không chỉ đơn thuần là nơi lưu trữ thông tin, mà là **một trợ lý vận hành & quản lý tài chính thông minh 24/7**. 

Với kiến trúc 14 bảng dữ liệu được chuẩn hóa cao, hệ thống đảm bảo:
- **Chính xác tuyệt đối** trong tính toán tiền bạc.
- **Tốc độ phản hồi tức thì** khi khách đặt cơm.
- **Sẵn sàng mở rộng** khi tiệm tăng số lượng khách hàng lên hàng nghìn suất ăn mỗi ngày.
