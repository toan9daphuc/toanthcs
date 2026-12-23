// Original mock exams following the five questions in the supplied Hanoi 2026 paper.
// Keep tables and subparts legible as plain text in the saved photo prompt and AI rubric.
function statistics(context, start, step, counts, index, experiment, answer) {
  const groups = counts.map((_, i) => '[' + (start + i * step) + ';' + (start + (i + 1) * step) + ')');
  const total = counts.reduce((a, b) => a + b);
  const n = counts[index];
  return [1.5, [
    '1) ' + context + ' Kết quả được cho trong bảng tần số ghép nhóm sau.',
    ['Nhóm', ...groups].join(' | '),
    ['Tần số', ...counts].join(' | '),
    'Xác định tần số và tần số tương đối của nhóm ' + groups[index] + '.',
    '2) ' + experiment
  ].join('\n'), '1) (0,75 điểm) Tổng số quan sát là ' + total + '. Nhóm ' + groups[index] +
    ' có tần số ' + n + ', tần số tương đối ' + n + '/' + total + '=' + (100 * n / total).toLocaleString('vi-VN') +
    '%.\n2) (0,75 điểm) ' + answer];
}

function radicals(domain, a, b, x, reduced, last, value, proof, result) {
  return [1.5, [
    'Cho hai biểu thức A=' + a + ' và B=' + b + ' với ' + domain + '.',
    '1) Tính giá trị của A khi x=' + x + '.',
    '2) Chứng minh B=' + reduced + '.',
    '3) ' + last
  ].join('\n'), 'Đặt t=√x, giữ các điều kiện của đề. Mỗi ý 0,5 điểm.\n1) ' + value +
    '\n2) ' + proof + '\n3) ' + result];
}

function algebra(equation, system, viet) {
  const rows = [equation, system, viet];
  return [2.5, rows.map(([q], i) => (i + 1) + ') ' + q).join('\n'),
    rows.map(([, key], i) => (i + 1) + ') (' + ['0,75', '1', '0,75'][i] + ' điểm) ' + key).join('\n')];
}

function geometry(solid, plane) {
  const lines = (items, i) => [(i + 1) + ') ' + items[0], ...items.slice(1).map(([q], j) => 'abc'[j] + ') ' + q)];
  const key = (items, i) => items.slice(1).map(([, solution], j) =>
    (i + 1) + 'abc'[j] + ') (' + [['0,5', '0,5'], ['1', '1', '1']][i][j] + ' điểm) ' + solution);
  return [4, [solid, plane].flatMap(lines).join('\n'), [solid, plane].flatMap(key).join('\n')];
}

