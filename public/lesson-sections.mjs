export const lessonSections = {
  'Thông tin bài học': 'Ghi môn học, lớp và thời lượng thực hiện theo số tiết.',
  'Mục tiêu': 'Nêu yêu cầu cần đạt về kiến thức, năng lực và phẩm chất.',
  'Thiết bị và học liệu': 'Liệt kê dụng cụ, tài liệu cần chuẩn bị và cách sử dụng.',
  'Khởi động': 'Đặt một câu hỏi hoặc tình huống dẫn vào kiến thức mới.',
  'Hình thành kiến thức': 'Hướng dẫn học sinh khám phá, giải thích và rút ra kiến thức mới.',
  'Lời giảng': 'Viết lời giải thích để học sinh có thể nghe bằng nút Nghe lời giảng.',
  'Lý thuyết': 'Nêu định nghĩa, tính chất, công thức và điều kiện áp dụng.',
  'Ví dụ có lời giải': 'Cho ví dụ và trình bày lời giải theo từng bước.',
  'Luyện tập': 'Thêm bài tập để học sinh tự làm sau khi xem ví dụ.',
  'Vận dụng': 'Đặt một bài toán thực tế hoặc yêu cầu giải thích cách làm.',
  'Ghi nhớ': 'Tóm tắt kiến thức và lỗi thường gặp.'
};

export const activityHeadings = ['Khởi động', 'Hình thành kiến thức', 'Luyện tập', 'Vận dụng'];
export function lessonTemplateBlock(heading) {
  if (heading === 'Thông tin bài học') return heading + '\nMôn Toán\nLớp: \nSố tiết: ';
  if (heading === 'Mục tiêu') return heading + '\n- Kiến thức: \n- Năng lực: \n- Phẩm chất: ';
  if (activityHeadings.includes(heading)) return heading + '\n• Mục tiêu\n• Nội dung\n• Sản phẩm\n• Tổ chức thực hiện';
  return heading;
}

export const splitLesson = content => content.split(/\r?\n(?:\r?\n)+/).map(block => block.split(/\r?\n/));
