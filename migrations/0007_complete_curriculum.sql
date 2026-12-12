-- Nội dung Toán 7 đối chiếu với bản bài giảng của Trung tâm Đa Phúc.
ALTER TABLE lessons ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;
ALTER TABLE questions ADD COLUMN lesson_application INTEGER NOT NULL DEFAULT 0 CHECK (lesson_application IN (0, 1));
ALTER TABLE questions ADD COLUMN accepted_answers TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(accepted_answers));
UPDATE questions SET lesson_id = NULL WHERE id IN ('bt-1', 'bt-2', 'bt-3', 'bt-4', 'bt-5', 'bt-6', 'bt-7', 'bt-8', 'bt-9', 'bt-10', 'bt-11', 'bt-12', 'bt-13', 'bt-14', 'bt-15', 'bt-16', 'bt-17', 'bt-18', 'bt-19', 'bt-20', 'bt-21', 'bt-22', 'bt-23', 'bt-24', 'bt-25', 'bt-26', 'bt-27', 'bt-28', 'bt-29', 'bt-30', 'bt-31', 'bt-32', 'bt-33', 'bt-34', 'bt-35', 'bt-36', 'bt-37', 'bt-38', 'bt-39', 'bt-40', 'bt-41', 'bt-42', 'bt-43', 'bt-44', 'bt-45', 'bt-46', 'bt-47', 'bt-48', 'bt-49', 'bt-50', 'bt-51') AND teacher_id IS NULL;
CREATE INDEX questions_lesson_practice ON questions(lesson_id, lesson_application) WHERE practice = 1 AND active = 1;

-- 1 · Tập hợp các số hữu tỉ
UPDATE lessons SET title = 'Tập hợp các số hữu tỉ', content = 'Mục tiêu
Nhận biết, biểu diễn và so sánh các số hữu tỉ.

Lời giảng
Mỗi số hữu tỉ có thể viết thành phân số với mẫu khác không. Muốn so sánh hai số âm, em có thể đưa về cùng mẫu dương rồi nhìn tử số. Trên trục số, số nằm bên trái luôn nhỏ hơn.

Lý thuyết
- Một số hữu tỉ viết được dưới dạng a/b, với a và b là số nguyên, b khác 0. Tập hợp số hữu tỉ kí hiệu ℚ. Số nguyên n cũng là số hữu tỉ vì n = n/1.
- Trên trục số, các số tăng dần từ trái sang phải. Hai số đối nằm cách đều 0 ở hai phía. Khi so sánh phân số, có thể quy về cùng mẫu dương rồi so sánh tử.

Ví dụ có lời giải
Sắp xếp −3/4, −2/3 và 1/6 từ bé đến lớn.
[Hình: 1] Trục số tăng từ trái sang phải.
1. Viết với mẫu 12: −3/4 = −9/12, −2/3 = −8/12, 1/6 = 2/12.
2. Vì −9 < −8 < 2 nên −3/4 < −2/3 < 1/6.', revision = revision + 1 WHERE id = 'so-huu-ti' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-1-1', 'Số hữu tỉ', 'Số đối của −7/9 là số nào?', '["−9/7","9/7","7/9"]', '2', 'Hai số đối chỉ khác dấu.', '1', '7/9', '', 'so-huu-ti', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-1-2', 'Số hữu tỉ', 'Số nào bé hơn −1/2?', '["0","−3/5","−2/5"]', '1', '−3/5 = −6/10, còn −1/2 = −5/10.', '1', '−3/5', '', 'so-huu-ti', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-1-van-dung', 'Số hữu tỉ', 'Hai cảm biến ghi −1,25 °C và −6/5 °C. Nhiệt độ nào thấp hơn? Hãy nhập số, không kèm đơn vị.', '[]', '0', '−6/5 = −1,2. Vì −1,25 < −1,2 nên nhiệt độ thấp hơn là −1,25 °C.', '2', '-1,25', 'Đổi −6/5 sang số thập phân.', 'so-huu-ti', '1', '["-1,25","-1.25","-5/4"]');

-- 2 · Cộng, trừ, nhân, chia số hữu tỉ
UPDATE lessons SET title = 'Cộng, trừ, nhân, chia số hữu tỉ', content = 'Mục tiêu
Tính đúng với phân số và số thập phân có dấu.

Lời giảng
Khi cộng trừ, em nhìn mẫu số trước. Khi chia phân số, em giữ nguyên số bị chia và đảo số chia khác không. Sau mỗi phép tính, hãy kiểm tra dấu và rút gọn.

Lý thuyết
- Để cộng hoặc trừ, đưa về cùng mẫu dương rồi cộng hoặc trừ các tử số. Trừ một số cũng là cộng với số đối của nó.
- Khi nhân, nhân hai tử và hai mẫu. Khi chia cho một số khác 0, nhân với số nghịch đảo của số chia. Có thể rút gọn trước khi nhân. Dùng tính phân phối để tính nhanh.

Ví dụ có lời giải
Tính (−3/8 + 1/4) : (−5/6).
1. Trong ngoặc: −3/8 + 2/8 = −1/8.
2. Nhân −1/8 với −6/5, ta được 3/20.', revision = revision + 1 WHERE id = 'chuong-trinh-2' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-2-1', 'Số hữu tỉ', '−5/6 − (−1/3) bằng bao nhiêu?', '["1/2","−1/2","−7/6"]', '1', 'Đổi phép trừ thành cộng 1/3, rồi quy đồng.', '1', '−1/2', '', 'chuong-trinh-2', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-2-2', 'Số hữu tỉ', '−2/3 × 9/4 bằng bao nhiêu?', '["−3/2","3/2","−8/27"]', '0', 'Rút gọn 9 với 3 và 2 với 4 trước khi nhân.', '1', '−3/2', '', 'chuong-trinh-2', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-2-van-dung', 'Số hữu tỉ', 'Bể có 3/4 lít nước. Rút 2/5 lít rồi thêm 1/10 lít. Còn bao nhiêu lít?', '[]', '0', '3/4 − 2/5 + 1/10 = 15/20 − 8/20 + 2/20 = 9/20 lít.', '2', '9/20', 'Quy đồng ba phân số về mẫu 20.', 'chuong-trinh-2', '1', '["9/20","0,45","0.45"]');

-- 3 · Lũy thừa với số mũ tự nhiên của số hữu tỉ
UPDATE lessons SET title = 'Lũy thừa với số mũ tự nhiên của số hữu tỉ', content = 'Mục tiêu
Tính lũy thừa, nhân chia cùng cơ số và lũy thừa của lũy thừa.

Lời giảng
Lũy thừa là phép nhân lặp lại. Nhân cùng cơ số thì cộng số mũ. Chia cùng cơ số thì trừ số mũ trong điều kiện phép chia thực hiện được. Với cơ số âm, em nhớ giữ dấu ngoặc.

Lý thuyết
- aⁿ là tích n thừa số a, với n ≥ 1. Nếu a khác 0 thì a⁰ = 1. Với cơ số âm, kết quả dương khi số mũ chẵn và âm khi số mũ lẻ.
- Khi nhân hai lũy thừa cùng cơ số, cộng số mũ. Khi chia, trừ số mũ nếu thương đang xét hợp lệ và số mũ của số bị chia không nhỏ hơn số mũ của số chia. Khi nâng lũy thừa lên lũy thừa, nhân hai số mũ.

Ví dụ có lời giải
Rút gọn ((−2/3)²)³ : (−2/3)⁴.
1. Lũy thừa của lũy thừa cho (−2/3)⁶.
2. Chia cùng cơ số: (−2/3)² = 4/9.', revision = revision + 1 WHERE id = 'chuong-trinh-3' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-3-1', 'Số hữu tỉ', '(−1/2)³ bằng bao nhiêu?', '["−1/8","1/8","−3/2"]', '0', 'Số mũ lẻ giữ dấu âm.', '1', '−1/8', '', 'chuong-trinh-3', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-3-2', 'Số hữu tỉ', '(5²)⁴ bằng lũy thừa nào?', '["5⁶","5¹⁶","5⁸"]', '2', 'Nhân hai số mũ: 2 × 4 = 8.', '1', '5⁸', '', 'chuong-trinh-3', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-3-van-dung', 'Số hữu tỉ', 'Một dải giấy còn một nửa độ dài sau mỗi lần gấp đôi. Sau 4 lần, phần nhìn thấy bằng bao nhiêu độ dài ban đầu?', '[]', '0', '(1/2)⁴ = 1/16 độ dài ban đầu.', '2', '1/16', 'Mỗi lần nhân độ dài đang thấy với 1/2.', 'chuong-trinh-3', '1', '["1/16","0,0625","0.0625"]');

-- 4 · Thứ tự thực hiện phép tính và quy tắc chuyển vế
UPDATE lessons SET title = 'Thứ tự thực hiện phép tính và quy tắc chuyển vế', content = 'Mục tiêu
Tính biểu thức đúng thứ tự và tìm số chưa biết.

Lời giảng
Tính trong ngoặc trước, rồi đến lũy thừa, nhân chia và cộng trừ. Khi tìm số chưa biết, em có thể làm cùng một phép tính ở cả hai vế để giữ đẳng thức.

Lý thuyết
- Tính trong ngoặc trước. Ngoài ngoặc, tính lũy thừa, rồi nhân chia, rồi cộng trừ. Phép tính cùng mức ưu tiên thực hiện từ trái sang phải.
- Có thể cộng hoặc trừ cùng một số ở hai vế của đẳng thức. Do đó khi chuyển một số hạng qua dấu bằng, ta đổi dấu số hạng đó.

Ví dụ có lời giải
Tìm x, biết x − (2² − 3/2) = 1/4.
1. Tính ngoặc: 4 − 3/2 = 5/2.
2. Chuyển −5/2 sang phải: x = 1/4 + 5/2 = 11/4.', revision = revision + 1 WHERE id = 'chuong-trinh-4' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-4-1', 'Số hữu tỉ', '8 : 2 × 2 bằng bao nhiêu?', '["2","4","8"]', '2', 'Chia và nhân cùng mức nên tính từ trái sang phải.', '1', '8', '', 'chuong-trinh-4', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-4-2', 'Số hữu tỉ', 'Nếu x + 3/7 = −2/7 thì x bằng bao nhiêu?', '["5/7","−5/7","1/7"]', '1', 'Trừ 3/7 ở cả hai vế.', '1', '−5/7', '', 'chuong-trinh-4', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-4-van-dung', 'Số hữu tỉ', 'Một tài khoản sau khi chi 1,8 triệu còn 2,45 triệu đồng. Ban đầu có bao nhiêu triệu đồng?', '[]', '0', 'Cộng 1,8 vào hai vế: x = 4,25 triệu đồng.', '2', '4,25', 'Đặt x − 1,8 = 2,45.', 'chuong-trinh-4', '1', '["4,25","4.25"]');

-- 5 · Ôn tập số hữu tỉ
UPDATE lessons SET title = 'Ôn tập số hữu tỉ', content = 'Mục tiêu
Phối hợp so sánh, lũy thừa, tính toán và chuyển vế.

Lời giảng
Ôn lại quy tắc dấu và thứ tự phép tính. Sau khi tìm số chưa biết, hãy thay đáp án vào đề để tự kiểm tra.

Lý thuyết
- Đưa các số về dạng thuận tiện để so sánh hoặc tính. Kiểm tra dấu và ưu tiên ngoặc, lũy thừa, nhân chia, cộng trừ.
- Khi tìm ẩn, kiểm tra kết quả bằng cách thay ngược vào biểu thức ban đầu.

Ví dụ có lời giải
Tìm x biết x + (−1/2)² = −3/8.
1. (−1/2)² = 1/4. Trừ 1/4 ở hai vế.
2. x = −3/8 − 2/8 = −5/8.', revision = revision + 1 WHERE id = 'chuong-trinh-5' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-5-1', 'Số hữu tỉ', '(−3/5)² bằng gì?', '["9/25","−9/25","6/10"]', '0', 'Bình phương cả tử và mẫu.', '1', '9/25', '', 'chuong-trinh-5', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-5-2', 'Số hữu tỉ', 'Số nhỏ hơn giữa −5/6 và −3/4 là số nào?', '["−3/4","Hai số bằng nhau","−5/6"]', '2', 'So sánh −10/12 với −9/12.', '1', '−5/6', '', 'chuong-trinh-5', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-5-van-dung', 'Số hữu tỉ', 'Một khoản giảm 3/5 rồi tăng 1/4 đơn vị. Tổng thay đổi bằng bao nhiêu?', '[]', '0', '−12/20 + 5/20 = −7/20.', '2', '-7/20', 'Tính −3/5 + 1/4.', 'chuong-trinh-5', '1', '["-7/20","-0,35","-0.35"]');

-- 6 · Số thập phân vô hạn tuần hoàn
UPDATE lessons SET title = 'Số thập phân vô hạn tuần hoàn', content = 'Mục tiêu
Nhận ra chu kì khi chia và phân biệt thập phân hữu hạn với tuần hoàn.

Lời giảng
Khi chia, hãy theo dõi số dư. Nếu một số dư khác không quay lại, chuỗi chữ số sau nó sẽ lặp. Trong cách viết rút gọn, ta đặt phần lặp vào ngoặc.

Lý thuyết
- Trong phép chia số nguyên cho số nguyên khác 0, nếu số dư trở thành 0 thì kết quả viết được dưới dạng thập phân hữu hạn. Nếu một số dư khác 0 lặp lại thì dãy chữ số từ đó lặp lại.
- Trong 0,2(7), chữ số 2 đứng trước phần lặp, còn 7 là chu kì. Các phân số tối giản có mẫu dương chỉ chứa thừa số nguyên tố 2 và 5 viết được dưới dạng thập phân hữu hạn.

Ví dụ có lời giải
Viết 5/12 dưới dạng thập phân.
1. Chia 50 cho 12 được 4 dư 2, chia 20 được 1 dư 8.
2. Chia 80 được 6 dư 8 lần nữa. Vì số dư 8 lặp lại, 5/12 = 0,41(6).', revision = revision + 1 WHERE id = 'chuong-trinh-6' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-6-1', 'Số thực', 'Chu kì trong 1,03(24) là gì?', '["0324","24","03"]', '1', 'Chu kì là phần đặt trong ngoặc.', '1', '24', '', 'chuong-trinh-6', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-6-2', 'Số thực', 'Phân số nào viết thành thập phân hữu hạn?', '["7/40","2/9","5/6"]', '0', '40 = 2³ × 5 nên chỉ có thừa số nguyên tố 2 và 5.', '1', '7/40', '', 'chuong-trinh-6', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-6-van-dung', 'Số thực', 'Chia đều 7 lít nước vào 15 bình. Viết số lít mỗi bình dưới dạng thập phân tuần hoàn.', '[]', '0', '7/15 = 0,4666… = 0,4(6) lít.', '2', '0,4(6)', 'Hãy để ý số dư lặp lại khi chia 7 cho 15.', 'chuong-trinh-6', '1', '["0,4(6)","0.4(6)"]');

-- 7 · Số vô tỉ và căn bậc hai số học
UPDATE lessons SET title = 'Số vô tỉ và căn bậc hai số học', content = 'Mục tiêu
Nhận ra số vô tỉ và tính hoặc ước lượng căn bậc hai số học.

Lời giảng
Căn bậc hai số học luôn không âm. Muốn tìm căn, em hỏi số không âm nào bình phương lên được số đã cho. Nếu không có số nguyên thích hợp, hãy kẹp giá trị giữa hai bình phương.

