# Demo web quản trị hệ thống – chuỗi Thế Giới Di Động

Demo đồ án môn Quản trị hệ thống thông tin. **Dữ liệu giả lập, không phải hệ thống của Thế Giới Di Động.**

## Cách chạy

1. Cài Node.js bản 18 trở lên (https://nodejs.org).
2. Mở cửa sổ lệnh tại thư mục này, chạy lần đầu:
   ```
   npm install
   ```
3. Chạy demo:
   ```
   npm start
   ```
4. Mở trình duyệt vào http://localhost:3000

Lệnh `npm start` tự build giao diện React rồi chạy máy chủ Node.js (Express) trên cổng 3000.
Muốn sửa giao diện và xem ngay thì chạy `npm run dev` rồi mở http://localhost:5173.

## Cấu trúc

- `server/data.js`: script sinh dữ liệu giả lập (919 cửa hàng, 34 tỉnh thành, khoảng 6.000 tài khoản, gần 450 phiếu sự cố 30 ngày, lịch sử phát hành, doanh thu 30 ngày). Dùng hạt giống cố định nên lần chạy nào số liệu cũng giống nhau.
- `server/index.js`: API Express, phân quyền theo vai, kịch bản sự cố.
- `src/`: giao diện React (Vite), mỗi màn hình một tệp trong `src/pages/`.

## Kịch bản trình diễn (khoảng 5 phút)

Đồng hồ giả lập bắt đầu lúc 08:12 sáng ngày mở bán iPhone thế hệ mới. Nút **Tua +5 phút** cho đồng hồ chạy nhanh, nút **Đặt lại demo** đưa mọi thứ về lúc đầu.

1. Vai **Giám đốc CNTT**, màn hình **Giám sát hệ thống**: mảng Tài chính, trả góp đỏ, 31 cửa hàng báo lỗi thanh toán.
2. **Sự cố và hỗ trợ**: bấm "Chọn ... phiếu lỗi thanh toán" rồi "Gộp ... thành sự cố lớn (P1)".
3. Mở sự cố P1, bấm "Sang màn hình Phát hành", quay lui **POS 5.12.0** về 5.11.3.
4. Quay lại **Giám sát**: các mảng trở lại xanh.
5. Vào sự cố P1, bấm "Đánh dấu đã xử lý", rồi "Lập báo cáo cho Ban giám đốc".
6. Đổi vai **Giám đốc chuỗi / quản lý vùng**: chỉ thấy Dashboard, không vào được khu quản trị.
7. Đổi vai **Cửa hàng trưởng**: gửi phiếu sự cố, yêu cầu cấp tài khoản cho nhân viên mới.

## Vai người dùng

| Vai | Màn hình |
|---|---|
| Giám đốc CNTT | Tất cả 9 màn hình, duyệt phát hành |
| Kỹ sư vận hành / helpdesk | Giám sát, Sự cố, Phát hành, Sao lưu |
| Quản trị bảo mật | Tài khoản, Nhật ký và cảnh báo, Sao lưu, Dữ liệu, Giám sát |
| Giám đốc chuỗi / quản lý vùng | Dashboard theo cấp |
| Cửa hàng trưởng | Phiếu sự cố của cửa hàng, yêu cầu tài khoản, dashboard cửa hàng |
