# Thiết kế Kiến trúc Zustand State Management Toàn Hệ Thống

**Ngày**: 2026-08-24  
**Trạng thái**: Đã phê duyệt  
**Mục tiêu**: Tích hợp thư viện Zustand để quản lý State toàn cục, loại bỏ hoàn toàn việc phải tải lại trang (reload / F5) khi người dùng đặt hàng, hủy đơn, thanh toán nợ hoặc khi admin cập nhật thực đơn/duyệt thanh toán.

---

## 1. Bối cảnh & Vấn đề

Hiện tại, trạng thái trong ứng dụng đang phân tán:
- Nhiều `useState` cục bộ tại `customer/page.tsx` và được truyền qua lại bằng prop-drilling xuống các component con (`CustomerHeaderBepHoa`, `CustomerCartDrawer`, `CustomerManagementViews`, `FloatingChatbot`).
- Khi người dùng đặt món, hủy đơn hoặc thanh toán nợ, một số trạng thái (như giỏ hàng, số nợ hiện tại, số lượng món trên header, danh sách đơn hàng) cần được đồng bộ tức thời mà không cần reload trang.
- Giỏ hàng chưa được persist vào `localStorage`, dễ bị mất khi người dùng tải lại trang.

---

## 2. Kiến trúc Giải pháp: Modular Zustand Stores

Hệ thống sẽ được chia thành các Zustand stores độc lập theo đúng từng miền nghiệp vụ trong thư mục `src/stores/`:

```
src/stores/
├── useCartStore.ts      # Giỏ hàng (Persist LocalStorage, tính tiền, ghi chú)
├── useCustomerStore.ts  # Dữ liệu khách hàng (Profile, Dishes, Orders, Debt, Payments, Plans)
├── useAdminStore.ts     # Dữ liệu Admin (Thực đơn 7 ngày, Thư viện món, Xuất bếp, Thanh toán)
└── useUiStore.ts        # Điều hướng UI (Modal quản lý, Cart Drawer, AI Chatbot)
```

---

## 3. Chi tiết các Store

### 3.1. `useCartStore.ts` (Persist `localStorage`)
- **State**:
  - `items`: `Array<{ id: string; name: string; price: number; quantity: number; imageUrl: string }>`
  - `orderNote`: `string`
  - `_hasHydrated`: `boolean`
- **Actions**:
  - `addItem(dish: CustomerDishItem, quantity?: number)`: Thêm món vào giỏ (tăng quantity nếu đã tồn tại).
  - `updateQuantity(dishId: string, delta: number)`: Tăng (+1) hoặc giảm (-1), xóa nếu quantity <= 0.
  - `removeItem(dishId: string)`: Xóa món khỏi giỏ hàng.
  - `clearCart()`: Xóa sạch giỏ hàng.
  - `setOrderNote(note: string)`: Lưu ghi chú đơn hàng.
  - `setHasHydrated(state: boolean)`: Đánh dấu đã đọc xong từ localStorage.
- **Computed Selectors**:
  - `getTotalItems()`: Tổng số lượng món trong giỏ.
  - `getSubtotal()`: Tổng tiền giỏ hàng.

### 3.2. `useCustomerStore.ts`
- **State**:
  - `profile`: `UserProfile | null`
  - `isLoadingProfile`: `boolean`
  - `currentDebt`: `number`
  - `debtLimit`: `number`
  - `todayDishes`: `CustomerDishItem[]`
  - `isLoadingDishes`: `boolean`
  - `orders`: `CustomerOrderDto[]`
  - `isLoadingOrders`: `boolean`
  - `cancellingOrderId`: `string | null`
  - `transactions`: `CustomerDebtDetailsDto['transactions']`
  - `isLoadingTransactions`: `boolean`
  - `paymentRequests`: `CustomerPaymentRequestItemDto[]`
  - `isLoadingPaymentRequests`: `boolean`
  - `weeklyPlans`: `WeeklyDayPlanDto[]`
  - `isLoadingWeeklyPlans`: `boolean`
