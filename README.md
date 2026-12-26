# Giáo viên AI Toán 6, 7, 8 và 9 – Đa Phúc

## Bản Giáo viên AI Toán 6

[Toán 6](https://toan6.toanthayphuc.com) dùng giao diện và API Toán 7, với tài khoản, mật khẩu quản trị, phiên đăng nhập và D1 riêng. Nội dung mẫu nằm trong `grade6/`. Dùng `pnpm dev:6` để chạy thử. Khi triển khai, chạy `pnpm build:6`, `pnpm exec wrangler d1 migrations apply DB --remote -c wrangler.6.jsonc` rồi `pnpm deploy:6`. Đặt secret với `-c wrangler.6.jsonc`. Hỏi đáp trong bài dùng Workers AI. Soạn từ tài liệu cần `GEMINI_API_KEY`.

## Bản Giáo viên AI Toán 8

[Toán 8](https://toan8.toanthayphuc.com) có Worker, D1, cookie và mật khẩu quản trị riêng. Dùng `pnpm dev:8` để thử trên máy. Trình tạo chung `grade9/build.mjs 8` lấy nội dung từ `grade8/`. Chạy `pnpm build:8`, sau đó `pnpm exec wrangler d1 migrations apply DB --remote -c wrangler.8.jsonc` và `pnpm deploy:8`. Dùng `-c wrangler.8.jsonc` khi đặt secret riêng cho lớp 8. Hỏi đáp trong bài dùng Workers AI. Soạn từ tài liệu cần `GEMINI_API_KEY`.

Nút hỏi miễn phí tra cứu bài mẫu của cả bốn lớp trên thiết bị. Sau khi sửa bài mẫu, chạy `node curriculum/tutor.mjs` để cập nhật `public/topics.mjs` trước khi tạo các bản triển khai.

## Bản Giáo viên AI Toán 9

[Toán 9](https://toan9.toanthayphuc.com) dùng chung mã giao diện và API, có Worker, cookie, tài khoản và D1 riêng. Chạy `pnpm dev:9` với Node 24 để thử trên máy. Lệnh `pnpm build:9` tạo bản chạy trong `.toan9/` từ `src/`, `public/` và `grade9/`. Cấu trúc ban đầu trong `grade9/schema.sql` lấy từ SQLite sau migration 0016, không có dữ liệu lớp 7. Khi thay đổi cấu trúc hoặc nội dung đã phát hành, thêm migration mới cho Toán 9 trong bước build.

Chạy `pnpm build:9`, sau đó `pnpm exec wrangler d1 migrations apply DB --remote -c wrangler.9.jsonc` và `pnpm deploy:9`. Dùng `-c wrangler.9.jsonc` khi đặt secret cho Toán 9. Hỏi đáp dùng Workers AI khi chưa có `OPENAI_API_KEY`. Khi chưa đặt `GEMINI_API_KEY`, mục Soạn từ tài liệu của Toán 9 dùng Workers AI để đọc từng trang (PDF tối đa 10 trang) và soạn câu hỏi từ phần chữ nhận dạng được. Soạn bài giảng từ tệp vẫn cần Gemini.

## Bản Toán 7

- `/` là trang chọn lớp chung với bốn liên kết [Toán 6](https://toan6.toanthayphuc.com/), [Toán 7](https://toanthayphuc.com/toan7/), [Toán 8](https://toan8.toanthayphuc.com/) và [Toán 9](https://toan9.toanthayphuc.com/).
- `/toan7/` là trang học sinh Toán 7. Học sinh tìm bài theo chương và tập sách, nghe lời giảng bằng giọng đọc của trình duyệt, luyện tập theo mức độ, làm đề có giới hạn thời gian và xem lại điểm. Bảng vẽ hình học dùng được trong các màn hình học và kiểm tra.
- `/teacher/` là trang giáo viên. Giáo viên soạn và xem trước bài giảng, quản lý ngân hàng câu hỏi của mình, sắp xếp câu trong đề, công bố nội dung và xem kết quả đề do mình soạn. Giáo viên có thể sửa trực tiếp bài giảng mẫu dùng chung hoặc nhân bản để soạn bài riêng. Bài luyện tập và vận dụng của bài mẫu có thể chỉnh sửa từ ngân hàng câu hỏi. Đề chỉ nhận câu hỏi dành riêng cho kiểm tra và giữ nội dung câu hỏi tại thời điểm công bố.
- `/admin/` là trang quản trị. Quản trị viên tạo, sửa và khóa tài khoản giáo viên hoặc học sinh, cấp lại mật khẩu, tra cứu bài giảng, đề, kết quả và ẩn nội dung đã công bố. Lớp là thông tin trên tài khoản học sinh. Bài giảng và đề đã công bố xuất hiện cho mọi học sinh.

Cloudflare Workers chạy API. Static Assets phục vụ giao diện. D1 lưu tài khoản, bài học, tiến độ, câu hỏi, đề và lượt làm. Bộ Toán 7 Kết nối tri thức với cuộc sống có 37 bài giảng, 113 câu hỏi và 4 đề tham khảo định kỳ. Giáo viên mở đề, đáp án hoặc ma trận và bản đặc tả từ Ngân hàng đề. Học sinh làm đề trực tuyến trong mục Kiểm tra. Các đề tham khảo có 3 điểm trắc nghiệm và 7 điểm tự luận. Đề nhập có cả câu chấm tự động và tự luận dùng thang 4/6; đề nhập chỉ có một loại dùng toàn bộ 10 điểm cho loại đó. Máy chủ tự chấm câu có đáp án xác định và lưu câu tự luận để giáo viên chấm trong mục Kết quả. Khi hết giờ, hệ thống nộp bản nháp gần nhất đã lưu.

## Soạn đề từ tài liệu

Trong trang giáo viên, mở **Soạn từ tài liệu**, chọn đề thi hoặc đề cương rồi tải tệp PDF, JPG hoặc PNG (tối đa 8 MB, 30 câu). Gemini đọc tệp và soạn đáp án, lời giải. Giáo viên có thể tải lại tài liệu gốc để đối chiếu, chỉnh sửa rồi duyệt từng câu. Sau khi duyệt cả đề, nút **Công bố vào ngân hàng đề** lưu đề hoàn chỉnh và mở mục **Ngân hàng đề**.

Đề đã nhập có bản in đề, đáp án và lời giải trong **Ngân hàng đề** của giáo viên. Chọn **Sửa câu hỏi** để cập nhật nội dung trong bản soạn. Trong **Tài liệu đã soạn**, thao tác **Xóa** xóa bản soạn và tệp gốc, đồng thời gỡ đề liên kết khỏi ngân hàng nếu đề đã được công bố.

### Ngân hàng Toán 7 trên Google Apps Script

Đề đã duyệt ở ngân hàng Google Apps Script xuất hiện trong mục **Kiểm tra** nếu gồm các câu trắc nghiệm có bốn lựa chọn A–D, đáp án xác định được và thời lượng từ 1 đến 180 phút. Chuyển đề đã duyệt vào thùng rác sẽ gỡ đề khỏi danh sách ở lần đồng bộ tiếp theo. Lượt làm đã mở vẫn giữ nội dung tại thời điểm bắt đầu.

Sau khi áp dụng migration và triển khai Worker, đặt cùng một khóa ngẫu nhiên 64 ký tự hex trong Cloudflare Worker secret và Google Apps Script Script Properties, đều tên `EXAM_BANK_KEY`. Thêm [ExamBankSync.gs](integrations/ExamBankSync.gs) vào dự án ngân hàng và chạy `caiDatDongBoDeToan7` bằng tài khoản giáo viên phụ trách để đồng bộ đề hiện có và cài lịch chạy mỗi 5 phút.

## Chạy trên máy

1. Chạy `pnpm install` bằng Node.js và pnpm.
2. Tạo tệp `.dev.vars` và đặt `ADMIN_PASSWORD` thành một mật khẩu riêng cho môi trường thử. Có thể thêm `OPENAI_API_KEY` và `OPENAI_MODEL` để thử trợ giảng AI. Đặt thêm `GEMINI_API_KEY` để thử Soạn từ tài liệu. Tệp này được loại khỏi Git.
3. Chạy `pnpm db:local`, rồi `pnpm dev`. Mở đường dẫn Wrangler in ra và vào `/admin/` để tạo tài khoản giáo viên và học sinh mẫu.

## Cloudflare

Worker `toan7-da-phuc` và cơ sở dữ liệu D1 cùng tên được khai báo trong `wrangler.jsonc`. Tên miền chính là `toanthayphuc.com`.

1. Khi cần đăng nhập lại, chạy `pnpm exec wrangler login` và cấp quyền trong trình duyệt. Kiểm tra tài khoản với `pnpm exec wrangler whoami`.
2. Khi có migration mới, chạy `pnpm exec wrangler d1 migrations apply DB --remote`.
3. Chạy `pnpm deploy`. Kiểm tra HTTPS, quyền truy cập quản trị và luồng học sinh trên tên miền chính.

Trong trang quản trị, chọn **Đổi mật khẩu** và nhập mật khẩu hiện tại cùng mật khẩu mới ít nhất 15 ký tự. Mỗi trang lưu riêng mã băm có muối trong D1 và đăng xuất toàn bộ phiên quản trị của trang đó sau khi đổi. Secret `ADMIN_PASSWORD` chỉ dùng trước lần đổi đầu tiên. Sau đó, thay secret hoặc chạy tệp sao chép mật khẩu ban đầu sẽ không cập nhật mật khẩu đang dùng. Để bật Giáo viên AI, đặt `OPENAI_API_KEY` bằng Wrangler Secrets. Mục hỏi AI xuất hiện với học sinh khi khóa đã được cấu hình. Đặt bí mật `GEMINI_API_KEY` cho Soạn từ tài liệu. Mặc định sử dụng `gemini-3.8-flash`; có thể chọn mô hình khác tương thích PDF và JSON qua `GEMINI_MODEL`.
