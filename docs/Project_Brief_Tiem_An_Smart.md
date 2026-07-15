# PROJECT BRIEF: HỆ THỐNG QUẢN LÝ VÀ ĐẶT SUẤT CƠM VĂN PHÒNG THÔNG MINH TIỆM ĂN SMART

## 1. THÔNG TIN CHUNG (GENERAL INFORMATION)
* **Tên đề tài:** Xây dựng hệ thống quản lý và đặt suất cơm văn phòng thông minh tích hợp AI cho Tiệm Ăn Smart bằng Next.js
* **Lĩnh vực ứng dụng:** E-Commerce, Chuyển đổi số F&B (Food and Beverage)
* **Mô hình kiến trúc:** Full-stack Next.js (Monorepo) kết hợp Backend-as-a-Service (Supabase)
* **Đối tượng sử dụng:** 
  * Chủ cửa hàng & Nhân viên Tiệm Ăn Smart (Quản trị, vận hành, đối soát)
  * Nhân viên văn phòng tại các doanh nghiệp đối tác (Khách hàng đặt món)

---

## 2. BỐI CẢNH & BÀI TOÁN THỰC TẾ (PROBLEM STATEMENT)
Tiệm Ăn Smart chuyên cung cấp suất cơm văn phòng định kỳ cho các doanh nghiệp nhưng đang vận hành thủ công qua nhóm chat (Zalo/Messenger) và Excel, dẫn đến các hạn chế lớn:
* **Sai sót đơn hàng:** Dễ sót đơn, nhầm món hoặc nhầm số lượng trong khung giờ cao điểm (9h - 10h30 sáng).
* **Tốn thời gian vận hành:** Chủ tiệm mất nhiều công sức để tổng hợp thủ công danh sách đặt cơm theo từng công ty để đi ship.
* **Rủi ro thất thoát tài chính (Lỗ hổng cốt lõi):** 
  * Cơ chế đặt trước trả sau tự do không kiểm soát khiến khách hàng dễ đặt quá tay, bùng nợ hoặc nhân viên đã nghỉ việc vẫn vào đặt cơm.
  * Không có dữ liệu liên lạc tập trung để chủ tiệm chủ động nhắc nợ hoặc xác minh.
  * Khách hủy đơn muộn sau khi tiệm đã chế biến gây lãng phí nguyên liệu.
* **Đối soát công nợ phức tạp:** Cuối tháng phải lội lại tin nhắn, cộng thủ công số lượng của từng nhân sự để lập file Excel gửi đối soát, dễ gây tranh chấp và chậm trễ thanh toán.

---

## 3. MỤC TIÊU DỰ ÁN (PROJECT OBJECTIVES)
* **Số hóa quy trình 100%:** Chuyển dịch toàn bộ luồng đặt món, xử lý đơn, giao hàng và chốt công nợ lên một hệ thống Web duy nhất.
* **Tối ưu hóa thời gian phát triển:** Tận dụng tối đa hệ sinh thái Next.js và Supabase để rút ngắn thời gian làm Backend/Cơ sở dữ liệu, tập trung hoàn toàn vào logic nghiệp vụ và AI.
* **Vá lỗ hổng vận hành:** Áp dụng chặt chẽ cơ chế kiểm soát công nợ (Debt Limit), đồng bộ thông tin liên lạc (Số điện thoại) và thiết lập giờ khóa sổ (Cut-off Time) để triệt tiêu rủi ro mất tiền oan.
* **Ứng dụng AI thực tiễn:** Triển khai Chatbot hỗ trợ chọn món, thuật toán gợi ý món ăn cá nhân hóa và phân tích dữ liệu dự báo số lượng suất ăn hàng ngày.

---

## 4. DANH SÁCH TÍNH NĂNG CỐT LÕI (CORE FEATURES)

### 4.1. Phân hệ Khách hàng (User/Customer Portal)
* **Đăng ký & Xác thực thông tin:** Đăng ký tài khoản bắt buộc cập nhật Số điện thoại chính chủ, chọn đúng tên doanh nghiệp/văn phòng đang làm việc.
* **Đặt cơm thông minh:** Xem menu linh hoạt theo ngày, đặt suất ăn nhanh cho ngày hiện tại hoặc lên lịch cho cả tuần.
* **Cơ chế khóa sổ tự động (Cut-off Time):** Hệ thống tự động khóa tính năng đặt/hủy món của ngày hiện tại sau **10:00 sáng**. Người dùng không thể can thiệp sau khung giờ này để tránh lãng phí cho nhà bếp.
* **Quản lý công nợ cá nhân:** Theo dõi lịch sử đặt món, tổng số tiền đang nợ trong tháng và hạn mức nợ còn lại (Debt Limit còn lại trước khi bị khóa đặt đơn).

### 4.2. Phân hệ Quản trị (Admin/Merchant Portal)
* **Quản lý thực đơn động:** Thêm/sửa/xóa món ăn, cấu hình menu thay đổi linh hoạt theo từng ngày trong tuần.
* **Bảng điều phối đơn hàng (Kanban/Table):** Gom đơn tự động theo từng doanh nghiệp đối tác, hỗ trợ cập nhật trạng thái đơn (Đang chuẩn bị -> Đang giao -> Đã giao) theo thời gian thực (Realtime).
* **Quản lý công nợ & Liên lạc nhanh:** 
  * Thiết lập hạn mức nợ mặc định cho mỗi tài khoản khách hàng (Ví dụ: `300,000 VND`). Nếu khách nợ vượt quá số này, hệ thống tự động chặn không cho đặt đơn mới.
  * Tích hợp nút hành động nhanh (**Call / Chat Zalo**) ngay cạnh tên khách hàng dựa trên Số điện thoại đã lưu, giúp chủ tiệm click là có thể gọi điện/nhắn tin nhắc nợ ngay lập tức.