Lý thuyết
- Số vô tỉ viết được dưới dạng thập phân vô hạn không tuần hoàn. Chẳng hạn √2 và π là số vô tỉ.
- Căn bậc hai số học của a ≥ 0 là số không âm b thỏa b² = a, kí hiệu √a. Để ước lượng, so sánh a với bình phương các số gần nó. Nếu dùng máy tính cầm tay, dùng phím √, nhập số dưới dấu căn và làm tròn kết quả theo yêu cầu.

Ví dụ có lời giải
Tìm hai số nguyên liên tiếp giữa đó có √70.
1. Ta có 8² = 64 và 9² = 81.
2. Vì 64 < 70 < 81 nên 8 < √70 < 9.', revision = revision + 1 WHERE id = 'so-thuc' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-7-1', 'Số thực', '√144 bằng bao nhiêu?', '["12","±12","−12"]', '0', 'Căn bậc hai số học là giá trị không âm.', '1', '12', '', 'so-thuc', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-7-2', 'Số thực', 'Số nào vô tỉ?', '["√25","0,(36)","√11"]', '2', '11 không là số chính phương nên √11 vô tỉ.', '1', '√11', '', 'so-thuc', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-7-van-dung', 'Số thực', 'Một viên gạch vuông có diện tích 225 cm². Cạnh viên gạch dài bao nhiêu xentimét?', '[]', '0', '15² = 225 và 15 dương nên cạnh dài 15 cm.', '2', '15', 'Cạnh là căn bậc hai số học của diện tích tính theo cm².', 'so-thuc', '1', '["15"]');

-- 8 · Tập hợp các số thực
UPDATE lessons SET title = 'Tập hợp các số thực', content = 'Mục tiêu
Phân loại và so sánh số thực, tính giá trị tuyệt đối và làm tròn.

Lời giảng
Số hữu tỉ và số vô tỉ đều nằm trên trục số thực. Giá trị tuyệt đối cho biết một điểm cách số không bao xa. Khi làm tròn, hãy xác định hàng cần giữ trước.

Lý thuyết
- Số hữu tỉ và số vô tỉ hợp thành ℝ. Mỗi số thực ứng với một điểm trên trục số và ngược lại. Số ở bên phải lớn hơn.
- Giá trị tuyệt đối của x là khoảng cách từ x đến 0. Khi làm tròn theo hàng, nhìn chữ số ngay bên phải hàng cần giữ. Muốn sai số không vượt quá một mức đã cho, có thể chọn hàng sao cho nửa đơn vị của hàng ấy không vượt quá mức đó.

Ví dụ có lời giải
So sánh −√10 và −3,1.
1. Do 3,1² = 9,61 < 10, suy ra 3,1 < √10.
2. Lấy số đối làm đổi chiều: −√10 < −3,1.', revision = revision + 1 WHERE id = 'chuong-trinh-8' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-8-1', 'Số thực', 'Giá trị tuyệt đối của −2,7 bằng bao nhiêu?', '["−2,7","0","2,7"]', '2', 'Khoảng cách đến 0 là 2,7.', '1', '2,7', '', 'chuong-trinh-8', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-8-2', 'Số thực', 'Làm tròn 4,786 đến hàng phần trăm được bao nhiêu?', '["4,8","4,79","4,78"]', '1', 'Chữ số phần nghìn là 6 nên tăng chữ số phần trăm.', '1', '4,79', '', 'chuong-trinh-8', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-8-van-dung', 'Số thực', 'Một tuyến đi dài 2,674 km. Làm tròn đến hàng phần mười kilômét.', '[]', '0', 'Tăng chữ số hàng phần mười từ 6 lên 7. Kết quả 2,7 km.', '2', '2,7', 'Chữ số hàng phần trăm là 7.', 'chuong-trinh-8', '1', '["2,7","2.7"]');

-- 9 · Ôn tập số thực
UPDATE lessons SET title = 'Ôn tập số thực', content = 'Mục tiêu
Kết nối phân loại, căn bậc hai, so sánh và làm tròn.

Lời giảng
Em phân loại số theo cách viết thập phân, ước lượng căn bằng bình phương và đọc lại đơn vị sau khi làm tròn.

Lý thuyết
- Thập phân hữu hạn hoặc vô hạn tuần hoàn là số hữu tỉ. Thập phân vô hạn không tuần hoàn là số vô tỉ.
- Dùng bình phương để chặn giá trị căn. Khi làm tròn, ghi rõ hàng cần làm tròn.

Ví dụ có lời giải
Kẹp √53 giữa hai số nguyên rồi tính khoảng cách từ −√53 đến 0.
1. 49 < 53 < 64 nên 7 < √53 < 8.
2. Giá trị tuyệt đối của −√53 là √53, cũng nằm giữa 7 và 8.', revision = revision + 1 WHERE id = 'chuong-trinh-9' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-9-1', 'Số thực', '0,1(6) là loại số nào?', '["Vô tỉ","Không thực","Hữu tỉ"]', '2', 'Dãy chữ số có chu kì lặp.', '1', 'Hữu tỉ', '', 'chuong-trinh-9', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-9-2', 'Số thực', '√64 có bằng −8 không?', '["Có hai giá trị","Không, bằng 8","Có"]', '1', 'Kí hiệu căn bậc hai số học chỉ giá trị không âm.', '1', 'Không, bằng 8', '', 'chuong-trinh-9', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-9-van-dung', 'Số thực', 'Làm tròn số đo 13,876 cm đến hàng phần trăm.', '[]', '0', 'Chữ số 6 khiến phần trăm tăng từ 7 lên 8. Kết quả 13,88 cm.', '2', '13,88', 'Xem chữ số phần nghìn.', 'chuong-trinh-9', '1', '["13,88","13.88"]');

-- 10 · Góc ở vị trí đặc biệt và tia phân giác
UPDATE lessons SET title = 'Góc ở vị trí đặc biệt và tia phân giác', content = 'Mục tiêu
Nhận ra góc kề bù, góc đối đỉnh và tính góc nhờ tia phân giác.

Lời giảng
Góc đối đỉnh có số đo bằng nhau. Góc kề bù có tổng một trăm tám mươi độ. Tia phân giác nằm trong góc và chia số đo góc thành hai phần bằng nhau.

Lý thuyết
- Hai góc kề bù có một cạnh chung, hai cạnh còn lại là hai tia đối nhau. Tổng số đo bằng 180°. Hai góc đối đỉnh có các cạnh tương ứng là những tia đối nhau và có số đo bằng nhau.
- Tia phân giác nằm trong góc và chia góc thành hai góc bằng nhau. Để chứng minh một tia là phân giác, cần kiểm tra cả vị trí và số đo hai góc.

Ví dụ có lời giải
Hai đường thẳng cắt nhau tại O. Một góc bằng 128°. Tính các góc còn lại.
[Hình: 8] Hai góc màu xanh nằm đối đỉnh và có số đo bằng nhau.
1. Góc đối đỉnh bằng 128°.
2. Hai góc kề với góc đã cho đều bằng 180° − 128° = 52°.', revision = revision + 1 WHERE id = 'chuong-trinh-10' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-10-1', 'Góc và đường thẳng song song', 'Góc kề bù với góc 47° có số đo bao nhiêu?', '["47°","133°","43°"]', '1', 'Tổng hai góc kề bù là 180°.', '1', '133°', '', 'chuong-trinh-10', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-10-2', 'Góc và đường thẳng song song', 'Góc 112° được tia phân giác chia thành hai góc bao nhiêu độ?', '["56°","68°","224°"]', '0', 'Mỗi góc bằng một nửa 112°.', '1', '56°', '', 'chuong-trinh-10', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-10-van-dung', 'Góc và đường thẳng song song', 'Hai tia OA và OB tạo góc 146°. Tia OC phân giác góc đó. Tính ∠AOC theo độ.', '[]', '0', '∠AOC = 146° : 2 = 73°.', '2', '73', 'Chia số đo góc ban đầu cho 2.', 'chuong-trinh-10', '1', '["73","73°"]');

-- 11 · Hai đường thẳng song song và dấu hiệu nhận biết
UPDATE lessons SET title = 'Hai đường thẳng song song và dấu hiệu nhận biết', content = 'Mục tiêu
Nhận ra góc so le trong, đồng vị và dùng chúng để chứng minh hai đường thẳng song song.

Lời giảng
Trước hết em xác định đường cắt và hai giao điểm. Hai góc so le trong nằm ở phía trong và khác phía đường cắt. Nếu chúng có cùng số đo, hai đường bị cắt song song.

Lý thuyết
- Khi một đường cắt hai đường khác, góc so le trong nằm phía trong hai đường và ở hai phía của đường cắt. Hai góc đồng vị nằm ở vị trí tương ứng tại hai giao điểm.
- Hai đường phân biệt song song nếu một cặp góc so le trong bằng nhau hoặc một cặp góc đồng vị bằng nhau. Hai đường phân biệt cùng vuông góc với một đường cũng song song.

Ví dụ có lời giải
Đường c cắt a và b. Một cặp góc đồng vị đều bằng 67°. Nêu kết luận.
1. Xác định đây là một cặp góc đồng vị ở hai giao điểm.
2. Vì hai góc đồng vị bằng nhau và a, b phân biệt, suy ra a ∥ b.', revision = revision + 1 WHERE id = 'chuong-trinh-11' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-11-1', 'Góc và đường thẳng song song', 'Hai góc so le trong 54° và 54° cho phép kết luận gì?', '["Hai đường bị cắt song song","Hai đường bị cắt vuông góc","Đường cắt song song với cả hai"]', '0', 'Cặp góc so le trong bằng nhau là dấu hiệu song song.', '1', 'Hai đường bị cắt song song', '', 'chuong-trinh-11', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-11-2', 'Góc và đường thẳng song song', 'Hai góc đồng vị 80° và 82° cho thấy điều gì?', '["Hai đường bị cắt song song","Hai góc đối đỉnh","Hai đường bị cắt không song song"]', '2', 'Nếu song song thì hai góc đồng vị phải bằng nhau.', '1', 'Hai đường bị cắt không song song', '', 'chuong-trinh-11', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-11-van-dung', 'Góc và đường thẳng song song', 'Một đường cắt tạo cặp góc so le trong gồm góc 73° và góc x. Hai đường cần song song thì x bằng bao nhiêu độ?', '[]', '0', 'x = 73°.', '2', '73', 'Hai góc so le trong cần bằng nhau.', 'chuong-trinh-11', '1', '["73","73°"]');

-- 12 · Tiên đề Euclid và tính chất của hai đường thẳng song song
UPDATE lessons SET title = 'Tiên đề Euclid và tính chất của hai đường thẳng song song', content = 'Mục tiêu
Dùng tính duy nhất và tính chất góc của hai đường song song.

Lời giảng
Dấu hiệu song song đi từ góc đến đường. Tính chất của hai đường song song đi từ đường đến góc. Hãy đọc dữ kiện trước để biết mình cần dùng chiều lập luận nào.

Lý thuyết
- Qua một điểm nằm ngoài một đường thẳng, chỉ có một đường thẳng song song với đường đó. Vì thế, hai đường phân biệt cùng song song với đường thứ ba thì song song với nhau.
- Khi một đường cắt hai đường song song, các góc so le trong bằng nhau, các góc đồng vị bằng nhau và các góc trong cùng phía có tổng 180°.

Ví dụ có lời giải
Hai đường song song bị một đường cắt tạo cặp góc trong cùng phía, một góc bằng 108°. Tính góc còn lại.
1. Hai góc trong cùng phía bù nhau.
2. Góc còn lại bằng 180° − 108° = 72°.', revision = revision + 1 WHERE id = 'goc-song-song' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-12-1', 'Góc và đường thẳng song song', 'Qua điểm M ngoài đường a có bao nhiêu đường song song với a?', '["Hai đường","Vô số đường","Một đường"]', '2', 'Tiên đề Euclid khẳng định tính duy nhất.', '1', 'Một đường', '', 'goc-song-song', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-12-2', 'Góc và đường thẳng song song', 'Một góc bằng 43°. Góc đồng vị với nó ở giao điểm kia của hai đường song song bằng bao nhiêu?', '["47°","43°","137°"]', '1', 'Hai góc đồng vị bằng nhau.', '1', '43°', '', 'goc-song-song', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-12-van-dung', 'Góc và đường thẳng song song', 'Hai thanh song song bị một thanh chéo cắt. Một góc trong bằng 125°. Góc trong cùng phía tại giao điểm kia bằng bao nhiêu độ?', '[]', '0', '180° − 125° = 55°.', '2', '55', 'Lấy 180° trừ số đo đã cho.', 'goc-song-song', '1', '["55","55°"]');

-- 13 · Định lí và chứng minh định lí
UPDATE lessons SET title = 'Định lí và chứng minh định lí', content = 'Mục tiêu
Tách giả thiết, kết luận và viết suy luận có căn cứ.

Lời giảng
Trong một định lí, giả thiết là điều đã cho, kết luận là điều cần chứng minh. Mỗi bước suy luận cần có lí do. Em thử đọc bài chứng minh từ đầu và kiểm tra các lí do theo thứ tự.

Lý thuyết
- Định lí là khẳng định được chứng minh bằng lập luận. Với cấu trúc nếu P thì Q, P là giả thiết và Q là kết luận.
- Chứng minh cần xuất phát từ giả thiết và vận dụng điều đã biết. Không thể dùng chính kết luận làm lí do. Mệnh đề đảo cần được xem xét riêng.

Ví dụ có lời giải
Chứng minh hai góc đối đỉnh bằng nhau bằng một góc kề bù chung.
1. Gọi hai góc đối đỉnh là α và β. Chọn góc γ kề bù với cả hai.
2. Ta có α + γ = 180° và β + γ = 180°. Trừ γ ở hai đẳng thức, suy ra α = β.', revision = revision + 1 WHERE id = 'chuong-trinh-13' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-13-1', 'Góc và đường thẳng song song', 'Trong mệnh đề ''Nếu a ∥ b thì hai góc đồng vị bằng nhau'', giả thiết là gì?', '["Hai góc trong cùng phía bằng nhau","a ∥ b","Hai góc đồng vị bằng nhau"]', '1', 'Giả thiết đứng sau từ nếu.', '1', 'a ∥ b', '', 'chuong-trinh-13', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-13-2', 'Góc và đường thẳng song song', 'Hai góc có số đo bằng nhau có chắc đối đỉnh không?', '["Không","Có","Chỉ khi bằng 90°"]', '0', 'Hai góc bằng nhau có thể nằm ở hai vị trí không liên quan.', '1', 'Không', '', 'chuong-trinh-13', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-13-van-dung', 'Góc và đường thẳng song song', 'Hoàn thiện kết luận: Nếu hai góc α, β cùng bù với γ, thì α và β có quan hệ gì?', '[]', '0', 'Do α + γ = β + γ = 180°, suy ra α = β.', '2', 'bằng nhau', 'Cả hai đều có số đo 180° − γ.', 'chuong-trinh-13', '1', '["bằng nhau","α=β","alpha=beta"]');

-- 14 · Ôn tập góc và đường thẳng song song
UPDATE lessons SET title = 'Ôn tập góc và đường thẳng song song', content = 'Mục tiêu
Đọc vị trí góc, chứng minh song song và suy luận số đo.

Lời giảng
Em xác định rõ điều đề cho là số đo góc hay hai đường song song. Từ đó chọn đúng dấu hiệu hoặc tính chất để suy luận.

Lý thuyết
- Góc đối đỉnh bằng nhau, góc kề bù có tổng 180°. Nhận ra đường cắt trước khi ghép góc ở hai giao điểm.
- Có thể chứng minh song song từ cặp góc đồng vị bằng nhau. Khi đã biết song song, suy ra các cặp góc so le trong hoặc đồng vị bằng nhau.

