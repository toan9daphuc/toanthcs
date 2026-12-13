export const lessonSections = {
  'Kiến thức cần nhớ': 'Tóm tắt quy tắc, công thức, điều kiện áp dụng và lỗi thường gặp. Viết lời giảng bằng lời văn dễ nghe.',
  'Ví dụ minh họa': 'Trình bày đề bài và từng bước giải. Lời giảng giải thích cách nhận dạng bài và lý do chọn phương pháp.',
  'Luyện tập': 'Chia bài tập theo ba mức độ. Học sinh có thể mở phần hướng dẫn sau khi tự làm.',
  'Bài tập về nhà': 'Giao bài tự luyện từ cơ bản đến nâng cao. Nêu rõ học sinh cần trình bày những gì.',
  'Thông tin bài học': 'Ghi môn học, lớp và thời lượng thực hiện theo số tiết.',
  'Mục tiêu': 'Nêu yêu cầu cần đạt về kiến thức, năng lực và phẩm chất.',
  'Thiết bị và học liệu': 'Liệt kê dụng cụ, tài liệu cần chuẩn bị và cách sử dụng.',
  'Khởi động': 'Đặt một câu hỏi hoặc tình huống dẫn vào kiến thức mới.',
  'Hình thành kiến thức': 'Hướng dẫn học sinh khám phá, giải thích và rút ra kiến thức mới.',
  'Lời giảng': 'Viết lời giải thích để học sinh có thể nghe bằng nút Nghe lời giảng.',
  'Lý thuyết': 'Nêu định nghĩa, tính chất, công thức và điều kiện áp dụng.',
  'Ví dụ có lời giải': 'Cho ví dụ và trình bày lời giải theo từng bước.',
  'Vận dụng': 'Đặt một bài toán thực tế hoặc yêu cầu giải thích cách làm.',
  'Ghi nhớ': 'Tóm tắt kiến thức và lỗi thường gặp.'
};

const activityHeadings = ['Khởi động', 'Hình thành kiến thức', 'Luyện tập', 'Vận dụng'];
export const splitLesson = content => content.split(/\r?\n(?:\r?\n)+/).map(block => block.split(/\r?\n/));

export const narration = 'Lời giảng của giáo viên';
export const practiceLevels = ['Nhận biết', 'Thông hiểu', 'Vận dụng'];
export const solutions = 'Hướng dẫn và đáp án';
const reviewFields = {
  'Kiến thức cần nhớ': ['Kiến thức trọng tâm', narration],
  'Ví dụ minh họa': ['Đề bài và lời giải', narration],
  'Luyện tập': [...practiceLevels, solutions],
  'Bài tập về nhà': ['Bài tập tự luyện']
};
export const templateHeadings = Object.keys(reviewFields);
const objectives = ['Kiến thức', 'Năng lực', 'Phẩm chất'];
const activityFields = ['Mục tiêu', 'Nội dung', 'Sản phẩm', 'Tổ chức thực hiện'];
function fieldsFor(title, lines) {
  if (title === 'Mục tiêu') return objectives;
  if (title === 'Luyện tập' && activityFields.some(key => lines[0] === '• ' + key)) return activityFields;
  if (Object.hasOwn(reviewFields, title)) return reviewFields[title];
  return activityHeadings.includes(title) ? activityFields : [];
}
const marker = (title, field) => title === 'Mục tiêu' ? '- ' + field + ':' : '• ' + field;

export function lessonBlock(title, lines = []) {
  const fields = fieldsFor(title, lines);
  if (fields.length === 1) return { title, values: { [fields[0]]: lines.join('\n') } };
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