* **Tự động hóa tài chính:** Hệ thống tự động chốt số liệu vào ngày cuối tháng, xuất báo cáo công nợ (Excel/PDF) chi tiết của từng nhân viên để gửi cho đại diện doanh nghiệp đối tác.
* **Dashboard thống kê:** Biểu đồ trực quan về doanh thu, số lượng suất ăn bán ra theo ngày/tuần/tháng.

### 4.3. Phân hệ Tích hợp AI (AI Modules)
* **AI Chatbot tư vấn món (Sử dụng Vercel AI SDK):** Trả lời real-time câu hỏi của khách dựa trên menu thực tế ("Hôm nay có món gì dưới 50k không?", "Tìm món nào ít dầu mỡ").
* **AI Recommendation (Gợi ý cá nhân hóa):** Tự động đề xuất món ăn yêu thích hoặc các món phù hợp với thói quen ăn uống của người dùng dựa trên lịch sử đặt lệnh.
* **AI Analytics (Dự báo số lượng):** Phân tích dữ liệu lịch sử để đưa ra dự báo số lượng suất ăn cần chuẩn bị cho ngày hôm sau, giúp giảm tỷ lệ hao hụt nguyên liệu.

---

## 5. BỘ CÔNG CỤ & FRAMEWORK PHÁT TRIỂN (TECHNOLOGY STACK)

* **Frontend & Backend API:** `Next.js 14+ (App Router)` + `TypeScript`. Sử dụng Next.js API Routes / Server Actions làm Backend xử lý logic trực tiếp, không tách rời server riêng.
* **Database & BaaS:** `Supabase`.
  * *PostgreSQL:* Cơ sở dữ liệu chính.
  * *Supabase Auth:* Xử lý đăng nhập, phân quyền (Admin/Customer).
  * *Supabase Realtime:* Cập nhật trạng thái đơn hàng tức thì lên màn hình Admin/User mà không cần reload trang.
  * *pgvector:* Lưu trữ vector hóa thực đơn phục vụ cho tính năng AI RAG.
* **ORM:** `Prisma` kết nối đến PostgreSQL của Supabase giúp viết câu lệnh truy vấn an toàn (Type-safe) và nhanh chóng.
* **Giao diện (UI) siêu tốc:** `Tailwind CSS` + `Shadcn/ui` (Sử dụng sẵn các component chuẩn UX như Table, Dialog, Form để copy-paste nhanh).
* **Biểu đồ:** `Recharts` để vẽ biểu đồ doanh thu và báo cáo.
* **AI Engine:** `Vercel AI SDK` kết nối với `OpenAI API` (hoặc `Ollama + Llama3` chạy local để tiết kiệm chi phí) để làm luồng Stream Chatbot và nhúng dữ liệu (Embeddings).

---

## 6. KẾ HOẠCH TRIỂN KHAI & QUẢN TRỊ RỦI RO

### 6.1. Các giai đoạn thực hiện (Mì ăn liền)
1. **Tuần 1:** Thiết kế Database Schema trên Supabase (Đặc biệt cấu hình các trường liên quan đến SĐT, hạn mức nợ) & Tạo Base Source Code với Next.js + Shadcn/ui.
2. **Tuần 2:** Hoàn thiện luồng Đăng nhập (Auth) và Phân hệ Admin (CRUD món ăn, tạo menu ngày).
3. **Tuần 3:** Hoàn thiện Phân hệ Khách hàng (Xem menu, đặt cơm, tính toán logic chặn đơn quá hạn mức nợ và chặn đơn sau 10:00 sáng).
4. **Tuần 4:** Xây dựng giao diện Admin điều phối đơn, nút Gọi điện/Zalo nhanh và chức năng xuất file báo cáo công nợ Excel cuối tháng.
5. **Tuần 5:** Tích hợp Vercel AI SDK làm Chatbot tư vấn menu và thuật toán gợi ý món.
6. **Tuần 6:** Kiểm thử toàn bộ luồng chạy thực tế (UAT), fix bug và chuẩn bị slide/tài liệu bảo vệ đồ án.

### 6.2. Giải pháp phòng ngừa rủi ro kỹ thuật & Nghiệp vụ
* **AI trả lời linh tinh (Hallucination):** Giới hạn context của AI bằng kỹ thuật RAG. Chỉ cho phép Chatbot đọc dữ liệu thực đơn lấy từ Supabase qua câu lệnh SQL, nếu câu hỏi nằm ngoài phạm vi món ăn thì AI từ chối trả lời.
* **Khách hàng lách luật đổi SĐT giả:** Khi khách hàng cập nhật số điện thoại mới, hệ thống sẽ tự động chuyển trạng thái tài khoản về tạm khóa hoặc yêu cầu xác nhận lại trước khi được tiếp tục đặt đơn trả sau.