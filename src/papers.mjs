import { escapeHtml as escape, mathHtml as math } from './math.mjs';
import { drawingSvg } from '../public/drawings.mjs';

const levels = ['NB', 'TH', 'VD', 'VDC'];
const names = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];
const score = value => String(value).replace('.', ',');
const label = question => levels[question.level] + ' · ' + score(question.points) + ' điểm';

function questionsPage(exam, questions) {
  const questionsOfType = essay => questions.filter(question => question.essay === essay).map(question =>
    '<section class="paper-question"><p><strong>Câu ' + question.number + '</strong> (' + label(question) + '). ' +
    math(question.prompt) + '</p>' + drawingSvg(question.drawing) + (question.essay ? '' : '<ol type="A">' +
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

function textPaper(exam, section, questions) {
  const key = section === 'key';
  const intro = key ? '<h2>Đáp án và lời giải</h2>' :
    '<p>Họ và tên: ............................................... Lớp: ........... Số báo danh: ...........</p>';
  return '<p>Thời lượng: ' + exam.minutes + ' phút</p>' + intro +
    questions.map((question, index) => {
      const heading = escape(question.label?.trim() || 'Câu ' + (index + 1));
      const choices = question.type === 'choice' ? '<ol type="A">' +
        question.choices.map(choice => '<li>' + math(choice) + '</li>').join('') + '</ol>' : '';
      const answer = question.type === 'choice' ? 'ABCD'[question.correct] : question.answer;
      const solution = key ? (answer ? '<p><strong>Đáp án</strong> ' + math(answer) + '</p>' : '') +
        '<p class="paper-text"><strong>Lời giải</strong> ' + math(question.explanation) + '</p>' : '';
      return '<section class="paper-question"><h3>' + heading + '</h3><p class="paper-text">' +
        math(question.prompt) + '</p>' + drawingSvg(question.drawing) + choices + solution + '</section>';
    }).join('');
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

export async function paperQuestions(db, exam) {
  if (exam.document_questions) {
    const questions = JSON.parse(exam.document_questions);
    const essays = questions.filter(question => question.type === 'essay').length;
    const objective = questions.length - essays;
    return questions.map(question => {
      const essay = question.type === 'essay';
      return { ...question, essay, short_answer: question.answer,
        points: essay ? (objective ? 6 : 10) / essays : (essays ? 4 : 10) / objective };
    });
  }
  const { results } = await db.prepare(`SELECT q.id, q.topic, q.prompt, q.choices, q.correct, q.explanation, q.essay, q.drawing,
      CASE WHEN q.recognition = 1 THEN 0 ELSE q.level END AS level
    FROM json_each(?) ids JOIN questions q ON q.id = ids.value
    WHERE q.deleted_at IS NULL ORDER BY ids.key`).bind(exam.question_ids).all();
  const specification = new Map(JSON.parse(exam.published_questions).map(row => [row.id, row.objective]));
  return results.map((row, index) => ({
    ...row, essay: Boolean(row.essay), choices: JSON.parse(row.choices), drawing: JSON.parse(row.drawing),
    number: index + 1, points: row.essay ? 1 : 0.25, objective: specification.get(row.id)
  }));
}

export async function renderPaper(db, id, section, session) {
  const exam = await db.prepare(`SELECT e.title, e.minutes, e.question_ids, e.published_questions,
      e.paper_notes, e.teacher_id, e.bank_only, e.drawings, d.questions AS document_questions
    FROM exams e LEFT JOIN document_drafts d ON d.exam_id = e.id
    WHERE e.id = ? AND e.deleted_at IS NULL AND (
      e.paper_notes IS NOT NULL OR
      (? <> 'matrix' AND ((e.bank_only = 1 AND d.approved = 1 AND e.teacher_id = d.teacher_id AND d.teacher_id = ?)
        OR (e.bank_only = 0 AND e.bank_revision IS NULL AND e.teacher_id = ?)))
    )`).bind(id, section,
      session.role === 'teacher' ? session.teacher_id : null, session.role === 'teacher' ? session.teacher_id : null).first();
  if (!exam) return;
  const title = escape(exam.title);
  let content;
  if (exam.document_questions) content = textPaper(exam, section, JSON.parse(exam.document_questions));
  else if (exam.paper_notes === null) {
    const drawings = JSON.parse(exam.drawings);
    const { results } = exam.published_questions ? { results: JSON.parse(exam.published_questions) } :
      await db.prepare(`SELECT q.* FROM json_each(?) ids JOIN questions q ON q.id = ids.value
        WHERE q.active = 1 AND q.deleted_at IS NULL ORDER BY ids.key`).bind(exam.question_ids).all();
    const questions = results.map(question => {
      const choices = typeof question.choices === 'string' ? JSON.parse(question.choices) : question.choices;
      const drawing = drawings[question.id] ?? (typeof question.drawing === 'string' ? JSON.parse(question.drawing) : question.drawing);
      return { ...question, choices, drawing, type: choices.length ? 'choice' : question.essay ? 'essay' : 'short', answer: question.short_answer };
    });
    content = textPaper(exam, section, questions);
  } else {
    const questions = await paperQuestions(db, exam);
    content = section === 'exam' ? questionsPage(exam, questions) :
      section === 'key' ? answerKey(exam, questions) : matrix(questions);
  }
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