Ví dụ có lời giải
Góc x đối đỉnh với góc 62°. Góc y kề bù với x. Tính x và y.
1. Đối đỉnh cho x = 62°.
2. Kề bù cho y = 180° − 62° = 118°.', revision = revision + 1 WHERE id = 'chuong-trinh-14' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-14-1', 'Góc và đường thẳng song song', 'Cặp góc đồng vị bằng nhau cho dấu hiệu gì?', '["Hai góc kề bù","Hai đường bị cắt song song","Hai đường cắt nhau vuông góc"]', '1', 'Dấu hiệu áp dụng cho hai đường thẳng phân biệt.', '1', 'Hai đường bị cắt song song', '', 'chuong-trinh-14', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-14-2', 'Góc và đường thẳng song song', 'Tia phân giác góc 84° tạo góc con bao nhiêu?', '["42°","84°","96°"]', '0', 'Chia 84° cho 2.', '1', '42°', '', 'chuong-trinh-14', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-14-van-dung', 'Góc và đường thẳng song song', 'Một cặp góc trong cùng phía của hai đường song song có một góc bằng 112°. Tính góc còn lại theo độ.', '[]', '0', '180° − 112° = 68°.', '2', '68', 'Hai góc này có tổng 180°.', 'chuong-trinh-14', '1', '["68","68°"]');

-- 15 · Tổng các góc trong một tam giác
UPDATE lessons SET title = 'Tổng các góc trong một tam giác', content = 'Mục tiêu
Tìm góc còn thiếu và nhận dạng tam giác theo góc.

Lời giảng
Ba góc trong tam giác có tổng một trăm tám mươi độ. Khi đã biết hai góc, em cộng chúng rồi lấy một trăm tám mươi độ trừ đi tổng đó.

Lý thuyết
- Tổng ba góc trong mỗi tam giác bằng 180°. Vẽ qua một đỉnh đường song song với cạnh đối diện để đưa ba góc về một góc bẹt.
- Tam giác nhọn có ba góc nhọn, tam giác vuông có một góc vuông, tam giác tù có một góc tù. Hai góc nhọn của tam giác vuông phụ nhau.
- Góc ngoài kề bù với góc trong ở cùng đỉnh, nên bằng tổng hai góc trong không kề với nó.

Ví dụ có lời giải
Tam giác ABC có ∠A = 48° và ∠B = 61°. Tính ∠C và góc ngoài tại C.
1. ∠C = 180° − 48° − 61° = 71°.
2. Góc ngoài tại C bằng 180° − 71° = 109°.', revision = revision + 1 WHERE id = 'chuong-trinh-15' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-15-1', 'Tam giác bằng nhau', 'Tam giác có hai góc 25° và 65° là tam giác gì?', '["Vuông","Nhọn","Tù"]', '0', 'Góc còn lại bằng 90°.', '1', 'Vuông', '', 'chuong-trinh-15', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-15-2', 'Tam giác bằng nhau', 'Một góc ngoài bằng 123°, một góc trong không kề bằng 58°. Góc trong không kề còn lại bằng bao nhiêu?', '["57°","181°","65°"]', '2', 'Lấy 123° trừ 58°.', '1', '65°', '', 'chuong-trinh-15', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-15-van-dung', 'Tam giác bằng nhau', 'Mái nhà có tiết diện tam giác cân, hai góc ở đáy đều 37°. Góc ở đỉnh mái bằng bao nhiêu độ?', '[]', '0', '180° − 2 × 37° = 106°.', '2', '106', 'Trừ tổng hai góc đáy khỏi 180°.', 'chuong-trinh-15', '1', '["106","106°"]');

-- 16 · Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất
UPDATE lessons SET title = 'Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất', content = 'Mục tiêu
Ghép đúng các đỉnh, cạnh và góc tương ứng. Dùng ba trường hợp bằng nhau để chứng minh hai tam giác bằng nhau.

Lời giảng
Các em thân mến, hôm nay chúng ta học cách nhận ra hai tam giác bằng nhau. Hãy nhìn hai tam giác ở đầu bài. Các cạnh có cùng số vạch tạo thành một cặp cạnh bằng nhau. Khi viết tam giác A B C bằng tam giác D E F, mỗi đỉnh ở tam giác thứ nhất ghép với đỉnh cùng vị trí ở tam giác thứ hai. Vì thế, B ứng với E và C ứng với F, nên cạnh B C ứng với cạnh E F.
Có ba cách chứng minh. Với cạnh, cạnh, cạnh, em tìm ba cặp cạnh bằng nhau. Với cạnh, góc, cạnh, em tìm hai cặp cạnh bằng nhau rồi kiểm tra góc nằm giữa hai cạnh đó. Chẳng hạn, giữa cạnh A B và cạnh B C là góc ở đỉnh B. Với góc, cạnh, góc, em chọn một cặp cạnh bằng nhau rồi kiểm tra hai góc ở hai đầu mỗi cạnh.
Khi giải bài, em hãy ghi dữ kiện trước, chọn trường hợp bằng nhau rồi viết hai tam giác đúng thứ tự đỉnh. Sau đó mới suy ra cặp cạnh hoặc cặp góc cần tìm. Trong bài vận dụng, em thử tìm cạnh mà cả hai tam giác đều dùng. Chúc em tự tin trình bày từng bước!
Em hãy xem kỹ phần lý thuyết và các ví dụ, rồi tự làm bài luyện tập để hiểu bài sâu hơn nhé!

Lý thuyết
• Nhận biết hai tam giác bằng nhau
Hãy nhìn hai tam giác ở đầu bài. Cạnh AB và cạnh DE đều có một vạch, nên AB = DE. Em hãy ghép tiếp hai cặp cạnh có hai và ba vạch.
- Đỉnh tương ứng: A ↔ D, B ↔ E, C ↔ F.
- Cạnh tương ứng: AB = DE, AC = DF, BC = EF.
- Góc tương ứng: ∠A = ∠D, ∠B = ∠E, ∠C = ∠F.
Hai tam giác bằng nhau khi ba cặp cạnh tương ứng bằng nhau và ba cặp góc tương ứng bằng nhau. Khi viết △ABC = △DEF, các đỉnh tương ứng phải đứng cùng vị trí.
• Cạnh – cạnh – cạnh
Ba cặp cạnh tương ứng bằng nhau.
• Cạnh – góc – cạnh
Hai cặp cạnh tương ứng bằng nhau và hai góc xen giữa chúng bằng nhau.
• Góc – cạnh – góc
Một cặp cạnh tương ứng bằng nhau và hai cặp góc ở hai đầu cạnh ấy bằng nhau.
Kiểm tra góc và cạnh trước khi kết luận. Chẳng hạn, góc xen giữa AB và BC là ∠ABC. Hai góc ở hai đầu cạnh MN là ∠M và ∠N của tam giác MNP.

Ví dụ có lời giải
[Hình: 13] Hai tam giác ABC và DEF bằng nhau.
• Cạnh – cạnh – cạnh
Cho hai tam giác ABC và DEF có ba cặp cạnh bằng nhau như hình đầu bài. Chứng minh △ABC = △DEF.
- AB = DE
- BC = EF
- AC = DF
- Ghép AB với DE và AC với DF. Hai cạnh AB, AC gặp nhau ở A, còn DE, DF gặp nhau ở D. Vậy A ứng với D, B ứng với E và C ứng với F.
- Ba cặp cạnh tương ứng đều bằng nhau, nên △ABC = △DEF theo trường hợp cạnh – cạnh – cạnh.
• Cạnh – góc – cạnh
Cho AB = DE = 3 cm, BC = EF = 4 cm và ∠ABC = ∠DEF = 90°. Tính DF nếu AC = 5 cm.
- ∠ABC nằm giữa BA và BC. ∠DEF nằm giữa ED và EF. Đây là hai góc xen giữa các cặp cạnh đã cho.
- Vì AB = DE, ∠ABC = ∠DEF và BC = EF nên △ABC = △DEF theo trường hợp cạnh – góc – cạnh.
- DF tương ứng với AC, nên DF = AC = 5 cm.
• Góc – cạnh – góc
Cho MN = QR = 5 cm, ∠M = ∠Q = 50° và ∠N = ∠R = 65°. Chứng minh △MNP = △QRS rồi tính ∠S.
- Cạnh MN nằm giữa hai góc tại M, N. Cạnh QR nằm giữa hai góc tại Q, R. Các cặp góc ở hai đầu cạnh bằng nhau.
- Vì ∠M = ∠Q, MN = QR và ∠N = ∠R nên △MNP = △QRS theo trường hợp góc – cạnh – góc.
- ∠S tương ứng với ∠P. Do đó ∠S = ∠P = 180° − 50° − 65° = 65°.

Vận dụng
[Hình: 13-van-dung] D là trung điểm của BC.

Ghi nhớ
- Xác định các cặp đỉnh tương ứng.
- Chọn trường hợp bằng nhau phù hợp với dữ kiện.
- Viết hai tam giác theo đúng thứ tự đỉnh rồi suy ra cặp cạnh hoặc cặp góc cần tìm.', revision = revision + 1 WHERE id = 'chuong-trinh-16' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-16-1', 'Tam giác bằng nhau', 'Nếu △ABC = △DEF, cạnh BC tương ứng với cạnh nào?', '["DE","EF","DF"]', '1', 'B ứng với E và C ứng với F, nên BC tương ứng với EF.', '1', 'EF', '', 'chuong-trinh-16', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-16-2', 'Tam giác bằng nhau', 'Biết AB = MN, AC = MP và BC = NP. Dùng trường hợp nào để chứng minh △ABC = △MNP?', '["Cạnh – góc – cạnh","Cạnh – cạnh – cạnh","Góc – cạnh – góc"]', '1', 'Ba cặp cạnh tương ứng bằng nhau, nên dùng cạnh – cạnh – cạnh.', '1', 'Cạnh – cạnh – cạnh', '', 'chuong-trinh-16', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-16-3', 'Tam giác bằng nhau', 'Đã biết AB = DE và BC = EF. Cần thêm cặp góc nào bằng nhau để dùng cạnh – góc – cạnh?', '["∠A và ∠D","∠C và ∠F","∠B và ∠E"]', '2', 'AB và BC gặp nhau tại B. DE và EF gặp nhau tại E. Do đó hai góc xen giữa là ∠B và ∠E.', '1', '∠B và ∠E', '', 'chuong-trinh-16', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-16-4', 'Tam giác bằng nhau', 'Biết ∠A = ∠D và ∠C = ∠F. Cần thêm cặp cạnh nào bằng nhau để dùng góc – cạnh – góc?', '["AC và DF","AB và DE","BC và EF"]', '0', 'Cạnh nối A với C là AC. Cạnh nối D với F là DF.', '1', 'AC và DF', '', 'chuong-trinh-16', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-16-van-dung', 'Tam giác bằng nhau', 'Cho tam giác ABC có AB = AC. Gọi D là trung điểm của BC. Chứng minh tia AD là tia phân giác của ∠BAC. Hãy viết các cặp cạnh và góc tương ứng trong phần cách làm, rồi nhập tên trường hợp bằng nhau của △ABD và △ACD.', '[]', '0', '- Xét △ABD và △ACD có AB = AC (giả thiết), BD = CD (D là trung điểm của BC) và AD là cạnh chung.
- Vậy △ABD = △ACD theo trường hợp cạnh – cạnh – cạnh.
- Hai góc tương ứng ∠BAD và ∠CAD bằng nhau. Vì D nằm giữa B và C nên tia AD nằm trong ∠BAC. Do đó tia AD là tia phân giác của ∠BAC.', '2', 'cạnh – cạnh – cạnh', 'So sánh △ABD và △ACD. D là trung điểm của BC nên BD = DC. Tìm thêm cạnh chung của hai tam giác.', 'chuong-trinh-16', '1', '["cạnh – cạnh – cạnh","cạnh-cạnh-cạnh","cạnh cạnh cạnh","ccc"]');

-- 17 · Trường hợp bằng nhau thứ hai và thứ ba của tam giác
UPDATE lessons SET title = 'Trường hợp bằng nhau thứ hai và thứ ba của tam giác', content = 'Mục tiêu
Áp dụng cạnh – góc – cạnh và góc – cạnh – góc theo đúng vị trí.

Lời giảng
Cạnh, góc, cạnh cần góc ở ngay chỗ hai cạnh gặp nhau. Góc, cạnh, góc cần cạnh nối đúng hai đỉnh có góc đã biết. Hãy ghép đỉnh trước rồi mới viết tên tam giác.

Lý thuyết
- Cạnh – góc – cạnh: hai cặp cạnh bằng nhau và cặp góc xen giữa hai cạnh ấy bằng nhau. Góc xen giữa BC và BA nằm ở B.
- Góc – cạnh – góc: một cặp cạnh bằng nhau, cùng với hai cặp góc tại hai đầu cạnh ấy. Khi kết luận, viết các đỉnh tương ứng cùng vị trí.

Ví dụ có lời giải
Cho AB = PQ, ∠A = ∠P và ∠B = ∠Q. Biết BC = 8 cm. Tính QR.
1. AB và PQ lần lượt nằm giữa hai góc đã ghép. Suy ra △ABC = △PQR theo góc – cạnh – góc.
2. Cạnh BC tương ứng QR, nên QR = 8 cm.', revision = revision + 1 WHERE id = 'chuong-trinh-17' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-17-1', 'Tam giác bằng nhau', 'Góc xen giữa PQ và QR là góc nào?', '["∠PRQ","∠PQR","∠QPR"]', '1', 'Hai cạnh gặp nhau tại Q.', '1', '∠PQR', '', 'chuong-trinh-17', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-17-2', 'Tam giác bằng nhau', 'Với ∠M = ∠A và ∠N = ∠B, dùng cặp cạnh nào cho góc – cạnh – góc?', '["MN và AB","MP và AB","NP và AC"]', '0', 'Cạnh phải nối hai đỉnh có góc đã cho.', '1', 'MN và AB', '', 'chuong-trinh-17', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-17-van-dung', 'Tam giác bằng nhau', 'Biết AB = DE, AC = DF và ∠A = ∠D. Nếu BC = 9 cm, EF dài bao nhiêu xentimét?', '[]', '0', '△ABC = △DEF theo cạnh – góc – cạnh. Suy ra EF = BC = 9 cm.', '2', '9', 'Dùng góc xen giữa ở A và D.', 'chuong-trinh-17', '1', '["9"]');

-- 18 · Các trường hợp bằng nhau của tam giác vuông
UPDATE lessons SET title = 'Các trường hợp bằng nhau của tam giác vuông', content = 'Mục tiêu
Ghép hai tam giác vuông bằng các dữ kiện phù hợp.

Lời giảng
Em khoanh đỉnh vuông trước. Cạnh nằm đối diện đỉnh đó là cạnh huyền. Khi so sánh hai tam giác vuông, hãy ghép cạnh huyền với cạnh huyền.

Lý thuyết
- Cạnh đối diện góc vuông là cạnh huyền. Hai tam giác vuông bằng nhau nếu có hai cạnh góc vuông tương ứng bằng nhau, hoặc có cạnh huyền và một cạnh góc vuông tương ứng bằng nhau.
- Một cạnh huyền và một góc nhọn tương ứng bằng nhau cũng đủ. Với một cạnh góc vuông và một góc nhọn tương ứng, có thể suy ra góc nhọn còn lại nhờ tổng 90° rồi dùng góc – cạnh – góc.

