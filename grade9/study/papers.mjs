// Each row contains points, a written task and its self-marking guide.
export const papers = [
  [
    [1.5, 'Trong 40 bạn có 8, 18, 10, 4 bạn lần lượt đọc 0, 1, 2, 3 cuốn sách. Tính tần số tương đối của nhóm đọc một cuốn và xác suất chọn ngẫu nhiên được bạn đọc ít nhất hai cuốn.',
      '18/40 = 45% và (10 + 4)/40 = 35%. Mỗi ý 0,75 điểm.'],
    [2, 'Rút gọn √48 − 2√12 + √27. Tìm điều kiện, rút gọn A = (x − 9)/(√x − 3) và giải A = 8.',
      'Mỗi bước 0,5 điểm. Kết quả 3√3. Điều kiện x ≥ 0, x ≠ 9. Phân tích hiệu hai bình phương được A = √x + 3. Suy ra x = 25.'],
    [2, 'Giải 5 − 2x ≥ 11. Giải hệ x + y = 11 và 2x − y = 4.',
      'Chia −2 đổi chiều được x ≤ −3 (1 điểm). Cộng hai phương trình được 3x = 15 nên x = 5, y = 6 (1 điểm).'],
    [1.5, '18 quyển vở giá 8 hoặc 12 nghìn đồng mỗi quyển, tổng 176 nghìn. Tìm số quyển từng loại.',
      'Mỗi bước 0,5 điểm. Gọi x là số vở loại 8 nghìn, x nguyên từ 0 đến 18. Lập 8x + 12(18 − x) = 176. Có 10 quyển loại 8 và 8 quyển loại 12.'],
    [3, 'ABC vuông tại A, AB = 6, AC = 8, đường cao AH, trung điểm BC là M. Tính BC, AH. Chứng minh ΔABH ∼ ΔCBA và tính BH. Tìm tâm và bán kính đường tròn ngoại tiếp.',
      'Mỗi ý 1 điểm. Pythagore cho BC = 10, diện tích cho AH = 4,8. Góc B chung và hai góc vuông cho đồng dạng, BH = AB²/BC = 3,6. Trung tuyến bằng nửa cạnh huyền nên MA = MB = MC = 5.']
  ]
];

const geometry = [
  ['ABC vuông ở A, AB = 9, AC = 12, đường cao AH. Tính BC và AH. Chứng minh ΔABH ∼ ΔCBA để tính BH. Gọi D, E là hình chiếu của H lên AB, AC. Chứng minh ADHE nội tiếp và tính DE.',
    'BC = 15, AH = 108/15 = 7,2. Góc B chung và hai góc vuông cho BH = AB²/BC = 5,4. ADHE có ba góc vuông nên là hình chữ nhật nội tiếp, DE = AH = 7,2.'],
  ['Từ P ngoài đường tròn (O) kẻ hai tiếp tuyến PA, PB. OP = 10, OA = 6. Chứng minh PAOB nội tiếp và tính PA. Chứng minh OP là trung trực AB. Gọi H là giao của OP với AB, tính OH và AB.',
    'Hai góc tại A, B vuông nên cùng chắn đường kính OP, PA = 8. O và P cùng cách đều A, B nên OP là trung trực. ΔOHA ∼ ΔOAP cho OH = 36/10 = 3,6. AH = 4,8 nên AB = 9,6.'],
  ['Cho đường tròn đường kính AB = 10, C nằm trên đường tròn, AC = 6. Tính BC. Tiếp tuyến tại A và C cắt nhau ở P. Chứng minh OP vuông góc AC tại trung điểm H (O là tâm). Tính OP và PA.',
    'Góc ACB vuông nên BC = 8. OA = OC và PA = PC nên OP là trung trực. AH = 3, OH = 4. ΔOHA ∼ ΔOAP cho OP = 25/4, PA = 15/4.'],
  ['ABC nhọn, hai đường cao BE và CF cắt nhau tại H. Chứng minh BCEF nội tiếp. Chứng minh ΔAEF ∼ ΔABC. Với AB = 10, AC = 12, AE = 6, tính AF và tỉ số diện tích AEF so với ABC.',
    'Góc BEC và BFC vuông, cùng chắn đường kính BC. Góc AEF bằng ABC vì cùng bù góc CEF, góc A chung. AE/AB = AF/AC = 0,6 nên AF = 7,2. Tỉ số diện tích bằng 0,36.'],
  ['Hai dây AC, BD của đường tròn cắt nhau ở I bên trong. Chứng minh ΔIAB ∼ ΔIDC. Cho IA = 4, IC = 9, IB = 6, tính ID. Chứng minh tâm O thuộc đường thẳng AC nếu AC là đường trung trực BD. Trong dữ kiện trên, AC có thể là đường kính không? Giải thích.',
    'Góc đối đỉnh và góc nội tiếp cùng chắn cung BC cho đồng dạng. IA × IC = IB × ID nên ID = 6. O cách đều B, D nên thuộc trung trực BD. AC có thể là đường kính khi hai dây vuông góc, lấy O là trung điểm AC, OI = 2,5 và OB² = 2,5² + 6² = 6,5².']
];