- **Actions**:
  - `fetchProfile()`: Tải thông tin người dùng & công nợ từ `getCurrentUserProfile`.
  - `fetchTodayMenu()`: Tải thực đơn xuất bản hôm nay từ `getDailyMenuAction`.
  - `fetchOrders()`: Tải danh sách đơn hàng từ `getCustomerOrdersAction`.
  - `fetchDebtDetails()`: Tải công nợ và lịch sử giao dịch từ `getCustomerDebtDetailsAction`.
  - `fetchPaymentRequests()`: Tải yêu cầu thanh toán từ `getCustomerPaymentRequestsAction`.
  - `checkoutOrder(note?: string)`: Gọi `createOrderAction`, cập nhật `newDebt`, thêm đơn hàng mới vào `orders`, làm rỗng giỏ hàng ngay lập tức.
  - `cancelOrder(orderId: string, orderCode: string)`: Gọi `cancelOrderAction`, cập nhật `newDebt`, đổi trạng thái đơn thành `CANCELLED` trực tiếp.
  - `submitPaymentRequest(amount: number, note?: string)`: Gọi `requestDebtPaymentAction`, thêm bản ghi pending vào `paymentRequests`.

### 3.3. `useAdminStore.ts`
- **State**:
  - `selectedDate`: `string`
  - `categories`: `Array<{ id: string; name: string; slug: string }>`
  - `libraryDishes`: `DishItemDTO[]`
  - `dailyMenuDishes`: `DishItemDTO[]`
  - `orderSummary`: `AdminDailyOrderSummaryDto | null`
  - `loadingStates`: Các cờ loading theo từng chức năng.
- **Actions**:
  - `setSelectedDate(date: string)`
  - `fetchCategories()`, `fetchDishes()`, `fetchDailyMenu(date: string)`
  - `addDish(dish: DishItemDTO)`, `updateDish(dish: DishItemDTO)`, `removeDish(id: string)`
  - `publishDailyMenu(date: string, dishIds: string[])`
  - `fetchOrderSummary(date: string)`

### 3.4. `useUiStore.ts`
- **State**:
  - `isCartOpen`: `boolean`
  - `activeManagementView`: `"orders" | "wallet" | "plans" | null`
  - `isAiChatOpen`: `boolean`
  - `searchQuery`: `string`
  - `categoryFilter`: `string`
- **Actions**:
  - `setCartOpen(open: boolean)`
  - `setActiveManagementView(view: "orders" | "wallet" | "plans" | null)`
  - `setAiChatOpen(open: boolean)`
  - `setSearchQuery(q: string)`
  - `setCategoryFilter(cat: string)`

---

## 4. Tích hợp & Luồng Dữ Liệu Không Cần Reload

1. **Khi vào trang Khách hàng (`customer/page.tsx`)**:
   - `useCustomerStore.fetchInitialData()` được gọi trong `useEffect`.
   - Các components con (`CustomerHeaderBepHoa`, `CustomerMegaNavbar`, `CustomerManagementViews`, `CustomerCartDrawer`) tự bind vào state của `useCustomerStore` và `useCartStore`.
2. **Khi thêm/bớt món ăn**:
   - `CustomerDishCard` gọi `useCartStore.getState().addItem(dish)`.
   - `CustomerHeaderBepHoa` và `CustomerCartDrawer` tự động re-render số badge và danh sách món ngay tức thì.
3. **Khi đặt hàng thành công**:
   - Giỏ hàng làm rỗng (`clearCart()`).
   - Ví nợ `currentDebt` trong store cập nhật ngay với số dư mới trả về từ `createOrderAction`.
   - Danh sách `orders` nhận đơn hàng mới lập tức mà không cần reload trang.
4. **Khi hủy đơn hàng hoặc thanh toán nợ**:
   - Store cập nhật trạng thái đơn thành đã hủy và hoàn nợ ngay trên giao diện.

---

## 5. Kế hoạch Kiểm thử & Đảm bảo Chất lượng
- **Cài đặt thư viện**: `npm i zustand`
- **Kiểm tra Hydration**: Đảm bảo không xảy ra lỗi hydration mismatch trên SSR khi đọc `localStorage`.
- **Kiểm thử hành vi Customer**:
  - Thêm món vào giỏ -> F5 -> Giỏ hàng vẫn còn nguyên vẹn.
  - Đặt hàng -> Giỏ hàng sạch, số nợ trên Header tăng, danh sách đơn hàng xuất hiện đơn mới ngay lập tức.
  - Hủy đơn -> Số nợ giảm về, trạng thái đơn đổi thành `CANCELLED`.
- **Kiểm thử hành vi Admin**:
  - Thêm/sửa món -> Bảng cập nhật tức thì.
  - Xuất bản thực đơn -> Menu ngày cập nhật.
