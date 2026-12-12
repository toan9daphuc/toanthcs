# Giáo viên AI Toán 7 – Đa Phúc

- `/` là trang học sinh. Học sinh có thể tự tạo tài khoản hoặc dùng tài khoản giáo viên cấp, rồi đăng nhập để học và ghi nhận tiến độ. Mật khẩu học sinh có tối thiểu 6 ký tự.
- `/admin/` là trang quản trị. Quản trị viên tạo hoặc khóa tài khoản, theo dõi tiến độ và soạn, chỉnh sửa, công bố bài học.

Cloudflare Workers chạy API. Static Assets phục vụ giao diện. D1 lưu tài khoản, bài học và tiến độ. Hai migration tạo cơ sở dữ liệu mới và ba bài học mẫu.

## Chạy trên máy

1. Chạy `pnpm install` bằng Node.js và pnpm.
2. Tạo tệp `.dev.vars` và đặt `ADMIN_PASSWORD` thành một mật khẩu riêng cho môi trường thử. Có thể thêm `OPENAI_API_KEY` và `OPENAI_MODEL` để thử trợ giảng AI. Tệp này được loại khỏi Git.
3. Chạy `pnpm db:local`, rồi `pnpm dev`. Mở đường dẫn Wrangler in ra và vào `/admin/` để tạo tài khoản học sinh mẫu.

## Cloudflare

Worker `toan7-da-phuc` và cơ sở dữ liệu D1 cùng tên được khai báo trong `wrangler.jsonc`. Tên miền chính là `toanthayphuc.com`.

1. Khi cần đăng nhập lại, chạy `pnpm exec wrangler login` và cấp quyền trong trình duyệt. Kiểm tra tài khoản với `pnpm exec wrangler whoami`.
2. Khi có migration mới, chạy `pnpm exec wrangler d1 migrations apply DB --remote`.
3. Chạy `pnpm deploy`. Kiểm tra HTTPS, quyền truy cập quản trị và luồng học sinh trên tên miền chính.

Để đổi mật khẩu quản trị, dùng `pnpm exec wrangler secret put ADMIN_PASSWORD`. Để bật Giáo viên AI, đặt `OPENAI_API_KEY` bằng Wrangler Secrets. Mục hỏi AI xuất hiện với học sinh khi khóa đã được cấu hình.
