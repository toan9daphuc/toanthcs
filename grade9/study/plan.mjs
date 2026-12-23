import { session } from '../practice.mjs';

const topics = [
  'Đề tổng hợp',
  'Xác suất và thống kê',
  'Rút gọn biểu thức chứa căn bậc hai',
  'Lập hệ phương trình và phương trình',
  'Hệ thức Viète',
  'Hình khối',
  'Đường tròn và chứng minh hình học',
  'Bài toán thực tế'
];

const papers = [1, 29, 33, 37, 39, 41];
const focus = [
  'Đề tự luyện tham khảo cấu trúc Hà Nội 2026. Tự bấm giờ và soát lại điều kiện, đơn vị, căn cứ hình học.',
  'Câu I · Phân biệt tần số với tần số tương đối. Ghi rõ không gian mẫu và các kết quả thuận lợi.',
  'Câu II · Kiểm tra điều kiện của từng mẫu, trình bày phép biến đổi rồi thử lại nghiệm trong đề gốc.',
  'Câu III · Nêu ẩn, đơn vị, điều kiện. Giải thích từng phương trình bằng dữ kiện của đề và trả lời bằng lời.',
  'Câu III · Xét điều kiện nghiệm, đặt tổng S và tích P. Kiểm tra mẫu khác 0 trước khi chia.',
  'Câu IV · Vẽ thiết diện và ghi kích thước. Phân biệt diện tích xung quanh, diện tích toàn phần và thể tích.',
  'Câu IV · Vẽ hình trên giấy. Ghi căn cứ sau từng kết luận. Với ý khó, thử đi ngược từ điều phải chứng minh.',
  'Vận dụng thực tế · Chọn mô hình, xét ràng buộc và kiểm tra tính khả thi. Với câu tối ưu, phải chỉ ra phương án đạt cận.'
];
export const units = Array.from({ length: 44 }, (_, index) => {
  const number = index + 1;
  const paper = papers.indexOf(number);
  const unit = paper < 0 ? session(number) : {
    title: paper ? 'Thi thử số ' + paper : 'Khảo sát sau học kỳ I', paper, topic: 0
  };
  return { ...unit, topicName: topics[unit.topic], focus: focus[unit.topic] };
});
