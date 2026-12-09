# Phân tích & thiết kế hệ thống quản trị chuỗi bán lẻ (case study: Thế Giới Di Động)

Đồ án học phần **Quản trị hệ thống thông tin** (nhóm 10). Repo gồm tài liệu phân tích nghiệp vụ và một **prototype web** để kiểm chứng yêu cầu: dashboard 3 cấp quản lý, phân quyền theo vai (RBAC), quản lý sự cố, phát hành và nhật ký bảo mật.

> ⚠️ Dữ liệu hoàn toàn giả lập. Đây **không phải** hệ thống thật của Thế Giới Di Động và không liên kết với công ty.

**Vai trò của tôi:** Business Analyst. [Ghi rõ phần bạn tự làm, ví dụ: đặc tả 9 chức năng, xây dựng ma trận phân quyền, thiết kế dashboard 3 cấp, phát triển prototype…]

**Tài liệu đặc tả đầy đủ:** [docs/Nhom10.docx](docs/Nhom10.docx)

---

## 1. Bài toán

Một chuỗi bán lẻ khoảng 900 cửa hàng vận hành nhiều hệ thống cùng lúc (POS, trả góp, kho, nhân sự…). Khi có sự cố, chẳng hạn một bản cập nhật POS lỗi vào ngày mở bán sản phẩm mới, ban quản lý cần:

- phát hiện nhanh sự cố đang ảnh hưởng tới mảng nghiệp vụ và cửa hàng nào;
- gộp các phiếu báo lỗi trùng nguyên nhân, xử lý theo mức ưu tiên và SLA;
- kiểm soát ai được làm gì trên hệ thống (cấp/khóa tài khoản, duyệt phát hành);
- có dashboard đúng nhu cầu ra quyết định của từng cấp quản lý.

## 2. Phạm vi: 7 mảng nghiệp vụ

| Mảng | Hệ thống liên quan |
| :--- | :--- |
| Bán hàng đa kênh | POS cửa hàng, website, app, tổng đài |
| Hàng hóa, giá, khuyến mãi | Danh mục sản phẩm, bảng giá, khuyến mãi |
| Kho vận và chuỗi cung ứng | Kho, IMEI, điều chuyển, nhà cung cấp |
| Tài chính, trả góp, kế toán | Cổng thanh toán, trả góp, hóa đơn điện tử |
| Nhân sự, ca, lương thưởng | Hồ sơ nhân sự, chia ca, chấm công |
| Dịch vụ sau bán và CRM | Bảo hành, giao lắp, thành viên, khiếu nại |
| Báo cáo, ra quyết định | Kho dữ liệu, dashboard, dự báo |

## 3. Bên liên quan và phân quyền (RBAC)

| Vai | Được truy cập |
| :--- | :--- |
| Giám đốc CNTT | Toàn bộ 9 màn hình; là vai duy nhất duyệt phát hành |
| Kỹ sư vận hành / Helpdesk | Giám sát, Sự cố, Phát hành, Sao lưu |
| Quản trị bảo mật | Tài khoản, Nhật ký & cảnh báo, Sao lưu, Dữ liệu, Giám sát |
| Giám đốc chuỗi / Quản lý vùng | Chỉ Dashboard theo cấp, không vào khu quản trị |
| Cửa hàng trưởng | Phiếu sự cố và yêu cầu tài khoản của cửa hàng mình, dashboard cửa hàng |

Phía cửa hàng có ma trận quyền riêng cho 6 vai: Nhân viên bán hàng, Thu ngân, Thủ kho, Kỹ thuật viên, Cửa hàng trưởng, Quản lý vùng.

Prototype kiểm tra quyền ở **phía máy chủ**. API trả lỗi `403` khi một vai không có quyền gọi chức năng, ẩn nút trên giao diện là chưa đủ.

## 4. Chức năng (9 màn hình)

| # | Màn hình | Mục đích |
| :-: | :--- | :--- |
| 1 | Giám sát hệ thống | Tình trạng 7 mảng nghiệp vụ, cảnh báo vượt ngưỡng |
| 2 | Sự cố & hỗ trợ | Tiếp nhận phiếu, phân công, gộp phiếu thành sự cố lớn, báo cáo |
| 3 | Phát hành | Duyệt, triển khai, quay lui phiên bản phần mềm |
| 4 | Tài khoản | Vòng đời tài khoản: yêu cầu → duyệt → cấp → khóa |
| 5 | Nhật ký & cảnh báo bảo mật | Theo dõi và xử lý cảnh báo đăng nhập/gian lận |
| 6 | Dashboard theo cấp | Trụ sở / Vùng / Cửa hàng |
| 7 | Quản trị dữ liệu | Chất lượng và quyền truy cập dữ liệu |
| 8 | Sao lưu | Lịch sao lưu, kiểm thử khôi phục |
| 9 | KPI vận hành | Số phiếu, tỷ lệ đạt SLA theo tuần |