Ví dụ có lời giải
△ABC vuông tại A và △MNP vuông tại M. BC = NP, AB = MN. Nếu AC = 6 cm, tính MP.
1. BC và NP là hai cạnh huyền. AB và MN là hai cạnh góc vuông tương ứng.
2. Theo cạnh huyền – cạnh góc vuông, △ABC = △MNP, do đó MP = AC = 6 cm.', revision = revision + 1 WHERE id = 'chuong-trinh-18' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-18-1', 'Tam giác bằng nhau', 'Tam giác DEF vuông tại E. Cạnh huyền là cạnh nào?', '["DF","DE","EF"]', '0', 'DF đối diện ∠E.', '1', 'DF', '', 'chuong-trinh-18', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-18-2', 'Tam giác bằng nhau', 'Hai tam giác vuông có cạnh huyền tương ứng bằng nhau và một góc nhọn tương ứng bằng nhau. Kết luận nào đúng?', '["Chỉ có thể kết luận cạnh huyền bằng nhau","Cần thêm hai góc nhọn","Hai tam giác bằng nhau"]', '2', 'Đây là trường hợp cạnh huyền – góc nhọn.', '1', 'Hai tam giác bằng nhau', '', 'chuong-trinh-18', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-18-van-dung', 'Tam giác bằng nhau', 'Hai tấm đỡ hình tam giác vuông có cạnh huyền đều dài 13 cm và một cạnh góc vuông tương ứng đều dài 5 cm. Cạnh góc vuông còn lại của tấm thứ nhất là 12 cm. Tính cạnh tương ứng của tấm thứ hai.', '[]', '0', 'Hai tam giác vuông bằng nhau, nên cạnh tương ứng của tấm thứ hai dài 12 cm.', '2', '12', 'Dùng trường hợp cạnh huyền – cạnh góc vuông.', 'chuong-trinh-18', '1', '["12"]');

-- 19 · Tam giác cân và đường trung trực của đoạn thẳng
UPDATE lessons SET title = 'Tam giác cân và đường trung trực của đoạn thẳng', content = 'Mục tiêu
Dùng tính chất của tam giác cân và nhận ra các điểm cách đều hai đầu đoạn thẳng.

Lời giảng
Trong tam giác cân, hai góc ở đáy bằng nhau. Với đường trung trực, em nhớ hai việc: đi qua trung điểm và vuông góc. Mọi điểm trên đường ấy cách đều hai đầu đoạn.

Lý thuyết
- Tam giác cân có hai cạnh bên bằng nhau, nên hai góc ở đáy bằng nhau. Ngược lại, tam giác có hai góc bằng nhau thì cân. Tam giác đều có ba góc 60°.
- Đường trung trực đi qua trung điểm và vuông góc với đoạn thẳng. Một điểm thuộc đường trung trực của AB khi và chỉ khi điểm đó cách đều A và B.

Ví dụ có lời giải
Tam giác ABC cân tại A, ∠A = 40°. Tính hai góc đáy.
1. Hai góc đáy B và C bằng nhau và có tổng 180° − 40° = 140°.
2. Mỗi góc đáy bằng 70°.', revision = revision + 1 WHERE id = 'chuong-trinh-19' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-19-1', 'Tam giác bằng nhau', 'Điểm P thuộc đường trung trực của MN. So sánh PM và PN.', '["PM > PN","PM < PN","PM = PN"]', '2', 'Điểm thuộc đường trung trực cách đều hai đầu mút.', '1', 'PM = PN', '', 'chuong-trinh-19', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-19-2', 'Tam giác bằng nhau', 'Nếu ∠Q = ∠R trong △PQR thì tam giác cân tại đâu?', '["R","P","Q"]', '1', 'Các cạnh đối diện Q và R, tức PR và PQ, bằng nhau.', '1', 'P', '', 'chuong-trinh-19', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-19-van-dung', 'Tam giác bằng nhau', 'Một cột mốc O cách đều hai điểm A và B. Biết OA = 18 m. Tính OB.', '[]', '0', 'OA = OB, nên OB = 18 m.', '2', '18', 'Dùng điều kiện cách đều của đường trung trực.', 'chuong-trinh-19', '1', '["18"]');

-- 20 · Ôn tập tam giác bằng nhau
UPDATE lessons SET title = 'Ôn tập tam giác bằng nhau', content = 'Mục tiêu
Chọn điều kiện bằng nhau và suy ra quan hệ hình học.

Lời giảng
Ghép đỉnh, tìm dữ kiện rồi mới chọn trường hợp bằng nhau. Khi hai tam giác đã bằng nhau, hãy chỉ rõ cạnh hoặc góc tương ứng mà em cần.

Lý thuyết
- Ghép các đỉnh tương ứng trước khi áp dụng trường hợp cạnh – cạnh – cạnh, cạnh – góc – cạnh, góc – cạnh – góc hoặc trường hợp tam giác vuông.
- Sau khi chứng minh bằng nhau, dùng cặp góc hoặc cạnh tương ứng để kết luận. Tam giác cân và đường trung trực đều liên quan đến quan hệ cách đều.

Ví dụ có lời giải
MN là đường trung trực của AB, P thuộc MN. Biết PA = 7 cm. Tính PB.
1. P nằm trên đường trung trực của AB nên PA và PB bằng nhau.
2. PB = 7 cm.', revision = revision + 1 WHERE id = 'chuong-trinh-20' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-20-1', 'Tam giác bằng nhau', 'Tam giác cân có góc đỉnh 52°. Mỗi góc đáy bằng bao nhiêu?', '["64°","128°","52°"]', '0', '(180° − 52°) : 2 = 64°.', '1', '64°', '', 'chuong-trinh-20', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-20-2', 'Tam giác bằng nhau', 'Trong cạnh – góc – cạnh, góc cần ở đâu?', '["Đối diện một cạnh bất kì","Ở đỉnh còn lại","Giữa hai cạnh đã cho"]', '2', 'Góc xen giữa có đỉnh chung của hai cạnh.', '1', 'Giữa hai cạnh đã cho', '', 'chuong-trinh-20', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-20-van-dung', 'Tam giác bằng nhau', 'Hai tam giác vuông bằng nhau theo cạnh huyền – cạnh góc vuông. Góc nhọn tương ứng của góc 36° bằng bao nhiêu độ?', '[]', '0', 'Góc tương ứng bằng 36°.', '2', '36', 'Hai góc tương ứng của hai tam giác bằng nhau có cùng số đo.', 'chuong-trinh-20', '1', '["36","36°"]');

-- 21 · Thu thập và phân loại dữ liệu
UPDATE lessons SET title = 'Thu thập và phân loại dữ liệu', content = 'Mục tiêu
Chọn cách thu thập, phân loại và phát hiện dữ liệu thiếu hợp lí.

Lời giảng
Trước khi thu thập, em xác định câu hỏi và đối tượng. Sau khi ghi dữ liệu, em xem loại dữ liệu và rà lại tổng. Dữ liệu hợp lí mới giúp ta rút ra nhận xét đáng tin.

Lý thuyết
- Thu thập trực tiếp bằng đo, đếm, hỏi hoặc quan sát. Thu thập gián tiếp từ nguồn có sẵn, sau khi kiểm tra nguồn và thời điểm.
- Dữ liệu số biểu thị đại lượng đếm hoặc đo. Dữ liệu phân loại có thể có thứ tự (như thấp, vừa, cao) hoặc không có thứ tự (như tên môn thể thao).
- Kiểm tra giá trị có đúng đơn vị, đúng đối tượng và hợp lí với tổng chung hay không.

