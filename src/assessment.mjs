import { paperMath, paperQuestions } from './papers.mjs';

const essayLimit = 2500;
const publicQuestions = (questions, practice = false) => questions.map(question => {
  const { id, prompt, choices, hint, lesson_application, label, points, essay } = question;
  if (practice) return { id, prompt, choices: [], hint };
  return { id, prompt, choices, ...(essay ? { essay: true } : {}), ...(label ? { label } : {}),
    ...(lesson_application ? { application: true, hint } : {}),
    ...(Number.isFinite(points) && /\$/.test(prompt + choices.join('')) ?
      { prompt_html: paperMath(prompt), choices_html: choices.map(paperMath) } : {}) };
});
const visibleExam = `e.published = 1 AND e.deleted_at IS NULL AND
  (e.bank_only = 0 OR (d.approved = 1 AND d.teacher_id = e.teacher_id))`;
const paperExam = '(e.paper_notes IS NOT NULL OR e.bank_only = 1)';
const canGrade = '(e.teacher_id = ? OR (e.teacher_id IS NULL AND e.paper_notes IS NOT NULL))';
const round = value => Math.round(value * 100) / 100;

const availablePractice = `q.deleted_at IS NULL AND q.practice = 1 AND q.active = 1 AND (q.lesson_id IS NULL OR EXISTS (
  SELECT 1 FROM lessons l WHERE l.id = q.lesson_id AND l.published = 1
))`;
const decode = (question) => ({
  ...question,
  choices: JSON.parse(question.choices),
  level: question.recognition ? 0 : question.level
});
const normalize = value => value.toLowerCase().normalize('NFC').trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
function number(value) {
  const parts = value.replace(/\s+/g, '').replaceAll(',', '.').split('/');
  if (parts.length > 2 || !parts.every(part => /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(part))) return NaN;
  return Number(parts[0]) / Number(parts[1] ?? 1);
}
function matches(chosen, expected) {
  if (typeof chosen === 'number') return chosen === expected;
  if (typeof chosen !== 'string' || typeof expected !== 'string') return false;
  const left = normalize(chosen);
  const right = normalize(expected);
  if (left === right) return true;
  const a = number(left);
  const b = number(right);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1e-10 * Math.max(Math.abs(a), Math.abs(b));
}