## 5. Quy tắc nghiệp vụ chính

- **Cảnh báo tự động:** hệ thống mở cảnh báo khi tỷ lệ giao dịch thanh toán lỗi vượt **5%**.
- **Gộp sự cố:** từ 2 phiếu cùng nguyên nhân trở lên được gộp thành một **sự cố lớn mức P1** và giao ngay cho tổ Vận hành. Các phiếu con chuyển sang trạng thái "Đã gộp".
- **SLA theo mức ưu tiên:** KPI vận hành tính tỷ lệ phiếu xử lý đúng hạn.

  | Mức | Phản hồi | Xử lý |
  | :-: | :-: | :-: |
  | P1 – Khẩn cấp | 15 phút | 4 giờ |
  | P2 – Cao | 30 phút | 8 giờ |
  | P3 – Trung bình | 4 giờ | 24 giờ |
  | P4 – Thấp | 8 giờ | 72 giờ |

- **Phát hành:** chỉ Giám đốc CNTT được duyệt. Giám đốc CNTT và Vận hành được quay lui. Sau sự cố, hệ thống áp dụng **đóng băng thay đổi**: trong giai đoạn này chỉ phát hành bản vá khẩn cấp đã được duyệt.
- **Vòng đời tài khoản:** Cửa hàng trưởng gửi yêu cầu cấp tài khoản cho nhân viên mới, rồi bộ phận CNTT duyệt. Tài khoản của nhân viên nghỉ việc vào danh sách cần khóa, mục tiêu khóa **trong 24 giờ**. Hệ thống đo tỷ lệ khóa đúng hạn.

## 6. Dashboard 3 cấp: mỗi cấp trả lời câu hỏi gì

| Cấp | Câu hỏi ra quyết định |
| :--- | :--- |
| Trụ sở | Vùng nào doanh thu trên mỗi cửa hàng thấp? Tỷ lệ trả góp, đơn online đang đi theo hướng nào? Có nên mở, đóng hay chuyển đổi cửa hàng? |
| Vùng | Cửa hàng nào dưới trung bình vùng? Có cần điều chuyển hàng? Phiếu sự cố nào quá hạn? |
| Cửa hàng | Hôm nay đạt bao nhiêu % chỉ tiêu? Nhân viên nào cần kèm thêm? Sự cố của cửa hàng đã xử lý chưa? |

## 7. Kịch bản trình diễn (~5 phút)

Đồng hồ giả lập bắt đầu lúc 08:12 sáng ngày mở bán iPhone thế hệ mới. Bản POS 5.12.0 phát hành tối hôm trước gây lỗi thanh toán.

1. **Giám đốc CNTT → Giám sát:** mảng Tài chính, trả góp chuyển đỏ, 31 cửa hàng báo lỗi thanh toán.
2. **Sự cố:** chọn các phiếu lỗi thanh toán và gộp thành sự cố P1.
3. **Phát hành:** quay lui POS 5.12.0 về 5.11.3.
4. **Giám sát:** các mảng trở lại xanh.
5. **Sự cố P1:** đánh dấu đã xử lý, lập báo cáo cho Ban giám đốc.
6. **Đổi vai Quản lý vùng:** chỉ thấy Dashboard, bị chặn khỏi khu quản trị.
7. **Đổi vai Cửa hàng trưởng:** gửi phiếu sự cố, yêu cầu cấp tài khoản cho nhân viên mới.

Nút **Tua +5 phút** cho đồng hồ chạy nhanh, nút **Đặt lại demo** đưa mọi thứ về lúc đầu.

<!-- Gợi ý: chèn 2–3 ảnh chụp màn hình (Giám sát, Dashboard trụ sở, Ma trận phân quyền) vào thư mục docs/images và tham chiếu ở đây. -->

## 8. Dữ liệu giả lập

Script `server/data.js` sinh dữ liệu với hạt giống cố định, nên lần chạy nào số liệu cũng giống nhau:
**919 cửa hàng · 8 vùng · 34 tỉnh thành · ~6.000 tài khoản · ~450 phiếu sự cố trong 30 ngày · doanh thu 30 ngày.**

## 9. Công nghệ

React (Vite) · Node.js (Express) · REST API · phân quyền theo header vai người dùng

## 10. Cách chạy

Yêu cầu Node.js 18 trở lên.

```bash
npm install
npm start          # build giao diện và chạy máy chủ tại http://localhost:3000
npm run dev        # chế độ phát triển tại http://localhost:5173
```

## 11. Cấu trúc thư mục

```text
docs/Nhom10.docx   Tài liệu phân tích & thiết kế
server/data.js     Sinh dữ liệu giả lập
server/index.js    API Express, kiểm tra quyền, kịch bản sự cố
src/pages/         Mỗi màn hình một tệp
```
