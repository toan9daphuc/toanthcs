-- Append so existing exercise positions remain unchanged.
UPDATE lessons SET content = content || char(10,10) || 'Lời giảng' || char(10) ||
  replace(substr(content, length('Kiến thức cần nhớ') + 2,
    instr(content, char(10,10) || 'Luyện tập') - length('Kiến thức cần nhớ') - 2),
    char(10,10) || 'Ví dụ có lời giải' || char(10), ' Ví dụ. ')
WHERE id GLOB 'toan9-bai-*' AND teacher_id IS NULL AND revision = 0
  AND instr(content, 'Kiến thức cần nhớ') = 1
  AND instr(content, 'Ví dụ có lời giải') > 0
  AND instr(content, char(10,10) || 'Luyện tập') > 0
  AND instr(content, 'Lời giảng') = 0;
