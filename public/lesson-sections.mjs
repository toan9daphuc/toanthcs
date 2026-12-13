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
export const splitLesson = content => content.split(/\r?\n(?:\r?\n)+/).map(block => block.split(/\r?\n/));

export const templateHeadings = Object.keys(lessonSections).filter(title => title !== 'Lời giảng');
const objectives = ['Kiến thức', 'Năng lực', 'Phẩm chất'];
const activityFields = ['Mục tiêu', 'Nội dung', 'Sản phẩm', 'Tổ chức thực hiện'];
const fieldsFor = title => title === 'Mục tiêu' ? objectives : activityHeadings.includes(title) ? activityFields : [];
const marker = (title, field) => title === 'Mục tiêu' ? '- ' + field + ':' : '• ' + field;

export function lessonBlock(title, lines = []) {
  const fields = fieldsFor(title);
  const values = {};
  let current;
  for (const line of lines) {
    const field = fields.find(key => title === 'Mục tiêu' ? line.startsWith(marker(title, key)) : line === marker(title, key));
    if (field && !Object.hasOwn(values, field)) {
      current = field;
      values[field] = line.slice(marker(title, field).length).trimStart();
    } else if (current && !field) {
      values[current] += (values[current] ? '\n' : '') + line;
    } else {
      // Preserve old free-form sections without guessing where their fields start.
      return { title, values: { 'Nội dung': lines.join('\n') } };
    }
  }
  return { title, values: Object.fromEntries((fields.length ? fields : ['Nội dung']).map(key => [key, values[key] || ''])) };
}

export function parseLesson(content) {
  if (!content) return templateHeadings.map(title => lessonBlock(title));
  return splitLesson(content).map(([title, ...lines]) => {
    if (Object.hasOwn(lessonSections, title)) return lessonBlock(title, lines);
    if (title.startsWith('## ')) return { ...lessonBlock('', lines), custom: title.slice(3) };
    return lessonBlock('', [title, ...lines]);
  });
}

export function serializeLesson(blocks, drawings = {}) {
  return blocks.map(({ title, custom, values }) => {
    const lines = [];
    for (const [key, value] of Object.entries(values)) {
      // Reserve a completely empty line for the separator between sections.
      const body = value.trim().replace(/\n(?=\n)/g, '\n ');
      if (!body) continue;
      if (Object.keys(values).length === 1) lines.push(body);
      else lines.push(marker(title, key) + (title === 'Mục tiêu' ? ' ' : '\n') + body);
    }
    if (!lines.length && !drawings[title]?.length) return '';
    const heading = title || (custom?.trim() ? '## ' + custom.trim() : '');
    return [heading, ...lines].filter(Boolean).join('\n');
  }).filter(Boolean).join('\n\n');
}
