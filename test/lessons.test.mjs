import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../src/worker.mjs';
import { lessonBlock, parseLesson, serializeLesson, splitLesson } from '../public/lesson-sections.mjs';

test('Source lessons stay private until the teacher approves the reviewed version', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  for (const file of readdirSync('migrations').filter(name => name.endsWith('.sql')).sort()) {
    sql.exec(readFileSync('migrations/' + file, 'utf8'));
  }
  sql.exec(`INSERT INTO teachers VALUES ('t','teacher','Teacher','','',1);
    INSERT INTO students VALUES ('s','student','Student','7','','',1);`);
  const teacher = 'a'.repeat(64), student = 'b'.repeat(64);
  for (const [token, role] of [[teacher, 'teacher'], [student, 'student']]) {
    sql.prepare('INSERT INTO sessions VALUES (?, ?, ?, 9999999999, ?)').run(
      createHash('sha256').update(token).digest('hex'), role, role === 'student' ? 's' : null, role === 'teacher' ? 't' : null);
  }
  const db = {
    withSession: () => db,
    prepare(query) {
      const statement = sql.prepare(query);
      return { bind: (...args) => ({
        first: () => statement.get(...args), all: () => ({ results: statement.all(...args) }),
        run: () => ({ meta: statement.run(...args) })
      }) };
    }
  };
  const origin = 'https://example.test';
  const call = (token, path, data) => worker.fetch(new Request(origin + '/api/' + path, {
    method: data === undefined ? 'GET' : 'POST',
    headers: { cookie: 'toan7_session=' + token, origin, ...(data instanceof FormData ? {} :
      { 'Content-Type': typeof data === 'string' ? 'text/plain' : 'application/json' }) },
    body: typeof data === 'string' || data instanceof FormData ? data : JSON.stringify(data)
  }), { DB: db, GEMINI_API_KEY: 'test' });
  const source = 'Hai góc đối đỉnh bằng nhau.';
  const activity = { goal: 'Nhận biết', task: 'Tìm góc đối đỉnh', product: 'Hình vẽ', steps: 'Vẽ hai đường thẳng.' };
  const result = { title: 'Góc đối đỉnh', topic: 'Hình học', grade: 7, periods: 2, knowledge: source, skills: 'Đo góc', qualities: 'Cẩn thận',
    materials: 'Thước', start: activity, discover: activity, practice: activity, apply: activity,
    theory: 'Hai góc có các cạnh là các tia đối nhau.', example: 'Góc bằng $65^\\circ$.', summary: source };
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_, { body }) => {
    calls.push(JSON.parse(body).contents[0].parts.slice(1));
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(result) }] } }] });
  });
  const route = 'teacher/lessons';
  assert.equal((await call(student, route + '/generate', source)).status, 403);
  assert.equal((await call(teacher, route + '/generate', ' ')).status, 415);
  const files = (...sources) => {
    const body = new FormData();
    for (const file of sources) body.append('file', file, 'source');
    return body;
  };
  const txt = new Blob([source], { type: 'text/plain' });
  const pdf = new Blob(['%PDF-1.7'], { type: 'application/pdf' });
  const invalid = new Blob(['abc'], { type: 'image/png' });
  assert.equal((await call(teacher, route + '/generate', files(txt, invalid))).status, 415);
  assert.equal((await call(teacher, route + '/generate', files(...Array(11).fill(txt)))).status, 400);
  assert.equal((await call(teacher, route + '/generate', files(txt, new Blob([new Uint8Array(100001)], { type: 'text/plain' })))).status, 413);
  assert.equal(calls.length, 0);
  const generated = await call(teacher, route + '/generate', files(txt, pdf));
  assert.equal(generated.status, 201);
  assert.deepEqual(calls, [[{ text: 'Tệp 1: ' }, { text: source }, { text: 'Tệp 2: ' },
    { inlineData: { mimeType: 'application/pdf', data: btoa('%PDF-1.7') } }]]);
  const draft = await generated.json();
  assert.deepEqual(splitLesson(draft.content).map(([heading]) => heading), [
    'Thông tin bài học', 'Mục tiêu', 'Thiết bị và học liệu', 'Khởi động', 'Hình thành kiến thức', 'Lý thuyết', 'Ví dụ có lời giải', 'Luyện tập', 'Vận dụng', 'Ghi nhớ'
  ]);
  const blocks = parseLesson(draft.content);
  assert.equal(blocks[1].values['Kiến thức'], source);
  assert.equal(blocks[4].values['Nội dung'], activity.task);
  assert.equal(blocks[5].values['Nội dung'], result.theory);
  assert.equal(serializeLesson(blocks), draft.content);
  const visible = async () => (await (await call(student, 'lessons')).json()).some(item => item.id === draft.id);
  assert.equal(await visible(), false);
  assert.equal((await call(student, 'lessons/' + draft.id)).status, 404);
  const { review, formatted } = await (await call(teacher, route + '/preview', draft)).json();
  assert.match(formatted[result.example], /<math>/);
  const publish = { ...draft, published: true, review };
  assert.equal((await call(teacher, route, publish)).status, 409);
  publish.approved = true;
  assert.equal((await call(teacher, route, { ...publish, content: 'Changed' })).status, 409);
  assert.equal(await visible(), false);
  assert.equal((await call(teacher, route, publish)).status, 200);
  assert.equal(await visible(), true);
  const catalog = await (await call(student, 'lessons?catalog=1')).json();
  assert.equal(catalog[0].id, draft.id);
  assert.equal(catalog[0].teacher_lesson, 1);
  assert.equal(catalog[0].content, undefined);
  assert.equal(catalog[0].teacher_id, undefined);
  assert.equal(catalog.filter(entry => entry.id === draft.id).length, 1);
  assert.equal((await (await call(student, 'lessons/' + draft.id)).json()).content, draft.content);
  assert.equal((await call(teacher, route, publish)).status, 409);
  assert.equal((await call(teacher, route, { ...draft, published: false, revision: 1 })).status, 200);
  assert.equal((await (await call(student, 'lessons?catalog=1')).json()).some(entry => entry.id === draft.id), false);
  result.practice = null;
  assert.equal((await call(teacher, route + '/generate', source)).status, 502);
  assert.deepEqual(calls[1], [{ text: source }]);
  assert.equal(sql.prepare("SELECT count(*) AS n FROM lessons WHERE teacher_id = 't'").get().n, 1);
  const remove = route + '/delete';
  const target = { id: draft.id, revision: 2 };
  assert.equal((await call(student, remove, target)).status, 403);
  assert.equal((await call(teacher, remove, { ...target, revision: 0 })).status, 409);
  assert.equal((await call(teacher, remove, target)).status, 200);
  assert.equal((await (await call(teacher, route)).json()).some(item => item.id === draft.id), false);
  assert.equal((await call(teacher, route, { ...draft, revision: 2 })).status, 404);
  sql.exec(`INSERT INTO lessons (id, title, topic, content, teacher_id, published)
    VALUES ('published', 'Góc đối đỉnh', 'Toán', 'Bài học', 't', 1);`);
  assert.equal((await call(student, 'lessons/published')).status, 200);
  assert.equal((await call(teacher, remove, { id: 'published', revision: 0 })).status, 200);
  assert.equal((await call(student, 'lessons/published')).status, 404);
  assert.equal((await (await call(student, 'lessons?catalog=1')).json()).some(item => item.id === 'published'), false);
});

test('Editing individual sections preserves legacy content, custom headings and drawings', () => {
  const old = 'Đoạn mở đầu\n\nMục tiêu\n- Tính được tỉ số\n\nKhởi động\nTìm x.\n\nGhi nhớ\nQuy tắc';
  const blocks = parseLesson(old);
  assert.equal(serializeLesson(blocks), old);
  blocks.splice(2, 1);
  const activity = lessonBlock('Vận dụng');
  activity.values['Nội dung'] = 'Đề bài\n\nGợi ý';
  blocks.unshift(activity);
  blocks.push({ title: '', custom: 'Bài nâng cao', values: { 'Nội dung': 'Tính $x^2$' } }, lessonBlock('Lý thuyết'));
  const content = serializeLesson(blocks, { 'Lý thuyết': [['point', [15, 15]]] });
  assert.ok(!content.includes('Khởi động'));
  assert.equal(parseLesson(content).at(-2).custom, 'Bài nâng cao');
  assert.ok(content.endsWith('Lý thuyết'));
  assert.equal(serializeLesson(parseLesson(content), { 'Lý thuyết': [['point', [15, 15]]] }), content);
  assert.equal(serializeLesson(parseLesson('')), '');
});
