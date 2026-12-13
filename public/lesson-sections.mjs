export const lessonSections = {
  'Kiến thức cần nhớ': 'Tóm tắt quy tắc, công thức, điều kiện áp dụng và lỗi thường gặp. Viết lời giảng bằng lời văn dễ nghe.',
  'Ví dụ minh họa': 'Mỗi ví dụ có ô đề bài và lời giải, kèm ô lời giảng riêng. Học sinh chỉ nghe lời giảng khi bấm nút.',
  'Luyện tập': 'Đánh số liên tục qua ba mức, mỗi đề bắt đầu bằng “Bài 1.”, “Bài 2.”… Trong ô đáp án, dùng cùng số bài, viết “Gợi ý:” trên dòng đầu và xuống dòng để ghi lời giải.',
  'Bài tập về nhà': 'Mỗi đề bắt đầu bằng “Bài 1.”, “Bài 2.”… Trong ô đáp án, dùng cùng số bài, viết “Gợi ý:” trên dòng đầu và xuống dòng để ghi lời giải.',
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
export const exampleTitle = 'Ví dụ minh họa';
export const exampleLabel = index => 'Ví dụ ' + index;
export const scriptLabel = index => narration + ' – ' + exampleLabel(index);
export function exampleValues(examples) {
  const values = {};
  examples.forEach(({ body, script }, i) => {
    values[exampleLabel(i + 1)] = body;
    values[scriptLabel(i + 1)] = script;
  });
  return values;
}

// Older lessons store all examples and their narration in two consecutive fields.
function exampleFields(lines) {
  const examples = [];
  const numbered = new Map();
  let active;
  let shared = '';
  let current;
  for (const line of lines) {
    if (line === '• Đề bài và lời giải') continue;
    if (line === '• ' + narration) { current = 'shared'; continue; }
    const heading = line.match(/^• Ví dụ (\d+)$/u);
    const voice = line.match(/^• Lời giảng của giáo viên – Ví dụ (\d+)$/u);
    if (heading || voice) {
      const index = (heading || voice)[1];
      if (!numbered.has(index)) {
        const pair = { body: '', script: '' };
        numbered.set(index, pair);
        examples.push(pair);
      }
      active = numbered.get(index);
      current = voice ? 'script' : 'body';
      continue;
    }
    if (current === 'shared') {
      shared += (shared ? '\n' : '') + line;
      continue;
    }
    const legacy = line.match(/^Ví dụ (\d+)[.:)]\s*(.*)$/u);
    if (legacy && current !== 'script' && current !== 'body') {
      active = { body: legacy[2], script: '' };
      examples.push(active);
      continue;
    }
    if (!active) {
      active = { body: '', script: '' };
      examples.push(active);
    }
    const key = current || 'body';
    active[key] += (active[key] ? '\n' : '') + line;
  }
  if (!examples.length) examples.push({ body: '', script: '' }, { body: '', script: '' });
  if (shared) {
    const chunks = shared.split(/(?<=[.!?])\s+(?=(?:còn |tiếp theo,? )?(?:ở |với |sang |trong )?ví dụ (?:thứ )?(?:hai|ba|bốn|năm|[2-9])(?:\s|[.,:]))/iu);
    if (chunks.length === examples.length && examples.every(item => !item.script)) {
      examples.forEach((example, i) => { example.script = chunks[i]; });
    } else return { ...exampleValues(examples), [narration]: shared };
  }
  return exampleValues(examples);
}
export const practiceLevels = ['Nhận biết', 'Thông hiểu', 'Vận dụng'];
export const solutions = 'Hướng dẫn và đáp án';
const reviewFields = {
  'Kiến thức cần nhớ': ['Kiến thức trọng tâm', narration],
  [exampleTitle]: [],
  'Luyện tập': [...practiceLevels, solutions],
  'Bài tập về nhà': ['Bài tập tự luyện', solutions]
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
  if (title === exampleTitle) return { title, values: exampleFields(lines) };
  if (title === 'Bài tập về nhà' && lines.length && !lines[0].startsWith('• ')) {
    lines = ['• Bài tập tự luyện', ...lines];
  }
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

// Scripts are passed to the speech controls, never rendered as lesson paragraphs.
export function lessonDisplayLines(title, lines) {
  const listen = (label, script) => script.trim() ? [{ label, script }] : [];
  if (title === 'Lời giảng' || title === narration) return listen('lời giảng', lines.join('\n'));
  if (title === exampleTitle) {
    const fields = exampleFields(lines);
    const result = [];
    for (let i = 1; Object.hasOwn(fields, exampleLabel(i)); i++) {
      const body = fields[exampleLabel(i)];
      const script = fields[scriptLabel(i)];
      if (body || script) result.push('• ' + exampleLabel(i), ...body.split('\n'), ...listen(exampleLabel(i), script));
    }
    if (fields[narration]) result.push(...listen('các ví dụ', fields[narration]));
    return result;
  }
  const index = lines.indexOf('• ' + narration);
  return index < 0 ? lines : [...lines.slice(0, index), ...listen(title, lines.slice(index + 1).join('\n'))];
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
