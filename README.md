# Giáo viên AI Toán 7 – Đa Phúc

- `/` là trang học sinh. Học sinh tìm bài theo chương và tập sách, nghe lời giảng bằng giọng đọc của trình duyệt, luyện tập theo mức độ, làm đề có giới hạn thời gian và xem lại điểm. Bảng vẽ hình học dùng được trong các màn hình học và kiểm tra.
- `/teacher/` là trang giáo viên. Giáo viên soạn và xem trước bài giảng, quản lý ngân hàng câu hỏi của mình, sắp xếp câu trong đề, công bố nội dung và xem kết quả đề do mình soạn. Giáo viên có thể nhân bản nội dung mẫu. Đề chỉ nhận câu hỏi dành riêng cho kiểm tra và giữ nội dung câu hỏi tại thời điểm công bố.
- `/admin/` là trang quản trị. Quản trị viên tạo, sửa và khóa tài khoản giáo viên hoặc học sinh, cấp lại mật khẩu, tra cứu bài giảng, đề, kết quả và ẩn nội dung đã công bố. Lớp là thông tin trên tài khoản học sinh. Bài giảng và đề đã công bố xuất hiện cho mọi học sinh.

Cloudflare Workers chạy API. Static Assets phục vụ giao diện. D1 lưu tài khoản, bài học, tiến độ, câu hỏi, đề và lượt làm. Migration khởi tạo danh mục 51 mục và 6 đề mẫu. Điểm được tính trên máy chủ theo thang 10. Đề có cả hai dạng câu chia 4 điểm trắc nghiệm và 6 điểm trả lời ngắn. Khi hết giờ, máy chủ chấm bản nháp đã lưu.

## Chạy trên máy

1. Chạy `pnpm install` bằng Node.js và pnpm.
2. Tạo tệp `.dev.vars` và đặt `ADMIN_PASSWORD` thành một mật khẩu riêng cho môi trường thử. Có thể thêm `OPENAI_API_KEY` và `OPENAI_MODEL` để thử trợ giảng AI. Tệp này được loại khỏi Git.
3. Chạy `pnpm db:local`, rồi `pnpm dev`. Mở đường dẫn Wrangler in ra và vào `/admin/` để tạo tài khoản giáo viên và học sinh mẫu.

## Cloudflare

Worker `toan7-da-phuc` và cơ sở dữ liệu D1 cùng tên được khai báo trong `wrangler.jsonc`. Tên miền chính là `toanthayphuc.com`.

1. Khi cần đăng nhập lại, chạy `pnpm exec wrangler login` và cấp quyền trong trình duyệt. Kiểm tra tài khoản với `pnpm exec wrangler whoami`.
2. Khi có migration mới, chạy `pnpm exec wrangler d1 migrations apply DB --remote`.
3. Chạy `pnpm deploy`. Kiểm tra HTTPS, quyền truy cập quản trị và luồng học sinh trên tên miền chính.

Để đổi mật khẩu quản trị, dùng `pnpm exec wrangler secret put ADMIN_PASSWORD`. Để bật Giáo viên AI, đặt `OPENAI_API_KEY` bằng Wrangler Secrets. Mục hỏi AI xuất hiện với học sinh khi khóa đã được cấu hình.
