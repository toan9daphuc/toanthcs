import { paperQuestions } from './papers.mjs';
import { mathHtml } from './math.mjs';
import { validDrawing, validDrawingSet } from '../public/drawings.mjs';
import { suggestEssays } from './essay-ai.mjs';

const essayLimit = 2500;
const publicQuestions = (questions, practice = false) => questions.map(question => {
  const { id, prompt, choices, hint, lesson_application, label, essay, drawing } = question;
  const promptHtml = mathHtml(prompt);
  const formatted = { ...(promptHtml.includes('<math') ? { prompt_html: promptHtml } : {}),
    ...(drawing?.length ? { drawing } : {}) };
  if (practice) return { id, prompt, choices: [], hint, ...formatted };
  const choicesHtml = choices.map(mathHtml);
  return { id, prompt, choices, ...(essay ? { essay: true } : {}), ...(label ? { label } : {}),
    ...(lesson_application ? { application: true, hint } : {}),
    ...formatted, ...(choicesHtml.some(choice => choice.includes('<math')) ? { choices_html: choicesHtml } : {}) };
});
const visibleExam = `e.published = 1 AND e.deleted_at IS NULL AND
  (e.bank_only = 0 OR (d.approved = 1 AND d.teacher_id = e.teacher_id))`;
const paperExam = '(e.paper_notes IS NOT NULL OR e.bank_only = 1)';
const onlineExam = `${visibleExam} AND (e.bank_preview = 0 OR ${paperExam})`;
const canGrade = '(e.teacher_id = ? OR (e.teacher_id IS NULL AND e.paper_notes IS NOT NULL))';
const round = value => Math.round(value * 100) / 100;

function aiProgress(attempt, now) {
  if (attempt.score !== null || !attempt.essay_ai_started_at) return {};
  if (!attempt.essay_ai_reviews) return { ai_pending: now - attempt.essay_ai_started_at < 40 };
  const reviews = JSON.parse(attempt.essay_ai_reviews);
  if (!reviews.length) return {};
  const ai_essay_score = round(reviews.reduce((sum, item) => sum + item.points, 0));
  const ai_essay_max = round(reviews.reduce((sum, item) => sum + item.max, 0));
  return { ai_essay_score, ai_essay_max, ...(ai_essay_max === attempt.essay_max ?
    { provisional_score: round(attempt.auto_score + ai_essay_score) } : {}) };
}

const availablePractice = `q.deleted_at IS NULL AND q.practice = 1 AND q.active = 1 AND (q.lesson_id IS NULL OR EXISTS (
  SELECT 1 FROM lessons l WHERE l.id = q.lesson_id AND l.published = 1
))`;
const decode = (question) => ({
  ...question,
  choices: JSON.parse(question.choices),
  drawing: JSON.parse(question.drawing || '[]'),
  level: question.recognition ? 0 : question.level
});

function withEssayPoints(questions) {
  const essays = questions.filter(question => question.essay).length;
  if (!essays) return questions;
  const objective = questions.length - essays;
  return questions.map(question => ({ ...question, points: question.essay ? (objective ? 6 : 10) / essays : 4 / objective }));
}

function essayQuestions(questions) {
  let total = 0;
  return questions.flatMap((question, index) => {
    if (!question.essay) return [];
    const previous = round(total);
    total += question.points;
    return [{ ...question, index, label: question.label || 'Câu ' + (index + 1), max: round(round(total) - previous) }];
  });
}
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