export const papers = [
  // Khảo sát
  [
    statistics('Cô giáo đo chiều cao (cm) của 50 học sinh.', 145, 5, [6, 12, 18, 10, 4], 2,
      'Một hộp chứa 12 quả bóng giống nhau về kích thước và khối lượng, đánh số từ 1 đến 12. Lấy ngẫu nhiên một quả. Tính xác suất để số trên bóng là ước của 18.',
      'Có 12 kết quả đồng khả năng. Các số thuận lợi là 1, 2, 3, 6, 9 nên xác suất là 5/12.'),
    radicals('x>0, x≠4', '(√x−3)/√x', '3/(√x−2)+(x−5√x−6)/(x−4)', '16', '√x/(√x+2)',
      'Tìm tất cả giá trị của x để P=A·B là số nguyên.',
      't=4 nên A=1/4.', 'B=[3(t+2)+t²−5t−6]/(t²−4)=t/(t+2).',
      'P=1−5/(t+2) nên −1,5<P<1. P=−1 hoặc P=0 cho t=1/2 hoặc t=3. Vậy x=1/4 hoặc x=9.'),
    algebra(
      ['Một tổ dự định may số áo như nhau mỗi ngày. Trong 4 ngày đầu tổ làm đúng kế hoạch, 6 ngày tiếp theo mỗi ngày may thêm 7 áo so với kế hoạch. Sau 10 ngày tổ may được 362 áo. Theo kế hoạch mỗi ngày tổ may bao nhiêu áo?',
        'Gọi n là số áo dự định mỗi ngày, n nguyên dương. Từ 4n+6(n+7)=362 suy ra 10n=320, vậy mỗi ngày 32 áo.'],
      ['Một nhóm mua 35 vé gồm vé học sinh giá 30 nghìn đồng và vé người lớn giá 50 nghìn đồng. Tổng tiền là 1 390 nghìn đồng. Hỏi nhóm mua bao nhiêu vé mỗi loại?',
        'Gọi x, y là số vé học sinh và người lớn, đều nguyên dương. Có x+y=35 và 30x+50y=1390. Trừ 30 lần phương trình đầu được 20y=340. Có 18 vé học sinh, 17 vé người lớn.'],
      ['Cho phương trình x²−5x+3=0 có hai nghiệm a, b. Không giải phương trình, tính Q=(a²+b²)/(ab).',
        'Theo Viète, a+b=5, ab=3≠0. Do đó a²+b²=25−6=19 và Q=19/3.']),
    geometry([
      'Một xô hình trụ có bán kính đáy 10 cm, chiều cao 30 cm. Bỏ qua bề dày vỏ, lấy π≈3,14.',
      ['Tính diện tích xung quanh của xô.', 'Diện tích xung quanh bằng 2·3,14·10·30=1884 cm².'],
      ['Mỗi lần múc được tối đa 75% dung tích xô. Cần ít nhất bao nhiêu lần để đổ đầy bể 140 lít đang rỗng? Biết 1 lít = 1000 cm³.', 'Mỗi lần được tối đa 0,75·3,14·100·30=7065 cm³. 19 lần chỉ được 134235 cm³, 20 lần được 141300 cm³ nên cần 20 lần.']
    ], [
      'Cho tam giác ABC vuông tại A (AB<AC), đường cao AH. Gọi D, E lần lượt là hình chiếu của H lên AB, AC. Gọi M là trung điểm BC.',
      ['Chứng minh bốn điểm A, D, H, E cùng thuộc một đường tròn.', '∠ADH=∠AEH=90° nên D, E thuộc đường tròn đường kính AH.'],
      ['Chứng minh AD·AB=AE·AC và tam giác ADE đồng dạng với tam giác ACB.', 'Trong hai tam giác vuông AHB và AHC, hệ thức lượng cho AD·AB=AH²=AE·AC. Suy ra AD/AC=AE/AB, lại có góc A chung nên hai tam giác đồng dạng (c.g.c).'],
      ['Chứng minh AM vuông góc với DE.', 'MA=MB nên ∠MAB=∠ABC. Từ ý b, ∠ADE=∠ACB. Hai góc có tổng 90°. Gọi I là giao của AM và DE, tam giác AID có ∠IAD+∠ADI=90° nên AM⊥DE.']
    ]),
    [0.5, 'Một xưởng cần đóng gói 960 hộp quà. Mỗi người đóng được 5 hộp mỗi ngày. Tiền thuê xưởng là 3 triệu đồng mỗi ngày, tiền thưởng là 1 triệu đồng mỗi người cho cả đợt. Tìm số người và số ngày thuê nguyên dương để hoàn thành đơn hàng với tổng chi phí thấp nhất.',
      'Gọi n là số người, d là số ngày. Có nd≥192, chi phí C=n+3d (triệu đồng) (0,25 điểm). Vì C²=(n−3d)²+12nd≥2304, C≥48. Đạt được khi n=3d và nd=192, tức 24 người trong 8 ngày (0,25 điểm).']
  ],
  // Đề 1
  [
    statistics('Thời gian đến trường (phút) của 40 học sinh được ghi lại trong một buổi sáng.', 0, 10, [5, 13, 14, 6, 2], 2,
      'Rút ngẫu nhiên một thẻ từ 40 thẻ cùng loại đánh số từ 1 đến 40. Tính xác suất để số trên thẻ chia hết cho 4 hoặc 6.',
      'Có 10 bội của 4, 6 bội của 6, trong đó 3 bội của 12 được đếm hai lần. Xác suất là (10+6−3)/40=13/40.'),
    radicals('x≥0, x≠4', '(√x+5)/(√x+2)', '√x/(√x−2)−1/(√x+2)+(x+4)/(4−x)', '16', '1/(√x+2)',
      'Đặt P=B : A. Tìm số nguyên x lớn nhất để P>1/8.',
      'A=9/6=3/2.', 'Quy đồng mẫu t²−4. Tử số là t(t+2)−(t−2)−t²−4=t−2. Vậy B=(t−2)/(t²−4)=1/(t+2).',
      'A>0 nên P=1/(t+5). Điều kiện tương đương t<3, tức 0≤x<9, x≠4. Giá trị lớn nhất là 8.'),
    algebra(
      ['Một ô tô đi quãng đường 120 km. Nếu tăng vận tốc thêm 10 km/h thì thời gian đi giảm 1 giờ. Tính vận tốc ban đầu, biết trên mỗi hành trình xe chạy đều.',
        'Gọi x>0 là vận tốc ban đầu (km/h). Ta có 120/x−120/(x+10)=1 nên (x−30)(x+40)=0. Loại −40, nhận 30 km/h.'],
      ['Một lớp mua 32 quyển vở gồm hai loại giá 8 nghìn đồng và 12 nghìn đồng mỗi quyển, hết 300 nghìn đồng. Tìm số vở mỗi loại.',
        'Gọi x, y là số vở từng loại theo thứ tự đề bài, nguyên dương. Từ x+y=32, 8x+12y=300 suy ra 4y=44, nên mua 21 quyển loại 8 nghìn và 11 quyển loại 12 nghìn.'],
      ['Biết a, b là hai nghiệm của x²−7x+8=0. Không giải phương trình, tính Q=a/b+b/a.',
        'Theo Viète, a+b=7, ab=8≠0. Quy đồng được Q=(a²+b²)/8=(49−16)/8=33/8.']),
    geometry([
      'Một phễu có phần chứa nước hình nón với bán kính đáy 5 cm, đường sinh 13 cm. Lấy π≈3,14, bỏ qua bề dày thành phễu.',
      ['Tính diện tích xung quanh của phần hình nón.', 'S=3,14·5·13=204,1 cm².'],
      ['Người ta bịt kín đầu nhỏ rồi rót 250 ml nước vào phễu đặt thẳng đứng, đỉnh ở dưới. Hỏi còn có thể rót thêm bao nhiêu ml trước khi đầy?', 'Chiều cao h=√(169−25)=12 cm. Dung tích bằng 3,14·25·12/3=314 cm³. Có thể rót thêm 314−250=64 ml.']
    ], [
      'Cho đường tròn (O) đường kính AB. Lấy M trên tiếp tuyến tại A (M khác A). Đoạn MB cắt (O) tại C khác B. Gọi I là trung điểm BC.',
      ['Chứng minh A, M, I, O cùng thuộc một đường tròn.', 'OI⊥BC do I là trung điểm dây BC. Vì ∠MIO=∠MAO=90° nên bốn điểm thuộc đường tròn đường kính MO.'],
      ['Chứng minh MA²=MC·MB. Tiếp tuyến tại C cắt MA ở N. Chứng minh N là trung điểm MA.', 'Góc ACB vuông nên AC là đường cao của tam giác vuông MAB, suy ra MA²=MC·MB. Trung điểm T của MA cách đều M, A, C (tam giác MAC vuông). Vì TA=TC và OA=OC nên OT là trung trực AC. Hai tam giác OAT, OCT bằng nhau, suy ra OC⊥TC, vậy T=N.'],
      ['Gọi H là hình chiếu của C lên AB. Chứng minh BN đi qua trung điểm CH.', 'Đặt K=BN∩CH. Vì CH song song MA, theo Thalès có CK/MN=BK/BN=KH/NA. Do MN=NA nên CK=KH.']
    ]),
    [0.5, 'Một bác nông dân có 84 m lưới để rào vườn hình chữ nhật sát tường. Cạnh dọc tường không cần rào, nhưng cần thêm một đoạn lưới vuông góc với tường để chia đôi vườn. Tìm kích thước để diện tích vườn lớn nhất.',
      'Gọi x là chiều rộng vuông góc tường (m), 0<x<28. Chiều dài là 84−3x (0,25 điểm). S=x(84−3x)=588−3(x−14)²≤588. Chọn rộng 14 m, dài 42 m (0,25 điểm).']
  ],
  // Đề 2
  [
    statistics('Thư viện khảo sát thời gian đọc sách mỗi ngày (phút) của 80 bạn.', 0, 15, [8, 16, 30, 20, 6], 3,
      'Gieo đồng thời hai con xúc xắc cân đối, một xanh và một đỏ. Tính xác suất để tổng số chấm bằng 9 hoặc 10.',
      'Có 36 cặp có thứ tự đồng khả năng. Tổng 9 ứng với (3,6), (4,5), (5,4), (6,3). Tổng 10 ứng với (4,6), (5,5), (6,4). Xác suất là 7/36.'),
    radicals('x>0, x≠9', '(√x−2)/√x', '2√x/(√x+3)+√x/(√x−3)−2x/(x−9)', '4/9', '√x/(√x+3)',
      'Đặt P=A·B. So sánh P và P² theo x.',
      't=2/3, suy ra A=−2.', 'B=[2t(t−3)+t(t+3)−2t²]/(t²−9)=t/(t+3).',
      'P=(t−2)/(t+3)<1. P−P²=P(1−P) cùng dấu với t−2. P<P² khi 0<x<4, bằng nhau khi x=4, P>P² khi x>4 và x≠9.'),
    algebra(
      ['Một đội phải làm 240 sản phẩm. Nhờ tăng năng suất thêm 4 sản phẩm mỗi ngày, đội hoàn thành sớm 2 ngày. Tính số sản phẩm dự định làm mỗi ngày, biết năng suất mỗi giai đoạn không đổi.',
        'Gọi x nguyên dương là số sản phẩm dự định mỗi ngày. Có 240/x−240/(x+4)=2, tức (x−20)(x+24)=0. Chỉ nhận 20 sản phẩm mỗi ngày.'],
      ['Hai kho A và B có tất cả 150 tấn gạo. Sau khi chuyển 10 tấn từ A sang B, lượng gạo ở B gấp đôi lượng ở A. Tính lượng gạo ban đầu ở mỗi kho.',
        'Gọi a>10, b>0 là số tấn gạo ban đầu ở A, B. Ta có a+b=150 và b+10=2(a−10). Suy ra 3a=180. Kho A có 60 tấn, kho B có 90 tấn.'],
      ['Biết u, v là hai nghiệm của x²−6x+4=0. Không giải phương trình, tính Q=(u+1)/(v+1)+(v+1)/(u+1).',
        'Theo Viète u+v=6, uv=4 nên (u+1)(v+1)=11. Tổng hai bình phương ở tử chung là 8²−2·11=42. Vậy Q=42/11.']),
    geometry([
      'Một bình hình trụ có bán kính đáy 10 cm, chiều cao 24 cm. Lúc đầu nước trong bình cao 20 cm.',
      ['Tính thể tích nước ban đầu theo π.', 'V=π·10²·20=2000π cm³.'],
      ['Thả chìm hoàn toàn một quả cầu đặc bán kính 6 cm vào bình. Nước có tràn ra ngoài không? Tính độ cao mực nước sau khi thả.', 'Quả cầu chiếm 4π·216/3=288π cm³. Mực nước dâng 288π/(100π)=2,88 cm. Độ cao 22,88 cm nhỏ hơn 24 cm nên nước không tràn.']
    ], [
      'Cho tam giác nhọn ABC (AB<AC) nội tiếp (O). Hai đường cao BE và CF cắt nhau tại H. Gọi M là trung điểm BC.',
      ['Chứng minh tứ giác BCEF nội tiếp.', '∠BEC=∠BFC=90° nên E, F thuộc đường tròn đường kính BC.'],
      ['Chứng minh tam giác AEF đồng dạng với tam giác ABC và AE·AC=AF·AB.', '∠AEF và ∠ABC cùng bù với ∠CEF. Hai tam giác có thêm góc A chung nên đồng dạng. Từ AE/AB=AF/AC suy ra đẳng thức.'],
      ['Kẻ đường kính AK của (O). Chứng minh H, M, K thẳng hàng và AH=2OM.', 'BK⊥AB, CK⊥AC nên BK song song CH và CK song song BH. Tứ giác BHCK là hình bình hành nên M cũng là trung điểm HK. Trong tam giác AHK, OM là đường trung bình nên AH=2OM.']
    ]),
    [0.5, 'Một xưởng in cần in 7 200 tờ quảng cáo. Mỗi máy in được 30 tờ mỗi phút. Chi phí khởi động là 200 nghìn đồng cho mỗi máy, chi phí vận hành chung là 120 nghìn đồng mỗi phút cho toàn bộ máy, tính theo đúng thời gian chạy. Các máy chạy đồng thời. Nên dùng bao nhiêu máy để tổng chi phí nhỏ nhất?',
      'Dùng n máy, n nguyên dương, cần 240/n phút, chi phí C=200n+28800/n (nghìn đồng) (0,25 điểm). Vì C−4800=200(n−12)²/n≥0 nên dùng 12 máy với chi phí 4,8 triệu đồng (0,25 điểm).']
  ],
  // Đề 3
  [
    statistics('Một lớp ghi lại khối lượng (kg) giấy vụn thu gom của 40 học sinh.', 0, 2, [4, 9, 16, 8, 3], 1,
      'Một túi có 3 viên bi đỏ và 4 viên bi xanh cùng kích thước và khối lượng. Lấy ngẫu nhiên đồng thời hai viên. Tính xác suất hai viên khác màu.',
      'Phân biệt từng viên, có 7·6/2=21 cặp đồng khả năng. Có 3·4=12 cặp khác màu, xác suất 12/21=4/7.'),
    radicals('x≥0, x≠1', '(3√x+3)/(√x+3)', '3/(√x−1)−(√x+5)/(x−1)', '3−2√2', '2/(√x+1)',
      'Tìm mọi x để P=A·B nhận giá trị nguyên.',
      'Vì x=(√2−1)² nên t=√2−1. A=3√2/(√2+2)=3√2−3.',
      'B=[3(t+1)−t−5]/(t²−1)=2/(t+1).',
      'P=6/(t+3) nên 0<P≤2. P=1 cho t=3, P=2 cho t=0. Nhận x=9 hoặc x=0.'),
    algebra(
      ['Một khu vườn hình chữ nhật có diện tích 180 m² và chiều dài hơn chiều rộng 3 m. Tính kích thước khu vườn.',
        'Gọi chiều rộng là t>0 (m). Có t(t+3)=180 nên (t−12)(t+15)=0. Loại −15, được rộng 12 m, dài 15 m.'],
      ['Giá niêm yết của một ba lô và một đôi giày cộng lại là 900 nghìn đồng. Khi ba lô giảm 10% và giày giảm 20%, khách trả 770 nghìn đồng cho cả hai. Tìm giá niêm yết của từng món.',
        'Gọi x, y là giá ba lô và giày (nghìn đồng), x,y>0. Từ x+y=900, 0,9x+0,8y=770 suy ra 0,1x=50. Ba lô giá 500 nghìn, giày giá 400 nghìn đồng.'],
      ['Cho phương trình x²−4x+2=0 có hai nghiệm a, b. Không giải phương trình, tính Q=(a³+b³)/(a+b).',
        'Theo Viète a+b=4≠0 và ab=2. Dùng hằng đẳng thức tổng hai lập phương được Q=(a+b)²−3ab=16−6=10.']),
    geometry([
      'Một cốc giấy hình nón có bán kính miệng 6 cm, chiều cao 8 cm. Lấy π≈3,14 và bỏ qua các mép dán.',
      ['Tính diện tích giấy làm mặt xung quanh cốc.', 'Đường sinh bằng √(36+64)=10 cm. Diện tích là 3,14·6·10=188,4 cm².'],
      ['Có 6 lít nước trái cây. Nếu mỗi cốc được rót đúng 80% dung tích thì rót được nhiều nhất bao nhiêu cốc như vậy?', 'Dung tích là 3,14·36·8/3=301,44 ml. Mỗi cốc cần 241,152 ml. Vì 24·241,152≤6000<25·241,152 nên rót được 24 cốc.']
    ], [
      'Cho nửa đường tròn (O; R) đường kính AB và M trên nửa đường tròn, khác A, B. Tiếp tuyến tại M cắt các tiếp tuyến tại A, B lần lượt ở C, D.',
      ['Chứng minh A, C, M, O cùng thuộc một đường tròn.', '∠CAO=∠CMO=90° nên bốn điểm thuộc đường tròn đường kính CO.'],
      ['Chứng minh CD=AC+BD và AC·BD=R².', 'Hai tiếp tuyến từ một điểm cho CA=CM, DB=DM, do đó CD=AC+BD. OC, OD phân giác hai góc kề bù AOM và MOB nên ∠COD=90°. Đường cao OM cho CM·MD=OM²=R².'],
      ['Gọi N=AD∩BC. Qua N kẻ đường thẳng song song AC, cắt AB ở H và CD ở K. Chứng minh K trùng M và N là trung điểm MH.', 'Tam giác NAC và NDB đồng dạng nên CN/NB=AC/BD=CM/MD. Theo Thalès trong tam giác CBD, CK/KD=CN/NB, suy ra K=M. Từ NH song song BD có NH/BD=AN/AD. Từ NM song song AC có NM/AC=DN/DA. Vì AN/DN=AC/BD nên NH=NM.']
    ]),
    [0.5, 'Một rạp có 120 ghế. Với giá vé 120 nghìn đồng, một suất bán được 80 vé. Mỗi lần giảm giá 5 nghìn đồng thì có thêm 5 khách mua vé, cho đến khi hết ghế. Rạp nên giảm giá bao nhiêu lần để doanh thu mỗi suất lớn nhất? Tính doanh thu đó.',
      'Gọi n là số lần giảm, n nguyên từ 0 đến 8. Doanh thu (nghìn đồng) là (120−5n)(80+5n) (0,25 điểm). Biểu thức bằng 10000−25(n−4)²≤10000. Giảm 4 lần, giá vé 100 nghìn đồng, doanh thu 10 triệu đồng (0,25 điểm).']
  ],
  // Đề 4
  [
    statistics('Một câu lạc bộ ghi nhận cự li chạy (m) trong 5 phút của 60 học sinh.', 600, 100, [6, 15, 21, 12, 6], 2,
      'Một hộp chứa 6 thẻ cùng loại ghi các số từ 1 đến 6, mỗi số ghi trên một thẻ. Lấy ngẫu nhiên đồng thời hai thẻ. Tính xác suất hiệu giữa số lớn và số nhỏ bằng 2.',
      'Có 6·5/2=15 cặp đồng khả năng. Bốn cặp thuận lợi là (1,3), (2,4), (3,5), (4,6). Xác suất là 4/15.'),
    radicals('x≥0, x≠4', '(x+16)/(√x+2)', '(√x+1)/(√x−2)+2√x/(√x+2)+(2+5√x)/(4−x)', '9', '3√x/(√x+2)',
      'Tìm giá trị lớn nhất của P=B : A và giá trị x tương ứng.',
      'A=25/5=5.', 'Quy đồng mẫu t²−4. Tử số là (t+1)(t+2)+2t(t−2)−2−5t=3t(t−2).\nSuy ra B=3t/(t+2).',
      'A>0 và P=3t/(t²+16). Vì (t−4)²≥0 nên t²+16≥8t. Do đó P≤3/8, đạt được khi t=4, tức x=16.'),
    algebra(
      ['Một xe khách đi 150 km với vận tốc không đổi. Nếu đi nhanh hơn 10 km/h thì thời gian giảm 30 phút. Tính vận tốc ban đầu.',
        'Gọi x>0 là vận tốc ban đầu (km/h). Có 150/x−150/(x+10)=1/2, tương đương (x−50)(x+60)=0. Nhận 50 km/h.'],
      ['Hai vòi cùng chảy vào bể rỗng thì sau 4 giờ 48 phút đầy bể. Nếu vòi thứ nhất chảy 3 giờ và vòi thứ hai chảy 4 giờ thì được 17/24 bể. Hỏi mỗi vòi chảy riêng trong bao lâu thì đầy bể?',
        'Gọi a,b>0 là phần bể mỗi vòi chảy trong một giờ. Có a+b=5/24 và 3a+4b=17/24. Suy ra b=1/12 và a=1/8. Vòi thứ nhất cần 8 giờ, vòi thứ hai cần 12 giờ.'],
      ['Biết a, b là nghiệm của x²−3x+1=0. Không giải phương trình, tính Q=(3b−1)/a+3a/b−a.',
        'Theo Viète a+b=3, ab=1. Vì 3b−1=b² và 3a−ab=a² nên Q=b²/a+a²/b=(a³+b³)/(ab)=27−9=18.']),
    geometry([
      'Một thùng hình trụ có bán kính đáy 20 cm, chiều cao 50 cm. Bỏ qua độ dày vỏ, lấy π≈3,14.',
      ['Tính diện tích tôn để làm thành và một đáy của thùng không nắp, bỏ qua mép ghép.', 'Diện tích cần dùng là 2·3,14·20·50+3,14·400=7536 cm².'],
      ['Thùng đang chứa nước bằng 60% dung tích. Một vòi cấp 2 lít mỗi phút. Sau ít nhất bao nhiêu phút, tính theo số phút nguyên, lượng nước đạt 90% dung tích?', 'Dung tích là 3,14·400·50=62800 cm³, tức 62,8 lít. Cần thêm 0,3·62,8=18,84 lít. Thời gian là 9,42 phút, nên cần 10 phút nguyên.']
    ], [
      'Hai đường tròn (O; R) và (I; r) tiếp xúc ngoài tại A, R>r. Một tiếp tuyến chung ngoài tiếp xúc với hai đường tròn tại B và C tương ứng. Tiếp tuyến chung tại A cắt BC ở M.',
      ['Chứng minh O, B, M, A cùng thuộc một đường tròn.', '∠OBM=∠OAM=90° nên bốn điểm thuộc đường tròn đường kính OM.'],
      ['Chứng minh M là trung điểm BC, OM⊥IM và BC=2√(Rr).', 'MB=MA=MC theo tính chất tiếp tuyến nên M là trung điểm BC. MO và MI là hai phân giác của hai góc kề bù BMA, AMC nên vuông góc. Trong tam giác vuông OMI có MA²=OA·AI=Rr, do đó BC=2MA=2√(Rr).'],
      ['Tia BA cắt đường tròn (I) lần thứ hai ở D. Chứng minh C, I, D thẳng hàng.', 'Vì MA=MB=MC nên A thuộc đường tròn đường kính BC, tức BA⊥AC. Suy ra ∠CAD=90°. Trong đường tròn (I), dây CD chắn góc nội tiếp vuông nên là đường kính, do đó đi qua I.']
    ]),
    [0.5, 'Một khu đất hình chữ nhật rộng 720 m² có một cạnh giáp đường. Rào cạnh giáp đường tốn 300 nghìn đồng mỗi mét, ba cạnh còn lại tốn 200 nghìn đồng mỗi mét. Tìm chiều dài cạnh giáp đường sao cho tổng chi phí thấp nhất và tính chi phí đó.',
      'Gọi x>0 là chiều dài cạnh giáp đường (m). Chi phí C=500x+288000/x (nghìn đồng) (0,25 điểm). Ta có C−24000=500(x−24)²/x≥0. Chọn x=24 m, chi phí thấp nhất là 24 triệu đồng (0,25 điểm).']
  ],
  // Đề 5
  [
    statistics('Một cơ sở kiểm tra khối lượng (g) của 100 gói trà.', 95, 2, [7, 19, 42, 24, 8], 3,
      'Chọn ngẫu nhiên một số nguyên từ 10 đến 99, mọi số có khả năng được chọn như nhau. Tính xác suất để tích hai chữ số của số đó là số lẻ.',
      'Có 90 số. Mỗi chữ số đều phải lẻ, mỗi vị trí có 5 cách chọn. Xác suất là 25/90=5/18.'),
    radicals('x≥0, x≠9', '4/(√x+1)', '√x/(√x−3)−(5√x+3)/(x−9)', '1/4', '(√x+1)/(√x+3)',
      'Có bao nhiêu giá trị nguyên của x để P=A·B>1/2?',
      't=1/2 nên A=8/3.', 'B=[t(t+3)−5t−3]/(t²−9)=(t+1)/(t+3).',
      'P=4/(t+3)>1/2 khi t<5. Trong 25 số nguyên từ 0 đến 24 phải loại 9, còn 24 giá trị.'),
    algebra(
      ['Một ca nô đi xuôi dòng 36 km rồi ngược dòng 36 km hết 5 giờ, không tính thời gian nghỉ. Vận tốc dòng nước là 3 km/h. Tìm vận tốc riêng của ca nô.',
        'Gọi v>3 là vận tốc riêng (km/h). Có 36/(v+3)+36/(v−3)=5 nên (v−15)(5v+3)=0. Nhận v=15 km/h.'],
      ['Một vườn hình chữ nhật có chu vi 68 m. Nếu tăng chiều rộng 3 m và giảm chiều dài 2 m thì diện tích tăng 26 m². Tìm kích thước ban đầu.',
        'Gọi x>y>0 là chiều dài và rộng (m). Có x+y=34 và (x−2)(y+3)=xy+26, tức 3x−2y=32. Suy ra 5x=100, chiều dài 20 m, rộng 14 m.'],
      ['Cho phương trình x²−3x−1=0 có hai nghiệm a, b. Không giải phương trình, tính Q=a⁴+b⁴.',
        'Theo Viète a+b=3, ab=−1 nên a²+b²=9+2=11. Do đó Q=(a²+b²)²−2a²b²=121−2=119.']),
    geometry([
      'Một dụng cụ hình nón có bán kính đáy 9 cm, chiều cao 12 cm. Người ta cắt bằng mặt phẳng song song đáy, cách đỉnh 4 cm, để bỏ đi phần nón nhỏ ở đỉnh.',
      ['Tính thể tích hình nón ban đầu theo π.', 'V=π·81·12/3=324π cm³.'],
      ['Tính thể tích phần còn lại và tỉ lệ phần trăm thể tích bị cắt đi so với ban đầu (làm tròn đến hàng phần mười của phần trăm).', 'Theo đồng dạng, bán kính đáy nhỏ bằng 9·4/12=3 cm. Phần bỏ đi có thể tích 12π cm³ nên còn 312π cm³. Tỉ lệ bỏ đi là 12/324≈3,7%.']
    ], [
      'Cho đường tròn (O; R) và đường thẳng d cách O một khoảng lớn hơn R. Gọi H là hình chiếu của O lên d. Từ điểm M trên d (M khác H), kẻ hai tiếp tuyến MA, MB với đường tròn, A, B là các tiếp điểm. Đặt I=AB∩OM và K=AB∩OH.',
      ['Chứng minh M, A, O, B cùng thuộc một đường tròn.', 'OA⊥MA, OB⊥MB nên A và B cùng thuộc đường tròn đường kính OM.'],
      ['Chứng minh OM⊥AB và OI·OM=OK·OH.', 'Vì OA=OB, MA=MB nên OM là trung trực AB. Trên tia OH lấy K′ sao cho OK′/OM=OI/OH. Hai tam giác OIK′ và OHM đồng dạng (c.g.c, chung góc tại O). Vậy IK′⊥OM, nên K′ nằm trên AB, tức K′=K. Suy ra OI·OM=OK·OH.'],
      ['Chứng minh khi M di chuyển trên d, đường thẳng AB luôn qua một điểm cố định. Tính khoảng cách từ O tới điểm đó nếu R=3 cm và OH=5 cm.', 'Trong tam giác vuông OAM, đường cao AI cho OI·OM=OA²=R². Do đó OK=R²/OH không đổi. K nằm trên tia OH cố định nên K cố định. Khi R=3 và OH=5 thì OK=9/5 cm.']
    ]),
    [0.5, 'Một công ty cần hoàn thành 1 200 sản phẩm. Mỗi công nhân làm 6 sản phẩm mỗi ngày. Tiền thuê xưởng là 2 triệu đồng mỗi ngày và tiền thưởng là 1 triệu đồng mỗi công nhân cho cả đơn hàng. Tìm số công nhân và số ngày thuê nguyên dương để hoàn thành đơn hàng với tổng chi phí thấp nhất.',
      'Gọi n, d là số công nhân và ngày thuê. Có nd≥200, chi phí C=n+2d (triệu đồng) (0,25 điểm). Vì C²=(n−2d)²+8nd≥1600 nên C≥40. Dấu bằng khi n=2d, nd=200, tức 20 người và 10 ngày (0,25 điểm).']
  ]
];
