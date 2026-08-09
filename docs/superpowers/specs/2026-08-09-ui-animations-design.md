# BẢN THIẾT KẾ: NÂNG CẤP GIAO DIỆN & HIỆU ỨNG CHUYỂN TRANG MƯỢT MÀ (UI AUDIT & PAGE TRANSITIONS)

- **Dự án:** Tiệm Ăn Smart
- **Ngày tạo:** 2026-08-09
- **Trạng thái:** Đã phê duyệt (Approved)

---

## 1. Mục tiêu & Tổng quan (Goal & Summary)
Nâng cấp toàn bộ trải nghiệm giao diện người dùng (UI/UX) cho hệ thống **Tiệm Ăn Smart**, đảm bảo tính đồng bộ với ngôn ngữ thiết kế **Bento Grid & Smart Freshness**. Thêm hiệu ứng chuyển trang mượt mà (Page Transitions) toàn cục và vi tương tác (Micro-interactions) cao cấp bằng thư viện `motion` (Framer Motion) kết hợp Next.js App Router `template.tsx`. Đồng thời kiểm tra, sửa lỗi vỡ layout và tối ưu hóa responsive trên các thiết bị di động.

---

## 2. Hạ tầng Animation & Chuyển Trang (Animation Infrastructure)

### 2.1. Thư viện & Cấu hình
- Thư viện: `motion` (phiên bản phù hợp với React 19 / Next.js 16).
- Wrapper Component: `src/components/PageTransition.tsx` (Client Component `"use client"`).

### 2.2. Thông số Hiệu ứng (Transition Specs)
- **Initial State:** `opacity: 0, y: 10, scale: 0.99`
- **Animate State:** `opacity: 1, y: 0, scale: 1`
- **Transition Curve:** `duration: 0.25`, `ease: [0.22, 1, 0.36, 1]` (Cubic-bezier mềm mại).

### 2.3. Tích hợp `template.tsx` trong Next.js App Router
Tạo các tệp `template.tsx` tại:
- `src/app/template.tsx` (Chuyển trang cấp cao nhất)
- `src/app/(auth)/template.tsx` (Luồng Đăng nhập / Đăng ký)
- `src/app/(customer)/template.tsx` (Bảng điều khiển Khách hàng)
- `src/app/(admin)/template.tsx` (Cổng Quản trị Admin)

---

## 3. Vi tương tác & Phân hệ Giao diện (Micro-interactions & UX Polish)

### 3.1. Phản hồi Vật lý cho Nút & Card (Physics Response)
- **Bento Cards:** `whileHover={{ y: -3, transition: { duration: 0.2 } }}` tạo độ nổi 3D nhẹ.
- **Buttons (Nút bấm):** `whileTap={{ scale: 0.97 }}` mô phỏng lực nhấn thật.
- **Category Tabs & Menu Links:** Hiệu ứng chuyển tab mượt mà.

### 3.2. Modal & Drawer Popups (`AnimatePresence`)
- **Giỏ hàng (Cart Drawer):** Trượt mượt từ bên phải sang (`x: "100%" -> 0`).
- **Trợ lý AI Chatbox & Popover:** Hiệu ứng Fade In & Scale Up nhẹ từ góc dưới màn hình.
- **Modal Thanh toán Công nợ:** Pop-up mượt giữa màn hình với hiệu ứng làm mờ nền (backdrop blur backdrop animation).

---

## 4. Rà soát & Tinh chỉnh Layout (UI Audit & Responsive Fixes)

### 4.1. Màn hình Khách hàng (`/customer`)
- **Fix Mobile Bottom Bar:** Tăng `pb-28` cho vùng nội dung chính trên thiết bị di động để thanh Bottom Nav không đè lên thẻ món ăn và nút bấm.
- **Dish Cards:** Đảm bảo chữ giá tiền và badge dinh dưỡng không bị vỡ hoặc xuống dòng bất hợp lý trên màn hình nhỏ.

### 4.2. Màn hình Auth (`/login`, `/register`)
- **Split-Screen Entrance Animation:**
  - Cột hình ảnh bên trái: Trượt nhẹ vào từ bên trái (`x: -20 -> 0`).
  - Cột Form đăng nhập bên phải: Trượt nhẹ vào từ bên phải (`x: 20 -> 0`).

### 4.3. Màn hình Admin (`/admin`, `/admin/menu-builder`, `/admin/order-dispatcher`, `/admin/financial-reporting`)
- Đồng bộ hóa các Bento Card, tiêu đề trang và thanh điều hướng Sidebar/Bottombar.
- Sửa các viền mờ `border border-outline-variant/20` đồng nhất theo chuẩn `globals.css`.

---

## 5. Kế hoạch Kiểm thử & Xác minh (Verification Plan)
1. **Kiểm thử Build:** Chạy `npm run build` hoặc linting kiểm tra không có lỗi TypeScript / Next.js layout SSR hydration.
2. **Kiểm thử Chuyển trang:** Chuyển đổi giữa `/login`, `/customer`, `/admin`, `/admin/menu-builder`, `/admin/order-dispatcher` để kiểm tra độ mượt.
3. **Kiểm thử Responsive:** Kiểm tra giao diện trên cả 2 độ phân giải Mobile (375px - 430px) và Desktop (> 1024px).