export function assessmentRoutes({ json, fail, field, now, limit }) {
  async function gradeEssayInBackground(db, ai, attempt, questions, answers, drawings) {
    const reviews = await suggestEssays(ai, essayQuestions(questions), answers, JSON.parse(drawings), async () => {
      await limit(db, 'essay-ai:student:' + attempt.student_id, 4, 86400);
      await limit(db, 'essay-ai:global', 35, 86400);
    });
    await db.prepare(`UPDATE attempts SET essay_ai_reviews = ? WHERE id = ? AND score IS NULL AND essay_ai_reviews IS NULL`)
      .bind(JSON.stringify(reviews), attempt.id).run();
  }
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

  function studentReview(attempt) {
    const questions = JSON.parse(attempt.questions);
    const answers = JSON.parse(attempt.answers) ?? {};
    const drawings = JSON.parse(attempt.drawings);
    const reviewed = attempt.score !== null;
    const reviews = JSON.parse((reviewed ? attempt.essay_reviews : attempt.essay_ai_reviews) || '[]');
    const byId = new Map(reviews.map(item => [item.id, item]));
    const essays = essayQuestions(questions).map(question => {
      const item = byId.get(question.id);
      const incomplete = item && item.points < question.max;
      const solution = question.explanation || question.short_answer;
      return {
        index: question.index, label: question.label, prompt_html: mathHtml(question.prompt), drawing: question.drawing,
        answer: answers[question.id] ?? '', answer_drawing: drawings[question.id],
        max: question.max, points: item?.points ?? null,
        feedback_html: item?.feedback ? mathHtml(item.feedback) : '',
        solution_html: incomplete && solution ? mathHtml(solution) : ''
      };
    });
    // Older mixed exams display multiple-choice questions before short answers.
    const ordered = Number.isFinite(questions[0]?.points) ? questions :
      [...questions.filter(q => q.choices.length), ...questions.filter(q => !q.choices.length)];
    const objective = grade(ordered, answers).flatMap((question, index) => {
      if (question.essay) return [];
      const { chosen, choices, correct, short_answer, isCorrect } = question;
      const option = value => choices.length ? 'ABCD'[value] + '. ' + choices[value] : value;
      return [{
        index, label: question.label || 'Câu ' + (index + 1), prompt_html: mathHtml(question.prompt),
        drawing: question.drawing, isCorrect, chosen_html: chosen == null ? '' : mathHtml(option(chosen)),
        correct_html: isCorrect ? '' : mathHtml(option(choices.length ? correct : short_answer) ?? '')
      }];
    });
    return { objective, essays, teacher_reviewed: Boolean(attempt.essay_max && reviewed) };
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

  function readDrawings(data, questions) {
    const drawings = data.drawings ?? {};
    if (!validDrawingSet(drawings, questions.filter(question => question.essay).map(question => question.id))) {
      fail(400, 'Hình vẽ chỉ dùng cho câu tự luận và cần nằm trong giới hạn dung lượng.');
    }
    return drawings;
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
        return json(results.map(row => {
          const question = decode(row);
          return { ...question, prompt_html: mathHtml(question.prompt), choices_html: question.choices.map(mathHtml),
            explanation_html: mathHtml(question.explanation) };
        }));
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
      if (data.practice && await db.prepare(`SELECT 1 FROM exams, json_each(exams.question_ids)
        WHERE exams.deleted_at IS NULL AND exams.paper_notes IS NULL AND json_each.value = ? LIMIT 1`).bind(id).first()) {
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
      if (data.drawing !== undefined && !validDrawing(data.drawing)) fail(400, 'Hình vẽ không hợp lệ hoặc quá lớn.');
      if (paperItem?.essay && explanation.split(/\r?\n/).filter(line => line.trim()).length !== 2) {
        fail(400, 'Hướng dẫn chấm cần hai dòng, mỗi dòng tương ứng 0,5 điểm.');
      }
      const result = await db.prepare(`INSERT INTO questions (id, topic, prompt, choices, correct, explanation, active, level, short_answer, hint, practice, teacher_id, essay, recognition, drawing)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE(?, '[]'))
        ON CONFLICT(id) DO UPDATE SET topic = excluded.topic, prompt = excluded.prompt,
        choices = excluded.choices, correct = excluded.correct, explanation = excluded.explanation,
        active = excluded.active, level = excluded.level, short_answer = excluded.short_answer,
        hint = excluded.hint, practice = excluded.practice, essay = excluded.essay, recognition = excluded.recognition,
        drawing = COALESCE(?, questions.drawing),
        accepted_answers = CASE WHEN questions.short_answer IS excluded.short_answer THEN questions.accepted_answers ELSE '[]' END
        WHERE questions.deleted_at IS NULL AND
          (? IS NULL OR questions.teacher_id = ? OR (questions.teacher_id IS NULL AND
            (questions.lesson_id IS NOT NULL OR questions.id GLOB 'kntt7-*')))`)
        .bind(id, field(data, 'topic', 1, 100), field(data, 'prompt', 1, essay ? 3500 : 1000),
          JSON.stringify(choices), openAnswer ? 0 : data.correct,
          explanation, Number(data.active), Math.max(data.level, 1), shortAnswer || null,
          field(data, 'hint', 0, 500), Number(data.practice), teacher, Number(essay), Number(data.level === 0),
          data.drawing ? JSON.stringify(data.drawing) : null, data.drawing ? JSON.stringify(data.drawing) : null, teacher, teacher).run();
      if (!result.meta.changes) fail(403, 'Bạn chỉ có thể sửa câu hỏi của mình hoặc bài tập dùng chung.');
      return json({ id });
    }
    if (path === '/api/admin/exams') {
      if (method === 'GET') {
        const { results } = await db.prepare(`SELECT exams.id, exams.title, exams.minutes, exams.question_ids, published, exams.teacher_id, bank_only,
          exams.paper_notes IS NOT NULL AS paper,
          exams.drawings, d.id AS document_id FROM exams LEFT JOIN document_drafts d ON d.exam_id = exams.id
          WHERE exams.deleted_at IS NULL AND bank_revision IS NULL AND (? IS NULL OR exams.teacher_id = ? OR exams.teacher_id IS NULL)
          ORDER BY exams.rowid`).bind(teacher, teacher).all();
        return json(results.map(exam => ({ ...exam, question_ids: JSON.parse(exam.question_ids), drawings: JSON.parse(exam.drawings) })));
      }
      const id = data.id || crypto.randomUUID();
      const { minutes, question_ids: ids, published } = data;
      if (!identifier(id) || !Number.isInteger(minutes) || minutes < 1 || minutes > 180 ||
          typeof published !== 'boolean' || !Array.isArray(ids) || (published && ids.length < 1) || ids.length > 50 ||
          new Set(ids).size !== ids.length || !ids.every(identifier)) fail(400, 'Kiểm tra thời lượng và danh sách câu hỏi.');
      const questions = ids.length ? await questionsFor(db, ids) : [];
      if (questions.length !== ids.length || questions.some(question => question.practice ||
        (teacher && question.teacher_id && question.teacher_id !== teacher))) {
        fail(400, 'Chọn câu hỏi đang hoạt động và dành riêng cho kiểm tra.');
      }
      const previous = data.drawings === undefined && data.id
        ? await db.prepare('SELECT drawings FROM exams WHERE id = ? AND (? IS NULL OR teacher_id = ?)').bind(id, teacher, teacher).first() : null;
      const drawings = data.drawings ?? Object.fromEntries(Object.entries(JSON.parse(previous?.drawings ?? '{}')).filter(([key]) => ids.includes(key)));
      if (!validDrawingSet(drawings, ids)) fail(400, 'Hình của đề không hợp lệ hoặc vượt quá dung lượng.');
      const snapshot = withEssayPoints(questions.map(question => ({ ...question, drawing: drawings[question.id] ?? question.drawing })));
      const figures = Object.fromEntries(snapshot.filter(question => question.drawing.length).map(question => [question.id, question.drawing]));
      if (!validDrawingSet(figures, ids)) fail(400, 'Tổng dung lượng hình được chọn trong đề quá lớn.');
      const result = await db.prepare(`INSERT INTO exams (id, title, minutes, question_ids, published, teacher_id, published_questions, drawings)
        SELECT ?, ?, ?, ?, ?, ?, ?, ?
        WHERE NOT EXISTS (SELECT 1 FROM questions q JOIN json_each(?) ids ON ids.value = q.id
          WHERE q.deleted_at IS NOT NULL)
        ON CONFLICT(id) DO UPDATE SET title = excluded.title, minutes = excluded.minutes,
        question_ids = excluded.question_ids, published = excluded.published, published_questions = excluded.published_questions,
        drawings = excluded.drawings
        WHERE exams.deleted_at IS NULL AND exams.bank_only = 0 AND exams.bank_revision IS NULL AND exams.paper_notes IS NULL
          AND (? IS NULL OR exams.teacher_id = ?)`)
        .bind(id, field(data, 'title', 1, 150), minutes, JSON.stringify(ids), Number(published), teacher,
          published ? JSON.stringify(snapshot) : null, JSON.stringify(drawings), JSON.stringify(ids), teacher, teacher).run();
      if (!result.meta.changes) fail(409, 'Đề hoặc câu hỏi đã thay đổi, hoặc bạn không có quyền sửa đề này.');
      return json({ id });
    }
    const review = path.match(/^\/api\/admin\/results\/attempts\/([a-zA-Z0-9_-]{1,64})$/);
    if (review && teacher) {
      const attempt = await db.prepare(`SELECT a.*, s.name FROM attempts a JOIN exams e ON e.id = a.exam_id
        JOIN students s ON s.id = a.student_id
        WHERE a.id = ? AND a.submitted_at IS NOT NULL AND a.essay_max > 0 AND ${canGrade}`).bind(review[1], teacher).first();
      if (!attempt) fail(404, 'Không tìm thấy bài tự luận.');
      const questions = essayQuestions(JSON.parse(attempt.questions));
      if (method === 'GET') {
        const answers = JSON.parse(attempt.answers);
        const drawings = JSON.parse(attempt.drawings);
        const reviews = new Map(JSON.parse(attempt.essay_reviews).map(item => [item.id, item]));
        const suggestions = new Map(JSON.parse(attempt.essay_ai_reviews || '[]').map(item => [item.id, item]));
        const essays = questions.map(question => ({ id: question.id, label: question.label, max: question.max,
          prompt_html: mathHtml(question.prompt), drawing: question.drawing, answer: answers[question.id] ?? '',
          answer_drawing: drawings[question.id], explanation_html: mathHtml(question.explanation),
          review: reviews.get(question.id), suggestion: suggestions.get(question.id) }));
        return json({ id: attempt.id, name: attempt.name, title: attempt.title, essays,
          auto_score: attempt.auto_score, essay_max: attempt.essay_max, score: attempt.score, revision: attempt.grading_revision,
          ...aiProgress(attempt, now()) });
      }
      if (!Array.isArray(data.reviews) || data.reviews.length !== questions.length || !Number.isSafeInteger(data.revision)) {
        fail(400, 'Hãy nhập đủ điểm từng câu tự luận.');
      }
      const byId = new Map(data.reviews.map(item => [item?.id, item]));
      const reviews = questions.map(({ id, max, label }) => {
        const item = byId.get(id);
        if (!Number.isFinite(item?.points) || item.points < 0 || item.points > max || round(item.points) !== item.points) {
          fail(400, 'Điểm ' + label + ' phải nằm từ 0 đến ' + max + '.');
        }
        return { id, points: item.points, feedback: field(item, 'feedback', 0, 2500) };
      });
      const score = round(attempt.auto_score + reviews.reduce((sum, item) => sum + item.points, 0));
      const changed = await db.prepare(`UPDATE attempts SET score = ?, essay_reviews = ?, grading_revision = grading_revision + 1
        WHERE id = ? AND grading_revision = ?`).bind(score, JSON.stringify(reviews), attempt.id, data.revision).run();
      if (!changed.meta.changes) fail(409, 'Kết quả đã thay đổi. Hãy mở lại bài để chấm tiếp.');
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
      const { results } = await db.prepare(`SELECT a.id, a.title, a.score, a.auto_score, a.essay_max, a.essay_ai_started_at, a.essay_ai_reviews,
        json_array_length(a.questions) AS total,
        a.submitted_at, s.name, s.class_name FROM attempts a JOIN students s ON s.id = a.student_id
        JOIN exams e ON e.id = a.exam_id WHERE a.submitted_at IS NOT NULL AND (? IS NULL OR ${canGrade})
        ORDER BY a.submitted_at DESC LIMIT 200`).bind(teacher, teacher).all();
      return json(results.map(({ essay_ai_started_at, essay_ai_reviews, ...row }) => ({ ...row,
        ...aiProgress({ ...row, essay_ai_started_at, essay_ai_reviews }, now()) })));
    }
  }

  async function student(db, path, method, studentId, data, ai, ctx) {
    const result = path.match(/^\/api\/exams\/results\/([a-zA-Z0-9_-]{1,64})(\/status)?$/);
    if (result && method === 'GET') {
      const summaryOnly = Boolean(result[2]);
      const fields = summaryOnly ? '' : ', essay_reviews, questions, answers, drawings';
      const attempt = await db.prepare('SELECT title, score, auto_score, essay_max, essay_ai_started_at, essay_ai_reviews' +
        fields + ' FROM attempts WHERE id = ? AND student_id = ? AND submitted_at IS NOT NULL').bind(result[1], studentId).first();
      if (!attempt) fail(404, 'Không tìm thấy kết quả kiểm tra.');
      return json({ title: attempt.title, score: attempt.score, auto_score: attempt.auto_score, essay_max: attempt.essay_max,
        ...aiProgress(attempt, now()), ...(summaryOnly ? {} : studentReview(attempt)) });
    }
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
      const { results } = await db.prepare(`SELECT e.id, e.title, e.minutes,
        json_array_length(e.question_ids) AS total, NULL AS attempt_id, ${paperExam} AS paper
        FROM exams e LEFT JOIN document_drafts d ON d.exam_id = e.id WHERE ${onlineExam}
        UNION ALL SELECT a.exam_id, a.title, NULL, json_array_length(a.questions), a.id, ${paperExam}
        FROM attempts a JOIN exams e ON e.id = a.exam_id
        WHERE a.student_id = ? AND a.submitted_at IS NULL`).bind(studentId).all();
      const history = await db.prepare(`SELECT id, title, score, auto_score, essay_max, essay_ai_started_at, essay_ai_reviews,
        json_array_length(questions) AS total, submitted_at
        FROM attempts WHERE student_id = ? AND submitted_at IS NOT NULL ORDER BY submitted_at DESC LIMIT 50`).bind(studentId).all();
      const openExams = new Set(results.filter(row => row.attempt_id).map(row => row.id));
      return json({ exams: results.filter(row => row.attempt_id || !openExams.has(row.id)),
        history: history.results.map(({ essay_ai_started_at, essay_ai_reviews, ...row }) => ({ ...row,
          ...aiProgress({ ...row, essay_ai_started_at, essay_ai_reviews }, now()) })) });
    }
    if (path === '/api/exams/start' && method === 'POST') {
      const id = field(data, 'id', 1, 64);
      let attempt = await db.prepare('SELECT * FROM attempts WHERE student_id = ? AND exam_id = ? AND submitted_at IS NULL')
        .bind(studentId, id).first();
      if (!attempt) {
        const exam = await db.prepare(`SELECT e.*, d.questions AS document_questions FROM exams e
          LEFT JOIN document_drafts d ON d.exam_id = e.id WHERE e.id = ? AND ${onlineExam}`).bind(id).first();
        if (!exam) fail(404, 'Đề kiểm tra chưa được công bố.');
        const ids = JSON.parse(exam.question_ids);
        const paper = exam.paper_notes !== null || Boolean(exam.bank_only);
        const questions = paper ? await paperQuestions(db, exam) : withEssayPoints(
          exam.published_questions ? JSON.parse(exam.published_questions) : await questionsFor(db, ids));
        if (!questions.length || questions.length !== ids.length || questions.some(question => question.practice)) {
          fail(409, 'Đề kiểm tra đang được cập nhật.');
        }
        await db.prepare(`INSERT INTO attempts (id, student_id, exam_id, title, questions, deadline)
          SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM exams e
            LEFT JOIN document_drafts d ON d.exam_id = e.id WHERE e.id = ? AND ${onlineExam})
          ON CONFLICT(student_id, exam_id) WHERE submitted_at IS NULL DO NOTHING`)
          .bind(crypto.randomUUID(), studentId, id, exam.title, JSON.stringify(questions), now() + exam.minutes * 60, id).run();
        attempt = await db.prepare('SELECT * FROM attempts WHERE student_id = ? AND exam_id = ? AND submitted_at IS NULL')
          .bind(studentId, id).first();
        if (!attempt) fail(409, 'Đề kiểm tra hoặc lượt làm bài vừa thay đổi. Hãy tải lại danh sách.');
      }
      const { title, deadline } = attempt;
      const questions = JSON.parse(attempt.questions);
      return json({ id: attempt.id, title, deadline, serverTime: now(), draft: JSON.parse(attempt.draft),
        drawings: JSON.parse(attempt.draft_drawings), paper: Number.isFinite(questions[0]?.points), questions: publicQuestions(questions) });
    }
    if (['/api/exams/submit', '/api/exams/draft'].includes(path) && method === 'POST') {
      const id = field(data, 'id', 1, 64);
      let attempt = await db.prepare('SELECT * FROM attempts WHERE id = ? AND student_id = ?').bind(id, studentId).first();
      if (!attempt) fail(404, 'Không tìm thấy lượt kiểm tra.');
      const questions = JSON.parse(attempt.questions);
      if (path === '/api/exams/draft') {
        const answers = readAnswers(data, questions);
        const drawings = data.drawings === undefined ? null : JSON.stringify(readDrawings(data, questions));
        const result = await db.prepare(`UPDATE attempts SET draft = ?, draft_drawings = COALESCE(?, draft_drawings)
          WHERE id = ? AND student_id = ? AND submitted_at IS NULL AND deadline > ?`)
          .bind(JSON.stringify(answers), drawings, id, studentId, now()).run();
        return json({ saved: Boolean(result.meta.changes) });
      }
      if (attempt.submitted_at === null) {
        const receivedAt = now();
        const answers = receivedAt < attempt.deadline ? readAnswers(data, questions) : JSON.parse(attempt.draft);
        const drawings = receivedAt < attempt.deadline && data.drawings !== undefined
          ? JSON.stringify(readDrawings(data, questions)) : attempt.draft_drawings;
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
        const aiStarted = ai && ctx && essayMax ? receivedAt : null;
        const submitted = await db.prepare(`UPDATE attempts SET answers = ?, drawings = ?, draft = '{}', draft_drawings = '{}',
          score = ?, auto_score = ?, essay_max = ?, submitted_at = ?, essay_ai_started_at = ?
          WHERE id = ? AND student_id = ? AND submitted_at IS NULL RETURNING *`)
          .bind(JSON.stringify(answers), drawings, score, autoScore, essayMax, receivedAt, aiStarted, id, studentId).first();
        if (submitted && aiStarted) ctx.waitUntil(gradeEssayInBackground(db, ai, submitted, questions, answers, drawings)
          .catch(error => console.error('Essay review persistence failed', error.name)));
        attempt = submitted ||
          await db.prepare('SELECT * FROM attempts WHERE id = ? AND student_id = ?').bind(id, studentId).first();
      }
      return json({ score: attempt.score, auto_score: attempt.auto_score, essay_max: attempt.essay_max, total: questions.length,
        ...aiProgress(attempt, now()) });
    }
  }

  return { manage, student };
}
