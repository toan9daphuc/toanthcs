import temml from 'temml';

const levels = ['NB', 'TH', 'VD', 'VDC'];
const names = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

function math(value) {
  return value.split('$').map((part, index) => {
    if (index % 2 === 0) return escape(part);
    try {
      return temml.renderToString(part, { throwOnError: true, trust: false });
    } catch {
      return escape('$' + part + '$');
    }
  }).join('');
}
const score = value => String(value).replace('.', ',');
const label = question => levels[question.level] + ' · ' + score(question.points) + ' điểm';

function questionsPage(exam, questions) {
  const questionsOfType = essay => questions.filter(question => question.essay === essay).map(question =>
    '<section class="paper-question"><p><strong>Câu ' + question.number + '</strong> (' + label(question) + '). ' +
    math(question.prompt) + '</p>' + (question.essay ? '' : '<ol type="A">' +
      question.choices.map(choice => '<li>' + math(choice) + '</li>').join('') + '</ol>') + '</section>').join('');
  return '<p>Trường: ................................................................</p>' +
    '<p>Họ và tên: ............................................... Lớp: ........... Số báo danh: ...........</p>' +
    '<p>Môn Toán · Lớp 7 · ' + exam.minutes + ' phút · Thang điểm 10</p>' +
    '<p>Chọn đúng một đáp án cho mỗi câu trắc nghiệm. Với câu tự luận, trình bày cách làm và ghi đơn vị khi cần.</p>' +
    '<h2>Phần I. Trắc nghiệm (3 điểm)</h2>' + questionsOfType(false) +
    '<h2>Phần II. Tự luận (7 điểm)</h2>' + questionsOfType(true);
}

function answerKey(exam, questions) {
  const choices = questions.filter(question => !question.essay);
  const choiceRows = choices.map(question => [question.number, 'ABCD'[question.correct], '0,25', math(question.explanation)]);
  const essays = questions.filter(question => question.essay).map(question =>
    '<section class="paper-question"><h3>Câu ' + question.number + ' (' + label(question) + ')</h3><ol>' +
    question.explanation.split(/\r?\n/).filter(line => line.trim()).map(line =>
      '<li>' + math(line) + ' <strong>(0,5 điểm)</strong></li>').join('') + '</ol></section>').join('');
  return '<h2>D. Đáp án và hướng dẫn chấm</h2><h3>Trắc nghiệm (3 điểm)</h3>' +
    table(['Câu', 'Đáp án', 'Điểm', 'Giải thích'], choiceRows) +
    '<h3>Tự luận (7 điểm)</h3>' + essays +
    '<p>Công nhận lời giải tương đương có lập luận và kết quả đúng.</p>' +
    '<h2>E. Lỗi thường gặp và gợi ý ôn tập</h2><p>' + math(exam.paper_notes) + '</p>';
}

function table(columns, rows) {
  return '<table><thead><tr>' + columns.map(column => '<th scope="col">' + column + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') +
    '</tr>').join('') + '</tbody></table>';
}

function matrix(questions) {
  const sum = rows => rows.reduce((total, row) => total + row.points, 0);
  const topics = [...new Set(questions.map(question => question.topic))];
  function counts(rows, caption) {
    return [caption, ...levels.map((_, level) => {
      const group = rows.filter(question => question.level === level);
      return group.length ? group.length + ' / ' + score(sum(group)) : '—';
    }), rows.length, score(sum(rows) * 10) + '%'];
  }
  return '<h2>A. Ma trận đề kiểm tra</h2><p>Mỗi ô ghi số câu hoặc ý / số điểm.</p>' +
    table(['Đơn vị kiến thức', ...levels, 'Tổng câu/ý', 'Tỉ lệ điểm'], [
      ...topics.map(topic => counts(questions.filter(question => question.topic === topic), escape(topic))),
      counts(questions, 'Tổng')
    ]) + '<h2>B. Bản đặc tả</h2>' +
    table(['Nội dung', 'Yêu cầu cần đạt', 'Mức độ', 'Số câu', 'Câu', 'Điểm'],
      questions.map(question => [escape(question.topic), escape(question.objective), names[question.level],
        1, question.number, score(question.points)]));
}

export async function renderPaper(db, id, section, student) {
  const exam = await db.prepare(`SELECT title, minutes, question_ids, published_questions, paper_notes
    FROM exams WHERE id = ? AND paper_notes IS NOT NULL AND deleted_at IS NULL AND (published = 1 OR ? = 0)`)
    .bind(id, Number(student)).first();
  if (!exam) return;
  const { results } = await db.prepare(`SELECT q.id, q.topic, q.prompt, q.choices, q.correct, q.explanation, q.essay,
      CASE WHEN q.recognition = 1 THEN 0 ELSE q.level END AS level
    FROM json_each(?) ids JOIN questions q ON q.id = ids.value
    WHERE q.deleted_at IS NULL ORDER BY ids.key`).bind(exam.question_ids).all();
  const specification = new Map(JSON.parse(exam.published_questions).map(row => [row.id, row.objective]));
  const questions = results.map((row, index) => ({
    ...row, essay: Boolean(row.essay), choices: JSON.parse(row.choices),
    number: index + 1, points: row.essay ? 1 : 0.25, objective: specification.get(row.id)
  }));
  const title = escape(exam.title);
  const content = section === 'exam' ? questionsPage(exam, questions) :
    section === 'key' ? answerKey(exam, questions) : matrix(questions);
  return new Response('<!doctype html><html lang="vi"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>' + title +
    '</title><link rel="stylesheet" href="/paper.css"></head><body><main><h1>' + title +
    '</h1>' + content + '</main></body></html>', {
    headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
    }
  });
}