export function assessmentRoutes({ json, fail, field, now }) {
  function identifier(value) {
    return typeof value === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(value);
  }

  async function questionsFor(db, ids) {
    const placeholders = ids.map(() => '?').join(',');
    const { results } = await db.prepare(
      'SELECT * FROM questions WHERE deleted_at IS NULL AND active = 1 AND id IN (' + placeholders + ')'
    ).bind(...ids).all();
    const byId = new Map(results.map(question => [question.id, decode(question)]));
    return ids.map(id => byId.get(id)).filter(Boolean);
  }

  function grade(questions, answers) {
    return questions.map(question => {
      const chosen = Object.hasOwn(answers, question.id) ? answers[question.id] : null;
      const correct = question.choices.length ? question.correct : question.short_answer;
      const alternatives = question.choices.length ? [] : JSON.parse(question.accepted_answers || '[]');
      return { ...question, chosen, isCorrect: matches(chosen, correct) || alternatives.some(value => matches(chosen, value)) };
    });
  }

  function readAnswers(data, questions) {
    const answers = data.answers;
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) fail(400, 'Câu trả lời không hợp lệ.');
    const byId = new Map(questions.map(question => [question.id, question]));
    for (const [id, choice] of Object.entries(answers)) {
      const question = byId.get(id);
      if (!question || (question.choices.length
        ? !Number.isInteger(choice) || choice < 0 || choice >= question.choices.length
        : typeof choice !== 'string' || choice.length > (question.essay ? essayLimit : 200))) {
        fail(400, 'Câu trả lời không hợp lệ.');
      }
    }
    return answers;
  }

  async function manage(db, path, method, data, teacher = null) {
    if (path === '/api/admin/exams/visibility' && method === 'POST') {
      if (typeof data.published !== 'boolean') fail(400, 'Trạng thái công bố không hợp lệ.');
      const result = await db.prepare(`UPDATE exams AS e SET published = ?
        WHERE e.id = ? AND e.deleted_at IS NULL AND ${paperExam}
        AND (? IS NULL OR ${canGrade})
        AND (e.bank_only = 0 OR EXISTS (SELECT 1 FROM document_drafts d
          WHERE d.exam_id = e.id AND d.teacher_id = e.teacher_id AND d.approved = 1))`)
        .bind(Number(data.published), field(data, 'id', 1, 64), teacher, teacher).run();
      if (!result.meta.changes) fail(404, 'Không tìm thấy đề kiểm tra có thể công bố.');
      return json({ ok: true });
    }
    if (path === '/api/admin/questions/delete' && method === 'POST') {
      const id = field(data, 'id', 1, 64);
      const result = await db.prepare(`UPDATE questions SET deleted_at = unixepoch()
        WHERE id = ? AND deleted_at IS NULL AND (? IS NULL OR teacher_id = ? OR
          (teacher_id IS NULL AND id GLOB 'kntt7-*'))
        AND NOT EXISTS (SELECT 1 FROM exams, json_each(exams.question_ids)
          WHERE exams.deleted_at IS NULL AND exams.bank_only = 0 AND exams.bank_revision IS NULL
          AND json_each.value = questions.id)`).bind(id, teacher, teacher).run();
      if (!result.meta.changes) {
        const question = await db.prepare(`SELECT 1 FROM questions WHERE id = ?
          AND deleted_at IS NULL AND (? IS NULL OR teacher_id = ? OR
            (teacher_id IS NULL AND id GLOB 'kntt7-*'))`).bind(id, teacher, teacher).first();
        if (!question) fail(404, 'Không tìm thấy câu hỏi có thể xóa.');
        fail(409, 'Câu hỏi đang được dùng trong một đề kiểm tra. Hãy bỏ câu hỏi khỏi đề trước khi xóa.');
      }
      return json({ ok: true });
    }
    if (path === '/api/admin/exams/delete' && method === 'POST') {
      const result = await db.prepare(`UPDATE exams SET deleted_at = unixepoch(), published = 0
        WHERE id = ? AND deleted_at IS NULL AND bank_revision IS NULL AND
          (? IS NULL OR teacher_id = ? OR (teacher_id IS NULL AND paper_notes IS NOT NULL))`)
        .bind(field(data, 'id', 1, 64), teacher, teacher).run();
      if (!result.meta.changes) fail(404, 'Không tìm thấy đề kiểm tra có thể xóa.');
      return json({ ok: true });
    }
    if (path === '/api/admin/questions') {
      if (method === 'GET') {
        const { results } = await db.prepare('SELECT * FROM questions WHERE deleted_at IS NULL AND (? IS NULL OR teacher_id = ? OR (teacher_id IS NULL AND (active = 1 OR lesson_id IS NOT NULL))) ORDER BY topic, rowid').bind(teacher, teacher).all();
        return json(results.map(decode));
      }
      const id = data.id || crypto.randomUUID();
      const essay = data.type === 'essay';
      const openAnswer = essay || data.type === 'short';
      const choices = !openAnswer && Array.isArray(data.choices) ? data.choices.map(choice => typeof choice === 'string' ? choice.trim() : '') : [];
      if (!identifier(id) || ![0, 1, 2, 3].includes(data.level) || (data.practice && data.level === 0) || typeof data.practice !== 'boolean' ||
          (essay && data.practice) || (!openAnswer && (![3, 4].includes(choices.length) || choices.some(choice => !choice || choice.length > 300) ||
          new Set(choices).size !== choices.length || !Number.isInteger(data.correct) || data.correct < 0 || data.correct >= choices.length)) ||
          typeof data.active !== 'boolean') fail(400, 'Cần ba hoặc bốn phương án khác nhau và một đáp án đúng.');
      const shortAnswer = field(data, 'short_answer', !essay && (openAnswer || data.practice) ? 1 : 0, 200);
      if (data.type !== 'short' && await db.prepare('SELECT 1 FROM questions WHERE id = ? AND lesson_application = 1').bind(id).first()) {
        fail(400, 'Câu vận dụng trong bài giảng dùng đáp án ngắn.');
      }
      if ((data.practice || essay) && await db.prepare(`SELECT 1 FROM exams, json_each(exams.question_ids)
        WHERE exams.deleted_at IS NULL AND exams.paper_notes IS NULL AND json_each.value = ?
          AND (? = 1 OR exams.bank_only = 0) LIMIT 1`).bind(id, Number(data.practice)).first()) {
        fail(409, 'Câu hỏi đang nằm trong một đề kiểm tra. Hãy tạo bản riêng trước khi đổi loại câu.');
      }
      const paperItem = await db.prepare(`SELECT q.essay, q.recognition, q.level, q.topic FROM questions q
        WHERE q.id = ? AND EXISTS (SELECT 1 FROM exams, json_each(exams.question_ids)
          WHERE exams.paper_notes IS NOT NULL AND exams.deleted_at IS NULL AND json_each.value = q.id)`)
        .bind(id).first();
      if (paperItem && (!data.active || data.practice || data.level !== (paperItem.recognition ? 0 : paperItem.level) ||
        (paperItem.essay ? !essay : data.type === 'short' || essay || choices.length !== 4) || paperItem.topic !== data.topic)) {
        fail(409, 'Câu thuộc đề tham khảo. Hãy giữ chủ đề, mức độ, loại câu và trạng thái hoạt động theo ma trận.');
      }
      const explanation = field(data, 'explanation', 1, essay ? 9002 : 1500);
      if (paperItem?.essay && explanation.split(/\r?\n/).filter(line => line.trim()).length !== 2) {
        fail(400, 'Hướng dẫn chấm cần hai dòng, mỗi dòng tương ứng 0,5 điểm.');
      }
      const result = await db.prepare(`INSERT INTO questions (id, topic, prompt, choices, correct, explanation, active, level, short_answer, hint, practice, teacher_id, essay, recognition)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET topic = excluded.topic, prompt = excluded.prompt,
        choices = excluded.choices, correct = excluded.correct, explanation = excluded.explanation,
        active = excluded.active, level = excluded.level, short_answer = excluded.short_answer,
        hint = excluded.hint, practice = excluded.practice, essay = excluded.essay, recognition = excluded.recognition,
        accepted_answers = CASE WHEN questions.short_answer IS excluded.short_answer THEN questions.accepted_answers ELSE '[]' END
        WHERE questions.deleted_at IS NULL AND
          (? IS NULL OR questions.teacher_id = ? OR (questions.teacher_id IS NULL AND
            (questions.lesson_id IS NOT NULL OR questions.id GLOB 'kntt7-*')))`)
        .bind(id, field(data, 'topic', 1, 100), field(data, 'prompt', 1, essay ? 3500 : 1000),
          JSON.stringify(choices), openAnswer ? 0 : data.correct,
          explanation, Number(data.active), Math.max(data.level, 1), shortAnswer || null,
          field(data, 'hint', 0, 500), Number(data.practice), teacher, Number(essay), Number(data.level === 0), teacher, teacher).run();
      if (!result.meta.changes) fail(403, 'Bạn chỉ có thể sửa câu hỏi của mình hoặc bài tập dùng chung.');
      return json({ id });
    }
    if (path === '/api/admin/exams') {
      if (method === 'GET') {
        const { results } = await db.prepare(`SELECT exams.id, exams.title, exams.minutes, exams.question_ids, published, exams.teacher_id, bank_only,
          exams.paper_notes IS NOT NULL AS paper,
          d.id AS document_id FROM exams LEFT JOIN document_drafts d ON d.exam_id = exams.id
          WHERE exams.deleted_at IS NULL AND bank_revision IS NULL AND (? IS NULL OR exams.teacher_id = ? OR exams.teacher_id IS NULL)
          ORDER BY exams.rowid`).bind(teacher, teacher).all();
        return json(results.map(exam => ({ ...exam, question_ids: JSON.parse(exam.question_ids) })));
      }
      const id = data.id || crypto.randomUUID();
      const { minutes, question_ids: ids, published } = data;
      if (!identifier(id) || !Number.isInteger(minutes) || minutes < 1 || minutes > 180 ||
          typeof published !== 'boolean' || !Array.isArray(ids) || (published && ids.length < 1) || ids.length > 50 ||
          new Set(ids).size !== ids.length || !ids.every(identifier)) fail(400, 'Kiểm tra thời lượng và danh sách câu hỏi.');
      const questions = ids.length ? await questionsFor(db, ids) : [];
      if (questions.length !== ids.length || questions.some(question => question.practice || question.essay ||
        (teacher && question.teacher_id && question.teacher_id !== teacher))) {
        fail(400, 'Chọn câu trắc nghiệm hoặc trả lời ngắn đang hoạt động và dành riêng cho kiểm tra.');
      }
      const result = await db.prepare(`INSERT INTO exams (id, title, minutes, question_ids, published, teacher_id, published_questions)
        SELECT ?, ?, ?, ?, ?, ?, ?
        WHERE NOT EXISTS (SELECT 1 FROM questions q JOIN json_each(?) ids ON ids.value = q.id
          WHERE q.deleted_at IS NOT NULL)
        ON CONFLICT(id) DO UPDATE SET title = excluded.title, minutes = excluded.minutes,
        question_ids = excluded.question_ids, published = excluded.published, published_questions = excluded.published_questions
        WHERE exams.deleted_at IS NULL AND exams.bank_only = 0 AND exams.bank_revision IS NULL AND exams.paper_notes IS NULL
          AND (? IS NULL OR exams.teacher_id = ?)`)
        .bind(id, field(data, 'title', 1, 150), minutes, JSON.stringify(ids), Number(published), teacher,
          published ? JSON.stringify(questions) : null, JSON.stringify(ids), teacher, teacher).run();
      if (!result.meta.changes) fail(409, 'Đề hoặc câu hỏi đã thay đổi, hoặc bạn không có quyền sửa đề này.');
      return json({ id });
    }
    const review = path.match(/^\/api\/admin\/results\/attempts\/([a-zA-Z0-9_-]{1,64})$/);
    if (review && teacher) {
      const attempt = await db.prepare(`SELECT a.*, s.name FROM attempts a JOIN exams e ON e.id = a.exam_id
        JOIN students s ON s.id = a.student_id
        WHERE a.id = ? AND a.submitted_at IS NOT NULL AND a.essay_max > 0 AND ${canGrade}`).bind(review[1], teacher).first();
      if (!attempt) fail(404, 'Không tìm thấy bài tự luận.');
      if (method === 'GET') {
        const answers = JSON.parse(attempt.answers);
        const essays = JSON.parse(attempt.questions).flatMap((question, index) => question.essay ? [{
          label: question.label || 'Câu ' + (index + 1), prompt: question.prompt,
          answer: answers[question.id] ?? '', explanation: question.explanation
        }] : []);
        return json({ id: attempt.id, name: attempt.name, title: attempt.title, essays,
          auto_score: attempt.auto_score, essay_max: attempt.essay_max, score: attempt.score });
      }
      if (!Number.isFinite(data.points) || data.points < 0 || data.points > attempt.essay_max) {
        fail(400, 'Điểm tự luận phải nằm từ 0 đến ' + attempt.essay_max + '.');
      }
      const score = round(attempt.auto_score + data.points);
      const changed = await db.prepare('UPDATE attempts SET score = ? WHERE id = ? AND score IS ?')
        .bind(score, attempt.id, data.previous_score ?? null).run();
      if (!changed.meta.changes) fail(409, 'Điểm đã thay đổi. Hãy mở lại bài để chấm tiếp.');
      return json({ score });
    }
    const report = path.match(/^\/api\/admin\/results\/([a-zA-Z0-9_-]{1,64})$/);
    if (report && teacher && method === 'GET') {
      const exam = await db.prepare(`SELECT e.id FROM exams e WHERE e.id = ? AND ${canGrade}`).bind(report[1], teacher).first();
      if (!exam) fail(404, 'Không tìm thấy đề kiểm tra.');
      const { results } = await db.prepare(`SELECT questions, answers FROM attempts
        WHERE exam_id = ? AND submitted_at IS NOT NULL ORDER BY submitted_at DESC LIMIT 200`).bind(exam.id).all();
      const questions = new Map();
      for (const attempt of results) {
        for (const question of grade(JSON.parse(attempt.questions), JSON.parse(attempt.answers) || {})) {
          if (question.essay) continue;
          const key = JSON.stringify([question.id, question.prompt, question.choices, question.correct, question.short_answer]);
          if (!questions.has(key)) questions.set(key, { prompt: question.prompt, total: 0, wrong: 0, blank: 0 });
          const counts = questions.get(key);
          counts.total++;
          if (question.chosen === null || question.chosen === '') counts.blank++;
          else if (!question.isCorrect) counts.wrong++;
        }
      }
      return json({ attempts: results.length, questions: [...questions.values()].sort((a, b) => b.wrong - a.wrong) });
    }
    if (path === '/api/admin/results' && method === 'GET') {
      const { results } = await db.prepare(`SELECT a.id, a.title, a.score, a.auto_score, a.essay_max, json_array_length(a.questions) AS total,
        a.submitted_at, s.name, s.class_name FROM attempts a JOIN students s ON s.id = a.student_id
        JOIN exams e ON e.id = a.exam_id WHERE a.submitted_at IS NOT NULL AND (? IS NULL OR ${canGrade})
        ORDER BY a.submitted_at DESC LIMIT 200`).bind(teacher, teacher).all();
      return json(results);
    }
  }

  async function student(db, path, method, studentId, data) {
    if (path === '/api/practice' && method === 'GET') {
      const { results } = await db.prepare(
        `SELECT topic, level, COUNT(*) AS total FROM questions q WHERE ${availablePractice} GROUP BY topic, level ORDER BY topic, level`
      ).all();
      return json(results);
    }
    if (path === '/api/practice/start' && method === 'POST') {
      if (data.lesson_id) {
        const { results } = await db.prepare(`SELECT q.* FROM questions q JOIN lessons l ON l.id = q.lesson_id
          WHERE l.id = ? AND l.published = 1 AND q.deleted_at IS NULL AND q.active = 1 AND q.practice = 1 ORDER BY q.lesson_application, q.rowid LIMIT 10`)
          .bind(field(data, 'lesson_id', 1, 64)).all();
        return json(publicQuestions(results.map(decode)));
      }
      if (![1, 2, 3].includes(data.level)) fail(400, 'Chọn mức độ luyện tập.');
      const { results } = await db.prepare(`SELECT q.* FROM questions q WHERE q.topic = ? AND q.level = ?
        AND ${availablePractice} ORDER BY q.rowid LIMIT 10`)
        .bind(field(data, 'topic', 1, 100), data.level).all();
      return json(publicQuestions(results.map(decode), true));
    }
    if (path === '/api/practice/check' && method === 'POST') {
      const ids = data.ids;
      if (!Array.isArray(ids) || !ids.length || ids.length > 10 || !ids.every(identifier) ||
          new Set(ids).size !== ids.length) fail(400, 'Danh sách câu hỏi không hợp lệ.');
      const { results } = await db.prepare(`SELECT q.* FROM questions q WHERE ${availablePractice}
        AND q.id IN (${ids.map(() => '?').join(',')})`).bind(...ids).all();
      const byId = new Map(results.map(question => [question.id, decode(question)]));
      const questions = ids.map(id => byId.get(id)).filter(Boolean)
        .map(question => data.short ? { ...question, choices: [] } : question);
      if (questions.length !== ids.length) fail(409, 'Câu hỏi đã thay đổi. Em hãy bắt đầu lượt luyện mới.');
      return json(grade(questions, readAnswers(data, questions)));
    }
    if (path === '/api/exams' && method === 'GET') {
      const { results } = await db.prepare(`SELECT e.id, e.title, CASE WHEN e.bank_preview = 0 OR ${paperExam} THEN e.minutes END AS minutes,
        json_array_length(e.question_ids) AS total, NULL AS attempt_id, e.bank_preview AND NOT ${paperExam} AS bank_preview,
        ${paperExam} AS paper FROM exams e LEFT JOIN document_drafts d ON d.exam_id = e.id WHERE ${visibleExam}
        UNION ALL SELECT a.exam_id, a.title, NULL, json_array_length(a.questions), a.id, 0,
          CASE WHEN ${visibleExam} AND ${paperExam} THEN 1 ELSE 0 END
        FROM attempts a JOIN exams e ON e.id = a.exam_id LEFT JOIN document_drafts d ON d.exam_id = e.id
        WHERE a.student_id = ? AND a.submitted_at IS NULL`).bind(studentId).all();
      const history = await db.prepare(`SELECT id, title, score, auto_score, essay_max, json_array_length(questions) AS total, submitted_at
        FROM attempts WHERE student_id = ? AND submitted_at IS NOT NULL ORDER BY submitted_at DESC LIMIT 50`).bind(studentId).all();
      const openExams = new Set(results.filter(row => row.attempt_id).map(row => row.id));
      return json({ exams: results.filter(row => row.attempt_id || !openExams.has(row.id)), history: history.results });
    }
    if (path === '/api/exams/preview' && method === 'POST') {
      const id = field(data, 'id', 1, 64);
      const exam = await db.prepare(`SELECT title, published_questions FROM exams
        WHERE id = ? AND published = 1 AND bank_only = 0 AND bank_preview = 1 AND paper_notes IS NULL`).bind(id).first();
      if (!exam) fail(404, 'Đề kiểm tra chưa được công bố.');
      return json({ title: exam.title, questions: publicQuestions(JSON.parse(exam.published_questions)) });
    }
    if (path === '/api/exams/start' && method === 'POST') {
      const id = field(data, 'id', 1, 64);
      let attempt = await db.prepare('SELECT * FROM attempts WHERE student_id = ? AND exam_id = ? AND submitted_at IS NULL')
        .bind(studentId, id).first();
      if (!attempt) {
        const exam = await db.prepare(`SELECT e.*, d.questions AS document_questions FROM exams e
          LEFT JOIN document_drafts d ON d.exam_id = e.id WHERE e.id = ? AND ${visibleExam}
          AND (e.bank_preview = 0 OR ${paperExam})`).bind(id).first();
        if (!exam) fail(404, 'Đề kiểm tra chưa được công bố.');
        const ids = JSON.parse(exam.question_ids);
        const paper = exam.paper_notes !== null || Boolean(exam.bank_only);
        const questions = paper ? await paperQuestions(db, exam) :
          exam.published_questions ? JSON.parse(exam.published_questions) : await questionsFor(db, ids);
        if (!questions.length || questions.length !== ids.length || questions.some(question => question.practice || (!paper && question.essay))) {
          fail(409, 'Đề kiểm tra đang được cập nhật.');
        }
        await db.prepare(`INSERT INTO attempts (id, student_id, exam_id, title, questions, deadline)
          SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM exams e
            LEFT JOIN document_drafts d ON d.exam_id = e.id WHERE e.id = ? AND ${visibleExam})
          ON CONFLICT(student_id, exam_id) WHERE submitted_at IS NULL DO NOTHING`)
          .bind(crypto.randomUUID(), studentId, id, exam.title, JSON.stringify(questions), now() + exam.minutes * 60, id).run();
        attempt = await db.prepare('SELECT * FROM attempts WHERE student_id = ? AND exam_id = ? AND submitted_at IS NULL')
          .bind(studentId, id).first();
        if (!attempt) fail(409, 'Đề kiểm tra hoặc lượt làm bài vừa thay đổi. Hãy tải lại danh sách.');
      }
      const { title, deadline } = attempt;
      const questions = JSON.parse(attempt.questions);
      return json({ id: attempt.id, title, deadline, serverTime: now(), draft: JSON.parse(attempt.draft),
        paper: Number.isFinite(questions[0]?.points), questions: publicQuestions(questions) });
    }
    if (['/api/exams/submit', '/api/exams/draft'].includes(path) && method === 'POST') {
      const id = field(data, 'id', 1, 64);
      let attempt = await db.prepare('SELECT * FROM attempts WHERE id = ? AND student_id = ?').bind(id, studentId).first();
      if (!attempt) fail(404, 'Không tìm thấy lượt kiểm tra.');
      const questions = JSON.parse(attempt.questions);
      if (path === '/api/exams/draft') {
        const answers = readAnswers(data, questions);
        const result = await db.prepare(`UPDATE attempts SET draft = ?
          WHERE id = ? AND student_id = ? AND submitted_at IS NULL AND deadline > ?`)
          .bind(JSON.stringify(answers), id, studentId, now()).run();
        return json({ saved: Boolean(result.meta.changes) });
      }
      if (attempt.submitted_at === null) {
        const receivedAt = now();
        const answers = receivedAt < attempt.deadline ? readAnswers(data, questions) : JSON.parse(attempt.draft);
        const graded = grade(questions.filter(question => !question.essay), answers);
        const choiceTotal = graded.filter(question => question.choices.length).length;
        const shortTotal = graded.length - choiceTotal;
        const choiceCorrect = graded.filter(question => question.isCorrect && question.choices.length).length;
        const shortCorrect = graded.filter(question => question.isCorrect && !question.choices.length).length;
        const legacyPoints = choiceTotal && shortTotal
          ? 4 * choiceCorrect / choiceTotal + 6 * shortCorrect / shortTotal
          : 10 * (choiceCorrect + shortCorrect) / graded.length;
        const autoScore = round(Number.isFinite(questions[0].points)
          ? graded.reduce((sum, question) => sum + (question.isCorrect ? question.points : 0), 0) : legacyPoints);
        const essayMax = round(questions.reduce((sum, question) => sum + (question.essay ? question.points : 0), 0));
        const score = essayMax ? null : autoScore;
        attempt = await db.prepare(`UPDATE attempts SET answers = ?, score = ?, auto_score = ?, essay_max = ?, submitted_at = ?
          WHERE id = ? AND student_id = ? AND submitted_at IS NULL RETURNING *`)
          .bind(JSON.stringify(answers), score, autoScore, essayMax, receivedAt, id, studentId).first() ||
          await db.prepare('SELECT * FROM attempts WHERE id = ? AND student_id = ?').bind(id, studentId).first();
      }
      // Exam answers stay private while the bank is reused across assessments.
      return json({ score: attempt.score, auto_score: attempt.auto_score, essay_max: attempt.essay_max, total: questions.length });
    }
  }

  return { manage, student };
}
