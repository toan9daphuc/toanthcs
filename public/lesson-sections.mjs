export const lessonSections = {
  'Mục tiêu': 'Nêu điều học sinh cần hiểu hoặc làm được sau bài học.',
  'Khởi động': 'Đặt một câu hỏi hoặc tình huống dẫn vào kiến thức mới.',
  'Lời giảng': 'Viết lời giải thích để học sinh có thể nghe bằng nút Nghe lời giảng.',
  'Lý thuyết': 'Nêu định nghĩa, tính chất, công thức và điều kiện áp dụng.',
  'Ví dụ có lời giải': 'Cho ví dụ và trình bày lời giải theo từng bước.',
  'Luyện tập': 'Thêm bài tập để học sinh tự làm sau khi xem ví dụ.',
  'Vận dụng': 'Đặt một bài toán thực tế hoặc yêu cầu giải thích cách làm.',
  'Ghi nhớ': 'Tóm tắt kiến thức và lỗi thường gặp.'
};

export const splitLesson = content => content.split(/\r?\n(?:\r?\n)+/).map(block => block.split(/\r?\n/));