Ví dụ có lời giải
Khảo sát 30 học sinh theo phương tiện đi học chính. Bảng có xe đạp 13, xe buýt 9, đi bộ 10. Có điểm nào cần kiểm tra?
1. Mỗi học sinh chỉ có một phương tiện chính.
2. 13 + 9 + 10 = 32, vượt tổng 30. Cần kiểm tra trùng hoặc lỗi ghi số.', revision = revision + 1 WHERE id = 'chuong-trinh-21' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-21-1', 'Thu thập và biểu diễn dữ liệu', '''Màu áo yêu thích'' là dữ liệu gì?', '["Dữ liệu phân loại có thứ tự","Dữ liệu phân loại không có thứ tự","Dữ liệu số"]', '1', 'Các tên màu không có thứ tự mặc định.', '1', 'Dữ liệu phân loại không có thứ tự', '', 'chuong-trinh-21', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-21-2', 'Thu thập và biểu diễn dữ liệu', 'Đo thời gian chạy của từng bạn là cách thu thập nào?', '["Trực tiếp","Gián tiếp","Không phải thu thập dữ liệu"]', '0', 'Người khảo sát trực tiếp đo thời gian.', '1', 'Trực tiếp', '', 'chuong-trinh-21', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-21-van-dung', 'Thu thập và biểu diễn dữ liệu', 'Một bảng có 16 bạn thích trồng cây, 11 thích vẽ, 8 thích đọc. Mỗi bạn chọn đúng một hoạt động. Có bao nhiêu bạn được ghi nhận?', '[]', '0', '16 + 11 + 8 = 35 bạn.', '2', '35', 'Cộng ba tần số.', 'chuong-trinh-21', '1', '["35"]');

-- 22 · Biểu đồ hình quạt tròn
UPDATE lessons SET title = 'Biểu đồ hình quạt tròn', content = 'Mục tiêu
Đọc tỉ lệ, tính số lượng và góc biểu diễn của từng nhóm.

Lời giảng
Cả hình tròn đại diện cho toàn bộ dữ liệu. Muốn đổi tỉ lệ thành số lượng, nhân tỉ lệ với tổng. Muốn đổi tỉ lệ thành góc, nhân với ba trăm sáu mươi độ.

Lý thuyết
- Biểu đồ quạt tròn biểu diễn các phần của một tổng. Cả hình ứng với 100% và 360°. Nhóm có tỉ lệ p% có góc ở tâm p × 3,6°.
- Số lượng nhóm bằng tổng số nhân với tỉ lệ ở dạng phân số hoặc thập phân. Các nhóm phải để riêng và tổng các tỉ lệ xấp xỉ 100% nếu có làm tròn.

Ví dụ có lời giải
Trong 80 quyển sách, truyện chiếm 35%. Tính số quyển và góc biểu diễn.
[Hình: 18] Ví dụ: Truyện chiếm 35%, ứng với góc ở tâm 126°.
1. Số truyện là 80 × 0,35 = 28 quyển.
2. Góc biểu diễn là 360° × 0,35 = 126°.', revision = revision + 1 WHERE id = 'chuong-trinh-22' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-22-1', 'Thu thập và biểu diễn dữ liệu', 'Một quạt có góc 90° chiếm bao nhiêu phần trăm?', '["25%","90%","10%"]', '0', '90/360 = 1/4.', '1', '25%', '', 'chuong-trinh-22', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-22-2', 'Thu thập và biểu diễn dữ liệu', 'Ba nhóm chiếm 27%, 48% và p%. Tìm p.', '["35","75","25"]', '2', 'Lấy 100 trừ 27 và 48.', '1', '25', '', 'chuong-trinh-22', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-22-van-dung', 'Thu thập và biểu diễn dữ liệu', 'Trong 150 học sinh, nhóm đi bộ chiếm 18%. Có bao nhiêu học sinh đi bộ?', '[]', '0', '150 × 0,18 = 27 học sinh.', '2', '27', 'Đổi 18% thành 0,18.', 'chuong-trinh-22', '1', '["27"]');

-- 23 · Biểu đồ đoạn thẳng
UPDATE lessons SET title = 'Biểu đồ đoạn thẳng', content = 'Mục tiêu
Đọc và biểu diễn sự thay đổi theo thời gian.

Lời giảng
Đọc tên trục và đơn vị trước khi nhìn đường nối. So sánh hai giá trị bằng hiệu của chúng. Một đoạn dốc hơn chỉ trực tiếp cho biết tốc độ thay đổi lớn hơn khi các trục được đọc đúng tỉ lệ.

Lý thuyết
- Trục ngang thường ghi mốc thời gian, trục đứng ghi đại lượng cùng đơn vị. Chấm điểm theo từng cặp mốc và giá trị, rồi nối theo thứ tự thời gian.
- Đoạn đi lên thể hiện giá trị tăng, đi xuống thể hiện giảm, nằm ngang thể hiện không đổi. Để so mức thay đổi, trừ hai giá trị đọc được. Chú ý tỉ lệ và đơn vị trên trục.

Ví dụ có lời giải
Lượng nước đo lúc 8, 9, 10, 11 giờ lần lượt là 24, 31, 29, 37 lít. Khoảng nào tăng nhiều nhất?
[Hình: 19] Lượng nước ở 8, 9, 10 và 11 giờ lần lượt là 24, 31, 29 và 37 lít.
1. Ba mức thay đổi là +7, −2 và +8 lít theo thứ tự.
2. Khoảng 10–11 giờ tăng nhiều nhất, 8 lít.', revision = revision + 1 WHERE id = 'chuong-trinh-23' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-23-1', 'Thu thập và biểu diễn dữ liệu', 'Số người dùng thư viện từ 40 xuống 32. Giảm bao nhiêu người?', '["12","72","8"]', '2', 'Độ giảm là 40 − 32 = 8.', '1', '8', '', 'chuong-trinh-23', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-23-2', 'Thu thập và biểu diễn dữ liệu', 'Đoạn nối hai mốc nằm ngang có ý nghĩa gì?', '["Thiếu dữ liệu","Giá trị hai mốc bằng nhau","Giá trị luôn bằng 0"]', '1', 'Hai đầu đoạn nằm ở cùng độ cao.', '1', 'Giá trị hai mốc bằng nhau', '', 'chuong-trinh-23', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-23-van-dung', 'Thu thập và biểu diễn dữ liệu', 'Một cảm biến ghi 16 °C lúc 6 giờ và 24 °C lúc 10 giờ. Nhiệt độ tăng bao nhiêu độ C?', '[]', '0', '24 − 16 = 8 °C.', '2', '8', 'Lấy giá trị sau trừ giá trị trước.', 'chuong-trinh-23', '1', '["8","8°"]');

-- 24 · Ôn tập thu thập và biểu diễn dữ liệu
UPDATE lessons SET title = 'Ôn tập thu thập và biểu diễn dữ liệu', content = 'Mục tiêu
Chọn biểu đồ, kiểm tra tổng và đọc mức thay đổi.

Lời giảng
Đọc dữ liệu là đọc cả tên nhóm và đơn vị. Quạt tròn trả lời một phần chiếm bao nhiêu trong tổng. Đoạn thẳng trả lời đại lượng thay đổi ra sao theo thời gian.

Lý thuyết
- Dùng biểu đồ quạt khi cần so phần của một tổng. Dùng đoạn thẳng khi cần thấy giá trị thay đổi theo mốc thời gian.
- Tổng số nhóm phải nhất quán với đối tượng khảo sát. Khi đọc biểu đồ, kiểm tra chú giải, trục, đơn vị và khoảng thời gian.

Ví dụ có lời giải
Một nhóm chiếm 30% của 90 phiếu. Tìm số phiếu và góc quạt.
1. 90 × 0,3 = 27 phiếu.
2. 360° × 0,3 = 108°.', revision = revision + 1 WHERE id = 'chuong-trinh-24' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-24-1', 'Thu thập và biểu diễn dữ liệu', 'Biểu đồ nào phù hợp để theo dõi nhiệt độ từng giờ?', '["Quạt tròn","Hình vẽ không có thang đo","Đoạn thẳng"]', '2', 'Nhiệt độ thay đổi theo thời gian.', '1', 'Đoạn thẳng', '', 'chuong-trinh-24', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-24-2', 'Thu thập và biểu diễn dữ liệu', 'Một nhóm chiếm 50% ứng với góc bao nhiêu?', '["50°","180°","90°"]', '1', 'Nửa vòng tròn là 180°.', '1', '180°', '', 'chuong-trinh-24', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-24-van-dung', 'Thu thập và biểu diễn dữ liệu', 'Nhóm A có 14 phiếu, nhóm B 21 phiếu và nhóm C 15 phiếu. Nhóm A chiếm bao nhiêu phần trăm?', '[]', '0', 'Tổng 50 phiếu. 14/50 = 28%.', '2', '28', 'Chia số phiếu A cho tổng ba nhóm rồi nhân 100.', 'chuong-trinh-24', '1', '["28","28%"]');

-- 25 · Thực hành dựng hình và kiểm tra bằng đo
UPDATE lessons SET title = 'Thực hành dựng hình và kiểm tra bằng đo', content = 'Mục tiêu
Dựng đường vuông góc, trung điểm và kiểm tra dự đoán bằng hình vẽ.

Lời giảng
Em có thể dựng hình bằng giấy và êke. Nếu dùng phần mềm hình học động, hãy kéo một điểm rồi quan sát tính chất nào vẫn giữ nguyên.

Lý thuyết
- Dùng thước và êke để dựng hình. Nếu có GeoGebra, dùng các công cụ Đoạn thẳng, Trung điểm và Đường vuông góc để làm lại, rồi kéo điểm để quan sát.
- Một hình vẽ giúp phát hiện giả thuyết. Muốn khẳng định luôn đúng, cần lập luận dựa vào tính chất hình học.

Ví dụ có lời giải
Dựng đường trung trực của AB dài 8 cm bằng thước và êke.
1. Đánh dấu M sao cho AM = MB = 4 cm.
2. Qua M dựng đường vuông góc AB. Chọn P trên đường đó và đo PA, PB để kiểm tra.', revision = revision + 1 WHERE id = 'chuong-trinh-25' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-25-1', 'Hoạt động thực hành, trải nghiệm', 'Đường trung trực đi qua điểm nào trên AB?', '["B","Trung điểm","A"]', '1', 'Trung điểm cách đều A và B.', '1', 'Trung điểm', '', 'chuong-trinh-25', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-25-2', 'Hoạt động thực hành, trải nghiệm', 'Khi giữ P trên trung trực, PA và PB có quan hệ gì?', '["Bằng nhau","PA luôn lớn hơn","PB luôn lớn hơn"]', '0', 'P trên đường trung trực nên cách đều A và B.', '1', 'Bằng nhau', '', 'chuong-trinh-25', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-25-van-dung', 'Hoạt động thực hành, trải nghiệm', 'Vẽ AB dài 10 cm, gọi M là trung điểm. Đo AM và nhập số xentimét.', '[]', '0', 'AM = 10 : 2 = 5 cm.', '2', '5', 'Hai đoạn AM và MB bằng nhau.', 'chuong-trinh-25', '1', '["5"]');

-- 26 · Thực hành đọc dữ liệu dân số
UPDATE lessons SET title = 'Thực hành đọc dữ liệu dân số', content = 'Mục tiêu
Tính cơ cấu, kiểm tra tổng và đọc biến động qua các mốc.

Lời giảng
Khi đọc số liệu dân số, em luôn ghi năm và phạm vi. Một nhóm chiếm bao nhiêu phần trăm là câu hỏi về cơ cấu, còn tăng bao nhiêu người là câu hỏi về thay đổi.

Lý thuyết
- Dùng số liệu giả định hoặc nguồn thống kê ghi rõ năm, đơn vị và phạm vi. Với số liệu thật, không trộn các năm hoặc đơn vị trong cùng một phép tính.
- Biểu diễn cơ cấu bằng quạt tròn. Biểu diễn thay đổi qua các mốc bằng đoạn thẳng. Khi viết nhận xét, nêu cả mốc và đơn vị.

Ví dụ có lời giải
Một xã giả định có 3 200 dân, gồm 800 trẻ dưới 15 tuổi. Tính tỉ lệ nhóm này.
1. Chia số người trong nhóm cho tổng dân số: 800/3200 = 1/4.
2. Đổi ra 25%, ứng với góc quạt 90°.', revision = revision + 1 WHERE id = 'chuong-trinh-26' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-26-1', 'Hoạt động thực hành, trải nghiệm', 'Muốn so cơ cấu các nhóm tuổi trong một năm, có thể chọn biểu đồ nào?', '["Quạt tròn","Đoạn thẳng theo năm","Không cần xác định tổng"]', '0', 'Mỗi nhóm tuổi là một phần của tổng dân số cùng năm.', '1', 'Quạt tròn', '', 'chuong-trinh-26', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-26-2', 'Hoạt động thực hành, trải nghiệm', 'Dân số từ 3 200 lên 3 360. Tăng bao nhiêu người?', '["320","5","160"]', '2', 'Hiệu số bằng 160 người.', '1', '160', '', 'chuong-trinh-26', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-26-van-dung', 'Hoạt động thực hành, trải nghiệm', 'Với bộ số liệu giả định gồm 2 400 người thành thị trong tổng 6 000 người, tính tỉ lệ thành thị theo phần trăm.', '[]', '0', '2400/6000 = 0,4 = 40%.', '2', '40', 'Chia 2 400 cho 6 000.', 'chuong-trinh-26', '1', '["40","40%"]');

-- 27 · Tỉ lệ thức
UPDATE lessons SET title = 'Tỉ lệ thức', content = 'Mục tiêu
Lập tỉ lệ thức và tìm số hạng chưa biết bằng tích chéo.

Lời giảng
Hai tỉ số bằng nhau tạo thành một tỉ lệ thức. Để kiểm tra hoặc tìm ẩn, em so sánh hai tích chéo. Khi có đơn vị, hãy lập các tỉ số cùng một cách.

Lý thuyết
- Tỉ lệ thức là đẳng thức giữa hai tỉ số. Khi b và d đều khác 0, a/b = c/d tương đương a × d = b × c.
- Giữ đúng thứ tự hai tỉ số khi mô hình hóa. Với số chưa biết nằm ở mẫu, cần kiểm tra điều kiện khác 0 sau khi tìm.

Ví dụ có lời giải
Tìm x biết x/18 = 5/12.
1. Nhân chéo: 12x = 18 × 5.
2. Chia cho 12 được x = 90/12 = 7,5.', revision = revision + 1 WHERE id = 'chuong-trinh-27' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-27-1', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Cặp tỉ số nào lập thành tỉ lệ thức?', '["4/9 và 9/4","4/9 và 12/27","4/9 và 12/18"]', '1', '4 × 27 = 9 × 12 = 108.', '1', '4/9 và 12/27', '', 'chuong-trinh-27', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-27-2', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Nếu 6/x = 9/15 thì x bằng bao nhiêu?', '["10","9","22,5"]', '0', '6 × 15 = 9x, nên x = 10.', '1', '10', '', 'chuong-trinh-27', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-27-van-dung', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Một bản vẽ ghi 3 cm ứng với 12 m. Cùng tỉ lệ, 7 cm ứng với bao nhiêu mét?', '[]', '0', '3x = 84 nên x = 28 m.', '2', '28', 'Lập 3/12 = 7/x.', 'chuong-trinh-27', '1', '["28"]');

-- 28 · Tính chất của dãy tỉ số bằng nhau
UPDATE lessons SET title = 'Tính chất của dãy tỉ số bằng nhau', content = 'Mục tiêu
Chia một tổng theo tỉ lệ và giải bài toán có tổng hoặc hiệu.

Lời giảng
Khi chia theo tỉ lệ, hãy hình dung các phần bằng nhau. Tính kích thước của một phần trước, sau đó nhân với số phần mỗi nhóm được nhận. Đừng quên cộng lại để kiểm tra tổng.

Lý thuyết
- Nếu a/b = c/d = k thì a = bk và c = dk. Do đó k = (a + c)/(b + d) khi mẫu khác 0, hoặc k = (a − c)/(b − d) khi mẫu tương ứng khác 0.
- Với nhiều đại lượng, đặt mỗi đại lượng bằng số phần tương ứng nhân với cùng một giá trị k. Có thể tìm k từ tổng hoặc hiệu đã cho.

Ví dụ có lời giải
Chia 96 cây cho ba nhóm theo tỉ lệ 3 : 5 : 8.
1. Tổng số phần là 16. Mỗi phần bằng 96 : 16 = 6 cây.
2. Ba nhóm lần lượt nhận 18, 30 và 48 cây.', revision = revision + 1 WHERE id = 'chuong-trinh-28' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-28-1', 'Tỉ lệ thức và đại lượng tỉ lệ', 'x : y = 2 : 7 và x + y = 45. Tính x.', '["10","14","35"]', '0', 'Một phần là 45/9 = 5, x chiếm 2 phần.', '1', '10', '', 'chuong-trinh-28', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-28-2', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Nếu x/3 = y/5 = k thì y − x bằng gì?', '["8k","−2k","2k"]', '2', 'y = 5k và x = 3k.', '1', '2k', '', 'chuong-trinh-28', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-28-van-dung', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Hai lớp góp 84 quyển vở theo tỉ lệ 4 : 3. Lớp góp nhiều hơn có bao nhiêu quyển?', '[]', '0', 'Một phần bằng 84 : 7 = 12. Lớp góp nhiều hơn góp 48 quyển.', '2', '48', 'Có 7 phần. Lớp góp nhiều hơn chiếm 4 phần.', 'chuong-trinh-28', '1', '["48"]');

-- 29 · Đại lượng tỉ lệ thuận
UPDATE lessons SET title = 'Đại lượng tỉ lệ thuận', content = 'Mục tiêu
Nhận ra hệ số tỉ lệ và dự đoán các giá trị cùng thay đổi.

Lời giảng
Với tỉ lệ thuận, lấy giá trị thứ hai chia cho giá trị thứ nhất luôn được cùng một hệ số. Trong các bài đơn giá, em tìm giá của một đơn vị rồi nhân với số đơn vị cần mua.

Lý thuyết
- Nếu y = kx với k khác 0 thì y tỉ lệ thuận với x theo hệ số k. Với x khác 0, thương y/x luôn bằng k.
- Trong ngữ cảnh dương, khi x gấp m lần thì y cũng gấp m lần. Dùng đúng đơn vị khi xác định k. Một mô hình đơn giá cố định chưa tính thêm phí cố định.

Ví dụ có lời giải
4 mét dây giá 52 nghìn đồng với đơn giá cố định. Tính giá 9 mét.
1. Một mét giá 52 : 4 = 13 nghìn đồng.
2. 9 mét giá 9 × 13 = 117 nghìn đồng.', revision = revision + 1 WHERE id = 'chuong-trinh-29' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-29-1', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Nếu y = −3x thì hệ số của y theo x bằng bao nhiêu?', '["3","−1/3","−3"]', '2', 'Hệ số là thừa số nhân với x.', '1', '−3', '', 'chuong-trinh-29', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-29-2', 'Tỉ lệ thức và đại lượng tỉ lệ', 'x lần lượt là 2, 4, 6; y lần lượt là 7, 14, 21. Hệ số y/x là gì?', '["2","3,5","7"]', '1', 'Mọi cặp đều có thương 7/2.', '1', '3,5', '', 'chuong-trinh-29', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-29-van-dung', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Một máy in 45 trang trong 3 phút với tốc độ đều. Trong 7 phút in bao nhiêu trang?', '[]', '0', '45 : 3 = 15 trang mỗi phút. Trong 7 phút in 105 trang.', '2', '105', 'Tính số trang mỗi phút trước.', 'chuong-trinh-29', '1', '["105"]');

-- 30 · Đại lượng tỉ lệ nghịch
UPDATE lessons SET title = 'Đại lượng tỉ lệ nghịch', content = 'Mục tiêu
Nhận ra tích không đổi và vận dụng vào công việc hoặc chuyển động.

Lời giảng
Tỉ lệ nghịch giữ tích không đổi. Nếu quãng đường giữ nguyên, đi nhanh hơn thì mất ít thời gian hơn. Hãy tính tích trước và kiểm tra điều nào được giữ cố định.

Lý thuyết
- Hai đại lượng x, y tỉ lệ nghịch nếu xy = a không đổi và a khác 0, hay y = a/x. Với các số dương, x gấp m lần thì y giảm còn một phần m.
- Khi khối lượng công việc giữ nguyên và năng suất mỗi người như nhau, số người và thời gian có thể tỉ lệ nghịch. Khi quãng đường cố định, tốc độ và thời gian tỉ lệ nghịch.

Ví dụ có lời giải
6 máy giống nhau xử lí xong một lô hàng trong 8 giờ. Nếu dùng 12 máy, cần bao nhiêu giờ?
1. Tổng công việc tương ứng 6 × 8 = 48 máy-giờ.
2. Với 12 máy, thời gian là 48 : 12 = 4 giờ.', revision = revision + 1 WHERE id = 'chuong-trinh-30' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-30-1', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Nếu xy = 30 và x = 12, y bằng bao nhiêu?', '["360","2,5","18"]', '1', 'Lấy 30 chia 12.', '1', '2,5', '', 'chuong-trinh-30', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-30-2', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Cặp bảng nào có tích không đổi?', '["x: 2, 3; y: 9, 6","x: 2, 3; y: 4, 6","x: 2, 3; y: 6, 6"]', '0', 'Ở cặp đúng, hai tích đều bằng 18.', '1', 'x: 2, 3; y: 9, 6', '', 'chuong-trinh-30', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-30-van-dung', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Đi quãng đường cố định mất 3 giờ ở tốc độ 40 km/h. Nếu đi đều 60 km/h thì mất mấy giờ?', '[]', '0', 'Quãng đường 120 km nên cần 120 : 60 = 2 giờ.', '2', '2', 'Quãng đường là tích của tốc độ với thời gian.', 'chuong-trinh-30', '1', '["2"]');

-- 31 · Ôn tập tỉ lệ thức và đại lượng tỉ lệ
UPDATE lessons SET title = 'Ôn tập tỉ lệ thức và đại lượng tỉ lệ', content = 'Mục tiêu
Phân biệt thương cố định, tích cố định và phép chia theo phần.

Lời giảng
Xác định đại lượng giữ cố định rồi mới chọn phép tính. Đơn giá cố định dẫn đến tỉ lệ thuận. Tổng công việc cố định với năng suất như nhau dẫn đến tỉ lệ nghịch.

Lý thuyết
- Tỉ lệ thuận giữ thương y/x không đổi ở các giá trị x khác 0. Tỉ lệ nghịch giữ tích xy không đổi.
- Khi chia theo tỉ lệ, lấy tổng chia tổng số phần rồi phân cho từng nhóm. Dùng tích chéo để kiểm tra tỉ lệ thức.

Ví dụ có lời giải
3 máy đóng xong 1 lô trong 16 giờ. Nếu có 8 máy giống nhau thì cần bao lâu?
1. Giữ khối lượng lô cố định, tích số máy với số giờ bằng 48.
2. Thời gian là 48 : 8 = 6 giờ.', revision = revision + 1 WHERE id = 'chuong-trinh-31' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-31-1', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Nếu y/x = 4 ở mọi cặp, quan hệ là gì?', '["Không thể biết","Tỉ lệ thuận","Tỉ lệ nghịch"]', '1', 'Thương không đổi là dấu hiệu tỉ lệ thuận.', '1', 'Tỉ lệ thuận', '', 'chuong-trinh-31', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-31-2', 'Tỉ lệ thức và đại lượng tỉ lệ', 'Chia 60 theo tỉ lệ 2 : 3, phần nhỏ bằng gì?', '["24","36","12"]', '0', 'Một phần bằng 12; phần nhỏ có hai phần.', '1', '24', '', 'chuong-trinh-31', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-31-van-dung', 'Tỉ lệ thức và đại lượng tỉ lệ', '5 kg gạo giá 95 nghìn đồng với giá mỗi kilôgam cố định. 8 kg giá bao nhiêu nghìn đồng?', '[]', '0', '95 : 5 = 19. Vậy 8 kg giá 152 nghìn đồng.', '2', '152', 'Tìm giá 1 kg trước.', 'chuong-trinh-31', '1', '["152"]');

-- 32 · Biểu thức đại số
UPDATE lessons SET title = 'Biểu thức đại số', content = 'Mục tiêu
Lập biểu thức từ tình huống và tính giá trị khi thay biến.

Lời giảng
Biến đại diện cho số có thể thay đổi. Hãy lập biểu thức từ điều cố định và điều thay đổi. Khi thay số âm vào biến, dùng ngoặc để tránh mất dấu.

Lý thuyết
- Biểu thức đại số có thể chứa số, chữ và phép toán. Chữ dùng làm biến để biểu diễn một đại lượng có thể thay đổi.
- Để tính giá trị, thay mỗi biến bằng số được cho, đặt số âm trong ngoặc khi cần rồi tính đúng thứ tự. Giữ đơn vị theo ngữ cảnh.

Ví dụ có lời giải
Một chuyến xe có phí ban đầu 15 nghìn đồng và 8 nghìn mỗi kilômét. Lập biểu thức cho x kilômét và tính khi x = 6.
1. Phần tính theo quãng đường là 8x nghìn. Tổng chi phí là 15 + 8x nghìn.
2. Thay x = 6 được 15 + 48 = 63 nghìn đồng.', revision = revision + 1 WHERE id = 'chuong-trinh-32' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-32-1', 'Biểu thức đại số và đa thức một biến', 'Giá trị của 2a − 3 tại a = −4 là bao nhiêu?', '["−11","−5","5"]', '0', '2 × (−4) − 3 = −11.', '1', '−11', '', 'chuong-trinh-32', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-32-2', 'Biểu thức đại số và đa thức một biến', 'Biểu thức chu vi hình chữ nhật dài a, rộng b là gì?', '["ab","a + 2b","2(a + b)"]', '2', 'Có hai cạnh dài a và hai cạnh rộng b.', '1', '2(a + b)', '', 'chuong-trinh-32', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-32-van-dung', 'Biểu thức đại số và đa thức một biến', 'Một dịch vụ thu 20 nghìn cố định và 6 nghìn mỗi món. Có 8 món thì tổng bao nhiêu nghìn đồng?', '[]', '0', '20 + 6 × 8 = 68 nghìn đồng.', '2', '68', 'Thay n = 8 vào 20 + 6n.', 'chuong-trinh-32', '1', '["68"]');

-- 33 · Đa thức một biến
UPDATE lessons SET title = 'Đa thức một biến', content = 'Mục tiêu
Thu gọn, xác định bậc, hệ số và nhận biết nghiệm.

Lời giảng
Các hạng tử chỉ gộp được khi có cùng số mũ. Thu gọn xong em mới đọc bậc và hệ số. Muốn thử một nghiệm, hãy thay số vào và xem giá trị có bằng không không.

Lý thuyết
- Đa thức một biến là tổng các hạng tử dạng a·xⁿ với n nguyên không âm. Thu gọn bằng cách cộng hệ số của các hạng tử cùng số mũ.
- Bậc của đa thức khác 0 là số mũ lớn nhất có hệ số khác 0 sau khi thu gọn. Đa thức 0 không có bậc. Số r là nghiệm của P nếu P(r) = 0.

Ví dụ có lời giải
Thu gọn P(x) = 4x³ − 2x + 7 − 4x³ + 5x. Tìm bậc và nghiệm.
1. Hai hạng tử bậc ba triệt tiêu. P(x) = 3x + 7 nên bậc bằng 1.
2. P(x) = 0 khi x = −7/3.', revision = revision + 1 WHERE id = 'chuong-trinh-33' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-33-1', 'Biểu thức đại số và đa thức một biến', 'Hệ số cao nhất của −2x⁴ + x − 8 là gì?', '["4","−8","−2"]', '2', 'Hạng tử có số mũ lớn nhất là −2x⁴.', '1', '−2', '', 'chuong-trinh-33', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-33-2', 'Biểu thức đại số và đa thức một biến', 'Số 3 có là nghiệm của x² − 9 không?', '["Không, giá trị bằng −6","Có","Không, giá trị bằng 9"]', '1', 'Thay x = 3 được 9 − 9 = 0.', '1', 'Có', '', 'chuong-trinh-33', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-33-van-dung', 'Biểu thức đại số và đa thức một biến', 'Rút gọn Q(x) = 5x² − x + 2 − 3x². Tính Q(2).', '[]', '0', 'Q(x) = 2x² − x + 2, nên Q(2) = 8 − 2 + 2 = 8.', '2', '8', 'Gộp hai hạng tử bậc hai trước.', 'chuong-trinh-33', '1', '["8"]');

-- 34 · Cộng và trừ đa thức một biến
UPDATE lessons SET title = 'Cộng và trừ đa thức một biến', content = 'Mục tiêu
Gộp đúng hạng tử và xử lí dấu khi trừ.

Lời giảng
Khi cộng, ghép các hạng tử cùng bậc. Khi trừ, em phải đổi dấu toàn bộ đa thức bị trừ, kể cả hạng tử tự do. Sau đó mới thu gọn.

Lý thuyết
- Cộng đa thức bằng cách cộng các hệ số cùng bậc. Có thể sắp giảm dần theo số mũ và đặt các hạng tử cùng bậc thẳng cột.
- Muốn trừ B khỏi A, cộng A với đa thức nhận được khi đổi dấu mọi hạng tử của B. Hạng tử thiếu có hệ số 0.

Ví dụ có lời giải
Tính (4x² + x − 5) − (x² − 3x + 2).
1. Bỏ ngoặc thứ hai sau khi đổi dấu: 4x² + x − 5 − x² + 3x − 2.
2. Thu gọn được 3x² + 4x − 7.', revision = revision + 1 WHERE id = 'chuong-trinh-34' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-34-1', 'Biểu thức đại số và đa thức một biến', 'Hệ số của x trong (2x + 1) − (5x − 3) bằng bao nhiêu?', '["3","−3","7"]', '1', 'Hệ số bằng 2 − 5.', '1', '−3', '', 'chuong-trinh-34', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-34-2', 'Biểu thức đại số và đa thức một biến', '(x² + 3) + (−x² + 2x − 1) có bậc bao nhiêu?', '["1","2","0"]', '0', 'Hai hạng tử x² triệt tiêu, còn 2x + 2.', '1', '1', '', 'chuong-trinh-34', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-34-van-dung', 'Biểu thức đại số và đa thức một biến', 'Cho A = 6x² + 2x − 4 và B = 2x² + x + 3. Hệ số tự do của A − B bằng bao nhiêu?', '[]', '0', 'Hệ số tự do của hiệu là −4 − 3 = −7.', '2', '-7', 'Hệ số tự do là hạng tử không chứa x.', 'chuong-trinh-34', '1', '["-7"]');

-- 35 · Nhân đa thức một biến
UPDATE lessons SET title = 'Nhân đa thức một biến', content = 'Mục tiêu
Dùng tính phân phối để nhân từng hạng tử rồi thu gọn.

Lời giảng
Khi nhân đa thức, mỗi hạng tử của biểu thức thứ nhất phải gặp tất cả hạng tử của biểu thức thứ hai. Hãy đếm các tích trước khi thu gọn để tránh bỏ sót.

Lý thuyết
- Nhân hai đơn thức bằng cách nhân hệ số và cộng số mũ của cùng một biến. Nhân đơn thức với đa thức bằng cách nhân đơn thức với từng hạng tử.
- Nhân hai đa thức bằng cách nhân từng hạng tử của đa thức thứ nhất với mọi hạng tử của đa thức thứ hai, rồi cộng các tích.

Ví dụ có lời giải
Khai triển (x + 4)(2x − 3).
1. Tạo bốn tích: 2x², −3x, 8x và −12.
2. Gộp hai hạng tử bậc một được 2x² + 5x − 12.', revision = revision + 1 WHERE id = 'chuong-trinh-35' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-35-1', 'Biểu thức đại số và đa thức một biến', '3x² × (−2x³) bằng gì?', '["−6x⁵","−6x⁶","6x⁵"]', '0', 'Nhân 3 với −2, cộng 2 với 3.', '1', '−6x⁵', '', 'chuong-trinh-35', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-35-2', 'Biểu thức đại số và đa thức một biến', 'Hệ số tự do của (x − 4)(x + 6) là gì?', '["24","2","−24"]', '2', 'Nhân hai hệ số tự do: −4 × 6.', '1', '−24', '', 'chuong-trinh-35', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-35-van-dung', 'Biểu thức đại số và đa thức một biến', 'Một tấm bảng dài x + 4 dm, rộng x + 1 dm. Tính diện tích khi x = 3, theo dm².', '[]', '0', 'Khi x = 3, hai kích thước là 7 dm và 4 dm, diện tích 28 dm².', '2', '28', 'Thay x trước hoặc khai triển rồi thay.', 'chuong-trinh-35', '1', '["28"]');

-- 36 · Chia đa thức một biến
UPDATE lessons SET title = 'Chia đa thức một biến', content = 'Mục tiêu
Tìm thương, dư và kiểm tra bằng phép nhân ngược.

Lời giảng
Mỗi bước chia bắt đầu từ hạng tử có bậc cao nhất. Viết một hạng tử của thương, nhân ngược và trừ. Cuối cùng, kiểm tra bằng cách nhân số chia với thương rồi cộng dư.

Lý thuyết
- Khi chia đa thức A cho đa thức B khác 0, viết A = BQ + R với R = 0 hoặc bậc của R nhỏ hơn bậc của B. Nếu R = 0 thì phép chia hết.
- Sắp theo bậc giảm dần, lấy hạng tử cao nhất của phần đang chia chia cho hạng tử cao nhất của B, nhân ngược rồi trừ. Lặp đến khi phần còn lại có bậc nhỏ hơn.

Ví dụ có lời giải
Chia 2x² + 7x + 4 cho x + 2.
1. Bước đầu được 2x, trừ 2x(x + 2) còn 3x + 4.
2. Bước sau được 3, trừ 3(x + 2) còn −2. Thương 2x + 3, dư −2.', revision = revision + 1 WHERE id = 'chuong-trinh-36' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-36-1', 'Biểu thức đại số và đa thức một biến', 'Chia x² + 3x + 2 cho x + 1 được thương nào?', '["x + 1","x − 2","x + 2"]', '2', '(x + 1)(x + 2) = x² + 3x + 2.', '1', 'x + 2', '', 'chuong-trinh-36', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-36-2', 'Biểu thức đại số và đa thức một biến', 'Phép chia đa thức nào là phép chia hết?', '["Phép chia có dư bằng số chia","Phép chia có số dư 0","Phép chia có thương 0"]', '1', 'Số dư 0 nghĩa là đa thức bị chia bằng tích số chia và thương.', '1', 'Phép chia có số dư 0', '', 'chuong-trinh-36', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-36-van-dung', 'Biểu thức đại số và đa thức một biến', 'Chia x² + 2x + 5 cho x + 2. Số dư bằng bao nhiêu?', '[]', '0', 'x(x + 2) = x² + 2x, nên số dư là 5.', '2', '5', 'Lấy x² chia x được x rồi nhân ngược.', 'chuong-trinh-36', '1', '["5"]');

-- 37 · Ôn tập biểu thức và đa thức một biến
UPDATE lessons SET title = 'Ôn tập biểu thức và đa thức một biến', content = 'Mục tiêu
Thu gọn, tính giá trị, khai triển và kiểm tra phép chia.

Lời giảng
Thu gọn rồi mới đọc hệ số và bậc. Với một kết quả khai triển, em có thể thay một giá trị đơn giản vào biểu thức ban đầu và biểu thức mới để phát hiện sai sót.

Lý thuyết
- Gộp hạng tử cùng bậc và lưu ý dấu khi bỏ ngoặc. Khi nhân, phân phối đến mọi hạng tử. Khi chia, kiểm tra bằng tích của số chia với thương cộng số dư.
- Giá trị tại một số được tính bằng cách thay biến. Giá trị bằng 0 cho biết số đó là nghiệm.

Ví dụ có lời giải
Khai triển (x + 2)(x − 5), rồi tìm giá trị tại x = −1.
1. Bốn tích là x², −5x, 2x, −10, cho x² − 3x − 10.
2. Thay x = −1 được 1 + 3 − 10 = −6.', revision = revision + 1 WHERE id = 'chuong-trinh-37' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-37-1', 'Biểu thức đại số và đa thức một biến', 'Đa thức (x + 1) − (x − 2) có giá trị nào?', '["3","−1","2x − 1"]', '0', 'Đổi dấu cả x và −2 trong ngoặc thứ hai.', '1', '3', '', 'chuong-trinh-37', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-37-2', 'Biểu thức đại số và đa thức một biến', 'x = 4 có là nghiệm của x² − 16 không?', '["Không","Chỉ khi x cũng bằng −4","Có"]', '2', '4² − 16 bằng 0.', '1', 'Có', '', 'chuong-trinh-37', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-37-van-dung', 'Biểu thức đại số và đa thức một biến', 'P(x) = (x − 3)(x + 5). Hệ số tự do của P là gì?', '[]', '0', 'P(0) = −3 × 5 = −15.', '2', '-15', 'Tính P(0) hoặc nhân hai hạng tử tự do.', 'chuong-trinh-37', '1', '["-15"]');

-- 38 · Làm quen với biến cố
UPDATE lessons SET title = 'Làm quen với biến cố', content = 'Mục tiêu
Liệt kê kết quả và phân loại biến cố chắc chắn, không thể, ngẫu nhiên.

Lời giảng
Hãy liệt kê các kết quả trước khi gọi tên biến cố. Nếu biến cố đúng với mọi kết quả thì chắc chắn. Nếu đúng với một số kết quả và sai với số còn lại thì đó là biến cố ngẫu nhiên.

Lý thuyết
- Một phép thử có các kết quả có thể xảy ra. Biến cố là một sự việc được xét theo kết quả của phép thử.
- Biến cố chắc chắn xảy ra ở mọi kết quả, biến cố không thể không xảy ra ở bất kì kết quả nào. Biến cố ngẫu nhiên có thể xảy ra hoặc không.

Ví dụ có lời giải
Lấy một thẻ đánh số từ 1 đến 7. Phân loại biến cố ''số trên thẻ là số lẻ''.
1. Các kết quả thuận lợi là 1, 3, 5, 7. Các số 2, 4, 6 không thuận lợi.
2. Biến cố có thể xảy ra hoặc không, nên là biến cố ngẫu nhiên.', revision = revision + 1 WHERE id = 'chuong-trinh-38' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-38-1', 'Biến cố và xác suất', 'Khi gieo xúc xắc 6 mặt đánh số 1–6, biến cố ra mặt 8 là gì?', '["Ngẫu nhiên","Không thể","Chắc chắn"]', '1', 'Không mặt nào mang số 8.', '1', 'Không thể', '', 'chuong-trinh-38', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-38-2', 'Biến cố và xác suất', 'Rút một thẻ từ hộp chỉ có thẻ xanh. Biến cố rút thẻ xanh là gì?', '["Chắc chắn","Không thể","Ngẫu nhiên"]', '0', 'Mọi thẻ trong hộp đều màu xanh.', '1', 'Chắc chắn', '', 'chuong-trinh-38', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-38-van-dung', 'Biến cố và xác suất', 'Gieo một xúc xắc 6 mặt. Biến cố ra số lớn hơn 2 có bao nhiêu kết quả thuận lợi?', '[]', '0', 'Các kết quả là 3, 4, 5, 6. Có 4 kết quả thuận lợi.', '2', '4', 'Liệt kê các số từ 1 đến 6 lớn hơn 2.', 'chuong-trinh-38', '1', '["4"]');

-- 39 · Làm quen với xác suất của biến cố
UPDATE lessons SET title = 'Làm quen với xác suất của biến cố', content = 'Mục tiêu
Tính khả năng xảy ra khi các kết quả đồng khả năng.

Lời giảng
Chỉ chia số kết quả thuận lợi cho tổng số kết quả khi mỗi kết quả có cơ hội như nhau. Sau khi tính, hãy kiểm tra xác suất nằm từ không đến một.

Lý thuyết
- Xác suất là số từ 0 đến 1. Biến cố không thể có xác suất 0, biến cố chắc chắn có xác suất 1.
- Khi các kết quả đơn lẻ đồng khả năng, xác suất bằng số kết quả thuận lợi chia tổng số kết quả. Cần nêu rõ giả thiết chọn ngẫu nhiên đều trước khi đếm.

Ví dụ có lời giải
Rút đều một viên từ túi gồm 4 viên đỏ và 6 viên vàng cùng kích thước. Tính xác suất rút viên đỏ.
1. Có 10 viên đồng khả năng; 4 viên đỏ thuận lợi.
2. Xác suất là 4/10 = 2/5.', revision = revision + 1 WHERE id = 'chuong-trinh-39' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-39-1', 'Biến cố và xác suất', 'Gieo xúc xắc cân đối. Xác suất ra số chia hết cho 3 là gì?', '["1/3","1/6","1/2"]', '0', 'Có hai mặt thuận lợi, 3 và 6.', '1', '1/3', '', 'chuong-trinh-39', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-39-2', 'Biến cố và xác suất', 'Biến cố chắc chắn có xác suất bao nhiêu?', '["0","1/2","1"]', '2', 'Mọi kết quả đều thuận lợi.', '1', '1', '', 'chuong-trinh-39', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-39-van-dung', 'Biến cố và xác suất', 'Rút đều một thẻ trong 12 thẻ ghi các số từ 1 đến 12. Tính xác suất rút được bội của 4.', '[]', '0', 'Xác suất là 3/12 = 1/4.', '2', '1/4', 'Đếm 4, 8, 12 rồi chia cho tổng số thẻ.', 'chuong-trinh-39', '1', '["1/4","0,25","0.25","25%"]');

-- 40 · Ôn tập biến cố và xác suất
UPDATE lessons SET title = 'Ôn tập biến cố và xác suất', content = 'Mục tiêu
Phân loại biến cố và tính xác suất trong mô hình đồng khả năng.

Lời giảng
Một danh sách kết quả rõ ràng giúp ta không bỏ sót. Em kiểm tra điều kiện đồng khả năng trước khi dùng phép chia để tính xác suất.

Lý thuyết
- Liệt kê nhóm kết quả rồi đánh dấu kết quả thuận lợi. Nếu chọn ngẫu nhiên đều, chia số kết quả thuận lợi cho tổng số kết quả.
- Xác suất bằng 0 hoặc 1 tương ứng với biến cố không thể hoặc chắc chắn trong các mô hình hữu hạn đang học.

Ví dụ có lời giải
Chọn đều thẻ từ 1 đến 10. Xác suất lấy thẻ lớn hơn 7 là bao nhiêu?
1. Các thẻ thuận lợi là 8, 9, 10.
2. Có 3 trong 10 thẻ nên xác suất là 3/10.', revision = revision + 1 WHERE id = 'chuong-trinh-40' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-40-1', 'Biến cố và xác suất', 'Rút một quả bóng từ túi toàn bóng vàng. Biến cố bóng không vàng là gì?', '["Chắc chắn","Ngẫu nhiên","Không thể"]', '2', 'Không có quả bóng nào thỏa.', '1', 'Không thể', '', 'chuong-trinh-40', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-40-2', 'Biến cố và xác suất', 'Chọn đều một số từ 1 đến 8. Xác suất chọn số chẵn?', '["1/4","1/2","1/8"]', '1', 'Có 4 số chẵn trong 8 số.', '1', '1/2', '', 'chuong-trinh-40', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-40-van-dung', 'Biến cố và xác suất', 'Hộp có 5 viên trắng và 15 viên xanh cùng cỡ. Rút đều một viên. Tính xác suất được viên trắng.', '[]', '0', 'P = 5/20 = 1/4.', '2', '1/4', 'Tổng số viên bằng 20.', 'chuong-trinh-40', '1', '["1/4","0,25","0.25","25%"]');

-- 41 · Quan hệ giữa góc và cạnh đối diện trong tam giác
UPDATE lessons SET title = 'Quan hệ giữa góc và cạnh đối diện trong tam giác', content = 'Mục tiêu
So sánh cạnh bằng góc đối diện và ngược lại.

Lời giảng
Cạnh đối diện một góc là cạnh không đi qua đỉnh góc đó. Khi đã ghép đúng, em có thể suy ra cạnh dài hơn từ góc lớn hơn và ngược lại.

Lý thuyết
- Trong một tam giác, góc lớn hơn đối diện với cạnh dài hơn. Ngược lại, cạnh dài hơn đối diện với góc lớn hơn. Hai cạnh bằng nhau đối diện với hai góc bằng nhau.
- Khi ghép một góc với cạnh đối diện, chọn cạnh không chứa đỉnh góc ấy.

Ví dụ có lời giải
Tam giác ABC có ∠A = 47°, ∠B = 83°. Sắp xếp các cạnh tăng dần.
1. ∠C = 180° − 47° − 83° = 50°, nên A < C < B về số đo.
2. Các cạnh đối diện tương ứng là BC, AB, AC. Suy ra BC < AB < AC.', revision = revision + 1 WHERE id = 'chuong-trinh-41' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-41-1', 'Quan hệ giữa các yếu tố trong tam giác', 'Cạnh đối diện với góc M trong △MNP là gì?', '["MN","MP","NP"]', '2', 'NP không đi qua đỉnh M.', '1', 'NP', '', 'chuong-trinh-41', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-41-2', 'Quan hệ giữa các yếu tố trong tam giác', 'Nếu BC là cạnh dài nhất của △ABC thì góc nào lớn nhất?', '["∠C","∠A","∠B"]', '1', 'Góc A đối diện cạnh BC.', '1', '∠A', '', 'chuong-trinh-41', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-41-van-dung', 'Quan hệ giữa các yếu tố trong tam giác', 'Một tam giác có các góc 35°, 60°, 85°. Góc đối diện cạnh ngắn nhất có số đo bao nhiêu độ?', '[]', '0', 'Góc cần tìm là 35°.', '2', '35', 'Cạnh ngắn nhất đối diện góc nhỏ nhất.', 'chuong-trinh-41', '1', '["35","35°"]');

-- 42 · Quan hệ giữa đường vuông góc và đường xiên
UPDATE lessons SET title = 'Quan hệ giữa đường vuông góc và đường xiên', content = 'Mục tiêu
Nhận biết khoảng cách từ điểm đến đường và so sánh hình chiếu.

Lời giảng
Muốn tìm đường ngắn nhất từ một điểm đến một đường thẳng, hãy hạ đường vuông góc. Khi so sánh hai đường xiên cùng xuất phát từ một điểm, em có thể so sánh độ dài hình chiếu.

Lý thuyết
- Từ A ngoài đường d, hạ AH vuông góc với d. AH là đoạn ngắn nhất nối A với điểm trên d; độ dài AH là khoảng cách từ A đến d.
- Với M trên d và M khác H, AM là đường xiên và HM là hình chiếu của nó trên d. Hai đường xiên xuất phát từ A có hình chiếu dài hơn thì dài hơn; hai hình chiếu bằng nhau ứng với hai đường xiên bằng nhau.

Ví dụ có lời giải
AH vuông góc d. M, N nằm trên d với HM = 3 cm, HN = 7 cm. So sánh AH, AM, AN.
[Hình: 32] AH vuông góc với d. HM và HN là hình chiếu của AM và AN.
1. AH ngắn hơn mọi đường xiên từ A.
2. HM < HN nên AM < AN. Vậy AH < AM < AN.', revision = revision + 1 WHERE id = 'chuong-trinh-42' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-42-1', 'Quan hệ giữa các yếu tố trong tam giác', 'Hình chiếu của AM trên d là đoạn nào?', '["AM","HM","AH"]', '1', 'A chiếu xuống H, còn M đã nằm trên d.', '1', 'HM', '', 'chuong-trinh-42', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-42-2', 'Quan hệ giữa các yếu tố trong tam giác', 'Nếu HM = HN thì AM và AN thế nào?', '["Bằng nhau","AM luôn lớn hơn","AN luôn lớn hơn"]', '0', 'Hai hình chiếu bằng nhau cho hai đường xiên bằng nhau.', '1', 'Bằng nhau', '', 'chuong-trinh-42', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-42-van-dung', 'Quan hệ giữa các yếu tố trong tam giác', 'Từ nhà P đến mép đường thẳng, đoạn vuông góc PH dài 24 m. Lối đi ngắn nhất đến mép đường dài bao nhiêu mét?', '[]', '0', 'Lối ngắn nhất là PH, dài 24 m.', '2', '24', 'Độ dài ngắn nhất bằng khoảng cách vuông góc.', 'chuong-trinh-42', '1', '["24"]');

-- 43 · Quan hệ giữa ba cạnh của một tam giác
UPDATE lessons SET title = 'Quan hệ giữa ba cạnh của một tam giác', content = 'Mục tiêu
Kiểm tra điều kiện lập tam giác và tìm khoảng độ dài cạnh.

Lời giảng
Để ghép thành tam giác, thanh dài nhất phải ngắn hơn tổng hai thanh còn lại. Nếu vừa bằng tổng, ba thanh nằm thẳng hàng. Dấu bất đẳng thức vì thế là dấu nhỏ hơn nghiêm ngặt.

Lý thuyết
- Trong tam giác, mỗi cạnh nhỏ hơn tổng và lớn hơn hiệu tuyệt đối của hai cạnh kia. Nếu hai đoạn có độ dài a, b, cạnh thứ ba c thỏa |a − b| < c < a + b.
- Để kiểm tra ba độ dài dương có tạo thành tam giác không, chỉ cần kiểm tra cạnh lớn nhất nhỏ hơn tổng hai cạnh còn lại. Trường hợp bằng nhau không tạo thành tam giác.

Ví dụ có lời giải
Hai cạnh dài 6 cm và 10 cm. Liệt kê các giá trị nguyên có thể của cạnh thứ ba.
1. Cạnh thứ ba dài hơn 10 − 6 = 4 cm và ngắn hơn 16 cm.
2. Các số nguyên thỏa mãn là từ 5 cm đến 15 cm.', revision = revision + 1 WHERE id = 'chuong-trinh-43' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-43-1', 'Quan hệ giữa các yếu tố trong tam giác', 'Bộ độ dài nào tạo thành tam giác?', '["4, 7, 9","2, 4, 6","3, 4, 9"]', '0', 'Cạnh 9 nhỏ hơn 4 + 7.', '1', '4, 7, 9', '', 'chuong-trinh-43', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-43-2', 'Quan hệ giữa các yếu tố trong tam giác', 'Với hai cạnh 8 cm và 13 cm, cạnh nguyên nhỏ nhất còn lại là bao nhiêu?', '["5 cm","21 cm","6 cm"]', '2', 'Cạnh còn lại phải lớn hơn 13 − 8 = 5.', '1', '6 cm', '', 'chuong-trinh-43', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-43-van-dung', 'Quan hệ giữa các yếu tố trong tam giác', 'Khung tam giác có hai thanh dài 9 cm và 14 cm. Hỏi thanh còn lại dài tối đa bao nhiêu xentimét nếu độ dài là số nguyên?', '[]', '0', '9 + 14 = 23, nên số nguyên lớn nhất nhỏ hơn 23 là 22 cm. Giá trị cũng lớn hơn 14 − 9.', '2', '22', 'Cạnh còn lại phải nhỏ hơn tổng hai cạnh đã biết.', 'chuong-trinh-43', '1', '["22"]');

-- 44 · Ba đường trung tuyến và ba đường phân giác đồng quy
UPDATE lessons SET title = 'Ba đường trung tuyến và ba đường phân giác đồng quy', content = 'Mục tiêu
Nhận biết trọng tâm, tâm đường tròn nội tiếp và dùng tỉ số trên trung tuyến.

Lời giảng
Trọng tâm chia trung tuyến thành hai đoạn. Phần từ đỉnh đến trọng tâm gấp đôi phần từ trọng tâm đến trung điểm. Điểm gặp của các phân giác trong lại cách đều ba cạnh.

Lý thuyết
- Đường trung tuyến đi từ một đỉnh đến trung điểm cạnh đối diện. Ba trung tuyến gặp nhau tại trọng tâm G. Trên trung tuyến AM, AG = 2/3 AM và GM = 1/3 AM.
- Ba đường phân giác trong gặp nhau tại I. I cách đều ba cạnh của tam giác và là tâm đường tròn nội tiếp.

Ví dụ có lời giải
AM là trung tuyến dài 15 cm. Tính AG và GM.
1. AG bằng 2/3 của 15 cm, tức 10 cm.
2. GM là phần còn lại: 15 − 10 = 5 cm.', revision = revision + 1 WHERE id = 'chuong-trinh-44' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-44-1', 'Quan hệ giữa các yếu tố trong tam giác', 'Ba đường trung tuyến gặp nhau tại điểm nào?', '["Trực tâm","Tâm đường tròn ngoại tiếp","Trọng tâm"]', '2', 'Điểm đồng quy của trung tuyến gọi là trọng tâm.', '1', 'Trọng tâm', '', 'chuong-trinh-44', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-44-2', 'Quan hệ giữa các yếu tố trong tam giác', 'Tâm đường tròn nội tiếp cách đều những gì?', '["Ba trung điểm","Ba cạnh","Ba đỉnh"]', '1', 'Khoảng cách vuông góc tới mỗi cạnh đều bằng bán kính nội tiếp.', '1', 'Ba cạnh', '', 'chuong-trinh-44', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-44-van-dung', 'Quan hệ giữa các yếu tố trong tam giác', 'Trên trung tuyến BN, trọng tâm G thỏa BG = 8 cm. Tính BN theo xentimét.', '[]', '0', 'BN = 8 × 3/2 = 12 cm.', '2', '12', 'BG = 2/3 BN.', 'chuong-trinh-44', '1', '["12"]');

-- 45 · Ba đường trung trực và ba đường cao đồng quy
UPDATE lessons SET title = 'Ba đường trung trực và ba đường cao đồng quy', content = 'Mục tiêu
Phân biệt tâm ngoại tiếp với trực tâm trong các dạng tam giác.

Lời giảng
Trung trực đi qua trung điểm một cạnh. Đường cao đi qua đỉnh đối diện cạnh ấy. Cả hai đều vuông góc với đường chứa cạnh, nhưng chúng có vai trò khác nhau.

Lý thuyết
- Ba đường trung trực gặp nhau tại O, và O cách đều ba đỉnh. O là tâm đường tròn ngoại tiếp. Trong tam giác vuông, O là trung điểm cạnh huyền.
- Đường cao đi qua một đỉnh và vuông góc với đường thẳng chứa cạnh đối diện. Ba đường cao đồng quy tại trực tâm H. Trực tâm tam giác vuông là đỉnh góc vuông; tam giác tù có trực tâm nằm ngoài.

Ví dụ có lời giải
△ABC vuông tại A với BC = 18 cm. Tìm tâm và bán kính đường tròn ngoại tiếp.
1. Tâm là trung điểm O của cạnh huyền BC.
2. Bán kính bằng OB = BC : 2 = 9 cm.', revision = revision + 1 WHERE id = 'chuong-trinh-45' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-45-1', 'Quan hệ giữa các yếu tố trong tam giác', 'Điểm nào cách đều ba đỉnh tam giác?', '["Giao điểm ba đường cao","Giao điểm ba đường trung trực","Giao điểm ba đường phân giác trong"]', '1', 'Mỗi trung trực gồm các điểm cách đều hai đầu cạnh.', '1', 'Giao điểm ba đường trung trực', '', 'chuong-trinh-45', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-45-2', 'Quan hệ giữa các yếu tố trong tam giác', 'Tam giác vuông tại P có trực tâm ở đâu?', '["P","Trung điểm cạnh huyền","Ngoài tam giác"]', '0', 'Hai cạnh góc vuông là hai đường cao và gặp nhau tại P.', '1', 'P', '', 'chuong-trinh-45', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-45-van-dung', 'Quan hệ giữa các yếu tố trong tam giác', 'Một tam giác vuông có cạnh huyền dài 26 cm. Tính bán kính đường tròn ngoại tiếp, theo xentimét.', '[]', '0', '26 : 2 = 13 cm.', '2', '13', 'Bán kính bằng nửa cạnh huyền.', 'chuong-trinh-45', '1', '["13"]');

-- 46 · Ôn tập quan hệ trong tam giác
UPDATE lessons SET title = 'Ôn tập quan hệ trong tam giác', content = 'Mục tiêu
Tổng hợp bất đẳng thức cạnh và bốn điểm đồng quy.

Lời giảng
Với bài về đồng quy, em nhớ đặc điểm của từng đường. Đường đi qua trung điểm chưa chắc vuông góc, vì trung tuyến và trung trực có nhiệm vụ khác nhau.

Lý thuyết
- Cạnh lớn hơn đối diện góc lớn hơn. Với ba độ dài, cạnh lớn nhất nhỏ hơn tổng hai cạnh kia. Đường vuông góc ngắn hơn đường xiên.
- Trung tuyến gặp nhau tại trọng tâm; phân giác trong gặp tại tâm nội tiếp; trung trực gặp tại tâm ngoại tiếp; đường cao gặp tại trực tâm.

Ví dụ có lời giải
Hai thanh dài 7 cm, 10 cm. Thanh thứ ba bằng 3 cm có tạo được tam giác không?
1. Cạnh lớn nhất 10 cm cần nhỏ hơn 7 + 3.
2. Hai vế bằng nhau nên không tạo thành tam giác.', revision = revision + 1 WHERE id = 'chuong-trinh-46' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-46-1', 'Quan hệ giữa các yếu tố trong tam giác', 'Điểm nào cách đều ba cạnh tam giác?', '["Trực tâm","Tâm nội tiếp","Trọng tâm"]', '1', 'Điểm gặp ba phân giác trong cách đều ba cạnh.', '1', 'Tâm nội tiếp', '', 'chuong-trinh-46', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-46-2', 'Quan hệ giữa các yếu tố trong tam giác', 'Góc lớn nhất đối diện cạnh nào?', '["Cạnh dài nhất","Cạnh ngắn nhất","Bất kì cạnh nào"]', '0', 'Thứ tự độ lớn của góc theo thứ tự cạnh đối diện.', '1', 'Cạnh dài nhất', '', 'chuong-trinh-46', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-46-van-dung', 'Quan hệ giữa các yếu tố trong tam giác', 'Trung tuyến AM dài 21 cm, G là trọng tâm. Tìm GM theo xentimét.', '[]', '0', 'GM = 21 : 3 = 7 cm.', '2', '7', 'GM bằng một phần ba AM.', 'chuong-trinh-46', '1', '["7"]');

-- 47 · Hình hộp chữ nhật và hình lập phương
UPDATE lessons SET title = 'Hình hộp chữ nhật và hình lập phương', content = 'Mục tiêu
Nhận dạng các mặt, cạnh và tính diện tích, thể tích.

Lời giảng
Diện tích đo phần bề mặt, còn thể tích đo phần không gian bên trong. Thể tích bằng diện tích đáy nhân chiều cao. Hãy kiểm tra đơn vị bình phương cho diện tích và đơn vị lập phương cho thể tích.

Lý thuyết
- Hình hộp chữ nhật có 6 mặt chữ nhật, 12 cạnh và 8 đỉnh. Hình lập phương là trường hợp tất cả các cạnh bằng nhau.
- Với chiều dài a, rộng b, cao h, diện tích xung quanh là 2(a + b)h, diện tích toàn phần là 2(ab + ah + bh), thể tích là abh. Với lập phương cạnh a, toàn phần là 6a² và thể tích là a³.

Ví dụ có lời giải
Tính diện tích toàn phần và thể tích của hộp kích thước 8 cm, 5 cm, 3 cm.
[Hình: 36] Ba kích thước của hình hộp chữ nhật là chiều dài, chiều rộng và chiều cao.
1. Diện tích toàn phần là 2(40 + 24 + 15) = 158 cm².
2. Thể tích là 8 × 5 × 3 = 120 cm³.', revision = revision + 1 WHERE id = 'chuong-trinh-47' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-47-1', 'Một số hình khối trong thực tiễn', 'Hình hộp chữ nhật có bao nhiêu cạnh?', '["12","8","6"]', '0', 'Có 4 cạnh ở mỗi đáy và 4 cạnh nối hai đáy.', '1', '12', '', 'chuong-trinh-47', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-47-2', 'Một số hình khối trong thực tiễn', 'Lập phương cạnh 4 cm có diện tích toàn phần bao nhiêu?', '["64 cm²","16 cm²","96 cm²"]', '2', 'Có 6 mặt, mỗi mặt 16 cm².', '1', '96 cm²', '', 'chuong-trinh-47', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-47-van-dung', 'Một số hình khối trong thực tiễn', 'Một hộp chứa có chiều dài 6 dm, rộng 4 dm và cao 5 dm. Hộp có thể tích bao nhiêu lít?', '[]', '0', '6 × 4 × 5 = 120 dm³ = 120 lít.', '2', '120', 'Tính thể tích bằng dm³, rồi đổi 1 dm³ = 1 lít.', 'chuong-trinh-47', '1', '["120"]');

-- 48 · Hình lăng trụ đứng tam giác và tứ giác
UPDATE lessons SET title = 'Hình lăng trụ đứng tam giác và tứ giác', content = 'Mục tiêu
Dùng chu vi đáy, diện tích đáy và chiều cao để tính.

Lời giảng
Khi tính diện tích xung quanh, em cần chu vi đáy. Khi tính thể tích, em cần diện tích đáy. Hai đại lượng ấy dùng chung chiều cao nhưng đo hai thứ khác nhau.

Lý thuyết
- Hình lăng trụ đứng có hai đáy bằng nhau và song song. Các mặt bên là hình chữ nhật, cạnh bên vuông góc với đáy.
- Diện tích xung quanh bằng chu vi đáy nhân chiều cao. Diện tích toàn phần bằng diện tích xung quanh cộng hai lần diện tích đáy. Thể tích bằng diện tích đáy nhân chiều cao.

Ví dụ có lời giải
Lăng trụ có đáy là tam giác vuông cạnh 5, 12, 13 cm, chiều cao 4 cm. Tính diện tích xung quanh và thể tích.
[Hình: 37] Hai đáy tam giác bằng nhau, ba mặt bên là hình chữ nhật.
1. Chu vi đáy là 30 cm, nên diện tích xung quanh là 30 × 4 = 120 cm².
2. Diện tích đáy là 5 × 12 : 2 = 30 cm². Thể tích là 30 × 4 = 120 cm³.', revision = revision + 1 WHERE id = 'chuong-trinh-48' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-48-1', 'Một số hình khối trong thực tiễn', 'Lăng trụ đứng tam giác có mấy mặt bên?', '["2","5","3"]', '2', 'Mỗi cạnh của đáy tương ứng một mặt bên.', '1', '3', '', 'chuong-trinh-48', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-48-2', 'Một số hình khối trong thực tiễn', 'Diện tích xung quanh dùng giá trị nào của đáy?', '["Một góc ở đáy","Chu vi đáy","Diện tích đáy"]', '1', 'Các mặt bên ghép lại thành dải rộng bằng chu vi đáy.', '1', 'Chu vi đáy', '', 'chuong-trinh-48', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-48-van-dung', 'Một số hình khối trong thực tiễn', 'Một lăng trụ đứng có diện tích đáy 18 cm², chiều cao 7 cm. Tính thể tích theo cm³.', '[]', '0', 'V = 18 × 7 = 126 cm³.', '2', '126', 'Nhân diện tích đáy với chiều cao.', 'chuong-trinh-48', '1', '["126"]');

-- 49 · Ôn tập hình khối trong thực tiễn
UPDATE lessons SET title = 'Ôn tập hình khối trong thực tiễn', content = 'Mục tiêu
Đọc kích thước và chọn công thức diện tích hoặc thể tích.

Lời giảng
Vẽ hoặc tưởng tượng hình khai triển trước khi tính vật liệu. Với thể tích, em luôn cần diện tích đáy và chiều cao.

Lý thuyết
- Diện tích xung quanh lăng trụ đứng bằng chu vi đáy nhân chiều cao. Thể tích bằng diện tích đáy nhân chiều cao.
- Diện tích toàn phần cộng cả hai đáy. Với hộp không nắp, chỉ tính các mặt thật sự có vật liệu.

Ví dụ có lời giải
Bể không nắp dài 5 dm, rộng 4 dm, cao 3 dm. Tính diện tích vật liệu.
1. Đáy có diện tích 20 dm². Bốn mặt bên có diện tích 2(5 + 4) × 3 = 54 dm².
2. Tổng diện tích là 74 dm².', revision = revision + 1 WHERE id = 'chuong-trinh-49' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-49-1', 'Một số hình khối trong thực tiễn', '1 dm³ tương ứng bao nhiêu lít?', '["1","10","100"]', '0', 'Một đềximét khối tương ứng một lít.', '1', '1', '', 'chuong-trinh-49', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-49-2', 'Một số hình khối trong thực tiễn', 'Công thức thể tích lăng trụ đứng là gì?', '["Chu vi đáy × chiều cao","Diện tích đáy + chiều cao","Diện tích đáy × chiều cao"]', '2', 'Thể tích dùng diện tích đáy.', '1', 'Diện tích đáy × chiều cao', '', 'chuong-trinh-49', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-49-van-dung', 'Một số hình khối trong thực tiễn', 'Một hộp lập phương cạnh 5 cm. Tính diện tích bề mặt theo cm².', '[]', '0', '6 × 5² = 150 cm².', '2', '150', 'Có 6 mặt bằng nhau.', 'chuong-trinh-49', '1', '["150"]');

-- 50 · Thực hành đại lượng tỉ lệ trong đời sống
UPDATE lessons SET title = 'Thực hành đại lượng tỉ lệ trong đời sống', content = 'Mục tiêu
Lập bảng cho tình huống thật và kiểm tra giả thiết của mô hình.

Lời giảng
Một công thức pha hoặc nấu ăn là ví dụ gần gũi của tỉ lệ thuận. Hãy thử đổi số phần và kiểm tra các nguyên liệu có cùng thay đổi theo một hệ số không.

Lý thuyết
- Các chi phí theo đơn giá cố định tỉ lệ thuận với số lượng. Thời gian làm việc có thể tỉ lệ nghịch với số người khi tổng việc và năng suất mỗi người giữ nguyên.
- Ghi vào bảng vài cặp giá trị và đối chiếu thương hoặc tích. Phí ban đầu, làm tròn và thay đổi năng suất có thể làm mô hình không còn đúng.

Ví dụ có lời giải
Một mẻ nước cần 3 phần nước lọc cho 1 phần nước quả. Muốn pha 2 lít thì dùng bao nhiêu nước quả?
1. Tổng 4 phần, mỗi phần 2 : 4 = 0,5 lít.
2. Nước quả chiếm một phần, tức 0,5 lít.', revision = revision + 1 WHERE id = 'chuong-trinh-50' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-50-1', 'Hoạt động thực hành, trải nghiệm', 'Giá có phí giao cố định 15 nghìn và giá mỗi món 8 nghìn. Tổng giá có tỉ lệ thuận với số món không?', '["Có","Chỉ khi mua 1 món","Không"]', '2', 'Phần phí cố định khiến thương tổng giá chia số món thay đổi.', '1', 'Không', '', 'chuong-trinh-50', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-50-2', 'Hoạt động thực hành, trải nghiệm', 'Tốc độ tăng gấp đôi, quãng đường giữ nguyên. Thời gian ra sao?', '["Không đổi","Còn một nửa","Gấp đôi"]', '1', 'Tốc độ và thời gian có tích không đổi.', '1', 'Còn một nửa', '', 'chuong-trinh-50', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-50-van-dung', 'Hoạt động thực hành, trải nghiệm', 'Công thức dùng 90 g bột cho 6 phần. Giữ nguyên tỉ lệ thì 10 phần cần bao nhiêu gam bột?', '[]', '0', '90 : 6 = 15 g. Mười phần dùng 150 g.', '2', '150', 'Tìm lượng bột cho một phần.', 'chuong-trinh-50', '1', '["150"]');

-- 51 · Thực hành hộp quà và chân đế lịch để bàn
UPDATE lessons SET title = 'Thực hành hộp quà và chân đế lịch để bàn', content = 'Mục tiêu
Thiết kế hình khai triển và tính vật liệu khi làm mô hình.

Lời giảng
Hãy vẽ hình khai triển trước khi cắt. Bài tính cho diện tích các mặt, còn khi làm mô hình thật em phải cộng phần mép dán.

Lý thuyết
- Vẽ sơ đồ các mặt theo kích thước, đánh dấu cạnh gấp và mép dán. Diện tích các mặt là phần tính toán; vật liệu thực tế còn cần chừa mép dán và phần hao hụt.
- Có thể dùng hình hộp chữ nhật cho hộp quà và lăng trụ đứng tam giác cho chân đế. Kiểm tra hình bằng cách gấp mô hình giấy thử.

Ví dụ có lời giải
Làm hộp không nắp đáy 12 cm × 8 cm, cao 4 cm. Tính diện tích bìa các mặt.
1. Đáy: 96 cm². Bốn mặt bên: 2 × (12 + 8) × 4 = 160 cm².
2. Cần 256 cm² cho các mặt, chưa tính mép dán.', revision = revision + 1 WHERE id = 'chuong-trinh-51' AND teacher_id IS NULL;
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-51-1', 'Hoạt động thực hành, trải nghiệm', 'Lăng trụ đứng tam giác có bao nhiêu mặt chữ nhật bên?', '["5","3","2"]', '1', 'Mỗi cạnh của tam giác đáy có một mặt bên.', '1', '3', '', 'chuong-trinh-51', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-51-2', 'Hoạt động thực hành, trải nghiệm', 'Khi cắt bìa thật để dán, cần dự trù thêm gì?', '["Mép dán","Một đáy thứ ba","Thể tích không khí"]', '0', 'Diện tích lí thuyết của các mặt chưa gồm mép dán.', '1', 'Mép dán', '', 'chuong-trinh-51', '0', '[]');
INSERT INTO questions (id, topic, prompt, choices, correct, explanation, level, short_answer, hint, lesson_id, lesson_application, accepted_answers)
VALUES ('goc-51-van-dung', 'Hoạt động thực hành, trải nghiệm', 'Chân đế lăng trụ có chu vi đáy 24 cm và chiều dài 15 cm. Tính diện tích ba mặt bên theo cm².', '[]', '0', '24 × 15 = 360 cm², chưa cộng mép dán.', '2', '360', 'Diện tích xung quanh bằng chu vi đáy nhân chiều cao lăng trụ.', 'chuong-trinh-51', '1', '["360"]');
