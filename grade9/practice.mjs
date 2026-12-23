// Server-only question bank. Each problem has a prompt, a hint and a marking guide.
const sessions = {
  2: {
    topic: 1, lesson: 24, title: "Bảng ghép nhóm và biểu đồ thiếu dữ kiện",
    instruction: "Khôi phục tổng mẫu trước, chú ý đầu mút từng nhóm. Dùng tỉ lệ để kiểm tra phát biểu.",
    answer: 72,
    questions: [
      ["Nhóm [15,20) có 15 em, chiếm 25%. Tính góc quạt (độ) của nhóm khác có 12 em.","Góc quạt tỉ lệ với tần số tương đối.","Cỡ mẫu 15/0,25=60 nên góc quạt bằng 12/60 × 360° = 72°."],
      ["Thời gian đọc sách theo phút có ba nhóm [0,15), [15,30), [30,45) với tần số 8, 17, 15. Tính tỉ lệ từng nhóm. Bạn đọc đúng 30 phút thuộc nhóm nào?","Chú ý dấu ngoặc ở đầu mút.","Tổng 40. Tỉ lệ là 20%, 42,5%, 37,5%. Mốc 30 thuộc nhóm cuối vì nhóm thứ hai không chứa 30."],
      ["Trong khảo sát có 18 bạn đi bộ, chiếm 30%. Có 24 bạn đi xe đạp, còn lại đi xe buýt. Tính cỡ mẫu và góc quạt biểu diễn xe buýt.","Góc quạt bằng tỉ lệ nhân 360°.","Cỡ mẫu 18/0,3=60. Đi xe buýt có 60−18−24=18 bạn nên góc quạt bằng 0,3·360°=108°."],
      ["Các nhóm [0,10), [10,20), [20,30), [30,40) có tần số 6, x, 12, 4. Nhóm thứ ba chiếm 30%. Tìm x, lập bảng tần số tương đối và vẽ biểu đồ cột.","Tìm tổng từ 12 và 30%.","N=12/0,3=40 nên x=18. Vẽ bốn cột liền nhau theo thứ tự nhóm với độ cao 15%, 45%, 30%, 10%. Tổng bằng 100%."],
      ["Điểm kiểm tra thuộc [0,5), [5,7), [7,9), [9,10] có tỉ lệ 10%, 25%, 45%, 20%. Có 26 em từ 7 trở lên. Tính tần số từng nhóm. Có thể khẳng định ít nhất một nửa lớp đạt từ 8 không?","Điểm 8 nằm trong nhóm nào?","65% ứng với 26 nên N=40. Tần số 4,10,18,8. Nếu cả 18 em nhóm ba đều đạt 7 thì chỉ 8 em đạt từ 8. Không thể kết luận."],
      ["Khối A có 60 học sinh, 40% đọc sách trên 30 phút/ngày. Khối B có 90 học sinh, góc quạt biểu diễn nhóm này là 108°. Tính tỉ lệ chung. Cần thêm ít nhất bao nhiêu bạn mới đều đọc trên 30 phút để tỉ lệ chung đạt 40%?","Tổng số học sinh cũng tăng.","A có 24, B có 90·108/360=27 bạn. Tỉ lệ chung 51/150=34%. Giải (51+n)/(150+n)≥0,4 được n≥15. Thêm 15 bạn thì 66/165=40%."]
    ]
  },
  3: {
    topic: 1, lesson: 26, title: "Không gian mẫu và biến cố đối",
    instruction: "Đánh dấu từng vật và kiểm tra các kết quả có đồng khả năng trước khi lấy tỉ số.",
    answer: 14,
    questions: [
      ["Có bao nhiêu số từ 1 đến 30 chia hết cho 3 hoặc 5?","Loại phần đếm trùng.","10+6−2=14 vì có hai bội của 15."],
      ["Rút một thẻ từ 1 đến 60. Tính xác suất thẻ là bội của 6 nhưng không là bội của 9.","Bội chung nhỏ nhất là 18.","Có 10 bội của 6 và 3 bội chung của 6,9. Xác suất 7/60."],
      ["Một lớp có 12 bạn thích bóng đá, 15 bạn thích cầu lông và 5 bạn thích cả hai. Chọn đều một trong 32 bạn. Tính xác suất thích ít nhất một môn.","Không đếm hai lần nhóm giao.","Có 12+15−5=22 bạn. Xác suất 22/32=11/16."],
      ["Gieo hai xúc xắc cân đối khác màu. Tính xác suất tổng bằng 8 và xác suất tổng ít nhất 10. Vì sao không coi mọi tổng là đồng khả năng?","Liệt kê cặp theo thứ tự màu.","Có 36 cặp. Tổng 8 có (2,6),(3,5),(4,4),(5,3),(6,2) nên xác suất 5/36. Tổng 10,11,12 có 3+2+1 cặp nên xác suất 1/6. Số cặp tạo mỗi tổng khác nhau."],
      ["Từ các chữ số 1, 2, 3, 4 chọn ngẫu nhiên lần lượt hai chữ số khác nhau để lập số có hai chữ số. Tính xác suất số chẵn và lớn hơn 20, rồi tính xác suất số chia hết cho 3.","Liệt kê theo chữ số hàng chục.","Có 12 số đồng khả năng. Số chẵn lớn hơn 20 gồm 24,32,34,42 nên xác suất 1/3. Các số chia hết cho 3 là 12,21,24,42 nên cũng là 1/3."],
      ["Một túi có 3 bi đỏ và 2 bi xanh cùng kích thước. Rút ngẫu nhiên hai bi không hoàn lại. Tính xác suất cùng màu. Nếu thêm đúng một bi, chọn màu nào để xác suất cùng màu lớn hơn?","Đánh số từng viên và đếm các cặp không xét thứ tự.","Có 5·4/2=10 cặp, cùng màu có 3+1=4 cặp. Xác suất 2/5. Thêm đỏ có (6+1)/15=7/15. Thêm xanh có (3+3)/15=6/15. Chọn đỏ."]
    ]
  },
  4: {
    topic: 2, lesson: 11, title: "Điều kiện, liên hợp và rút gọn nhiều phân thức",
    instruction: "Đặt t=√x. Liệt kê giá trị loại trước khi khử mẫu. Thử lại trên biểu thức gốc.",
    answer: 3,
    questions: [
      ["Với x=9, tính (x−1)/(√x−1) − 4/(√x+1).","Phân tích x−1.","Tại x=9, kết quả 8/2−4/4=3."],
      ["Với x>0, x≠4, rút gọn A=1/(√x−2)+1/(√x+2). Tính A khi x=9.","Quy đồng bằng x−4.","Tử chung là √x+2+√x−2=2√x. Vậy A=2√x/(x−4), A(9)=6/5."],
      ["Cho P=(x−4)/(√x−2) − 6/(√x+1). Tìm điều kiện và giải P=3.","Đặt t=√x, nhân hai vế với t+1.","x≥0, x≠4. P=t+2−6/(t+1). P=3 tương đương (t−1)(t+1)=6 nên t=√7, x=7 thỏa mãn."],
      ["Cho A=(1/(√x−1)−1/(√x+1))·(x−1)/√x. Tìm điều kiện, rút gọn và tìm x nguyên sao cho A≥1. Tìm tiếp x trong số đó để A nguyên.","Quy đồng trước khi khử mẫu.","x>0, x≠1. Hiệu bằng 2/(x−1) nên A=2/√x. A≥1 cho 0<x≤4, chọn x=2,3,4. Vì 1≤A<2 với ba số này nên chỉ A=1 khi x=4."],
      ["Cho B=(√x+1)/(√x−1) − 4√x/(x−1). Tìm điều kiện, chứng minh B=(√x−1)/(√x+1). Tìm x để B=1/3.","Quy đồng bằng x−1.","x≥0, x≠1. Tử chung (√x+1)²−4√x=(√x−1)². Rút gọn rồi nhân chéo được 3√x−3=√x+1 nên x=4."],
      ["Cho A=(1/(√x−2)+1/(√x+2)) : (√x/(x−4)). Tìm điều kiện, chứng minh A không đổi. Thay dấu cộng bằng dấu trừ được B, tìm x để A+B=3.","Phép chia còn đòi hỏi số chia khác 0.","x>0, x≠4. Tổng bằng 2√x/(x−4) nên A=2. Hiệu bằng 4/(x−4) nên B=4/√x. A+B=3 cho √x=4 hay x=16."]
    ]
  },
  5: {
    topic: 2, lesson: 11, title: "So sánh và giải bất phương trình chứa căn",
    instruction: "Xét dấu mẫu, giữ điều kiện khi nhân chéo và đối chiếu nghiệm nguyên.",
    answer: 4,
    questions: [
      ["Có bao nhiêu số nguyên x≥0 thỏa (√x−2)/(√x+1)<0?","Mẫu luôn dương.","√x<2 nên x thuộc {0,1,2,3}."],
      ["Tìm mọi số nguyên x để B=√(x+2)/√(7−x) xác định và B≥1. Trong các giá trị ấy, khi nào B nguyên?","Bình phương hai vế rồi liệt kê x.","Điều kiện −2≤x<7. B≥1 tương đương x+2≥7−x nên x≥5/2. Các số nguyên là 3,4,5,6. B² lần lượt là 5/4, 2, 7/2, 8. Không số nào là bình phương của số nguyên."],
      ["Rút gọn A=(x−9)/(√x−3) rồi tìm x để A<7 và A nguyên.","Giữ điều kiện loại x=9.","A=√x+3 với x≥0, x≠9. Do 3≤A<7, thử A=3,4,5,6 được x=0,1,4,9. Loại 9."],
      ["Với x≥0, x≠9, rút gọn A=(x−9)/(√x−3) rồi so sánh A với 2√x.","Xét hiệu.","A=√x+3. Hiệu bằng 3−√x nên A lớn hơn khi 0≤x<9, nhỏ hơn khi x>9. Không có dấu bằng."],
      ["Tìm x≥0 để 2/(√x−1)≥1. Từ đó tìm tổng các nghiệm nguyên.","Xét mẫu âm trước.","x<1 thì vế trái âm, x=1 bị loại. Khi x>1 có √x≤3. Các nghiệm nguyên từ 2 đến 9 có tổng 44."],
      ["Đặt t=√x. Với P=(t+2)/(t−2) − 8/(t²−4), tìm miền xác định, rút gọn và giải P≤2.","Sau khi quy đồng, so sánh tử với hai lần mẫu.","t≥0, t≠2. P=(t²+4t−4)/(t²−4). P−2=(−t²+4t+4)/(t²−4). Tử đổi dấu tại 2+2√2 trên miền t≥0. Do đó 0≤t<2 hoặc t≥2+2√2, tức 0≤x<4 hoặc x≥12+8√2."]
    ]
  },
  6: {
    topic: 3, lesson: 4, title: "Lập hệ từ số lượng và giá tiền",
    instruction: "Chọn hai ẩn, ghi đơn vị và điều kiện nguyên. Thử lại cả hai phương trình.",
    answer: 8,
    questions: [
      ["Bán 26 vé giá 40 hoặc 65 nghìn, thu 1,24 triệu đồng. Có mấy vé đắt?","Nếu toàn vé rẻ thì thu 1040 nghìn.","Mỗi vé đắt tăng 25 nghìn nên có (1240−1040)/25=8 vé."],
      ["Tìm số có hai chữ số, tổng chữ số bằng 11 và số đảo lớn hơn số ban đầu 27.","Viết số ban đầu là 10a+b.","a+b=11 và 9(b−a)=27. Suy ra b−a=3 nên a=4, b=7. Số 47 có 74−47=27."],
      ["Ba quyển vở và hai bút giá 42 nghìn, hai vở và năm bút giá 61 nghìn. Tìm đơn giá và số tiền mua 4 vở, 3 bút.","Khử số bút bằng bội chung 10.","3x+2y=42, 2x+5y=61. Lấy 5 lần phương trình đầu trừ 2 lần phương trình sau được 11x=88. Vở 8, bút 9 nghìn. Tổng cần trả 59 nghìn."],
      ["Hai tổ có 70 người. Chuyển 5 người từ tổ 1 sang tổ 2 thì số người tổ 2 bằng 3/4 số người tổ 1. Kiểm tra dữ kiện và tìm số ban đầu.","Tổng sau chuyển vẫn là 70.","Đặt x+y=70, 4(y+5)=3(x−5). Sau chuyển hai tổ có 40 và 30 người. Ban đầu là 45 và 25 người."],
      ["Hai mặt hàng tổng giá 1,2 triệu. Sau khi giảm lần lượt 20% và 10%, khách trả 1,02 triệu. Nếu đổi mức giảm cho nhau rồi giảm thêm 5% trên hóa đơn mới, khách trả bao nhiêu?","Đổi về nghìn đồng, giải hệ trước.","x+y=1200, 0,8x+0,9y=1020. Suy ra x=y=600. Đổi mức giảm vẫn thu 1020 nghìn. Giảm thêm 5% còn 969 nghìn."],
      ["Một rạp bán 80 vé giá 50 và 80 nghìn, thu 5,2 triệu. Hôm sau giảm giá vé đắt 10%, vẫn bán 80 vé. Muốn thu ít nhất như hôm trước cần bán ít nhất bao nhiêu vé đắt? So sánh hai ngày.","Đổi tiền về nghìn đồng. Ngày sau mỗi vé đắt tăng doanh thu thêm 22 nghìn so với vé rẻ.","Ngày đầu 50(80−x)+80x=5200 nên x=40. Ngày sau 4000+22y≥5200 nên y≥600/11. Cần ít nhất 55 vé đắt, tăng 15 vé, thu 5210 nghìn."]
    ]
  },
  7: {
    topic: 3, lesson: 22, title: "Chuyển động và thay đổi vận tốc",
    instruction: "Lập bảng từng chặng. Đổi phút sang giờ trước khi lập phương trình và loại nghiệm không thực tế.",
    answer: 30,
    questions: [
      ["Đi 90 km, nếu tăng tốc 15 km/h thì đến sớm 1 giờ. Tính tốc độ ban đầu (km/h).","Lấy hiệu thời gian.","90/x−90/(x+15)=1 cho x=30 hoặc −45, nhận 30."],
      ["Hai xe cách nhau 210 km đi ngược chiều, gặp sau 2 giờ. Xe thứ nhất nhanh hơn xe thứ hai 15 km/h. Tìm vận tốc và vị trí gặp.","Tổng vận tốc bằng quãng đường chia thời gian.","x+y=105, x−y=15 nên x=60, y=45 km/h. Gặp cách nơi xe thứ nhất xuất phát 120 km."],
      ["Hai xe cùng đi 150 km. Xe nhanh hơn 10 km/h đến sớm 30 phút. Tìm hai vận tốc.","Đổi 30 phút thành 0,5 giờ.","150/x−150/(x+10)=1/2 cho x(x+10)=3000. Chọn x=50, loại −60. Hai vận tốc 50 và 60 km/h."],
      ["Một xe đi 60 km rồi quay về theo cùng đường, khi về chậm hơn 10 km/h. Tổng thời gian chạy 5 giờ. Tính vận tốc lúc đi.","Gọi vận tốc đi x>10.","60/x+60/(x−10)=5 cho x²−34x+120=0. Hai nghiệm 30 và 4. Loại 4 nên đi 30 km/h, về 20 km/h."],
      ["Ca nô đi xuôi 24 km rồi ngược 24 km hết 5 giờ. Nước chảy 2 km/h. Tính vận tốc riêng và thời gian mỗi lượt.","Hai vận tốc thực là x+2 và x−2.","Với x>2, 24/(x+2)+24/(x−2)=5 nên 5x²−48x−20=0. Chọn x=10, loại −0,4. Xuôi 2 giờ, ngược 3 giờ."],
      ["Một xe dự định đi 120 km với vận tốc không đổi. Sau 40 km xe nghỉ 20 phút, sau đó tăng 8 km/h và đến đúng giờ. Tìm vận tốc dự định và tổng thời gian.","Chỉ xét 80 km cuối. Tăng tốc phải bù 1/3 giờ.","80/x−80/(x+8)=1/3 cho x(x+8)=1920. Nghiệm dương x=40 km/h. Dự định 3 giờ. Kiểm tra 1+1/3+80/48=3 giờ."]
    ]
  },
  8: {
    topic: 6, lesson: 28, title: "Chứng minh tứ giác nội tiếp bằng đường kính",
    instruction: "Phát hiện hai góc vuông cùng chắn một đoạn, chỉ ra tâm rồi mới suy ra góc bằng nhau.",
    answer: 10,
    questions: [
      ["ABC nhọn, hai đường cao BE, CF và BC=20. Tính bán kính đường tròn qua B,C,E,F.","Xét góc BEC và BFC.","Hai góc đều vuông nên đường kính BC=20, bán kính bằng 10."],
      ["Cho P ngoài đường tròn tâm O, kẻ tiếp tuyến PA, PB. Chứng minh OAPB nội tiếp và tính bán kính đường tròn này khi OA=7, PA=24.","Đường kính cần tìm là OP.","OA vuông góc AP và OB vuông góc BP nên hai góc vuông cùng chắn OP. OP=√(49+576)=25, bán kính 12,5."],
      ["ABC nhọn có các đường cao AD, BE cắt tại H. Chứng minh CDHE nội tiếp và góc HDE bằng góc HCE.","Đường kính nào chứa H ở một đầu?","CDH=CEH=90° nên D,E thuộc đường tròn đường kính CH. Góc HDE và HCE cùng chắn cung HE."],
      ["ABC vuông tại A, AH là đường cao. Hạ HD, HE lần lượt vuông góc AB, AC. Chứng minh ADHE nội tiếp và DE=AH.","Đếm các góc vuông.","Ba góc A,D,E vuông nên ADHE là hình chữ nhật. Hai đường chéo bằng nhau và có trung điểm chung cách đều bốn đỉnh."],
      ["ABC nhọn, hai đường cao BD, CE. Chứng minh BCDE nội tiếp và AD·AC=AE·AB. Cho AB=10, AC=12, AD=5, tính DE/BC.","Chứng minh ΔADE ∼ ΔABC.","BDC=BEC=90° nên nội tiếp đường kính BC. ADE và CDE bù nhau nên ADE=CBE=ABC. Góc A chung cho AD/AB=AE/AC=DE/BC. Suy ra hệ thức và tỉ số 1/2."],
      ["Trong tam giác nhọn ABC, các đường cao AD, BE, CF đồng quy tại H. Chứng minh BDHF và CDHE nội tiếp, rồi chứng minh DA là phân giác của góc FDE.","So sánh FDH với FBH và HDE với HCE.","BDH=BFH=90° nên nội tiếp đường kính BH. CDH=CEH=90° nên nội tiếp đường kính CH. FDH=FBH=90°−BAC và HDE=HCE=90°−BAC. Hai tia DH và DA trùng nhau nên có kết luận."]
    ]
  },
  9: {
    topic: 6, lesson: 27, title: "Góc nội tiếp, cung và dây bằng nhau",
    instruction: "Ghi rõ cung bị chắn và vị trí đỉnh trước khi suy ra hai góc bằng nhau.",
    answer: 48,
    questions: [
      ["ABCD nội tiếp theo thứ tự, góc BAC=28°, CAD=20°. Tính số đo góc BAD theo độ rồi suy ra góc BCD. Nhập số đo góc BAD.","Cộng hai góc tại A.","BAD=28°+20°=48°, góc BCD bù BAD nên bằng 132°."],
      ["ABCD nội tiếp theo thứ tự. Biết góc BAC=32°, CAD=25°. Tính góc BDC, CBD, BAD và BCD.","Ghép các góc cùng chắn cung BC và CD.","BDC=32°, CBD=25°. BAD=32°+25°=57°. Góc đối BCD=123°."],
      ["ABCD nội tiếp theo thứ tự, AB=AD. Chứng minh AC phân giác BCD. Nếu góc BAD=104°, tính góc BCA.","So sánh hai cung AB và AD không chứa C.","Hai dây bằng nhau cho hai cung tương ứng bằng nhau, suy ra BCA=ACD. Góc BCD=76° nên BCA=38°."],
      ["Hai dây AB và CD song song trong đường tròn, A,B,C,D theo thứ tự. Chứng minh AD=BC và AC=BD.","Dùng AC làm cát tuyến rồi so sánh các cung.","Góc BAC bằng ACD do so le trong, suy ra cung BC bằng AD nên hai dây bằng nhau. Cộng cung AB vào hai cung bằng nhau được cung ABC bằng DAB, suy ra AC=BD."],
      ["Hình thang ABCD nội tiếp có AB song song CD. Chứng minh AD=BC. Nếu AB=6, CD=14, chiều cao 3, tính diện tích và cạnh bên.","So sánh góc ACD và CAB.","Hai góc so le trong bằng nhau chắn hai cung AD, BC nên AD=BC. Hạ hai đường cao, mỗi đoạn đáy thừa bằng (14−6)/2=4. Cạnh bên 5, diện tích 30."],
      ["Cho đường kính AB của (O), C khác A,B trên đường tròn. Tia phân giác ACB cắt đường tròn lần nữa tại D. Chứng minh DA=DB, OD vuông góc AB và tính CD khi AC=6, BC=8.","D là trung điểm cung AB không chứa C. Kẻ đường cao CH xuống AB.","Hai góc ACD, DCB bằng nhau nên DA=DB. O và D thuộc trung trực AB. AB=10, OD=5, CH=48/10=4,8 và AH=36/10=3,6. OH=1,4. C và D khác phía AB nên CD²=1,4²+(4,8+5)²=98. Vậy CD=7√2."]
    ]
  },
  10: {
    topic: 1, lesson: 25, title: "Xác suất hai bước và đếm không lặp",
    instruction: "Phân biệt có hoàn lại và không hoàn lại. Ghi cặp theo thứ tự nếu hai lượt được phân biệt.",
    answer: 20,
    questions: [
      ["Từ 5 thẻ khác nhau rút lần lượt hai thẻ không hoàn lại. Có bao nhiêu cặp có thứ tự?","Sau lần đầu còn 4 thẻ.","5·4=20 cặp."],
      ["Hộp thứ nhất có thẻ 1,2,3. Hộp thứ hai có thẻ 1,2,3,4. Rút đều một thẻ từ mỗi hộp. Tính xác suất tích lẻ và tổng lẻ.","Phân loại chẵn và lẻ.","Có 12 cặp. Tích lẻ có 2·2=4 cặp nên xác suất 1/3. Tổng lẻ có 2·2+1·2=6 cặp nên xác suất 1/2."],
      ["Hai xúc xắc khác màu được gieo độc lập. Tính xác suất tích chia hết cho 6.","Dùng biến cố không chia hết cho 2 hoặc không chia hết cho 3.","Trong 36 cặp có 9 cặp cùng lẻ và 16 cặp đều không là bội 3. Giao có 4 cặp chỉ dùng 1,5. Còn 36−9−16+4=15 cặp, xác suất 5/12."],
      ["Chọn hai số khác nhau từ 1 đến 8 một cách đều. Tính xác suất tổng chia hết cho 4.","Ghép các nhóm dư 0 với 0, 1 với 3 và 2 với 2.","Có 8·7/2=28 cặp. Nhóm 0 cho (4,8), nhóm 2 cho (2,6), ghép 1 và 3 có 2·2=4 cặp. Xác suất 6/28=3/14."],
      ["Một túi có 4 bi xanh, 3 bi đỏ. Rút hai bi liên tiếp. So sánh xác suất cùng màu khi có hoàn lại và không hoàn lại.","Đếm theo màu của lượt đầu.","Có hoàn lại được (4²+3²)/49=25/49. Không hoàn lại được (4·3+3·2)/42=3/7. Hoàn lại làm tăng xác suất thêm 4/49."],
      ["Rút hai thẻ khác nhau từ 1 đến 10. Người A thắng nếu tổng là số chẵn, B thắng nếu tổng lẻ. Trò chơi có công bằng không? Nếu thêm thẻ 11 thì sao?","Tổng lẻ cần đúng một thẻ chẵn.","Ban đầu 45 cặp có 25 tổng lẻ và 20 tổng chẵn nên B lợi hơn. Thêm 11 có 55 cặp, 6·5=30 tổng lẻ, 25 tổng chẵn. Vẫn không công bằng."]
    ]
  },
  11: {
    topic: 2, lesson: 11, title: "Điều kiện để biểu thức nhận giá trị nguyên",
    instruction: "Phân biệt x thực và x nguyên. Đặt phân thức bằng k rồi tìm miền giá trị của k trước khi thử.",
    answer: 3,
    questions: [
      ["Có bao nhiêu x thực không âm để 3/(√x+1) nguyên?","Giá trị dương không vượt 3.","Các giá trị 1,2,3 ứng với x=4; 1/4; 0."],
      ["Tìm x thực để 4/(√x+1) nguyên. Nếu x nguyên thì còn bao nhiêu nghiệm?","Thử các giá trị từ 1 đến 4.","Đặt biểu thức bằng k, x=(4/k−1)². Với k=1,2,3,4 có x=9,1,1/9,0. Ba nghiệm nguyên."],
      ["Tìm mọi số thực x≥0 để 6/(√x+3) là số nguyên. Một bạn loại x=0, hãy đánh giá.","Xét cả dấu bằng của cận trên.","Biểu thức thuộc (0,2]. Bằng 1 khi x=9 và bằng 2 khi x=0. Loại 0 là sai."],
      ["Tìm x nguyên không âm để (2√x+7)/(√x+1) nguyên.","Tách phần nguyên rồi xét các giá trị của phân thức còn lại.","Biểu thức bằng 2+5/(√x+1). Phần sau nhận k=1,2,3,4,5. Từ x=(5/k−1)² lần lượt được 16,9/4,4/9,1/16,0. Chọn 16,0."],
      ["Cho A=(√x+2)/(√x−2) và B=1+4/(√x−2). Chứng minh A=B trên miền xác định. Tìm mọi x nguyên không âm để A nguyên.","Khi A nguyên, chứng minh √x hữu tỉ rồi xét các ước của 4.","x≥0, x≠4. Tách tử thành √x−2+4 được A=B. Vì A≠1 nên √x=2+4/(A−1) hữu tỉ. Căn hữu tỉ của số nguyên là số nguyên. Đặt t=√x, t−2 thuộc {−2,−1,1,2,4}. Suy ra x thuộc {0,1,9,16,36}."],
      ["Cho x≥0, x≠1. Đặt A=(√x+1)/(√x−1), B=(√x−1)/(√x+1). Tìm x để cả hai cùng nguyên. So sánh A+B với 2 khi x>1.","Hai số nguyên có tích 1 chỉ có thể là cặp nào?","AB=1 nên A=B=1 hoặc A=B=−1. A=1 vô nghiệm, A=−1 cho x=0. Khi x>1, A+B−2=4/(x−1)>0 nên tổng lớn hơn 2."]
    ]
  },
  12: {
    topic: 3, lesson: 4, title: "Năng suất và công việc chung",
    instruction: "Chọn ẩn là năng suất khi lập hệ, hoặc thời gian khi lập phương trình. Kiểm tra đơn vị phần việc mỗi giờ.",
    answer: 15,
    questions: [
      ["Hai vòi chung đầy bể trong 6 giờ. Vòi đầu riêng hết 10 giờ. Vòi sau riêng cần bao nhiêu giờ?","Lấy năng suất chung trừ năng suất vòi đầu.","1/6−1/10=1/15 nên cần 15 giờ."],
      ["Hai đội cùng làm xong trong 8 ngày, đội A làm riêng hết 12 ngày. Nếu A làm trước 3 ngày rồi nghỉ, B cần mấy ngày nữa?","Tìm năng suất B.","B làm 1/8−1/12=1/24 mỗi ngày. Sau 3 ngày A làm được 1/4 nên B cần 24·3/4=18 ngày."],
      ["Một tổ làm 360 sản phẩm. Nếu mỗi ngày thêm 6 sản phẩm thì sớm 2 ngày. Tìm năng suất dự định.","Lấy hiệu hai thời gian.","360/x−360/(x+6)=2, x>0. x(x+6)=1080 nên x=30, loại −36. Thời gian 12 ngày giảm còn 10."],
      ["Hai vòi cùng mở đầy bể trong 4 giờ. Vòi đầu chảy riêng nhanh hơn vòi thứ hai 6 giờ. Tìm thời gian từng vòi.","Đặt thời gian là x và x+6.","1/x+1/(x+6)=1/4 cho x²−2x−24=0. Nhận 6, loại −4. Hai vòi cần 6 giờ, 12 giờ."],
      ["Cùng làm thì hai tổ hoàn thành việc sau 6 ngày. Thực tế A làm riêng 4 ngày, B làm riêng 3 ngày thì xong 7/12 việc. Tìm thời gian mỗi tổ làm riêng. Sau đó cần làm chung thêm bao lâu?","Đặt ẩn là phần việc mỗi ngày.","a+b=1/6, 4a+3b=7/12. Trừ 3 lần phương trình đầu được a=1/12, b=1/12. Mỗi tổ cần 12 ngày. Phần còn 5/12 cần (5/12)/(1/6)=2,5 ngày."],
      ["Hai vòi cùng chảy đầy bể trong 3 giờ. Nếu mở vòi A 2 giờ rồi khóa và mở vòi B trong 4 giờ thì được 5/6 bể. Tìm thời gian từng vòi chảy riêng. Nếu cùng mở 1 giờ rồi chỉ để A chảy thì cần bao lâu nữa?","Lập hệ theo năng suất giờ.","a+b=1/3 và 2a+4b=5/6. Suy ra b=1/12, a=1/4. A cần 4 giờ, B cần 12 giờ. Còn 2/3 bể, A làm trong 8/3 giờ tức 2 giờ 40 phút."]
    ]
  },
  13: {
    topic: 4, lesson: 21, title: "Viète và biểu thức đối xứng",
    instruction: "Kiểm tra điều kiện có nghiệm. Biểu diễn mọi tổng và tích qua S, P, không giải phương trình nếu đề không yêu cầu.",
    answer: 19,
    questions: [
      ["Hai nghiệm của x²−5x+3=0 có tổng bình phương bằng bao nhiêu?","Dùng S²−2P.","Δ=13>0, S=5 và P=3 nên kết quả 19."],
      ["Không giải x²−7x+10=0, tính tổng nghịch đảo hai nghiệm và bình phương hiệu hai nghiệm.","Gọi tổng S, tích P.","Δ=9>0, S=7, P=10. Tổng nghịch đảo S/P=7/10. Bình phương hiệu S²−4P=9."],
      ["Hai nghiệm a,b của x²−9x+14=0. Một bạn kết luận a²+b²=81. Sửa lỗi rồi tính (a−b)².","Phải trừ hai lần tích.","S=9, P=14. a²+b²=81−28=53, (a−b)²=81−56=25."],
      ["Với a,b là hai nghiệm x²−8x+11=0, tính 1/(a−1)+1/(b−1) không tìm nghiệm.","Quy đồng rồi dùng Viète.","Δ=20>0. Tử bằng a+b−2=6. Mẫu ab−a−b+1=4 khác 0. Kết quả 3/2."],
      ["Cho hai nghiệm a,b của 2x²−5x+1=0. Tính a³+b³ và a/b+b/a.","Dùng S³−3PS và (S²−2P)/P.","Δ=17>0, S=5/2, P=1/2. Tổng lập phương 125/8−15/4=95/8. Tổng tỉ số (25/4−1)/(1/2)=21/2."],
      ["Hai nghiệm a,b của x²−4x+2=0. Không giải phương trình, tính a⁴+b⁴ và (a³−b³)/(a−b).","Bình phương tổng hai bình phương. Phân tích hiệu lập phương.","Δ=8>0 nên a≠b. S=4, P=2, a²+b²=12. Tổng bậc bốn bằng 12²−2·2²=136. Thương bằng a²+ab+b²=14."]
    ]
  },
  14: {
    topic: 4, lesson: 21, title: "Lập phương trình mới và biến đổi nghiệm",
    instruction: "Tính tổng, tích của cặp số mới. Kiểm tra các mẫu khác 0 trước khi lấy nghịch đảo.",
    answer: 10,
    questions: [
      ["Hai nghiệm a,b của x²−6x+5=0. Tìm tổng hai số a+2 và b+2.","Dùng a+b.","6+4=10."],
      ["Lập phương trình bậc hai có hai nghiệm 2+√3 và 2−√3. Từ đó lập phương trình có nghiệm là bình phương hai số trên.","Tính tổng và tích mới.","S=4, P=1 nên x²−4x+1=0. Hai bình phương có tổng 14, tích 1 nên phương trình là x²−14x+1=0."],
      ["Cho a,b là nghiệm x²−7x+3=0. Lập phương trình có nghiệm 1/a,1/b.","Tổng nghịch đảo bằng S/P.","P=3≠0, S=7. Tổng mới 7/3, tích mới 1/3. Nhân với 3 được 3x²−7x+1=0."],
      ["Cho a,b là nghiệm x²−3x−2=0. Lập phương trình có hai nghiệm 2a−1, 2b−1.","Khai triển tích mới.","Tổng 2S−2=4. Tích 4P−2S+1=−13. Phương trình x²−4x−13=0."],
      ["Cho a,b là nghiệm x²−5x+2=0. Lập phương trình có nghiệm a/b và b/a. So sánh hai nghiệm mới với 1.","Dùng tổng bình phương và tích mới bằng 1.","a,b dương phân biệt do Δ=17, S=5, P=2. Tổng mới 21/2, tích 1. Phương trình 2x²−21x+2=0. Hai nghiệm dương khác nhau, tích bằng 1 nên một nghiệm nhỏ hơn 1 và một lớn hơn 1."],
      ["Với a,b là hai nghiệm x²−6x+7=0, lập phương trình có nghiệm (a+1)/(a−1), (b+1)/(b−1). Tìm tổng bình phương của hai số mới.","Mẫu chung bằng P−S+1.","Δ=8, mẫu chung 7−6+1=2. Tổng mới (2P−2)/2=6, tích mới (P+S+1)/2=7. Phương trình vẫn là x²−6x+7=0. Tổng bình phương 36−14=22."]
    ]
  },
  15: {
    topic: 5, lesson: 30, title: "Hình trụ, diện tích vật liệu và dung tích",
    instruction: "Phân biệt kích thước trong và ngoài, diện tích có nắp và không nắp. Chỉ làm tròn ở kết quả cuối.",
    answer: 10,
    questions: [
      ["Bình trụ bán kính đáy 6 cm. Đổ thêm 360π cm³ nước. Mực nước tăng bao nhiêu cm nếu không tràn?","Chia cho diện tích đáy.","360π/(36π)=10 cm."],
      ["Một xô hình trụ bán kính 12 cm cao 25 cm. Mỗi lần múc 80% dung tích. Cần ít nhất bao nhiêu lần để đủ 100 lít?","Đổi cm³ sang lít rồi làm tròn lên.","Mỗi lần 0,8·π·144·25/1000=2,88π lít. 11 lần được khoảng 99,53 lít nên cần 12 lần."],
      ["Thùng trụ bán kính 20 cm cao 40 cm. Tính lượng nước khi đầy 75% và số chai 1,5 lít cần để chứa hết.","Đổi đơn vị rồi làm tròn lên.","Lượng nước 0,75·π·400·40/1000=12π lít. Số chai cần là số nguyên nhỏ nhất ≥8π, tức 26."],
      ["Một hình trụ cao 12 cm, bán kính 7 cm. Tính số lít nước thực có nếu chứa 85% thể tích, làm tròn đến 0,01 lít.","Tính cm³ trước.","V nước=0,85·π·49·12=499,8π cm³, xấp xỉ 1,57 lít."],
      ["Một ống trụ rỗng dài 2 m, đường kính ngoài 12 cm, thành dày 1 cm. Tính thể tích vật liệu và khối lượng nếu mỗi cm³ nặng 2,5 g.","Đưa về cm và trừ hai thể tích.","R=6, r=5, chiều dài 200 cm. V=π(36−25)·200=2200π cm³. Khối lượng 5500π g=5,5π kg, xấp xỉ 17,28 kg."],
      ["Thùng trụ hở nắp có bán kính 20 cm, cao 50 cm. Làm 30 thùng, mỗi thùng cần thêm 8% diện tích lý thuyết cho mối nối. Mỗi tấm kim loại rộng 1,2 m². Tìm số tấm tối thiểu, bỏ qua hao hụt khác.","Cộng một đáy, tính tổng rồi làm tròn lên.","Mỗi thùng cần (2000π+400π)·1,08 cm². Tổng là 7,776π m². Chia 1,2 được 6,48π≈20,36 nên cần 21 tấm."]
    ]
  },
  16: {
    topic: 6, lesson: 28, title: "Tam giác đồng dạng và hệ thức tích",
    instruction: "Ghi đúng thứ tự đỉnh. Từ tỉ lệ cạnh, biến đổi thành hệ thức tích và kiểm tra xem hai đoạn có cùng nằm trên một cát tuyến hay không.",
    answer: 6,
    questions: [
      ["ABCD nội tiếp, hai đường chéo giao tại I. IA=3, IC=8, IB=4. Tính ID.","So sánh IAB và IDC.","Góc đối đỉnh và góc cùng chắn cung BC cho ΔIAB ∼ ΔIDC. Suy ra IA·IC=IB·ID nên ID=6."],
      ["Hai dây AB và CD cắt nhau tại I trong đường tròn. Chứng minh IA·IB=IC·ID.","Ghép ΔIAC với ΔIDB.","Góc AIC và DIB đối đỉnh. Góc IAC và IDB cùng chắn cung BC. Đồng dạng cho IA/ID=IC/IB."],
      ["ABCD nội tiếp, AC và BD cắt tại I. Chứng minh ΔIAB ∼ ΔIDC. Nếu IA=6, ID=4 và diện tích IDC bằng 12, tính diện tích IAB.","Diện tích biến đổi theo bình phương tỉ số cạnh.","IAB=IDC vì cùng chắn cung BC, AIB=DIC do đối đỉnh. Tỉ số đồng dạng 6/4=3/2, diện tích IAB=12·9/4=27."],
      ["Trong tam giác nhọn ABC có AB<AC, hai đường cao BE, CF. Chứng minh BCEF nội tiếp, ΔAEF ∼ ΔABC và AE·AC=AF·AB. Nếu AB=6, AC=9, AE=4, tính EF/BC và AF.","Dùng góc ngoài tại E và góc A chung.","BEC=BFC=90° nên nội tiếp. Góc AEF bù CEF nên bằng CBF=ABC. Góc A chung cho đồng dạng, suy ra AE/AB=AF/AC=EF/BC. Vậy AE·AC=AF·AB, EF/BC=2/3 và AF=6."],
      ["ABCD nội tiếp, AB và CD kéo dài gặp tại P với P,A,B và P,D,C theo thứ tự. Chứng minh ΔPAD ∼ ΔPCB rồi suy ra hệ thức tích. Nếu PA=3, AB=9 và PD=4, tính CD.","Góc PAD là góc ngoài tại A.","PAD bù BAD nên bằng BCD=PCB (góc tại C). Góc P chung cho PA/PC=PD/PB, tức PA·PB=PD·PC. PB=12, PC=9 nên CD=5."],
      ["Hai dây AB, CD vuông góc tại I bên trong (O). Chứng minh IA²+IB²+IC²+ID²=4R². Gợi ý thêm sau khi thử: xét trung điểm hai dây.","Gọi M,N là trung điểm AB, CD. Dùng IA²+IB²=2(IM²+AM²).","OM vuông góc AB và ON vuông góc CD nên IM=ON, IN=OM (cũng đúng khi một dây là đường kính). Tổng bằng 2(ON²+AM²+OM²+CN²)=2(OA²+OC²)=4R²."]
    ]
  },
  17: {
    topic: 2, lesson: 11, title: "Cực trị của phân thức chứa căn",
    instruction: "Dùng biến phụ không âm. Chứng minh cận và chỉ rõ giá trị x đạt dấu bằng.",
    answer: 4,
    questions: [
      ["Tìm giá trị nhỏ nhất của x−6√x+13 với x≥0.","Hoàn thành bình phương.","(√x−3)²+4≥4, đạt khi x=9."],
      ["Cho A=√((x−2)²)+√((x+1)²). Viết A khi x<−1, khi −1≤x≤2 và khi x>2. Tìm giá trị nhỏ nhất.","Hai điểm đổi dấu là −1 và 2.","A="],
      ["Với x>0, tìm giá trị nhỏ nhất của √x+9/√x và giá trị x tương ứng.","Trừ đi 6 rồi quy đồng.","Biểu thức trừ 6 bằng (√x−3)²/√x≥0. Giá trị nhỏ nhất 6 tại x=9."],
      ["Cho P=√x/(x+4), x≥0. Tìm giá trị lớn nhất và giải P=1/5.","So sánh x+4 với 4√x.","(√x−2)²≥0 nên P≤1/4, đạt ở x=4. Đặt t=√x, t²−5t+4=0 cho t=1 hoặc 4 nên x=1 hoặc 16."],
      ["Với x≥0, tìm miền giá trị của (2√x+1)/(√x+3). Tìm x để biểu thức nguyên.","Tách thành 2 trừ một phân thức dương.","P=2−5/(√x+3). Vì mẫu từ 3 trở lên nên 1/3≤P<2. Mọi k trong khoảng này đạt khi √x=5/(2−k)−3. Số nguyên duy nhất là 1, ứng với x=4."],
      ["Cho A=(x+3)/(√x+1), x≥0. Tìm giá trị nhỏ nhất. Tìm mọi m để A=m có hai nghiệm x phân biệt không âm.","Đặt t=√x. Xét tổng, tích và biệt thức của phương trình theo t.","A−2=(t−1)²/(t+1)≥0, đạt 2 tại x=1. Phương trình t²−mt+3−m=0 cần Δ=(m−2)(m+6)>0, m≥0, 3−m≥0. Vậy 2<m≤3. Tại m=3 có t=0 và 3 đều hợp lệ."]
    ]
  },
  18: {
    topic: 3, lesson: 4, title: "Hệ phương trình về phần trăm và hỗn hợp",
    instruction: "Lập hai phương trình bảo toàn tổng lượng và lượng thành phần. Chú ý mốc tính phần trăm.",
    answer: 60,
    questions: [
      ["Pha 200 g dung dịch 8% từ hai loại 15% và 5%. Cần bao nhiêu gam loại 15%?","Thay phần còn lại bằng 200−x.","0,15x+0,05(200−x)=16 nên x=60 g."],
      ["Hai sản phẩm có tổng giá gốc 800 nghìn. Giảm lần lượt 10% và 20% thì khách trả 680 nghìn. Tính giá gốc mỗi sản phẩm.","Lập hệ tổng tiền trước và sau.","x+y=800 và 0,9x+0,8y=680. Trừ 0,8 lần phương trình đầu được 0,1x=40. Mỗi sản phẩm 400 nghìn."],
      ["Trộn bao nhiêu gam dung dịch muối 5% và 15% để được 600 g dung dịch 9%? Nếu bay hơi 60 g nước, nồng độ mới là bao nhiêu?","Khối lượng muối không đổi.","x+y=600, 0,05x+0,15y=54. Suy ra x=360 g, y=240 g. Sau bay hơi còn 540 g, nồng độ 54/540=10%."],
      ["Hai trường có 500 học sinh dự thi, tỉ lệ đỗ lần lượt 84% và 90%, tổng cộng 438 em đỗ. Tính số dự thi và số đỗ từng trường.","Đặt ẩn là hai số dự thi.","x+y=500, 0,84x+0,9y=438. Lấy phương trình thứ hai trừ 0,84 lần phương trình đầu cho 0,06y=18. Có 200 và 300 em, đỗ 168 và 270 em."],
      ["Tổng tiền trước thuế của hai mặt hàng là 7 triệu. Thuế lần lượt 8% và 10%, tổng tiền sau thuế là 7,62 triệu. Nếu cả hai cùng chịu thuế 8% thì giảm bao nhiêu tiền? Tìm giá gốc từng mặt hàng.","Chênh lệch đến từ mặt hàng thứ hai.","x+y=7, 0,08x+0,1y=0,62. Nếu cùng 8% thì thuế bằng 0,56 triệu. Chênh 0,06 triệu bằng 0,02y, suy ra y=3, x=4 triệu. Tiết kiệm 60 nghìn."],
      ["Một bể có 40 lít dung dịch 20%. Rút x lít rồi thêm đúng x lít nước, trộn đều. Lặp lại một lần nữa, nồng độ còn 11,25%. Tính x, giả sử thể tích cộng được.","Mỗi lần lượng chất tan còn lại nhân cùng một hệ số.","Với 0≤x≤40, nồng độ sau hai lần là 20%(1−x/40)². Tỉ số 11,25/20=9/16 nên 1−x/40=3/4, tức x=10 lít. Sau lần đầu nồng độ 15%, sau lần hai 11,25%."]
    ]
  },
  19: {
    topic: 4, lesson: 21, title: "Tham số và dấu hai nghiệm",
    instruction: "Tách ba bước xét biệt thức, kiểm tra dấu tổng và tích, sau đó mới dùng điều kiện phụ.",
    answer: 5,
    questions: [
      ["Tìm m để x²−6x+m=0 có hai nghiệm phân biệt với tổng bình phương bằng 26.","Tính 36−2m.","36−2m=26 nên m=5. Δ=16>0."],
      ["Với x²−2mx+m−2=0, chứng minh luôn có hai nghiệm phân biệt. Tìm m để hai nghiệm trái dấu.","Xét Δ và dấu tích.","Δ=4(m²−m+2)=4[(m−1/2)²+7/4]>0. Hai nghiệm trái dấu khi m−2<0, tức m<2."],
      ["Xét x²−2(m+1)x+m²−1=0. Phân loại số nghiệm theo m. Tìm m để phương trình có nghiệm x=2 và xác định nghiệm còn lại.","Tính Δ rồi thay x=2 vào phương trình gốc.","Δ=8(m+1) nên vô nghiệm khi m<−1, nghiệm kép khi m=−1 và hai nghiệm phân biệt khi m>−1. Thay 2 được m²−4m−1=0, tức m=2±√5. Nghiệm còn lại 2(m+1)−2=2m."],
      ["Cho x²−(m+2)x+2m=0 có hai nghiệm phân biệt a,b. Tìm m để a²+b²=13. Với các m đó tính (a+1)(b+1).","Đừng quên điều kiện hai nghiệm phân biệt.","Δ=(m−2)² nên m≠2. Theo Viète, a²+b²=(m+2)²−4m=m²+4, suy ra m=±3. Biểu thức bằng 2m+m+2+1=3m+3, lần lượt bằng 12 và −6."],
      ["Tìm m để x²−(m+3)x+2m+2=0 có hai nghiệm dương phân biệt, nghiệm lớn gấp đôi nghiệm nhỏ.","Phân tích phương trình thành nhân tử và xét cả hai thứ tự.","(x−2)(x−m−1)=0. Điều kiện m>−1, m≠1. Nếu m+1=4 thì m=3. Nếu 2=2(m+1) thì m=0. Cả hai thỏa."],
      ["Tìm m để x²−2(m+1)x+m²+2m−3=0 có hai nghiệm đều lớn hơn 1. Tìm thêm m nguyên nhỏ nhất thỏa điều kiện.","Đặt y=x−1, hai nghiệm y phải dương.","Phương trình y²−2my+m²−4=0 có Δ=16. Cần 2m>0 và m²−4>0, suy ra m>2. Giá trị nguyên nhỏ nhất 3."]
    ]
  },
  20: {
    topic: 6, lesson: 17, title: "Tiếp tuyến, cát tuyến và hình chiếu",
    instruction: "Khai thác tam giác vuông tạo bởi tiếp tuyến và bán kính. Khi dùng tỉ số, ghi rõ hai tam giác đồng dạng.",
    answer: 25,
    questions: [
      ["Từ P kẻ tiếp tuyến PA với (O;5), PO=13. H là hình chiếu A trên PO. Tính OH·OP.","Áp dụng hệ thức lượng trong tam giác OAP.","ΔOHA ∼ ΔOAP nên OH·OP=OA²=25."],
      ["Hai tiếp tuyến MA, MB với (O;5) tạo góc AMB=60°. Tính OM, MA và diện tích OAMB.","OM chia đôi góc giữa hai tiếp tuyến.","Trong tam giác OAM vuông tại A, sin30°=5/OM nên OM=10. MA=5√3. Diện tích hai tam giác vuông bằng 5·5√3=25√3."],
      ["Từ P ngoài (O;6), OP=10, kẻ tiếp tuyến PA, PB. Gọi H=OP∩AB. Chứng minh OH·OP=OA² và tính AB.","AB vuông góc OP. So sánh ΔOHA và ΔOAP.","Hai tam giác vuông đồng dạng vì chung góc O. OH/OA=OA/OP nên OH=3,6. AH=√(36−3,6²)=4,8. Vì H là trung điểm AB nên AB=9,6."],
      ["Từ M kẻ tiếp tuyến MT và cát tuyến MAB. MT=12, AB=10. Tìm MA.","Đặt MA=x>0, MB=x+10.","Tam giác MTA và MBT đồng dạng do góc chung và góc tạo bởi tiếp tuyến với dây. x(x+10)=144 nên (x−8)(x+18)=0, MA=8."],
      ["Đường tròn tâm O bán kính 6, P cách O 10. Kẻ tiếp tuyến PA, PB và cát tuyến PCD. H=AB∩OP. Chứng minh PC·PD=PH·PO rồi tính PH.","Từ tam giác vuông OAP suy ra hệ thức chiếu lên OP.","PA=PB, OA=OB nên AB vuông góc OP. ΔPHA ∼ ΔPAO nên PH·PO=PA². ΔPAC ∼ ΔPDA cho PA²=PC·PD. PA²=100−36=64 nên PH=6,4."],
      ["Cho nửa đường tròn đường kính AB. Hai tiếp tuyến tại A và B cắt tiếp tuyến tại điểm C trên nửa đường tròn lần lượt ở M,N. Chứng minh MN=MA+NB, góc MON vuông và MA·NB=OA².","Dùng tính chất hai tiếp tuyến và đường cao OC của tam giác MON.","MA=MC, NB=NC và C nằm giữa M,N nên có tổng cần tìm. OM, ON phân giác hai góc kề bù AOC, COB nên vuông góc. OC vuông góc MN, do đó MC·CN=OC²=OA²."]
    ]
  },
  21: {
    topic: 5, lesson: 31, title: "Hình nón, đường sinh và khai triển",
    instruction: "Vẽ thiết diện qua trục để phân biệt chiều cao và đường sinh. Khi cuộn quạt tròn, độ dài cung bằng chu vi đáy.",
    answer: 10,
    questions: [
      ["Một nón có thể tích 96π cm³, cao 8 cm. Tìm độ dài đường sinh theo cm.","Tìm r² từ thể tích.","r²=3·96/8=36, l=√(36+64)=10."],
      ["Hình nón có bán kính 6 cm và đường sinh 10 cm. Một bạn dùng 10 làm chiều cao để tính thể tích. Tính thể tích đúng và tỉ lệ phần trăm sai lệch so với kết quả đúng.","Tìm chiều cao bằng Pythagore.","h=√(100−36)=8. Thể tích đúng 96π cm³, sai 120π cm³. Sai lệch 24/96=25%."],
      ["Đổ nước đầy từ nón bán kính 6 cm cao 15 cm vào bình trụ bán kính 5 cm cao 10 cm. Tính mực nước và lượng còn có thể thêm.","Bảo toàn thể tích.","V nón=180π cm³. Mực nước 180π/(25π)=7,2 cm. Có thể thêm 250π−180π=70π cm³."],
      ["Một mô hình gồm trụ bán kính 3 cm, cao 8 cm và nón cùng đáy, cao 4 cm gắn trên trụ. Tính thể tích, diện tích ngoài kể cả đáy dưới, rồi tính lượng sơn cho 100 mô hình nếu 1 ml phủ 50 cm².","Không tính đáy chung. Đường sinh nón bằng 5.","V=72π+12π=84π cm³. S=48π+15π+9π=72π cm². Cần 100·72π/50=144π ml, ít nhất 453 ml nếu lấy tròn mililít."],
      ["Cắt một hình quạt bán kính 15 cm, góc ở tâm 144°, cuộn thành nón không chồng mép. Tính bán kính đáy, chiều cao và thể tích nón.","Bán kính quạt trở thành đường sinh.","Cung dài 2π·15·144/360=12π cm nên r=6 cm. h=√(225−36)=3√21 cm. V=36π√21 cm³."],
      ["Một phễu nón ngược cao 24 cm, bán kính miệng 12 cm. Nước cao 12 cm tính từ đỉnh. Nước chiếm bao nhiêu phần trăm dung tích? Cần thêm bao nhiêu ml để nước cao 18 cm?","Bán kính mặt nước tỉ lệ với chiều cao.","Khi h=12, r=6, V=144π cm³. Dung tích 1152π nên tỉ lệ 12,5%. Khi h=18, r=9, V=486π. Cần thêm 342π ml, xấp xỉ 1074 ml."]
    ]
  },
  22: {
    topic: 1, lesson: 24, title: "Dữ liệu ghép nhóm và quyết định từ xác suất",
    instruction: "Kết hợp bảng số liệu với mô hình chọn ngẫu nhiên. Không suy ra thông tin từng cá thể nếu bảng chỉ cho khoảng.",
    answer: 45,
    questions: [
      ["Tổng 80 bài, 12 bài dưới 5, 32 bài từ 5 đến dưới 8. Tính phần trăm bài từ 8 trở lên.","Tìm nhóm còn thiếu.","Có 80−12−32=36 bài, bằng 45%."],
      ["Thời gian đi học (phút) là 8, 10, 12, 17, 19, 20, 21, 25, 29, 30, 32, 35. Lập bảng ghép nhóm [0,10), [10,20), [20,30), [30,40). Tính xác suất chọn một bạn đi ít nhất 20 phút.","Đặt 10,20,30 vào đúng nhóm.","Tần số 1,4,4,3. Tần số tương đối lần lượt 1/12, 1/3, 1/3, 1/4. Xác suất 7/12."],
      ["Hai nhóm 9A, 9B có 30 và 40 bạn. Tỉ lệ đi xe đạp là 60% và 45%. Chọn đều một học sinh trong cả hai lớp và chọn đều một lớp rồi một bạn trong lớp đó có cùng xác suất gặp người đi xe đạp không?","Tính xác suất theo từng cách chọn.","Mỗi lớp có 18 bạn đi xe đạp. Cách thứ nhất 36/70=18/35, cách thứ hai (0,6+0,45)/2=0,525. Khác nhau vì cỡ lớp khác."],
      ["Số sách đọc trong tháng của 50 học sinh nhận giá trị 0,1,2,3 với tần số 5,a,b,10. Tổng sách là 85. Khôi phục bảng rồi tính góc quạt của nhóm đọc ít nhất hai cuốn.","Dùng tổng tần số và tổng số sách.","a+b=35 và a+2b=55 nên b=20, a=15. Nhóm đọc ít nhất hai cuốn có 30 bạn, góc quạt 30/50·360°=216°."],
      ["Hộp có thẻ 1 đến 20. Loại tất cả bội của 4. Rút đều một thẻ còn lại. So sánh xác suất gặp số nguyên tố trước và sau khi loại. Nếu loại tiếp một thẻ nguyên tố, xác suất mới bằng bao nhiêu?","Liệt kê số nguyên tố, kiểm tra xem có số nào bị loại lần đầu.","Có 8 số nguyên tố 2,3,5,7,11,13,17,19. Trước 8/20, sau 8/15 vì loại 5 hợp số. Bỏ tiếp một số nguyên tố còn 7/14=1/2."],
      ["Một túi chứa thẻ đỏ và xanh. Xác suất rút một thẻ đỏ là 3/5. Thêm 4 thẻ xanh thì xác suất đỏ bằng 1/2. Tìm số thẻ ban đầu từng màu. Từ túi ban đầu lấy đồng thời hai thẻ, tính xác suất khác màu.","Đặt số thẻ đỏ, xanh là 3k và 2k.","3k/(5k+4)=1/2 cho k=4, có 12 đỏ và 8 xanh. Có 20·19/2=190 cặp, 12·8=96 cặp khác màu. Xác suất 48/95."]
    ]
  },
  23: {
    topic: 3, lesson: 22, title: "Lập phương trình bậc hai từ kích thước, kế hoạch sản xuất",
    instruction: "Chọn ẩn có miền xác định cụ thể. Kiểm tra cả nghiệm dương lẫn tính nguyên của số ngày, số hàng.",
    answer: 12,
    questions: [
      ["Mảnh vườn có diện tích 216 m², dài hơn rộng 6 m. Tính chiều rộng theo mét.","Đặt x là chiều rộng.","x(x+6)=216 có nghiệm 12 và −18. Chọn 12."],
      ["Một khu vườn chữ nhật chu vi 54 m, diện tích 180 m². Tìm kích thước và chiều dài đường chéo.","Hai cạnh có tổng 27.","x(27−x)=180 cho x=12 hoặc 15. Hai cạnh 12 m và 15 m. Đường chéo √369=3√41 m."],
      ["Một xưởng làm 480 sản phẩm. Nếu tăng năng suất 8 sản phẩm/ngày và nghỉ một ngày giữa đợt thì vẫn xong sớm 2 ngày. Tìm năng suất dự định.","Thời gian thực làm giảm 3 ngày.","480/x−480/(x+8)=3 cho x(x+8)=1280. Nghiệm dương x=32. Dự kiến 15 ngày, thực làm 12 ngày cộng 1 ngày nghỉ là 13 ngày."],
      ["Một phòng xếp 240 ghế thành các hàng đều nhau. Nếu thêm 4 hàng và mỗi hàng bớt 3 ghế thì số ghế không đổi. Tính số hàng ban đầu.","Số ghế mỗi hàng là 240/x.","(x+4)(240/x−3)=240 nên x²+4x−320=0. Nhận 16, loại −20. Ban đầu 16 hàng, mỗi hàng 15 ghế."],
      ["Sân 24 m × 16 m làm lối đi rộng đều x ở phía trong bốn cạnh. Phần sân còn lại 240 m². Tính x và chi phí lát lối đi với giá 180 nghìn đồng/m².","Mỗi kích thước giảm 2x.","0<x<8. (24−2x)(16−2x)=240 nên x²−20x+36=0. Chọn x=2, loại 18. Lối đi 144 m², chi phí 25,92 triệu đồng."],
      ["Một đoàn thuê xe hết 12 triệu, chia đều mỗi người. Khi thêm 5 người, mỗi người giảm 120 nghìn. Tìm số người ban đầu và số tiền mỗi người sau đó. Nếu xe chỉ có 24 chỗ thì kế hoạch có khả thi không?","Đổi về nghìn và lấy hiệu chi phí.","12000/x−12000/(x+5)=120 nên x(x+5)=500. Nhận 20, loại −25. Sau thêm có 25 người, mỗi người 480 nghìn. Xe thiếu 1 chỗ."]
    ]
  },
  24: {
    topic: 5, lesson: 32, title: "Hình cầu, bán cầu và phần thể tích bị chiếm chỗ",
    instruction: "Vẽ các phần giao nhau. Dùng thể tích thực của vật chìm và nêu giả thiết nước không tràn.",
    answer: 3,
    questions: [
      ["Một quả cầu có thể tích 36π cm³. Nếu tăng thể tích lên tám lần thì bán kính tăng thêm bao nhiêu cm?","Thể tích tỉ lệ với lập phương bán kính.","Bán kính ban đầu 3 cm, sau 6 cm nên tăng 3 cm."],
      ["Bán kính quả bóng tăng 20%. Diện tích và thể tích tăng bao nhiêu phần trăm?","So sánh lũy thừa bậc hai và ba.","Diện tích nhân 1,2²=1,44 nên tăng 44%. Thể tích nhân 1,2³=1,728 nên tăng 72,8%."],
      ["Thả chìm hoàn toàn một quả cầu bán kính 3 cm vào bình trụ bán kính 6 cm đủ cao. Mực nước dâng bao nhiêu?","Thể tích nước bị chiếm chỗ bằng thể tích cầu.","V cầu=36π cm³. Chia cho diện tích đáy 36π cm² được 1 cm."],
      ["Một bồn gồm phần trụ dài 2 m và hai đầu bán cầu, bán kính trong 0,5 m. Tính dung tích lít và lượng nước ở mức 80% thể tích, làm tròn đến lít.","Ghép hai bán cầu thành một cầu.","V=π·0,25·2+4π·0,125/3=2π/3 m³, xấp xỉ 2094 lít. 80% tương ứng 1676 lít."],
      ["Một hình cầu bán kính 6 cm nằm vừa khít trong một hộp trụ có chiều cao bằng đường kính cầu. Tính phần trăm thể tích trống. Đổ đầy nước vào chỗ trống rồi lấy quả cầu ra, nước không hao hụt. Tính chiều cao nước.","Tính hiệu hai thể tích.","Thể tích trụ 432π, cầu 288π cm³. Chỗ trống 144π cm³ chiếm 1/3, tức 33⅓%. Lấy cầu ra thì h=144π/(36π)=4 cm."],
      ["Một bình trụ cao 20 cm bán kính 6 cm chứa nước đến 16 cm. Thả lần lượt hai quả cầu đặc bán kính 4 cm vào bình, đều chìm hoàn toàn và không chồng lấn. Tính lượng nước tràn và mực nước khi lấy cả hai quả ra, bỏ qua nước bám.","So sánh phần trống với tổng thể tích hai quả.","Chỗ trống 144π cm³, hai quả chiếm 512π/3 cm³ nên tràn 80π/3 cm³. Lấy hai quả ra, mực nước còn 20−128/27=412/27≈15,26 cm."]
    ]
  },
  25: {
    topic: 2, lesson: 11, title: "Biểu thức A, B và bài toán liên quan",
    instruction: "Làm theo thứ tự tính giá trị, chứng minh dạng rút gọn rồi khai thác biểu thức mới. Dùng lại điều kiện ban đầu ở mỗi ý.",
    answer: 6,
    questions: [
      ["Với x=16, tính (x+√x−6)/(√x−2) − 1.","Phân tích tử thành (√x−2)(√x+3).","Giá trị bằng √16+3−1=6."],
      ["Cho A=(√x+1)/(√x−1), B=2/(√x−1). Tìm điều kiện và so sánh A với B. Tìm x để A=2B.","Tính hiệu trước.","x≥0, x≠1. A−B=1 nên A>B. A=2B khi B=1, suy ra √x=3, x=9."],
      ["Cho A=√x/(√x+2), B=(x−4)/(√x−2). Rút gọn AB, tìm x để AB=A+1.","Đặt t=√x, chú ý t≠2.","AB=t. Từ t=t/(t+2)+1 có t²=2 nên t=√2 và x=2, thỏa điều kiện."],
      ["Với t=√x, A=(t+2)/(t−1), B=(t²−4)/(t²+t−2). Rút gọn B và tìm x để A−B>2.","Phân tích mẫu B.","t≥0, t≠1. B=(t−2)/(t−1), A−B=4/(t−1). Bất phương trình cho 1<t<3, tức 1<x<9."],
      ["Đặt A=1/(√x+1), B=1/(√x−1). Tìm điều kiện, tính P=(A+B)/(B−A) và tìm x để P²−5P+4≤0.","Kiểm tra B−A khác 0.","x≥0, x≠1. B−A=2/(x−1), A+B=2√x/(x−1), nên P=√x. (P−1)(P−4)≤0 cho 1≤P≤4, loại 1 nên 1<x≤16."],
      ["Với x>0, x≠9, cho A=(√x+3)/√x và B=(1/(√x−3)−1/(√x+3))·(x−9)/6. Rút gọn B, tìm x thực để AB=2 và mọi x nguyên để AB nguyên.","Xét 3/√x là số nguyên k và dùng x≥1 trong ý cuối.","B=1 do hiệu hai phân thức bằng 6/(x−9). AB=1+3/√x. Bằng 2 đòi x=9 bị loại. Với x nguyên dương, k thuộc {1,2,3}, x=9/k². Loại 9 và 9/4, còn x=1."]
    ]
  },
  26: {
    topic: 6, lesson: 28, title: "Ba điểm thẳng hàng qua trung điểm và đường kính",
    instruction: "Để chứng minh thẳng hàng, tìm đường thẳng duy nhất qua một điểm và vuông góc với đường đã biết, hoặc chỉ ra hai đoạn có cùng trung điểm.",
    answer: 6,
    questions: [
      ["Hai dây AB và CD của một đường tròn song song, cùng phía tâm O, cách O lần lượt 2 và 8 cm. M,N là trung điểm hai dây. Tính MN.","Nối tâm với từng trung điểm.","OM, ON cùng vuông góc với AB nên O,M,N thẳng hàng. MN=8−2=6 cm."],
      ["Cho hai đường tròn tâm O,I khác nhau cắt ở A,B. Điểm M là trung điểm AB. Chứng minh O,M,I thẳng hàng. Nếu bán kính lần lượt 5 và 13, AB=8, tính các giá trị có thể của OI.","Dùng trung trực và xét hai phía của AB.","O,I đều thuộc trung trực AB nên thẳng hàng với M. OM=3, IM=√153=3√17. Hai khoảng cách có thể là 3√17+3 và 3√17−3."],
      ["Từ P ngoài (O) kẻ các tiếp tuyến PA, PB. Gọi I là tâm đường tròn ngoại tiếp PAB và M là trung điểm AB. Chứng minh O,I,M,P thẳng hàng và IM=∣OP/2−OA²/OP∣.","Xác định đường kính của đường tròn thứ hai.","PAO=PBO=90° nên I là trung điểm PO. Vì OA=OB và PA=PB nên M thuộc OP. Trong tam giác OAP vuông tại A, OM·OP=OA². Suy ra IM=∣OI−OM∣ như đề."],
      ["Tam giác ABC nhọn nội tiếp (O), đường cao BE, CF cắt nhau tại H. D là điểm đối diện A qua O. Chứng minh BHCD là hình bình hành và H, trung điểm M của BC, D thẳng hàng.","Tìm hai cặp đường cùng vuông góc với AB, AC.","BD vuông góc AB nên BD song song CH. CD vuông góc AC nên CD song song BH. Hai đường chéo BC và HD của hình bình hành cắt nhau ở trung điểm mỗi đường, do đó M thuộc HD."],
      ["Cho tam giác nhọn ABC nội tiếp (O), trực tâm H. Đường cao từ A cắt (O) lần nữa tại X. Chứng minh BC là trung trực HX. Gọi H₁ là ảnh của H qua BC. Chứng minh A,H,H₁ thẳng hàng và H₁=X.","So sánh góc BH₁C với góc BAC và xác định đường vuông góc BC qua H.","Góc BHC=180°−BAC vì BH vuông góc AC và CH vuông góc AB. Phép đối xứng cho BH₁C=BHC, do đó A,B,H₁,C nội tiếp. HH₁ vuông góc BC nên trùng AH. Vậy A,H,H₁ thẳng hàng và H₁=X, suy ra BC là trung trực HX."],
      ["ABC nhọn nội tiếp (O), H là trực tâm, M là trung điểm BC, G là trọng tâm. Giả sử AB≠AC. Chứng minh AH=2OM, rồi chứng minh O,G,H thẳng hàng và GH=2GO.","Kẻ đường kính AD. Tìm một đường trung bình trong tam giác AHD. So sánh hai tam giác với đỉnh G.","BD song song CH, CD song song BH nên M là trung điểm HD. Trong AHD, OM là đường trung bình nên OM song song AH và OM=AH/2. Gọi K là giao điểm AM và OH. Vì AH và MO song song và hai tia AH, MO ngược hướng, K nằm giữa A,M và giữa O,H. Hai tam giác KAH và KMO đồng dạng nên KA/KM=KH/KO=2. Do G chia trung tuyến AM theo đúng tỉ số 2:1 nên K=G, từ đó GH=2GO."]
    ]
  },
  27: {
    topic: 4, lesson: 21, title: "Viète với nghiệm có thứ tự và điều kiện phụ",
    instruction: "Không hoán đổi hai nghiệm trong biểu thức không đối xứng nếu chưa xét thứ tự. Dùng phương trình gốc để hạ bậc.",
    answer: 8,
    questions: [
      ["Hai nghiệm a>b của x²−6x+7=0 thỏa a−b=√k. Tìm k.","(a−b)²=S²−4P.","k=36−28=8."],
      ["Tìm m để x²−2(m+1)x+m²=0 có hai nghiệm phân biệt với tổng bình phương bằng 20.","Kiểm tra điều kiện Δ trước khi nhận m.","Δ=4(2m+1)>0 nên m>−1/2. Theo Viète, 4(m+1)²−2m²=20 hay m²+4m−8=0. Chọn m=−2+2√3, loại −2−2√3."],
      ["Cho a>b là hai nghiệm x²−7x+9=0. Tính 2a+b và a²−b² không dùng công thức nghiệm.","a−b là căn dương của S²−4P.","S=7, P=9. a−b=√13 nên 2a+b=(21+√13)/2. Hiệu bình phương bằng 7√13."],
      ["Biết x²−5x+m=0 có hai nghiệm a,b sao cho 2a−b=1. Tìm m và kiểm tra điều kiện nghiệm.","Kết hợp với a+b=5.","Giải hệ được a=2, b=3. Tích m=6. Δ=25−24=1, hai nghiệm đúng như trên."],
      ["Hai nghiệm a,b của x²−4x+1=0. Tính Q=(a²+1)/(b+1)+(b²+1)/(a+1).","Dùng a²+1=4a và b²+1=4b.","Mẫu chung ab+a+b+1=6. Tử bằng 4(a²+b²+a+b)=4(14+4)=72. Q=12."],
      ["Tìm m để x²−(m+1)x+m−2=0 có hai nghiệm a,b thỏa a²b+ab²=4 và a,b đều dương.","Xét tích của tổng và tích. Thử lại dấu nghiệm.","Δ=(m−1)²+8>0. (m−2)(m+1)=4 tương đương (m−3)(m+2)=0. Với m=3, S=4, P=1 nên hai nghiệm dương. Với m=−2, P<0 nên loại."]
    ]
  },
  28: {
    topic: 7, lesson: 8, title: "Mô hình chi phí và chọn phương án",
    instruction: "Đặt ẩn kèm đơn vị và phạm vi. So sánh chi phí, xét điểm hòa vốn rồi thử hai số nguyên liền kề.",
    answer: 40,
    questions: [
      ["Gói A có phí cố định 300 nghìn và 7 nghìn/km, B có phí 180 nghìn và 10 nghìn/km. Đi bao nhiêu km thì bằng giá?","Lấy chênh lệch phí cố định chia chênh lệch đơn giá.","300+7x=180+10x cho x=40."],
      ["Thuê xe gói A mất 40 nghìn cộng 8 nghìn mỗi km. Gói B mất 70 nghìn cộng 5 nghìn mỗi km. Đi bao nhiêu km thì B rẻ hơn? Với 160 nghìn đi tối đa bao nhiêu km theo từng gói?","Viết ba bất phương trình theo quãng đường.","70+5x<40+8x khi x>10. Với 160 nghìn, gói A cho x≤15, gói B cho x≤18. Tại 10 km hai gói bằng giá."],
      ["Một cửa hàng cho chọn giảm 15% hoặc giảm 90 nghìn. Từ mức giá nào cách giảm theo phần trăm có lợi hơn?","So sánh số tiền giảm.","0,15x>90 khi x>600 nghìn. Tại 600 nghìn hai cách ngang nhau."],
      ["Cửa hàng nhập một món hàng giá 400 nghìn và niêm yết cao hơn giá nhập 50%. Sau khi giảm x% rồi giảm tiếp 10%, cửa hàng muốn lãi ít nhất 8% giá nhập. Tìm x lớn nhất và số tiền khách trả khi đó.","Lập bất phương trình giá sau giảm.","600(1−x/100)·0,9≥432. Suy ra 1−x/100≥0,8 nên x≤20. Giảm tối đa 20%, khách trả 432 nghìn."],
      ["Một lớp cần in tài liệu. Nơi A thu phí chuẩn bị 90 nghìn và 600 đồng/trang. Nơi B thu 850 đồng/trang cho 300 trang đầu rồi 500 đồng/trang từ trang 301. Tìm mọi số trang để A rẻ hơn.","So sánh riêng hai khoảng.","Nếu n≤300 thì A−B=90000−250n≥15000. Nếu n>300 thì B=105000+500n nên A−B=100n−15000>0. Không có số trang nào."],
      ["Xe 16 chỗ giá 1,4 triệu, xe 29 chỗ giá 2,2 triệu. Cần chở 86 người, chỗ ngồi không tính tài xế. Tìm phương án rẻ nhất. Nếu có thêm 3 người thì phương án thay đổi thế nào?","Xét từ 0 đến 4 xe lớn và lấy số xe nhỏ ít nhất tương ứng.","Với 86 người, 0,1,2,3 xe lớn cần 6,4,2,0 xe nhỏ, giá 8,4; 7,8; 7,2; 6,6 triệu. Chọn 3 xe lớn. Với 89 người, 0,1,2,3,4 xe lớn cần 6,4,2,1,0 xe nhỏ, giá 8,4; 7,8; 7,2; 8; 8,8 triệu. Chọn 2 xe mỗi loại. Thêm xe lớn hơn nữa chỉ tăng chi phí."]
    ]
  },
  30: {
    topic: 6, lesson: 28, title: "Đồng quy qua trực tâm, tâm nội tiếp và trung trực",
    instruction: "Dự đoán giao điểm của hai đường. Muốn đường thứ ba đi qua đó, chứng minh nó là đường cao, trung trực hoặc phân giác còn lại.",
    answer: 12,
    questions: [
      ["Trong tam giác ABC nội tiếp (O), trung trực AB, AC cắt nhau tại I. Biết đường kính 24 cm. Tính khoảng cách từ I đến B theo cm.","Tìm điểm cách đều ba đỉnh.","IA=IB=IC nên I=O. IB=12 cm."],
      ["Trong tam giác nhọn ABC, AB≠AC. Đường tròn đường kính BC cắt AB, AC lần nữa tại M,N. Chứng minh BN, CM và đường vuông góc BC qua A đồng quy.","Dùng góc nội tiếp chắn nửa đường tròn.","BNC=BMC=90°. BN vuông góc AC, CM vuông góc AB nên giao tại trực tâm. Đường qua A vuông góc BC là đường cao thứ ba."],
      ["Tam giác ABC nội tiếp (O), M,N là trung điểm các cung BC, CA không chứa A,B tương ứng. Chứng minh AM, BN và phân giác trong của góc C đồng quy.","Chuyển cung bằng nhau thành góc bằng nhau.","Cung BM bằng MC nên BAM=MAC. Tương tự ABN=NBC. Hai phân giác trong gặp tại tâm đường tròn nội tiếp, điểm này nằm trên phân giác trong góc C."],
      ["Tam giác ABC nhọn không cân, D,E,F là trung điểm BC,CA,AB. Đường qua D vuông góc EF, qua E vuông góc FD, qua F vuông góc DE có đồng quy không? Tìm giao điểm.","Dùng đường trung bình.","EF song song BC nên đường đầu là trung trực BC. Hai đường còn lại là trung trực CA và AB. Ba đường đồng quy tại tâm ngoại tiếp ABC."],
      ["Cho tam giác nhọn ABC nội tiếp (O) có trực tâm H. Gọi X,Y,Z là điểm đối xứng của H qua BC,CA,AB. Chứng minh X,Y,Z thuộc (O), rồi chứng minh AX,BY,CZ đồng quy.","Tính góc BXC, xét đường nối hai điểm đối xứng.","BXC=BHC=180°−BAC nên X thuộc (O); tương tự cho Y,Z. HX vuông góc BC nên A,H,X thẳng hàng, tương tự B,H,Y và C,H,Z. Ba đường gặp tại H."],
      ["Tam giác nhọn ABC nội tiếp (O). Kẻ các đường kính AA′, BB′, CC′. Gọi M,N,P lần lượt là trung điểm BC,CA,AB. Chứng minh A′M, B′N, C′P đồng quy và xác định điểm đó.","Gọi H là trực tâm rồi chứng minh M là trung điểm HA′.","BA′ song song CH vì cùng vuông góc AB; CA′ song song BH vì cùng vuông góc AC. BHCA′ là hình bình hành nên M là trung điểm HA′. Lặp lại với hai cặp còn lại suy ra cả ba đường đi qua H."]
    ]
  },
  31: {
    topic: 7, lesson: 15, title: "Đo đạc thực tế và mô hình parabol",
    instruction: "Vẽ sơ đồ, ghi chiều cao gốc và vị trí trục tọa độ. Chỉ làm tròn sau khi tính xong.",
    answer: 15,
    questions: [
      ["Cột cao 11,5 m, máy đo cao 1,5 m. Góc nâng có tan bằng 2/3. Tính khoảng cách ngang đến chân cột (m).","Trừ độ cao máy.","10/d=2/3 nên d=15 m."],
      ["Đứng cách tòa nhà 24 m, mắt cao 1,6 m, góc nâng 32°. Ước tính chiều cao đến 0,1 m. Nếu góc thật là 33° thì sai lệch bao nhiêu mét?","Dùng chế độ độ trên máy tính.","h=1,6+24 tan32°≈16,6 m. Sai lệch bằng 24(tan33°−tan32°)≈0,6 m, tính trước khi làm tròn."],
      ["Từ ban công cao 15 m, nhìn xuống chân cột với góc hạ 30° và nhìn lên đỉnh cột với góc nâng 45°. Tính khoảng cách ngang và chiều cao cột trên cùng nền đất.","Kẻ đường ngang qua ban công.","Khoảng cách ngang d thỏa 15/d=tan30°, nên d=15√3 m. Đỉnh cột cao hơn ban công d tan45°=15√3 m. Cột cao 15+15√3 m."],
      ["Hai vị trí A,B trên cùng tia xuất phát từ chân tháp, A gần hơn B 20 m. Góc nâng đến đỉnh tại A và B là 60° và 30°. Máy đo cao 1,5 m. Tìm chiều cao chính xác.","Gọi khoảng cách gần là x và biểu diễn phần cao hơn máy theo hai cách.","x√3=(x+20)/√3 nên 3x=x+20, x=10. Chiều cao là 10√3+1,5 m. Thử lại bằng 30 tan30°=10√3."],
      ["Một cổng parabol y=ax² có đỉnh tại gốc, hai chân ở (−4,−4),(4,−4), đơn vị mét. Tính bề rộng cổng ở độ cao 3 m so với mặt đất. Xe rộng 3,8 m cao 3 m đi chính giữa có lọt không?","Mặt đất có tung độ −4.","a=−1/4. Ở độ cao 3 m thì y=−1 nên x=±2. Bề rộng 4 m. Xe lọt, còn 0,1 m mỗi bên nếu bỏ qua khoảng an toàn."],
      ["Một hầm có dạng parabol y=ax², đỉnh tại gốc, nền y=−6 m và cửa rộng 12 m tại nền. Xe rộng 4 m cần khoảng hở 0,3 m phía trên. Tính chiều cao xe tối đa khi đi chính giữa và khi lệch tâm 1 m.","Dùng góc trên xa trục nhất.","Qua (6,−6) nên a=−1/6. Khi đi giữa, mép xa có ∣x∣=2, chiều cao tối đa 6−4/6−0,3≈5,03 m. Khi lệch, ∣x∣=3, tối đa 6−9/6−0,3=4,2 m."]
    ]
  },
  32: {
    topic: 5, lesson: 30, title: "Vật thể ghép, hao hụt và thiết kế",
    instruction: "Phân biệt diện tích tiếp xúc và bề mặt ngoài. So sánh thể tích hữu ích trước khi chọn phương án.",
    answer: 75,
    questions: [
      ["Một trụ và một nón có cùng bán kính và cùng chiều cao. Trong tổng thể tích hai vật, phần trụ chiếm bao nhiêu phần trăm?","So sánh theo thể tích nón.","Trụ có thể tích gấp ba nón nên chiếm 3/4=75%."],
      ["Ống trụ bán kính 4 cm cao 30 cm được đúc thành các viên cầu bán kính 2 cm. Nếu hao hụt 10% thể tích, tạo được tối đa bao nhiêu viên nguyên vẹn?","Chia thể tích dùng được cho thể tích mỗi viên.","Thể tích dùng được 432π, mỗi viên 32π/3 cm³. Thương 40,5 nên chỉ đúc được 40 viên nguyên vẹn."],
      ["Mái vòm bán cầu đường kính 8 m đặt trên tường trụ cùng đường kính cao 3 m. Tính diện tích sơn bên ngoài, trừ 12 m² cửa. Sơn phủ 6 m²/lít, bán theo lon 5 lít. Cần mấy lon?","Không tính đáy hoặc mặt tiếp xúc.","Diện tích 2π·4²+2π·4·3−12=56π−12≈163,93 m². Một lon phủ 30 m², cần 6 lon."],
      ["Một cốc trụ bán kính 4 cm, cao 12 cm. Ban đầu chứa nước bằng 70% dung tích. Thả chìm 3 quả cầu bán kính 2 cm. Nước có tràn không? Tính mực nước.","Cộng thể tích ba viên vào thể tích nước.","Nước có thể tích 134,4π cm³. Ba viên chiếm 32π cm³. Tổng 166,4π<192π nên không tràn. Mực nước 166,4/16=10,4 cm."],
      ["Hai lon kín có kích thước (r,h) là (3,16) và (4,9) cm. So sánh thể tích, diện tích vật liệu và phần trăm tiết kiệm khi đổi từ lon thứ nhất sang lon thứ hai.","Tính cả hai đáy.","Cả hai có V=144π cm³. Diện tích là 114π và 104π cm². Lon thứ hai tiết kiệm 10/114≈8,77%."],
      ["Một bồn trụ đứng bán kính 0,6 m có đáy dưới là nón cao 0,9 m cùng bán kính, đỉnh hướng xuống. Nước vào đều 18 lít/phút. Khi nước cao 1,4 m tính từ đỉnh nón thì có bao nhiêu lít? Mất bao nhiêu phút và giây từ lúc rỗng?","Tách nón đầy và trụ cao 0,5 m.","V=π·0,36·(0,9/3+0,5)=0,288π m³=288π lít. Thời gian 16π phút≈50 phút 16 giây, làm tròn đến giây."]
    ]
  },
  34: {
    topic: 3, lesson: 22, title: "Hệ phương trình và phương trình trong đề tổng hợp",
    instruction: "Tự chọn một hoặc hai ẩn, giải thích vì sao mô hình đúng và kiểm tra đơn vị trong kết luận.",
    answer: 24,
    questions: [
      ["Một tổ làm 180 sản phẩm trong 9 ngày theo kế hoạch. Sau 3 ngày đúng kế hoạch, muốn xong sớm 1 ngày thì mỗi ngày còn lại cần làm bao nhiêu sản phẩm?","Tính sản lượng còn lại.","Đã làm 60, còn 120 trong 5 ngày nên cần 24."],
      ["Hai kho chứa 240 tấn hàng. Chuyển 15 tấn từ A sang B thì lượng ở B bằng 5/3 lượng ở A. Tính lượng ban đầu.","Tổng không đổi sau chuyển.","Sau chuyển tỉ số A:B=3:5 nên có 90 và 150 tấn. Ban đầu A có 105, B có 135 tấn."],
      ["Hai máy in cùng chạy thì 3 giờ in 1800 trang. Máy A in trong 2 giờ và máy B in trong 5 giờ được 2100 trang. Tính thời gian mỗi máy in riêng 2400 trang.","Đặt năng suất theo giờ.","x+y=600 và 2x+5y=2100. Trừ 2 lần phương trình đầu cho 3y=900 nên x=y=300. Mỗi máy mất 8 giờ."],
      ["Một người đi xe đạp và một người đi bộ cùng khởi hành trên đường dài 12 km. Xe đạp đi nhanh hơn 8 km/h và tới sớm 2 giờ. Tìm vận tốc từng người.","Lập phương trình hiệu thời gian.","12/x−12/(x+8)=2 cho x(x+8)=48 nên x=4, loại −12. Vận tốc là 4 và 12 km/h."],
      ["Một lớp dự định góp đều 2,4 triệu đồng. Bốn bạn không tham gia nên mỗi bạn còn lại phải đóng thêm 20 nghìn. Tính sĩ số ban đầu. Nếu mỗi người chỉ đóng tối đa 110 nghìn thì thiếu bao nhiêu?","Tính theo nghìn đồng.","2400/(x−4)−2400/x=20 cho x(x−4)=480. Nghiệm dương 24. Còn 20 bạn đóng tối đa 2200 nghìn nên thiếu 200 nghìn."],
      ["Ngày thứ nhất hai tổ cùng làm được 240 sản phẩm. Ngày hai, tổ A tăng 25%, tổ B giảm 10%, tổng tăng 18 sản phẩm. Tính sản lượng từng tổ mỗi ngày. Nếu duy trì năng suất ngày hai, cần ít nhất mấy ngày nữa để tổng đạt 1500 sản phẩm?","Trừ tổng ngày đầu và tính cả hai ngày đã làm.","x+y=240, 0,25x−0,1y=18. Suy ra x=120,y=120. Ngày hai được 150 và 108. Đã làm 498, còn 1002. Vì 1002/258≈3,88 nên cần 4 ngày nữa."]
    ]
  },
  35: {
    topic: 4, lesson: 21, title: "Viète nâng cao và giao điểm parabol",
    instruction: "Đưa bài toán về phương trình hoành độ giao điểm. Phân biệt độ chênh hoành độ với độ dài đoạn thẳng.",
    answer: 3,
    questions: [
      ["Đường thẳng y=3x−1 cắt y=x² tại A,B. Tính tổng hai hoành độ.","Lập phương trình hoành độ.","x²−3x+1=0, Δ=5>0 nên tổng bằng 3."],
      ["Tìm m để đường thẳng y=2x+m cắt y=x² tại hai điểm phân biệt có hoành độ cùng dương. Khi hiệu hai hoành độ bằng 1 thì m bằng bao nhiêu?","Viết (x−1)²=m+1.","Hai nghiệm 1±√(m+1) phân biệt và cùng dương khi 0<m+1<1, tức −1<m<0. Hiệu bằng 2√(m+1)=1 nên m=−3/4."],
      ["Cho y=x² và y=mx+2. Chứng minh luôn có hai giao điểm nằm về hai phía trục Oy. Tìm m để tổng bình phương hoành độ là 13.","Xét tích hai nghiệm.","x²−mx−2=0 có Δ=m²+8>0, P=−2. Hai nghiệm trái dấu. S²−2P=m²+4=13 nên m=±3."],
      ["Cho y=x² và y=2x+m. Tìm m để hai giao điểm A,B thỏa AB=2√5.","Viết hiệu hai tung độ theo hiệu hoành độ.","AB²=5(x₁−x₂)². Phương trình x²−2x−m=0 có hai nghiệm khi m>−1. (x₁−x₂)²=4+4m=4 nên m=0."],
      ["Tìm m để x²−2mx+m+2=0 có hai nghiệm phân biệt a,b và 1/a+1/b=1. Giải thích vì sao phải loại nghiệm không phù hợp.","ab phải khác 0. Kiểm tra Δ sau khi tìm m.","Cần m≠−2. 2m/(m+2)=1 cho m=2. Khi đó Δ=0, trái yêu cầu phân biệt. Không tồn tại m."],
      ["Đường thẳng y=mx+3 cắt y=x² tại A,B. Tìm m để diện tích tam giác OAB bằng 6, với O là gốc tọa độ. Tìm diện tích nhỏ nhất khi m thay đổi.","Chia tam giác theo điểm C(0,3) giữa A và B.","P=−3 nên C nằm giữa A,B. Diện tích bằng 3∣x₁−x₂∣/2=3√(m²+12)/2. Bằng 6 khi m=±2. Nhỏ nhất 3√3 khi m=0."]
    ]
  },
  36: {
    topic: 6, lesson: 28, title: "Thẳng hàng và đồng quy từ các đường vuông góc",
    instruction: "Trước khi vẽ đường phụ, hãy xác định đường cao thứ ba của một tam giác thích hợp. Bài cuối dùng thêm tâm đường tròn và trung điểm.",
    answer: 5,
    questions: [
      ["Hai tiếp tuyến tại A, B của (O) gặp ở P, OP=10. Điểm I là tâm đường tròn qua P,A,B. Tính PI.","Tìm đường kính qua P.","PAO=PBO=90° nên PO là đường kính, PI=5."],
      ["Cho hai đường tròn tâm O,I cắt nhau ở A,B. AC, AD là các đường kính tương ứng, C,D khác B. Chứng minh C,B,D thẳng hàng và CD song song OI khi A,B không nằm trên OI.","Xét các góc tại B rồi dùng đường trung bình.","ABC=ABD=90° nên BC và BD cùng là đường vuông góc AB qua B. Trong tam giác ACD, O và I là trung điểm AC,AD nên OI song song CD."],
      ["Trên nửa đường tròn đường kính AB lấy C,D theo thứ tự A,C,D,B. Gọi P=AC∩BD, H=AD∩BC, giả sử P hữu hạn. Chứng minh PH vuông góc AB.","Nhận dạng hai đường cao của tam giác PAB.","AD vuông góc BD và BC vuông góc AC do chắn đường kính. Vậy H là trực tâm PAB nên PH vuông góc AB."],
      ["Cho tam giác nhọn ABC không cân, H là trực tâm. Đường tròn đường kính AH cắt AB, AC lần nữa tại F,E. Chứng minh B,E,H và C,F,H thẳng hàng. Suy ra B,C,E,F nội tiếp.","Qua H chỉ có một đường vuông góc với AC.","AEH=AFH=90°. HE và HB cùng vuông góc AC nên trùng nhau. Tương tự HF trùng HC. BEC=BFC=90° cho nội tiếp đường kính BC."],
      ["Trong tam giác nhọn ABC với trực tâm H, gọi D,E,F là chân các đường cao từ A,B,C. Đường tròn qua B,D,H cắt AB lần nữa ở X. Đường tròn qua C,D,H cắt AC lần nữa ở Y. Chứng minh X trùng F, Y trùng E, rồi chứng minh BY,CX,AD đồng quy.","Nhận biết hai đường kính BH, CH.","BDH=90° nên BXH=90°, X là chân đường vuông góc từ H tới AB, tức X=F. Tương tự Y=E. BY=BE và CX=CF xét như các đường thẳng, cùng đi qua H với AD."],
      ["ABC nhọn không cân, có trực tâm H và tâm ngoại tiếp O. M,N,P là trung điểm BC,CA,AB. U,V,W là trung điểm HA,HB,HC. Chứng minh MU,NV,PW đồng quy tại trung điểm OH.","Kẻ đường kính AA′ và xét tứ giác UOMH theo quan hệ trung điểm. Có thể chứng minh MU là đường chéo của hình bình hành.","Vì BA′ song song CH và CA′ song song BH nên M là trung điểm HA′. Trong tam giác HAA′, UO song song HM và UO=HM do U,O là trung điểm HA,AA′. Vậy UOMH là hình bình hành nên UM đi qua trung điểm OH. Lặp lại với hai đỉnh còn lại."]
    ]
  },
  38: {
    topic: 2, lesson: 11, title: "Căn thức tổng hợp và tham số",
    instruction: "Rút gọn trước khi đặt điều kiện số nghiệm. Mọi giá trị bị loại ở biểu thức gốc phải được loại ở bước cuối.",
    answer: 2,
    questions: [
      ["Có bao nhiêu nghiệm thực của √x+4/√x=5?","Đặt t=√x>0.","t²−5t+4=0 cho t=1,4 nên x=1,16."],
      ["Với t=√x≥0, rút gọn A=(t²−1)/(t−1)−2t/(t+1). Tìm x để A=1.","Giữ điều kiện t≠1.","A=(t²+1)/(t+1). A=1 cho t(t−1)=0. Loại 1, nhận t=0 nên x=0."],
      ["Tìm mọi x để (√x+2)/(√x−2)=(√x−2)/(√x+2)+3.","Quy đồng rồi đặt t=√x.","t≥0, t≠2. 8t=3(t²−4) nên 3t²−8t−12=0. Chỉ t=(4+2√13)/3 dương, do đó x=((4+2√13)/3)²."],
      ["Cho P=(√x−2)/(√x+1). Tìm m để P=m có nghiệm. Khi m=−1/2, xác định nghiệm.","Viết P=1−3/(√x+1).","P tăng từ −2 và luôn dưới 1. Với −2≤m<1, √x=(m+2)/(1−m)≥0 nên có đúng một nghiệm. Khi m=−1/2 được x=1."],
      ["Cho A=(x−4)/(√x−2). Tìm mọi m để A=m có nghiệm và mọi m nguyên để nghiệm x nằm trong [0,25].","Loại giá trị làm mất mẫu sau khi rút gọn.","A=√x+2 với x≥0, x≠4. Do đó m≥2 và m≠4. Khi x≤25 thì m≤7. Các m nguyên là 2,3,5,6,7."],
      ["Cho x>0, x≠1. Rút gọn P=(x−1)/(√x−1)+1/√x. Tìm m để P=m có hai nghiệm phân biệt x₁,x₂. Chứng minh x₁x₂=1.","Đặt t=√x>0, t≠1 và xét t²−(m−1)t+1=0.","P=t+1+1/t. Cần hai nghiệm t dương phân biệt nên m−1>0 và (m−1)²>4, tức m>3. Không nghiệm nào bằng 1. Vì t₁t₂=1 nên x₁x₂=(t₁t₂)²=1."]
    ]
  },
  40: {
    topic: 6, lesson: 17, title: "Chuỗi chứng minh từ tiếp tuyến đến điểm cố định",
    instruction: "Dùng một hình cho nhiều kết luận. Viết rõ ý trước được dùng ở bước nào, tránh viện dẫn kết luận cần chứng minh.",
    answer: 8,
    questions: [
      ["Từ M kẻ hai tiếp tuyến MA, MB đến đường tròn bán kính 6. OM=10. Tính MA.","Tam giác vuông OAM.","MA=√(100−36)=8."],
      ["Cho hai tiếp tuyến PA, PB của (O;8), OP=17. Tính diện tích OAPB và độ dài AB bằng hai cách tính diện tích.","Hai đường chéo vuông góc.","PA=PB=15. Diện tích bằng 2·8·15/2=120. Vì OP là trung trực AB nên diện tích còn bằng OP·AB/2. Suy ra AB=240/17."],
      ["Đường tròn đường kính AB=26, C trên đường tròn, AC=10. Tiếp tuyến tại A và C cắt nhau ở M. Tính BC, khoảng cách từ tâm O tới AC và OM.","Trung điểm H của AC thuộc OM.","ABC vuông tại C nên BC=24. AH=5, OH=√(169−25)=12. OA²=OH·OM do AOM vuông tại A. OM=169/12."],
      ["Cho đường tròn bán kính 5, OP=13. Một cát tuyến qua P cắt đường tròn tại A,B theo thứ tự. Tính PA·PB và chứng minh PA+PB≥24.","Dùng độ dài tiếp tuyến và (PA−PB)².","Tiếp tuyến PT có PT²=13²−5²=144=PA·PB. (PA+PB)²=(PA−PB)²+576≥576 nên tổng ≥24. Hai giao điểm khác nhau thì tổng lớn hơn 24."],
      ["Từ điểm P cố định ngoài (O), kẻ tiếp tuyến PA,PB và cát tuyến PCD thay đổi không qua O. Gọi I là trung điểm CD. Chứng minh P,A,O,I,B cùng thuộc một đường tròn. Gọi M là điểm đối diện I trên đường tròn này. Khi cát tuyến thay đổi, chứng minh IM luôn qua một điểm cố định và IM có độ dài không đổi.","Xét góc PIO và hai đường kính.","OI vuông góc CD nên PIO=90°. Hai góc PAO, PBO cũng vuông, do đó cả năm điểm cùng thuộc đường tròn đường kính PO. IM và PO là hai đường kính nên IM luôn qua trung điểm cố định của PO và IM=PO."],
      ["P cố định ngoài (O). Tiếp tuyến PA, PB, cát tuyến PCD thay đổi. Gọi K=AB∩OP. Chứng minh PC·PD=PK·PO. Khi cát tuyến đi qua O, chứng minh K nằm giữa C và D và KC/KD=PC/PD, với C gần P hơn.","Tính PK theo bán kính và PO. Đặt PO=d, OA=r.","PK·PO=PA² theo hệ thức lượng trong tam giác OAP. Hai tam giác PAC và PDA đồng dạng nên PA²=PC·PD. Khi qua O, PC=d−r, PD=d+r, PK=d−r²/d. Do đó KC=r−r²/d, KD=r+r²/d, tỉ số bằng (d−r)/(d+r). K cố định vì OP và AB cố định."]
    ]
  },
  42: {
    topic: 6, lesson: 28, title: "Hình tổng hợp và lập luận ngược",
    instruction: "Dành phần lớn thời gian cho ba bài cuối. Chứng minh từng mắt xích từ nội tiếp và đồng dạng đến thẳng hàng, đồng quy.",
    answer: 12,
    questions: [
      ["Hai dây AB, CD cắt ở I. IA=3, IB=16, IC=4. Tính ID.","Dùng hai tam giác đồng dạng.","IA·IB=IC·ID nên ID=12."],
      ["Với tam giác ABC vuông ở A, đường cao AH và D,E là hình chiếu của H lên AB, AC, chứng minh AD·AB=AE·AC. Suy ra ΔADE ∼ ΔACB.","Dùng AH làm cạnh góc vuông trong hai tam giác.","Trong AHB và AHC vuông tại H, AD·AB=AH²=AE·AC. Suy ra AD/AC=AE/AB, góc A chung nên đồng dạng cạnh–góc–cạnh."],
      ["Tam giác nhọn ABC có hai đường cao BE và CF. Chứng minh góc AEF bằng ABC. Nếu AB=15, AC=18, AE=10, BC=12 thì các số liệu này có phù hợp không?","Kiểm tra AC²+AB²−BC² bằng cách hạ BE.","BEC=BFC=90° nên BCEF nội tiếp, AEF và ABC cùng bù CEF. Với AE=10, BE²=225−100=125 và EC=8 nên BC²=125+64=189 khác 144. Dữ kiện không phù hợp."],
      ["Tam giác ABC nhọn không cân, trực tâm H, tâm ngoại tiếp O. Gọi M,N lần lượt là trung điểm BC, AH và D là chân đường cao từ A. Chứng minh tâm của đường tròn qua D,M,N là trung điểm OH và bán kính bằng nửa bán kính ngoại tiếp ABC.","Kẻ đường kính AK. Chứng minh M là trung điểm HK rồi xét tam giác HAK.","Vì BK song song CH, CK song song BH nên BHCK là hình bình hành, M là trung điểm HK. Trong HAK, MN là đường trung bình nên MN=AK/2=R. ON song song HM và ON=HM nên ONHM là hình bình hành. Trung điểm OH cũng là trung điểm MN. MD vuông góc DN, vì thế đường tròn qua D,M,N có đường kính MN, bán kính R/2."],
      ["Hai đường tròn tâm O và I cắt nhau ở A,B. Một đường thẳng qua A cắt lại hai đường tròn tại C,D, với C,A,D theo thứ tự. Gọi M,N là trung điểm AC,AD. Chứng minh O,M,N,I cùng thuộc một đường tròn nếu OI song song CD.","Kiểm tra xem giả thiết song song có đủ để tạo hai cạnh bằng nhau không.","OM và IN cùng vuông góc CD. Nếu OI song song CD thì OMNI là hình chữ nhật, nên nội tiếp. Hai đường chéo ON và MI cắt nhau tại tâm đường tròn ngoại tiếp."],
      ["Tam giác ABC nhọn không cân, ba đường cao AD, BE, CF cắt nhau tại H. Gọi X,Y,Z lần lượt là ảnh đối xứng của H qua BC, CA, AB. Chứng minh sáu điểm A,B,C,X,Y,Z đồng viên, rồi chứng minh các trung trực của AX, BY, CZ đồng quy. Gọi U là trung điểm AH, chứng minh trung trực EF đi qua U.","Chứng minh từng ảnh thuộc đường tròn ngoại tiếp. Xét đường tròn đường kính AH cho ý cuối.","Góc BXC=BHC=180°−BAC nên X thuộc (ABC). Tương tự Y,Z. Tâm O cách đều sáu điểm nên thuộc ba trung trực. AEH=AFH=90° nên E,F thuộc đường tròn đường kính AH, tâm U. Do đó UE=UF."]
    ]
  },
  43: {
    topic: 7, lesson: 7, title: "Tối ưu diện tích và chi phí nguyên",
    instruction: "Tìm cận, chứng minh và chỉ ra phương án đạt được. Không làm tròn một nghiệm liên tục mà bỏ qua ràng buộc nguyên.",
    answer: 72,
    questions: [
      ["Hai cạnh hình chữ nhật hơn kém nhau 1 m, chu vi 34 m. Tính diện tích (m²).","Tổng hai cạnh là 17.","Hai cạnh 8 và 9 nên diện tích 72."],
      ["Có 60 m hàng rào cho ba cạnh một khu đất cạnh sông. Tìm kích thước tối ưu nếu chiều rộng vuông góc bờ sông không vượt quá 12 m.","Đỉnh của biểu thức diện tích có thuộc miền cho phép?","S=450−2(x−15)². Với 0<x≤12 thì (x−15)²≥9. Lớn nhất 432 m² tại x=12, chiều dài 36 m."],
      ["Dùng 48 m lưới rào ba cạnh khu vườn tựa tường, chừa cửa rộng 2 m ở cạnh đối diện tường. Tính kích thước cho diện tích lớn nhất và so với khi không chừa cửa.","Tổng ba chiều dài gồm cả cửa là 50 m.","Gọi chiều rộng x. S=x(50−2x)=312,5−2(x−12,5)² nên kích thước 12,5 m và 25 m. Không có cửa thì S=x(48−2x)≤288, chênh lệch 24,5 m²."],
      ["Một chủ vườn dùng 120 m lưới làm khu hình chữ nhật chia đôi bởi một hàng rào song song với chiều rộng. Tìm kích thước để tổng diện tích lớn nhất.","Có ba đoạn chiều rộng và hai đoạn chiều dài.","3x+2y=120. S=60x−1,5x²=600−1,5(x−20)². Rộng 20 m, dài 30 m, diện tích 600 m²."],
      ["Một cửa hàng bán 100 sản phẩm/ngày với giá 50 nghìn mỗi sản phẩm. Mỗi lần giảm 2 nghìn bán thêm 5 sản phẩm. Giá vốn 20 nghìn. Có nên giảm giá để tăng lợi nhuận không? Nếu mỗi lần giảm 2 nghìn bán thêm 10 sản phẩm thì sao?","Tính lợi nhuận, không dùng doanh thu.","Với n lần giảm, trường hợp đầu L=(30−2n)(100+5n)=3000−50n−10n², lớn nhất khi n=0. Trường hợp sau L=3000+100n−20n²=3125−20(n−2,5)². n nguyên nên n=2 hoặc 3, lãi 3120 nghìn."],
      ["Cần làm 600 sản phẩm. Mỗi công nhân làm 5 sản phẩm/ngày. Thuê xưởng 3 triệu/ngày và thưởng mỗi người 1 triệu cho cả đợt. Chọn số ngày và số người nguyên dương để chi phí thấp nhất, cho phép dư công suất.","Nếu làm d ngày, dùng n người thì nd≥120. Chứng minh 3d+n≥2√(3dn).","Từ (3d−n)²≥0 suy ra (3d+n)²≥12dn≥1440. Vì 37²<1440<38² nên chi phí nguyên ít nhất 38 triệu. Chọn 6 ngày và 20 người, đủ 600 sản phẩm, chi phí 18+20=38 triệu."]
    ]
  },
  44: {
    topic: 7, lesson: 7, title: "Ra quyết định có ràng buộc trong bài toán thực tế",
    instruction: "Ghi giả thiết, mô hình và kết luận theo đơn vị của đề. Với bài tối ưu, thử các phương án biên và giải thích tính khả thi.",
    answer: 26,
    questions: [
      ["Cần vận chuyển 456 học sinh bằng xe 18 chỗ. Tính số xe ít nhất, không tính tài xế.","Chia và làm tròn theo hướng đủ chỗ.","25 xe chỉ có 450 chỗ. Cần 26 xe."],
      ["Một xưởng dùng hai máy. Máy A khởi động mất 12 phút, làm 8 sản phẩm/phút. Máy B khởi động mất 4 phút, làm 6 sản phẩm/phút. Chọn một máy để làm 240 sản phẩm. Từ số lượng nào A nhanh hơn B nếu máy chạy liên tục?","So sánh tổng thời gian gồm cả khởi động.","Với 240 sản phẩm, A cần 42 phút, B cần 44 phút. A nhanh hơn nếu 12+x/8<4+x/6 tức x>192, bắt đầu từ 193 sản phẩm."],
      ["Một gia đình dùng 135 m³ nước trong 3 tháng. Mỗi tháng 20 m³ đầu giá 7 nghìn/m³, lượng vượt mức giá 10 nghìn/m³. Nếu dùng lần lượt 15,50,70 m³, so với chia đều thì chênh lệch bao nhiêu?","Định mức áp dụng riêng từng tháng.","Ba tháng tốn 105+440+640=1185 nghìn. Nếu chia đều mỗi tháng 45 m³ thì 3·390=1170 nghìn, giảm 15 nghìn."],
      ["Một bể 960 lít đang đầy 35%. Bơm vào 28 lít/phút, đồng thời rò 4 lít/phút. Máy chỉ cài được số phút nguyên. Muốn bể đạt từ 90% đến 95% thì có những lựa chọn nào?","Lập bất phương trình kép.","864≤336+24t≤912 nên 22≤t≤24. Cài 22,23 hoặc 24 phút."],
      ["Một nhóm phải giao 360 hộp. Mỗi chuyến xe nhỏ chở 48 hộp, giá 320 nghìn, xe lớn chở 80 hộp, giá 480 nghìn. Chỉ thuê được tối đa ba chuyến xe lớn. Tìm chi phí thấp nhất.","Xét lần lượt 0,1,2,3 xe lớn.","Số chuyến nhỏ tương ứng 8,6,5,3. Chi phí 2560,2400,2560,2400 nghìn. Có hai phương án tối ưu là 1 lớn và 6 nhỏ hoặc 3 lớn và 3 nhỏ."],
      ["Một rạp có 240 ghế. Giá 100 nghìn thì bán được 160 vé. Mỗi lần giảm 5 nghìn tăng 12 khách, tối đa 240 khách. Tìm số lần giảm nguyên không âm để doanh thu cao nhất và so sánh với phương án bán kín rạp.","Tách lúc chưa kín rạp và khi bị giới hạn bởi số ghế.","Với n≤6, R=(100−5n)(160+12n)=16000+400n−60n² đạt cực đại nguyên tại n=3 vì đỉnh ở 10/3. Thu 85·196=16660 nghìn. Khi n≥7, cao nhất tại n=7 được 65·240=15600 nghìn. Giảm 3 lần hơn 1060 nghìn."]
    ]
  },
};

const marks = [1, 1, 1.5, 1.5, 2, 3];
const stages = ['Kiểm tra nhanh', 'Áp dụng', 'Lập luận', 'Vận dụng', 'Vận dụng nhiều bước', 'Tổng hợp'];

export function session(number) {
  const { questions, ...meta } = sessions[number];
  const [question, hint, solution] = questions[0];
  const tasks = questions.map(([prompt, clue, key], i) => [marks[i], prompt, key, clue, stages[i]]);
  return { ...meta, question, hint, solution, tasks };
}