const applied = [
  ['Đi 120 km. Nếu tăng tốc thêm 10 km/h thì giảm 1 giờ. Tìm vận tốc ban đầu.', '120/x − 120/(x + 10) = 1 với x > 0 cho x = 30 km/h.'],
  ['Một đội làm 240 sản phẩm. Mỗi ngày làm thêm 4 sản phẩm thì xong sớm 2 ngày. Tìm năng suất ban đầu.', '240/x − 240/(x + 4) = 2 với x > 0 cho x = 20 sản phẩm/ngày.'],
  ['Một món hàng giảm 20% rồi giảm thêm 10% còn 360 nghìn. Tìm giá ban đầu.', '0,8 × 0,9x = 360 cho x = 500 nghìn.'],
  ['Hai vòi cùng chảy đầy bể trong 4 giờ. Vòi đầu chảy riêng hết 6 giờ. Tính thời gian vòi sau chảy riêng.', '1/x = 1/4 − 1/6 = 1/12 nên cần 12 giờ.'],
  ['Một mảnh đất hình chữ nhật rộng kém dài 5 m, diện tích 150 m². Tính kích thước.', 'x(x + 5) = 150 với x > 0 cho chiều rộng 10 m, dài 15 m.']
];

for (let i = 0; i < 5; i++) {
  const a = i + 2;
  const r = a + 1;
  const cone = i % 2 === 1;
  papers.push([
    [1.5, `Có 50 thẻ đánh số từ 1 đến 50. Tô đỏ ${a * 5} thẻ, còn lại tô xanh. Tính tần số tương đối của màu xanh. Rút đều một thẻ, tính xác suất số trên thẻ chia hết cho ${a}.`,
      `Mỗi ý 0,75 điểm. Tỉ lệ xanh là (50 − ${a * 5})/50 = ${100 - a * 10}%. Có ${Math.floor(50/a)} bội nên xác suất là ${Math.floor(50/a)}/50.`],
    [1.5, `Với x ≥ 0, x ≠ ${a*a}, đặt A = (x − ${a*a})/(√x − ${a}) và B = ${r}/(√x + ${a}). Tính A khi x = ${r*r}. Rút gọn A. Tìm x để B nguyên.`,
      `Mỗi ý 0,5 điểm. A = ${r+a} tại giá trị đã cho. Hiệu hai bình phương cho A = √x + ${a}. Vì 0 < B ≤ ${r}/${a} < 2, B nguyên khi B = 1 nên x = 1.`],
    [2.5, `${applied[i][0]} Có 20 vé loại 30 và 50 nghìn, tổng ${600+20*r} nghìn. Tìm số vé mỗi loại. Với hai nghiệm của x² − ${a+1}x + ${a} = 0, tính tổng bình phương hai nghiệm bằng Viète.`,
      `${applied[i][1]} (1 điểm) Gọi n là số vé đắt, 600 + 20n = ${600+20*r}, có ${r} vé đắt và ${20-r} vé rẻ (0,75 điểm). Tổng bình phương bằng ${a+1}² − 2 × ${a} = ${a*a+1} (0,75 điểm).`],
    [4, `Một vật hình ${cone ? 'nón' : 'trụ'} bán kính đáy ${r} cm, cao 12 cm. Tính thể tích theo π và đổi ra lít. Bài hình phẳng: ${geometry[i][0]}`,
      `Thể tích bằng π × ${r}² × 12${cone ? '/3' : ''} = ${r*r*(cone ? 4 : 12)}π cm³, chia 1 000 để đổi sang lít (1 điểm). Hình phẳng, mỗi phần 1 điểm. ${geometry[i][1]}`],
    [0.5, `Dùng ${4*r} m lưới rào ba cạnh một vườn chữ nhật cạnh tường. Tìm diện tích lớn nhất.`,
      `Gọi x là chiều rộng vuông góc tường. Diện tích x(${4*r} − 2x) = ${2*r*r} − 2(x − ${r})², lớn nhất ${2*r*r} m² khi x = ${r} m.`]
  ]);
}
