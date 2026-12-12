ALTER TABLE questions ADD COLUMN level INTEGER NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 3);
ALTER TABLE questions ADD COLUMN short_answer TEXT;
ALTER TABLE questions ADD COLUMN hint TEXT NOT NULL DEFAULT '';
ALTER TABLE questions ADD COLUMN practice INTEGER NOT NULL DEFAULT 1 CHECK (practice IN (0, 1));
ALTER TABLE lessons ADD COLUMN label TEXT;
ALTER TABLE attempts ADD COLUMN draft TEXT NOT NULL DEFAULT '{}';
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('so-huu-ti','Tập hợp các số hữu tỉ','Số hữu tỉ','Lý thuyết
Một số hữu tỉ viết được dưới dạng a/b, với a, b nguyên và b khác 0.

Ví dụ có lời giải
Trong hai số −5/8 và −7/12, số nào nhỏ hơn?
Quy đồng mẫu 24 được −15/24 và −14/24. Số nhỏ hơn là −5/8.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','1','Bài 1') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-2','Cộng, trừ, nhân, chia số hữu tỉ','Số hữu tỉ','Lý thuyết
Quy đồng để cộng hoặc trừ. Để chia, nhân số bị chia với nghịch đảo của số chia.

Ví dụ có lời giải
Tính 2/3 − 5/6.
Đổi 2/3 thành 4/6, sau đó lấy 4/6 − 5/6 = −1/6.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','2','Bài 2') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-3','Lũy thừa với số mũ tự nhiên của số hữu tỉ','Số hữu tỉ','Lý thuyết
Khi nhân hai lũy thừa cùng cơ số, cộng hai số mũ.

Ví dụ có lời giải
Tính (−3/2)².
Bình phương cả tử và mẫu, nên kết quả bằng 9/4.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','3','Bài 3') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-4','Thứ tự thực hiện phép tính và quy tắc chuyển vế','Số hữu tỉ','Lý thuyết
Tính trong ngoặc trước, rồi đến lũy thừa, nhân chia và cộng trừ. Khi chuyển một số hạng qua dấu bằng, đổi dấu số hạng.

Ví dụ có lời giải
Tìm x nếu x + 3/4 = 1/2.
Trừ 3/4 ở hai vế, được x = 2/4 − 3/4 = −1/4.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','4','Bài 4') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-5','Ôn tập số hữu tỉ','Số hữu tỉ','Lý thuyết
Kiểm tra dấu, mẫu số và thứ tự thực hiện phép tính trước khi rút gọn.

Ví dụ có lời giải
Tính 1 − (2/3)².
Bình phương trước được 4/9. Hiệu là 9/9 − 4/9 = 5/9.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','5','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-6','Số thập phân vô hạn tuần hoàn','Số thực','Lý thuyết
Chu kỳ là nhóm chữ số lặp lại vô hạn sau dấu phẩy.

Ví dụ có lời giải
Chu kỳ của 0,2(37) là gì?
Chữ số 2 đứng trước phần lặp. Hai chữ số 37 lặp lại liên tiếp.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','6','Bài 5') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('so-thuc','Số vô tỉ và căn bậc hai số học','Số thực','Lý thuyết
Căn bậc hai số học của a ≥ 0 là số không âm có bình phương bằng a.

Ví dụ có lời giải
Tính √121.
Vì 11 ≥ 0 và 11² = 121 nên √121 = 11.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','7','Bài 6') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-8','Tập hợp các số thực','Số thực','Lý thuyết
Số thực gồm số hữu tỉ và số vô tỉ. Giá trị tuyệt đối biểu thị khoảng cách đến 0.

Ví dụ có lời giải
Tính giá trị tuyệt đối của −4,75.
Khoảng cách từ −4,75 đến 0 là 4,75.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','8','Bài 7') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-9','Ôn tập số thực','Số thực','Lý thuyết
Dùng bình phương của các số tự nhiên để ước lượng căn bậc hai.

Ví dụ có lời giải
Số nguyên lớn nhất nhỏ hơn √53 là số nào?
Vì 49 < 53 < 64 nên 7 < √53 < 8.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','9','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-10','Góc ở vị trí đặc biệt và tia phân giác','Góc và đường thẳng song song','Lý thuyết
Tia phân giác nằm trong góc và chia góc thành hai góc bằng nhau.

Ví dụ có lời giải
Mỗi góc do tia phân giác của góc 74° tạo ra có số đo bao nhiêu độ?
Lấy 74 chia 2, được 37°.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','10','Bài 8') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-11','Hai đường thẳng song song và dấu hiệu nhận biết','Góc và đường thẳng song song','Lý thuyết
Nếu hai góc đồng vị do một đường cắt tạo ra bằng nhau, hai đường thẳng bị cắt song song.

Ví dụ có lời giải
Hai góc đồng vị đều bằng 68°. Hai đường bị cắt có quan hệ gì?
Áp dụng dấu hiệu nhận biết theo hai góc đồng vị bằng nhau.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','11','Bài 9') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('goc-song-song','Tiên đề Euclid và tính chất của hai đường thẳng song song','Góc và đường thẳng song song','Lý thuyết
Qua điểm nằm ngoài một đường thẳng có duy nhất một đường thẳng song song với đường thẳng đã cho.

Ví dụ có lời giải
Hai góc trong cùng phía của hai đường song song có tổng bao nhiêu độ?
Hai góc trong cùng phía bù nhau nên có tổng 180°.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','12','Bài 10') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-13','Định lí và chứng minh định lí','Góc và đường thẳng song song','Lý thuyết
Định lí gồm giả thiết và kết luận. Chứng minh dùng giả thiết cùng các kiến thức đã biết để suy ra kết luận.

Ví dụ có lời giải
Trong câu “Nếu hai góc đối đỉnh thì chúng bằng nhau”, điều nào là giả thiết?
Mệnh đề sau chữ “nếu” là giả thiết.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','13','Bài 11') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-14','Ôn tập góc và đường thẳng song song','Góc và đường thẳng song song','Lý thuyết
Góc đối đỉnh bằng nhau, còn góc kề bù có tổng 180°.

Ví dụ có lời giải
Góc kề bù với góc 123° có số đo bao nhiêu độ?
Lấy 180° − 123° = 57°.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','14','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-15','Tổng các góc trong một tam giác','Tam giác bằng nhau','Lý thuyết
Ba góc trong một tam giác có tổng số đo bằng 180°.

Ví dụ có lời giải
Tam giác có hai góc 39° và 84°. Góc còn lại bằng bao nhiêu độ?
Lấy 180 − 39 − 84 = 57.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','15','Bài 12') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-16','Hai tam giác bằng nhau. Trường hợp bằng nhau thứ nhất','Tam giác bằng nhau','Lý thuyết
Ba cạnh tương ứng bằng nhau đủ để kết luận hai tam giác bằng nhau.

Ví dụ có lời giải
Hai tam giác có các bộ cạnh tương ứng 4, 5, 6 cm. Dùng trường hợp nào?
Ba cặp cạnh tương ứng có độ dài bằng nhau.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','16','Bài 13') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-17','Trường hợp bằng nhau thứ hai và thứ ba của tam giác','Tam giác bằng nhau','Lý thuyết
Hai cạnh và góc xen giữa hoặc một cạnh và hai góc kề tương ứng bằng nhau cho hai tam giác bằng nhau.

Ví dụ có lời giải
Trong tam giác ABC, góc xen giữa AB và AC là góc nào?
AB và AC có chung đỉnh A.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','17','Bài 14') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-18','Các trường hợp bằng nhau của tam giác vuông','Tam giác bằng nhau','Lý thuyết
Hai tam giác vuông có cạnh huyền và một cạnh góc vuông tương ứng bằng nhau thì bằng nhau.

Ví dụ có lời giải
Cạnh huyền nằm đối diện góc có số đo bao nhiêu độ?
Cạnh huyền đối diện góc vuông 90°.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','18','Bài 15') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-19','Tam giác cân và đường trung trực của đoạn thẳng','Tam giác bằng nhau','Lý thuyết
Tam giác cân có hai góc ở đáy bằng nhau. Mọi điểm trên đường trung trực cách đều hai đầu đoạn thẳng.

Ví dụ có lời giải
Tam giác cân có góc ở đỉnh là 46°. Một góc đáy bằng bao nhiêu độ?
Hai góc đáy có tổng 134°, mỗi góc bằng 67°.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','19','Bài 16') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-20','Ôn tập tam giác bằng nhau','Tam giác bằng nhau','Lý thuyết
Viết các đỉnh tương ứng theo cùng thứ tự khi ghi hai tam giác bằng nhau.

Ví dụ có lời giải
Nếu tam giác ABC bằng tam giác DEF thì BC ứng với cạnh nào?
B ứng với E và C ứng với F, nên BC ứng với EF.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','20','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-21','Thu thập và phân loại dữ liệu','Thu thập và biểu diễn dữ liệu','Lý thuyết
Dữ liệu có thể là số liệu hoặc thuộc tính. Kiểm tra cách lấy mẫu và tính hợp lý của giá trị.

Ví dụ có lời giải
Màu yêu thích của mỗi học sinh thuộc loại dữ liệu nào?
Màu là thuộc tính, không phải kết quả của phép đếm hay phép đo.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','21','Bài 17') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-22','Biểu đồ hình quạt tròn','Thu thập và biểu diễn dữ liệu','Lý thuyết
Mỗi phần quạt biểu thị tỉ lệ của một nhóm so với tổng thể.

Ví dụ có lời giải
Một nhóm chiếm 15% tổng thể. Góc ở tâm bằng bao nhiêu độ?
Nhân 360 với 0,15 được 54°.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','22','Bài 18') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-23','Biểu đồ đoạn thẳng','Thu thập và biểu diễn dữ liệu','Lý thuyết
Dùng các điểm nối bằng đoạn thẳng để thể hiện xu hướng của đại lượng theo thời gian.

Ví dụ có lời giải
Nhiệt độ tăng từ 18°C lên 26°C. Mức tăng là bao nhiêu độ?
Lấy giá trị sau trừ giá trị trước, 26 − 18 = 8.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','23','Bài 19') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-24','Ôn tập thu thập và biểu diễn dữ liệu','Thu thập và biểu diễn dữ liệu','Lý thuyết
Chọn biểu đồ dựa trên câu hỏi cần trả lời. Dùng hình quạt khi muốn so sánh các phần của một tổng thể.

Ví dụ có lời giải
Trong 40 học sinh có 14 em đi xe đạp. Tỉ lệ phần trăm là bao nhiêu?
Tính 14/40 × 100 = 35%.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','24','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-25','Vẽ hình bằng phần mềm','Hoạt động thực hành, trải nghiệm','Lý thuyết
Chọn điểm trên lưới, đặt tên và nối các điểm để dựng hình.

Ví dụ có lời giải
Hình vuông có bao nhiêu góc vuông?
Bốn góc của hình vuông đều là góc vuông.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','25','Thực hành') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-26','Đo đạc và ước lượng','Hoạt động thực hành, trải nghiệm','Lý thuyết
Chọn cùng đơn vị trước khi cộng hoặc so sánh các số đo.

Ví dụ có lời giải
Đổi 2,4 m ra xentimét.
Một mét bằng 100 cm, nên 2,4 m = 240 cm.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','1','26','Thực hành') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-27','Tỉ lệ thức','Tỉ lệ thức và đại lượng tỉ lệ','Lý thuyết
Nếu a/b = c/d với b, d khác 0 thì ad = bc.

Ví dụ có lời giải
Tìm x biết x/12 = 5/6.
Nhân hai vế với 12 được x = 10.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','27','Bài 20') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-28','Tính chất của dãy tỉ số bằng nhau','Tỉ lệ thức và đại lượng tỉ lệ','Lý thuyết
Các tỉ số bằng nhau có thể gộp bằng cách cộng các tử và cộng các mẫu nếu tổng mẫu khác 0.

Ví dụ có lời giải
Biết x/2 = y/3 và x + y = 35. Tìm x.
Tỉ số chung là 35/(2+3) = 7, suy ra x = 14.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','28','Bài 21') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-29','Đại lượng tỉ lệ thuận','Tỉ lệ thức và đại lượng tỉ lệ','Lý thuyết
Nếu y = kx với k khác 0, y tỉ lệ thuận với x.

Ví dụ có lời giải
Ba quyển vở giá 24 nghìn đồng. Sáu quyển cùng loại giá bao nhiêu nghìn đồng?
Số quyển gấp đôi nên số tiền cũng gấp đôi.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','29','Bài 22') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-30','Đại lượng tỉ lệ nghịch','Tỉ lệ thức và đại lượng tỉ lệ','Lý thuyết
Hai đại lượng tỉ lệ nghịch có tích không đổi.

Ví dụ có lời giải
Bốn máy giống nhau làm việc xong trong 9 giờ. Sáu máy cần bao nhiêu giờ?
Khối lượng công việc là 4 × 9 = 36 máy-giờ. Chia cho 6 được 6 giờ.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','30','Bài 23') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-31','Ôn tập tỉ lệ thức và đại lượng tỉ lệ','Tỉ lệ thức và đại lượng tỉ lệ','Lý thuyết
Với tỉ lệ thuận, xét thương không đổi. Với tỉ lệ nghịch, xét tích không đổi.

Ví dụ có lời giải
Với quãng đường cố định, tốc độ tăng gấp đôi thì thời gian thay đổi thế nào?
Tốc độ nhân thời gian bằng quãng đường không đổi.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','31','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-32','Biểu thức đại số','Biểu thức đại số và đa thức một biến','Lý thuyết
Thay giá trị của biến vào biểu thức và tính theo đúng thứ tự phép tính.

Ví dụ có lời giải
Tính 2x² − 3 khi x = −2.
Ta có x² = 4 nên 2 × 4 − 3 = 5.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','32','Bài 24') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-33','Đa thức một biến','Biểu thức đại số và đa thức một biến','Lý thuyết
Bậc của đa thức khác 0 là số mũ lớn nhất có hệ số khác 0 sau thu gọn.

Ví dụ có lời giải
Tìm bậc của 6x⁴ − x² + 2.
Số mũ lớn nhất xuất hiện là 4.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','33','Bài 25') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-34','Cộng và trừ đa thức một biến','Biểu thức đại số và đa thức một biến','Lý thuyết
Gộp hệ số của các hạng tử cùng bậc. Khi trừ đa thức, đổi dấu từng hạng tử của đa thức bị trừ.

Ví dụ có lời giải
Hệ số của x trong (2x + 1) − (5x − 4) là bao nhiêu?
Hệ số của x là 2 − 5 = −3.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','34','Bài 26') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-35','Nhân đa thức một biến','Biểu thức đại số và đa thức một biến','Lý thuyết
Nhân mỗi hạng tử của đa thức này với từng hạng tử của đa thức kia rồi thu gọn.

Ví dụ có lời giải
Hệ số của x² trong (2x + 1)(3x − 2) bằng bao nhiêu?
Chỉ tích 2x × 3x tạo ra hạng tử 6x².

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','35','Bài 27') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-36','Chia đa thức một biến','Biểu thức đại số và đa thức một biến','Lý thuyết
Trong phép chia đơn thức, chia hệ số rồi trừ số mũ của cùng biến khi phép chia có nghĩa.

Ví dụ có lời giải
Rút gọn 12x⁵ : 3x².
Chia 12 cho 3 và lấy số mũ 5 − 2 = 3.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','36','Bài 28') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-37','Ôn tập biểu thức và đa thức một biến','Biểu thức đại số và đa thức một biến','Lý thuyết
Một giá trị là nghiệm của đa thức khi thay vào thì giá trị của đa thức bằng 0.

Ví dụ có lời giải
Tìm nghiệm của 4x − 12.
Giải 4x − 12 = 0, được x = 3.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','37','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-38','Làm quen với biến cố','Biến cố và xác suất','Lý thuyết
Biến cố có thể chắc chắn, không thể hoặc ngẫu nhiên.

Ví dụ có lời giải
Gieo một xúc xắc sáu mặt. Biến cố ra mặt 8 thuộc loại nào?
Không có mặt nào mang số 8.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','38','Bài 29') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-39','Làm quen với xác suất của biến cố','Biến cố và xác suất','Lý thuyết
Với các kết quả đồng khả năng, xác suất bằng số kết quả thuận lợi chia tổng số kết quả.

Ví dụ có lời giải
Xác suất gieo xúc xắc công bằng ra số chia hết cho 3 là bao nhiêu?
Có hai mặt thuận lợi là 3 và 6, nên xác suất là 2/6 = 1/3.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','39','Bài 30') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-40','Ôn tập biến cố và xác suất','Biến cố và xác suất','Lý thuyết
Xác suất biến cố chắc chắn bằng 1. Xác suất biến cố không thể bằng 0.

Ví dụ có lời giải
Túi chỉ có bi đỏ. Xác suất lấy được bi màu xanh là bao nhiêu?
Không thể lấy bi xanh do trong túi không có bi xanh.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','40','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-41','Quan hệ giữa góc và cạnh đối diện trong tam giác','Quan hệ giữa các yếu tố trong tam giác','Lý thuyết
Trong một tam giác, góc lớn hơn đối diện cạnh dài hơn.

Ví dụ có lời giải
Trong tam giác ABC có góc A lớn nhất, cạnh dài nhất là cạnh nào?
Cạnh BC đối diện với góc A.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','41','Bài 31') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-42','Quan hệ giữa đường vuông góc và đường xiên','Quan hệ giữa các yếu tố trong tam giác','Lý thuyết
Đoạn vuông góc từ một điểm tới một đường thẳng là đoạn ngắn nhất nối điểm đó với đường thẳng.

Ví dụ có lời giải
AH vuông góc với d tại H, B thuộc d và khác H. Đoạn nào ngắn hơn AB?
AH là đường vuông góc, còn AB là một đường xiên.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','42','Bài 32') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-43','Quan hệ giữa ba cạnh của một tam giác','Quan hệ giữa các yếu tố trong tam giác','Lý thuyết
Tổng hai cạnh bất kỳ phải lớn hơn cạnh còn lại.

Ví dụ có lời giải
Bộ độ dài nào tạo thành tam giác?
Tổng 4 + 5 = 9 lớn hơn cạnh dài nhất 8.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','43','Bài 33') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-44','Ba đường trung tuyến và ba đường phân giác đồng quy','Quan hệ giữa các yếu tố trong tam giác','Lý thuyết
Trọng tâm nằm trên mỗi trung tuyến và cách đỉnh một đoạn bằng hai phần ba độ dài trung tuyến.

Ví dụ có lời giải
Trung tuyến AM dài 15 cm. Trọng tâm cách A bao nhiêu cm?
Lấy 15 × 2/3 = 10 cm.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','44','Bài 34') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-45','Ba đường trung trực và ba đường cao đồng quy','Quan hệ giữa các yếu tố trong tam giác','Lý thuyết
Ba đường cao gặp nhau tại trực tâm. Ba đường trung trực gặp nhau tại tâm đường tròn ngoại tiếp.

Ví dụ có lời giải
Trực tâm của tam giác vuông nằm ở đâu?
Hai cạnh góc vuông đồng thời là hai đường cao và cắt nhau tại đỉnh góc vuông.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','45','Bài 35') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-46','Ôn tập quan hệ trong tam giác','Quan hệ giữa các yếu tố trong tam giác','Lý thuyết
Tên điểm đồng quy phụ thuộc vào loại đường đang xét.

Ví dụ có lời giải
Ba đường trung tuyến của tam giác cắt nhau tại điểm nào?
Giao điểm ba trung tuyến được gọi là trọng tâm.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','46','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-47','Hình hộp chữ nhật và hình lập phương','Một số hình khối trong thực tiễn','Lý thuyết
Thể tích hình hộp chữ nhật bằng tích ba kích thước; thể tích lập phương cạnh a là a³.

Ví dụ có lời giải
Tính thể tích hình hộp 3 cm × 4 cm × 7 cm, theo cm³.
Nhân 3 × 4 × 7 = 84.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','47','Bài 36') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-48','Hình lăng trụ đứng tam giác và tứ giác','Một số hình khối trong thực tiễn','Lý thuyết
Thể tích lăng trụ đứng bằng diện tích đáy nhân với chiều cao.

Ví dụ có lời giải
Lăng trụ có diện tích đáy 18 cm² và chiều cao 5 cm. Thể tích theo cm³ là bao nhiêu?
Nhân 18 × 5 = 90 cm³.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','48','Bài 37') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-49','Ôn tập hình khối trong thực tiễn','Một số hình khối trong thực tiễn','Lý thuyết
Diện tích xung quanh lăng trụ đứng bằng chu vi đáy nhân chiều cao.

Ví dụ có lời giải
Chu vi đáy là 16 cm và chiều cao là 9 cm. Diện tích xung quanh theo cm² là bao nhiêu?
Nhân chu vi đáy 16 với chiều cao 9 được 144.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','49','Ôn tập cuối chương') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-50','Vẽ biểu đồ bằng bảng tính','Hoạt động thực hành, trải nghiệm','Lý thuyết
Nhập dữ liệu theo từng hàng rồi chọn loại biểu đồ phù hợp.

Ví dụ có lời giải
Nên chọn biểu đồ nào để mô tả xu hướng nhiệt độ trong một tuần?
Nối điểm theo thứ tự ngày giúp quan sát xu hướng thay đổi của nhiệt độ.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','50','Thực hành') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
INSERT INTO lessons (id,title,topic,content,published,volume,position,label) VALUES ('chuong-trinh-51','Khảo sát xác suất thực nghiệm','Hoạt động thực hành, trải nghiệm','Lý thuyết
Lặp lại phép thử, ghi lại số lần biến cố xảy ra rồi chia cho tổng số lần thử.

Ví dụ có lời giải
Trong 30 lần tung đồng xu có 17 lần ra sấp. Tần suất sấp là bao nhiêu?
Lấy số lần ra sấp chia tổng số lần tung.

Vận dụng
Thử thay các giá trị trong ví dụ bằng số khác, dự đoán kết quả rồi kiểm tra lại bằng quy tắc vừa học.','1','2','51','Thực hành') ON CONFLICT(id) DO UPDATE SET volume=excluded.volume, position=excluded.position, label=excluded.label, topic=excluded.topic;
ALTER TABLE questions ADD COLUMN lesson_id TEXT REFERENCES lessons(id);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-1','Số hữu tỉ','Trong hai số −5/8 và −7/12, số nào nhỏ hơn?','["−7/12","−5/8","5/8","7/12"]','1','Quy đồng mẫu 24 được −15/24 và −14/24. Số nhỏ hơn là −5/8.','1','−5/8','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','so-huu-ti');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-2','Số hữu tỉ','Tính 2/3 − 5/6.','["1/6","−3/6","−1/6","7/6"]','2','Đổi 2/3 thành 4/6, sau đó lấy 4/6 − 5/6 = −1/6.','2','−1/6','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-2');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-3','Số hữu tỉ','Tính (−3/2)².','["−9/4","6/4","3/4","9/4"]','3','Bình phương cả tử và mẫu, nên kết quả bằng 9/4.','3','9/4','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-3');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-4','Số hữu tỉ','Tìm x nếu x + 3/4 = 1/2.','["−1/4","1/4","5/4","−5/4"]','0','Trừ 3/4 ở hai vế, được x = 2/4 − 3/4 = −1/4.','1','−1/4','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-4');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-5','Số hữu tỉ','Tính 1 − (2/3)².','["1/9","5/9","4/9","7/9"]','1','Bình phương trước được 4/9. Hiệu là 9/9 − 4/9 = 5/9.','2','5/9','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-5');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-6','Số thực','Chu kỳ của 0,2(37) là gì?','["2","237","37","73"]','2','Chữ số 2 đứng trước phần lặp. Hai chữ số 37 lặp lại liên tiếp.','3','37','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-6');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-7','Số thực','Tính √121.','["−11","12","60,5","11"]','3','Vì 11 ≥ 0 và 11² = 121 nên √121 = 11.','1','11','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','so-thuc');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-8','Số thực','Tính giá trị tuyệt đối của −4,75.','["4,75","−4,75","0","4"]','0','Khoảng cách từ −4,75 đến 0 là 4,75.','2','4,75','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-8');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-9','Số thực','Số nguyên lớn nhất nhỏ hơn √53 là số nào?','["6","7","8","9"]','1','Vì 49 < 53 < 64 nên 7 < √53 < 8.','3','7','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-9');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-10','Góc và đường thẳng song song','Mỗi góc do tia phân giác của góc 74° tạo ra có số đo bao nhiêu độ?','["36","74","37","106"]','2','Lấy 74 chia 2, được 37°.','1','37','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-10');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-11','Góc và đường thẳng song song','Hai góc đồng vị đều bằng 68°. Hai đường bị cắt có quan hệ gì?','["Vuông góc","Cắt nhau","Trùng nhau","Song song"]','3','Áp dụng dấu hiệu nhận biết theo hai góc đồng vị bằng nhau.','2','Song song','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-11');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-12','Góc và đường thẳng song song','Hai góc trong cùng phía của hai đường song song có tổng bao nhiêu độ?','["180","90","270","360"]','0','Hai góc trong cùng phía bù nhau nên có tổng 180°.','3','180','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','goc-song-song');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-13','Góc và đường thẳng song song','Trong câu “Nếu hai góc đối đỉnh thì chúng bằng nhau”, điều nào là giả thiết?','["Hai góc bằng nhau","Hai góc đối đỉnh","Hai góc bù nhau","Hai góc kề nhau"]','1','Mệnh đề sau chữ “nếu” là giả thiết.','1','Hai góc đối đỉnh','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-13');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-14','Góc và đường thẳng song song','Góc kề bù với góc 123° có số đo bao nhiêu độ?','["47","67","57","123"]','2','Lấy 180° − 123° = 57°.','2','57','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-14');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-15','Tam giác bằng nhau','Tam giác có hai góc 39° và 84°. Góc còn lại bằng bao nhiêu độ?','["47","67","123","57"]','3','Lấy 180 − 39 − 84 = 57.','3','57','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-15');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-16','Tam giác bằng nhau','Hai tam giác có các bộ cạnh tương ứng 4, 5, 6 cm. Dùng trường hợp nào?','["Cạnh–cạnh–cạnh","Cạnh–góc–cạnh","Góc–cạnh–góc","Cạnh huyền–góc nhọn"]','0','Ba cặp cạnh tương ứng có độ dài bằng nhau.','1','Cạnh–cạnh–cạnh','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-16');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-17','Tam giác bằng nhau','Trong tam giác ABC, góc xen giữa AB và AC là góc nào?','["Góc B","Góc A","Góc C","Không xác định"]','1','AB và AC có chung đỉnh A.','2','Góc A','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-17');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-18','Tam giác bằng nhau','Cạnh huyền nằm đối diện góc có số đo bao nhiêu độ?','["45","60","90","180"]','2','Cạnh huyền đối diện góc vuông 90°.','3','90','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-18');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-19','Tam giác bằng nhau','Tam giác cân có góc ở đỉnh là 46°. Một góc đáy bằng bao nhiêu độ?','["46","56","134","67"]','3','Hai góc đáy có tổng 134°, mỗi góc bằng 67°.','1','67','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-19');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-20','Tam giác bằng nhau','Nếu tam giác ABC bằng tam giác DEF thì BC ứng với cạnh nào?','["EF","DE","DF","AB"]','0','B ứng với E và C ứng với F, nên BC ứng với EF.','2','EF','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-20');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-21','Thu thập và biểu diễn dữ liệu','Màu yêu thích của mỗi học sinh thuộc loại dữ liệu nào?','["Dữ liệu định lượng","Dữ liệu định tính","Số đo","Tần số"]','1','Màu là thuộc tính, không phải kết quả của phép đếm hay phép đo.','3','Dữ liệu định tính','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-21');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-22','Thu thập và biểu diễn dữ liệu','Một nhóm chiếm 15% tổng thể. Góc ở tâm bằng bao nhiêu độ?','["15","45","54","60"]','2','Nhân 360 với 0,15 được 54°.','1','54','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-22');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-23','Thu thập và biểu diễn dữ liệu','Nhiệt độ tăng từ 18°C lên 26°C. Mức tăng là bao nhiêu độ?','["−8","18","44","8"]','3','Lấy giá trị sau trừ giá trị trước, 26 − 18 = 8.','2','8','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-23');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-24','Thu thập và biểu diễn dữ liệu','Trong 40 học sinh có 14 em đi xe đạp. Tỉ lệ phần trăm là bao nhiêu?','["35","14","26","40"]','0','Tính 14/40 × 100 = 35%.','3','35','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-24');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-25','Hoạt động thực hành, trải nghiệm','Hình vuông có bao nhiêu góc vuông?','["1","4","2","3"]','1','Bốn góc của hình vuông đều là góc vuông.','1','4','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-25');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-26','Hoạt động thực hành, trải nghiệm','Đổi 2,4 m ra xentimét.','["24","2,4","240","2400"]','2','Một mét bằng 100 cm, nên 2,4 m = 240 cm.','2','240','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-26');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-27','Tỉ lệ thức và đại lượng tỉ lệ','Tìm x biết x/12 = 5/6.','["5","6","15","10"]','3','Nhân hai vế với 12 được x = 10.','3','10','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-27');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-28','Tỉ lệ thức và đại lượng tỉ lệ','Biết x/2 = y/3 và x + y = 35. Tìm x.','["14","7","21","35"]','0','Tỉ số chung là 35/(2+3) = 7, suy ra x = 14.','1','14','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-28');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-29','Tỉ lệ thức và đại lượng tỉ lệ','Ba quyển vở giá 24 nghìn đồng. Sáu quyển cùng loại giá bao nhiêu nghìn đồng?','["12","48","24","72"]','1','Số quyển gấp đôi nên số tiền cũng gấp đôi.','2','48','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-29');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-30','Tỉ lệ thức và đại lượng tỉ lệ','Bốn máy giống nhau làm việc xong trong 9 giờ. Sáu máy cần bao nhiêu giờ?','["4","9","6","13,5"]','2','Khối lượng công việc là 4 × 9 = 36 máy-giờ. Chia cho 6 được 6 giờ.','3','6','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-30');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-31','Tỉ lệ thức và đại lượng tỉ lệ','Với quãng đường cố định, tốc độ tăng gấp đôi thì thời gian thay đổi thế nào?','["Tăng gấp đôi","Không đổi","Tăng gấp bốn","Giảm còn một nửa"]','3','Tốc độ nhân thời gian bằng quãng đường không đổi.','1','Giảm còn một nửa','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-31');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-32','Biểu thức đại số và đa thức một biến','Tính 2x² − 3 khi x = −2.','["5","−11","1","13"]','0','Ta có x² = 4 nên 2 × 4 − 3 = 5.','2','5','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-32');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-33','Biểu thức đại số và đa thức một biến','Tìm bậc của 6x⁴ − x² + 2.','["2","4","6","0"]','1','Số mũ lớn nhất xuất hiện là 4.','3','4','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-33');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-34','Biểu thức đại số và đa thức một biến','Hệ số của x trong (2x + 1) − (5x − 4) là bao nhiêu?','["3","7","−3","−7"]','2','Hệ số của x là 2 − 5 = −3.','1','−3','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-34');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-35','Biểu thức đại số và đa thức một biến','Hệ số của x² trong (2x + 1)(3x − 2) bằng bao nhiêu?','["1","5","−4","6"]','3','Chỉ tích 2x × 3x tạo ra hạng tử 6x².','2','6','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-35');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-36','Biểu thức đại số và đa thức một biến','Rút gọn 12x⁵ : 3x².','["4x³","4x⁷","9x³","4x²"]','0','Chia 12 cho 3 và lấy số mũ 5 − 2 = 3.','3','4x³','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-36');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-37','Biểu thức đại số và đa thức một biến','Tìm nghiệm của 4x − 12.','["−3","3","4","12"]','1','Giải 4x − 12 = 0, được x = 3.','1','3','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-37');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-38','Biến cố và xác suất','Gieo một xúc xắc sáu mặt. Biến cố ra mặt 8 thuộc loại nào?','["Chắc chắn","Ngẫu nhiên","Không thể","Đồng khả năng"]','2','Không có mặt nào mang số 8.','2','Không thể','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-38');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-39','Biến cố và xác suất','Xác suất gieo xúc xắc công bằng ra số chia hết cho 3 là bao nhiêu?','["1/6","1/2","2/3","1/3"]','3','Có hai mặt thuận lợi là 3 và 6, nên xác suất là 2/6 = 1/3.','3','1/3','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-39');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-40','Biến cố và xác suất','Túi chỉ có bi đỏ. Xác suất lấy được bi màu xanh là bao nhiêu?','["0","1","1/2","1/3"]','0','Không thể lấy bi xanh do trong túi không có bi xanh.','1','0','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-40');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-41','Quan hệ giữa các yếu tố trong tam giác','Trong tam giác ABC có góc A lớn nhất, cạnh dài nhất là cạnh nào?','["AB","BC","AC","Không xác định"]','1','Cạnh BC đối diện với góc A.','2','BC','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-41');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-42','Quan hệ giữa các yếu tố trong tam giác','AH vuông góc với d tại H, B thuộc d và khác H. Đoạn nào ngắn hơn AB?','["AB","Cả hai bằng nhau","AH","Không xác định"]','2','AH là đường vuông góc, còn AB là một đường xiên.','3','AH','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-42');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-43','Quan hệ giữa các yếu tố trong tam giác','Bộ độ dài nào tạo thành tam giác?','["2, 3, 5","1, 4, 6","2, 2, 5","4, 5, 8"]','3','Tổng 4 + 5 = 9 lớn hơn cạnh dài nhất 8.','1','4, 5, 8','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-43');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-44','Quan hệ giữa các yếu tố trong tam giác','Trung tuyến AM dài 15 cm. Trọng tâm cách A bao nhiêu cm?','["10","5","9","15"]','0','Lấy 15 × 2/3 = 10 cm.','2','10','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-44');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-45','Quan hệ giữa các yếu tố trong tam giác','Trực tâm của tam giác vuông nằm ở đâu?','["Trung điểm cạnh huyền","Đỉnh góc vuông","Trọng tâm","Ngoài tam giác"]','1','Hai cạnh góc vuông đồng thời là hai đường cao và cắt nhau tại đỉnh góc vuông.','3','Đỉnh góc vuông','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-45');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-46','Quan hệ giữa các yếu tố trong tam giác','Ba đường trung tuyến của tam giác cắt nhau tại điểm nào?','["Trực tâm","Tâm nội tiếp","Trọng tâm","Tâm ngoại tiếp"]','2','Giao điểm ba trung tuyến được gọi là trọng tâm.','1','Trọng tâm','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-46');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-47','Một số hình khối trong thực tiễn','Tính thể tích hình hộp 3 cm × 4 cm × 7 cm, theo cm³.','["14","42","94","84"]','3','Nhân 3 × 4 × 7 = 84.','2','84','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-47');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-48','Một số hình khối trong thực tiễn','Lăng trụ có diện tích đáy 18 cm² và chiều cao 5 cm. Thể tích theo cm³ là bao nhiêu?','["90","23","45","180"]','0','Nhân 18 × 5 = 90 cm³.','3','90','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-48');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-49','Một số hình khối trong thực tiễn','Chu vi đáy là 16 cm và chiều cao là 9 cm. Diện tích xung quanh theo cm² là bao nhiêu?','["25","144","72","288"]','1','Nhân chu vi đáy 16 với chiều cao 9 được 144.','1','144','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-49');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-50','Hoạt động thực hành, trải nghiệm','Nên chọn biểu đồ nào để mô tả xu hướng nhiệt độ trong một tuần?','["Biểu đồ hình quạt","Sơ đồ cây","Biểu đồ đoạn thẳng","Trục số"]','2','Nối điểm theo thứ tự ngày giúp quan sát xu hướng thay đổi của nhiệt độ.','2','Biểu đồ đoạn thẳng','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-50');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,level,short_answer,hint,lesson_id) VALUES ('bt-51','Hoạt động thực hành, trải nghiệm','Trong 30 lần tung đồng xu có 17 lần ra sấp. Tần suất sấp là bao nhiêu?','["13/30","1/2","17/13","17/30"]','3','Lấy số lần ra sấp chia tổng số lần tung.','3','17/30','Xem lại quy tắc ở phần lý thuyết của bài tương ứng.','chuong-trinh-51');
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-1','Số hữu tỉ và số thực','Tính −3/7 + 2/7.','["1/7","−1/7","−5/7","5/7"]','1','Cộng tử số khi mẫu chung.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-2','Số hữu tỉ và số thực','Số nào vô tỉ?','["√16","√13","1/3","−2"]','1','13 không là số chính phương.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-3','Số hữu tỉ và số thực','Làm tròn 4,286 đến hàng phần trăm.','["4,28","4,29","4,3","4,2"]','1','Chữ số hàng phần nghìn là 6.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-4','Số hữu tỉ và số thực','Tính (−2/3)³.','[]','0','Lũy thừa bậc lẻ giữ dấu âm.','−8/27',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-5','Số hữu tỉ và số thực','Tìm x nếu x − 7/8 = 1/4.','[]','0','Cộng 7/8 vào hai vế.','9/8',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-6','Số hữu tỉ và số thực','Tính giá trị tuyệt đối của −3,4 rồi cộng √49.','[]','0','Giá trị tuyệt đối là 3,4 và căn bằng 7.','10,4',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-7','Số hữu tỉ và số thực','Tính 5/9 − 1/3.','["4/9","2/9","−2/9","4/6"]','1','Quy đồng mẫu 9.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-8','Số hữu tỉ và số thực','Tính √196.','["−14","14","13","16"]','1','Bình phương 14 được 196.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-9','Số hữu tỉ và số thực','Chu kỳ của 2,(56) là gì?','["2","56","256","65"]','1','Nhóm 56 lặp lại sau dấu phẩy.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-10','Số hữu tỉ và số thực','Số nào lớn nhất?','["−3/8","−1/8","−1/2","−9/8"]','1','Trong các số âm đã cho, −1/8 gần 0 nhất.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-11','Số hữu tỉ và số thực','Giá trị tuyệt đối của số nào bằng 6?','["−12","−6","0","3"]','1','Khoảng cách từ −6 đến 0 là 6.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-1-12','Số hữu tỉ và số thực','Tìm số nguyên nhỏ nhất lớn hơn √91.','[]','0','Ta có 9² < 91 < 10².','10',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-1','Hình học và dữ liệu','Một góc kề bù với góc 72° có số đo bao nhiêu độ?','["18","72","108","118"]','2','Tổng bằng 180°.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-2','Hình học và dữ liệu','Tam giác cân có góc đỉnh 38°. Một góc đáy bằng bao nhiêu độ?','["38","52","71","142"]','2','Chia 180 − 38 cho 2.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-3','Hình học và dữ liệu','Chọn biểu đồ thể hiện cơ cấu của một tổng thể.','["Đoạn thẳng","Trục số","Hình quạt tròn","Sơ đồ cây"]','2','Mỗi phần quạt là một tỉ lệ.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-4','Hình học và dữ liệu','Một nhóm chiếm 35% hình quạt. Góc ở tâm bằng bao nhiêu độ?','[]','0','Nhân 360 với 0,35.','126',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-5','Hình học và dữ liệu','Hai góc của một tam giác đo được 44° và 67°. Góc thứ ba bằng bao nhiêu độ?','[]','0','Lấy 180 − 44 − 67.','69',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-6','Hình học và dữ liệu','Lớp có 36 học sinh, 9 em chọn bơi. Tỉ lệ chọn bơi là bao nhiêu phần trăm?','[]','0','Tính 9/36 × 100.','25',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-7','Hình học và dữ liệu','Tia phân giác của một góc 86° chia góc thành các góc bao nhiêu độ?','["41","46","43","53"]','2','Mỗi góc bằng một nửa 86°.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-8','Hình học và dữ liệu','Dấu hiệu nào đủ để nhận biết hai đường thẳng song song?','["Hai góc kề nhau","Hai góc đối đỉnh","Hai góc so le trong bằng nhau","Hai góc bất kỳ đều nhọn"]','2','Đây là dấu hiệu nhận biết hai đường song song.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-9','Hình học và dữ liệu','Hai tam giác có ba cạnh tương ứng bằng nhau. Dùng trường hợp nào?','["Góc–góc–góc","Cạnh–góc–cạnh","Cạnh–cạnh–cạnh","Góc–cạnh–góc"]','2','Ba cặp cạnh tương ứng bằng nhau.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-10','Hình học và dữ liệu','Biểu đồ đoạn thẳng phù hợp nhất cho dữ liệu nào?','["Tỉ lệ ba loại trái cây","Tên của học sinh","Chiều cao cây theo tuần","Màu yêu thích"]','2','Có thể thấy xu hướng qua các mốc thời gian.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-11','Hình học và dữ liệu','Hai góc đối đỉnh có quan hệ gì?','["Luôn bù nhau","Luôn phụ nhau","Bằng nhau","Không thể bằng nhau"]','2','Hai góc đối đỉnh có cùng số đo.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-2-12','Hình học và dữ liệu','Từ 35 lên 49 học sinh, số học sinh tăng bao nhiêu phần trăm?','[]','0','Chênh lệch 14 chia giá trị ban đầu 35.','40',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-1','Tỉ lệ, đại số và xác suất','Nếu y = 3x thì y thay đổi thế nào khi x tăng gấp đôi?','["Giảm một nửa","Không đổi","Tăng gấp ba","Tăng gấp đôi"]','3','Hai đại lượng tỉ lệ thuận.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-2','Tỉ lệ, đại số và xác suất','Bậc của đa thức 8 − 2x³ là bao nhiêu?','["0","2","8","3"]','3','Số mũ lớn nhất là 3.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-3','Tỉ lệ, đại số và xác suất','Gieo xúc xắc công bằng. Xác suất mặt 5 xuất hiện là bao nhiêu?','["1/5","1/3","5/6","1/6"]','3','Một trong sáu kết quả đồng khả năng.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-4','Tỉ lệ, đại số và xác suất','Tìm x nếu x/15 = 4/5.','[]','0','Nhân hai vế với 15.','12',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-5','Tỉ lệ, đại số và xác suất','Tính 3a² − a tại a = −3.','[]','0','Tính 3 × 9 + 3.','30',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-6','Tỉ lệ, đại số và xác suất','Hộp có 5 bi đỏ và 7 bi xanh. Lấy ngẫu nhiên một bi. Xác suất lấy bi xanh là bao nhiêu?','[]','0','Có 7 trong tổng số 12 bi.','7/12',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-7','Tỉ lệ, đại số và xác suất','Nếu y tỉ lệ nghịch với x và x tăng gấp 3 thì y thay đổi thế nào?','["Tăng gấp ba","Tăng gấp chín","Không đổi","Còn một phần ba"]','3','Tích xy không đổi.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-8','Tỉ lệ, đại số và xác suất','Hệ số của x² trong 7x² − 4x + 1 là gì?','["2","−4","1","7"]','3','Hệ số là số nhân với x².',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-9','Tỉ lệ, đại số và xác suất','Tính (2x)(3x²).','["5x³","6x²","6x⁴","6x³"]','3','Nhân hệ số và cộng số mũ.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-10','Tỉ lệ, đại số và xác suất','Biến cố nào là biến cố chắc chắn khi gieo xúc xắc?','["Ra số chẵn","Ra mặt 6","Ra số lớn hơn 6","Ra một số nhỏ hơn 7"]','3','Sáu mặt đều mang số từ 1 đến 6.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-11','Tỉ lệ, đại số và xác suất','Nghiệm của 2x + 8 là số nào?','["4","−2","8","−4"]','3','Giải 2x + 8 = 0.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-3-12','Tỉ lệ, đại số và xác suất','Sáu người hoàn thành công việc trong 10 ngày. Mười người cùng năng suất cần bao nhiêu ngày?','[]','0','Tích số người và số ngày bằng 60.','6',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-1','Quan hệ trong tam giác và hình khối','Bộ ba nào là độ dài ba cạnh tam giác?','["5, 6, 10","2, 3, 5","1, 2, 4","3, 3, 7"]','0','5 + 6 lớn hơn 10.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-2','Quan hệ trong tam giác và hình khối','Ba đường cao của tam giác cắt nhau tại đâu?','["Trực tâm","Trọng tâm","Tâm nội tiếp","Tâm ngoại tiếp"]','0','Trực tâm là điểm đồng quy của ba đường cao.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-3','Quan hệ trong tam giác và hình khối','Hình lập phương có bao nhiêu cạnh?','["12","6","8","10"]','0','Có bốn cạnh đáy dưới, bốn cạnh đáy trên và bốn cạnh bên.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-4','Quan hệ trong tam giác và hình khối','Trung tuyến dài 21 cm. Tính khoảng cách từ đỉnh đến trọng tâm theo cm.','[]','0','Tính 21 × 2/3.','14',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-5','Quan hệ trong tam giác và hình khối','Tính thể tích hình hộp có kích thước 8 cm, 3 cm và 5 cm theo cm³.','[]','0','Nhân 8 × 3 × 5.','120',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-6','Quan hệ trong tam giác và hình khối','Lăng trụ đứng có đáy diện tích 24 cm² và chiều cao 11 cm. Tính thể tích theo cm³.','[]','0','Nhân 24 × 11.','264',0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-7','Quan hệ trong tam giác và hình khối','Tam giác có góc B lớn nhất. Cạnh nào dài nhất?','["AC","AB","BC","Không xác định"]','0','AC đối diện góc B.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-8','Quan hệ trong tam giác và hình khối','Đường vuông góc đến một đường thẳng có độ dài thế nào so với đường xiên?','["Ngắn hơn","Dài hơn","Bằng nhau","Luôn gấp đôi"]','0','Đoạn vuông góc ngắn nhất.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-9','Quan hệ trong tam giác và hình khối','Tam giác có ba đường trung trực đồng quy tại đâu?','["Tâm ngoại tiếp","Trọng tâm","Trực tâm","Tâm nội tiếp"]','0','Điểm này cách đều ba đỉnh.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-10','Quan hệ trong tam giác và hình khối','Lăng trụ đứng có chiều cao 8 cm và diện tích đáy 6 cm². Thể tích theo cm³ là bao nhiêu?','["48","14","24","96"]','0','Nhân diện tích đáy với chiều cao.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-11','Quan hệ trong tam giác và hình khối','Một hình hộp chữ nhật có bao nhiêu mặt?','["6","4","8","12"]','0','Có ba cặp mặt đối diện.',NULL,0);
INSERT INTO questions (id,topic,prompt,choices,correct,explanation,short_answer,practice) VALUES ('de-4-12','Quan hệ trong tam giác và hình khối','Tính diện tích toàn phần theo cm² của lập phương cạnh 7 cm.','[]','0','Có 6 mặt, mỗi mặt diện tích 49 cm².','294',0);
INSERT INTO exams VALUES ('kiem-tra-1','Số hữu tỉ và số thực','45','["de-1-1","de-1-2","de-1-3","de-1-4","de-1-5","de-1-6","de-1-7","de-1-8","de-1-9","de-1-10","de-1-11","de-1-12"]','1');
INSERT INTO exams VALUES ('kiem-tra-2','Hình học và dữ liệu','45','["de-2-1","de-2-2","de-2-3","de-2-4","de-2-5","de-2-6","de-2-7","de-2-8","de-2-9","de-2-10","de-2-11","de-2-12"]','1');
INSERT INTO exams VALUES ('kiem-tra-3','Tỉ lệ, đại số và xác suất','45','["de-3-1","de-3-2","de-3-3","de-3-4","de-3-5","de-3-6","de-3-7","de-3-8","de-3-9","de-3-10","de-3-11","de-3-12"]','1');
INSERT INTO exams VALUES ('kiem-tra-4','Quan hệ trong tam giác và hình khối','45','["de-4-1","de-4-2","de-4-3","de-4-4","de-4-5","de-4-6","de-4-7","de-4-8","de-4-9","de-4-10","de-4-11","de-4-12"]','1');
INSERT INTO exams VALUES ('kiem-tra-5','Đề kiểm tra cuối học kỳ I','90','["de-1-1","de-1-2","de-1-3","de-1-4","de-1-5","de-1-6","de-1-7","de-1-8","de-1-9","de-1-10","de-1-11","de-1-12","de-2-1","de-2-2","de-2-3","de-2-4","de-2-5","de-2-6","de-2-7","de-2-8","de-2-9","de-2-10","de-2-11","de-2-12"]','1');
INSERT INTO exams VALUES ('kiem-tra-6','Đề kiểm tra cuối học kỳ II','90','["de-3-1","de-3-2","de-3-3","de-3-4","de-3-5","de-3-6","de-3-7","de-3-8","de-3-9","de-3-10","de-3-11","de-3-12","de-4-1","de-4-2","de-4-3","de-4-4","de-4-5","de-4-6","de-4-7","de-4-8","de-4-9","de-4-10","de-4-11","de-4-12"]','1');
