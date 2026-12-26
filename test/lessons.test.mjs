import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from '../src/worker.mjs';
import { exampleTitle, lessonBlock, lessonDisplayLines, parseLesson, scriptLabel, serializeLesson, splitLesson } from '../public/lesson-sections.mjs';

test('Source lessons stay private until the teacher approves the reviewed version', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  for (const file of readdirSync('migrations').filter(name => name.endsWith('.sql')).sort()) {
    sql.exec(readFileSync('migrations/' + file, 'utf8'));
  }
  sql.exec(`INSERT INTO teachers VALUES ('t','teacher','Teacher','','',1);
    INSERT INTO students VALUES ('s','student','Student','7','','',1);`);
  const teacher = 'a'.repeat(64), student = 'b'.repeat(64);
  const otherStudent = 'c'.repeat(64);
  sql.exec("INSERT INTO students VALUES ('s2','student2','Student 2','7','','',1)");
  sql.prepare("INSERT INTO sessions VALUES (?, 'student', 's2', 9999999999, NULL)")
    .run(createHash('sha256').update(otherStudent).digest('hex'));
  for (const [token, role] of [[teacher, 'teacher'], [student, 'student']]) {
    sql.prepare('INSERT INTO sessions VALUES (?, ?, ?, 9999999999, ?)').run(
      createHash('sha256').update(token).digest('hex'), role, role === 'student' ? 's' : null, role === 'teacher' ? 't' : null);
  }
  const db = {
    withSession: () => db,
    batch: statements => statements.map(statement => statement.all()),
    prepare(query) {
      const statement = sql.prepare(query);
      return { bind: (...args) => ({
        first: () => statement.get(...args), all: () => ({ results: statement.all(...args) }),
        run: () => ({ meta: statement.run(...args) })
      }) };
    }
  };
  const origin = 'https://example.test';
  const call = (token, path, data, AI, overrides) => worker.fetch(new Request(origin + '/api/' + path, {
    method: data === undefined ? 'GET' : 'POST',
    headers: { cookie: 'toan7_session=' + token, origin, ...(data instanceof FormData ? {} :
      { 'Content-Type': typeof data === 'string' ? 'text/plain' : 'application/json' }) },
    body: typeof data === 'string' || data instanceof FormData ? data : JSON.stringify(data)
  }), { DB: db, GEMINI_API_KEY: 'test', AI, ...overrides });
  await t.test('Grade 9 without Gemini preserves the PDF and limits draft questions', async () => {
    const env = { STUDY_2027: '1', GEMINI_API_KEY: undefined };
    const upload = new FormData();
    upload.append('file', new Blob(['%PDF-1.7'], { type: 'application/pdf' }), 'test.pdf');
    upload.append('transcript', 'Trang 1\nRút gọn căn 4');
    const path = 'teacher/documents/generate?filename=test.pdf&kind=outline&count=1';
    const question = { type: 'short', topic: 'Căn thức', prompt: 'Rút gọn căn 4', answer: '2', explanation: '2² = 4' };
    let finish_reason = 'length';
    const ai = { run: async (_, input) => {
      assert.match(input.messages[1].content, /Rút gọn căn 4/);
      const content = JSON.stringify({ questions: [question, question] });
      return { choices: [{ finish_reason, message: { content } }] };
    } };
    assert.equal((await (await call(teacher, 'session', undefined, ai, env)).json()).workers_documents, true);
    assert.equal((await call(student, path, upload, ai, env)).status, 403);
    assert.equal((await call(teacher, path, upload, ai, env)).status, 502);
    finish_reason = 'stop';
    const response = await call(teacher, path, upload, ai, env);
    const draft = await response.json();
    assert.equal(response.status, 201, JSON.stringify(draft));
    assert.equal(draft.questions.length, 1);
    assert.equal(draft.questions[0].approved, false);
    assert.equal(draft.mime, 'application/pdf');
    assert.equal(sql.prepare('SELECT count(*) AS n FROM document_file_parts').get().n, 1);
  });
  const source = 'Hai góc đối đỉnh bằng nhau.';
  const problem = n => ({ question: 'Tìm góc đối đỉnh với góc ' + n + '°.', hint: 'Nhớ tính chất hai góc đối đỉnh.', solution: 'Góc bằng $' + n + '^\\circ$.' });
  const result = { title: 'Góc đối đỉnh', topic: 'Hình học', essentials: source,
    conceptScript: 'Em hãy chú ý đến hai tia đối nhau.',
    examples: [{ ...problem(65), script: 'Em hãy xác định đúng cặp góc.' }, { ...problem(90), script: 'Em có nhận ra góc vuông?' }],
    practice: { recognize: [1, 2, 3].map(problem), understand: [4, 5, 6].map(problem), apply: [7, 8, 9].map(problem) },
    homework: [15, 25, 35, 45].map(problem) };
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_, { body }) => {
    calls.push(JSON.parse(body).contents[0].parts.slice(1));
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(result) }] } }] });
  });
  const route = 'teacher/lessons';
  const reviewFields = {
    prompt: 'Cho các số $-3/5$ ; $0$ ; $\\sqrt{2}$ ; $\\sqrt{49}$ ; $0,(3)$ ; $-\\pi$.\nb) Tính $|-3/5|$.',
    answer: 'Số hữu tỉ: -3/5; 0; căn(49); 0,(3). Số vô tỉ: căn(2); -pi.',
    explanation: 'Ta có: $\\left|-\\dfrac{3}{5}\\right| = \\dfrac{3}{5}$.',
    choice0: '$\\sqrt{2}$', note: '<b>Kiểm tra</b>'
  };
  const docPreview = 'teacher/documents/preview';
  assert.equal((await call(student, docPreview, reviewFields)).status, 403);
  const formattedFields = await (await call(teacher, docPreview, reviewFields)).json();
  assert.equal(formattedFields.prompt.match(/<msqrt/g)?.length, 2);
  assert.match(formattedFields.prompt, /<br>/);
  assert.match(formattedFields.choice0, /<msqrt/);
  assert.match(formattedFields.answer, /<msqrt/);
  assert.match(formattedFields.answer, /π/);
  assert.equal(formattedFields.explanation.match(/<mfrac/g)?.length, 2);
  assert.doesNotMatch(Object.values(formattedFields).join(''), /\$|\\sqrt|\\dfrac|<b>/);
  const ratio = 'Tìm các tỉ số bằng nhau rồi lập tỉ lệ thức: $15 : 20$; $\\frac{4}{5} : \\frac{3}{5}$; $0,24 : 0,32$.';
  const legacy = 'Ví dụ minh họa\n• Đề bài và lời giải\nVí dụ 1. ' + ratio + '\nVí dụ 2. Tìm $x$.';
  const preview = await (await call(teacher, route + '/preview', { title: 'Tỉ lệ thức', topic: 'Toán', content: legacy })).json();
  assert.equal(preview.formatted[ratio]?.match(/<math>/g)?.length, 3);
  assert.equal(preview.formatted[ratio].match(/<mfrac/g)?.length, 2);
  assert.doesNotMatch(preview.formatted[ratio], /\$|\\frac/);
  assert.match(preview.formatted['Tìm $x$.'], /<math>/);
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
    'Kiến thức cần nhớ', 'Ví dụ minh họa', 'Luyện tập', 'Bài tập về nhà'
  ]);
  const blocks = parseLesson(draft.content);
  assert.equal(blocks[0].values['Kiến thức trọng tâm'], source);
  assert.equal(blocks[0].values['Lời giảng của giáo viên'], result.conceptScript);
  assert.equal(blocks[1].values[scriptLabel(1)], result.examples[0].script);
  assert.equal(blocks[1].values[scriptLabel(2)], result.examples[1].script);
  const display = splitLesson(draft.content).flatMap(([title, ...lines]) => lessonDisplayLines(title, lines));
  assert.deepEqual(display.filter(item => item.script).map(item => item.script),
    [result.conceptScript, result.examples[0].script, result.examples[1].script]);
  assert.doesNotMatch(display.filter(item => typeof item === 'string').join(' '), /Em hãy|Em có|Lời giảng/);
  assert.equal(blocks[2].values['Nhận biết'].split('\n').length, 3);
  assert.match(blocks[2].values['Thông hiểu'], /^Bài 4\./);
  assert.match(blocks[2].values['Vận dụng'], /^Bài 7\./);
  assert.equal(blocks[2].values['Hướng dẫn và đáp án'].split('Gợi ý:').length, 10);
  assert.equal(blocks[3].values['Bài tập tự luyện'].split('\n').length, 4);
  assert.equal(serializeLesson(blocks), draft.content);
  const visible = async () => (await (await call(student, 'lessons')).json()).some(item => item.id === draft.id);
  assert.equal(await visible(), false);
  assert.equal((await call(student, 'lessons/' + draft.id)).status, 404);
  const { review, formatted } = await (await call(teacher, route + '/preview', draft)).json();
  assert.match(formatted[result.examples[0].solution], /<math>/);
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
  const path = 'lessons/' + draft.id;
  const detail = await (await call(student, path)).json();
  assert.equal(detail.tasks.length, 13);
  assert.doesNotMatch(JSON.stringify(detail), /Hướng dẫn và đáp án|Nhớ tính chất/);
  assert.doesNotMatch(JSON.stringify(await (await call(student, 'lessons')).json()), /Nhớ tính chất/);
  const task = { revision: detail.revision, exercise: detail.tasks[0].id };
  const paused = { revision: detail.revision, position: 17, drafts: { [task.exercise]: 'Nháp 1', [detail.tasks[1].id]: 'Nháp 2' } };
  assert.equal((await call(student, path + '/pause', { ...paused, drafts: { wrong: 'x' } })).status, 400);
  assert.equal((await call(student, path + '/pause', { ...paused, revision: 0 })).status, 409);
  assert.equal((await call(student, path + '/pause', paused)).status, 200);
  const resumed = await (await call(student, path)).json();
  assert.equal(resumed.positionIndex, 17);
  assert.equal(resumed.tasks[0].draft, 'Nháp 1');
  assert.equal((await (await call(otherStudent, path)).json()).tasks[0].draft, undefined);
  assert.ok((await (await call(student, 'lessons?catalog=1')).json())[0].paused_at);
  const solution = data => call(student, path + '/solution', data);
  assert.equal((await solution(task)).status, 403);
  assert.equal((await call(student, path + '/submit', { ...task, answer: '  ' })).status, 400);
  assert.match((await (await call(student, path + '/hint', task)).json()).html, /Nhớ tính chất/);
  assert.equal((await solution(task)).status, 403);
  const ai = { run: async () => ({ response: { feedback: 'Em đã nhận diện góc. Kiểm tra lại dấu của $x$ nhé.' } }) };
  const submission = await call(student, path + '/submit', { ...task, answer: 'Bài giải' }, ai);
  assert.equal(submission.status, 200);
  assert.match((await submission.json()).feedback, /Kiểm tra lại dấu.*<math>/);
  const after = await (await call(student, path)).json();
  assert.equal(after.tasks[0].draft, undefined);
  assert.equal(after.tasks[1].draft, 'Nháp 2');
  assert.match(after.tasks[0].feedback, /Kiểm tra lại dấu/);
  assert.match((await (await solution(task)).json()).html, /<math>/);
  assert.equal((await call(otherStudent, path + '/solution', task)).status, 403);
  assert.equal((await (await call(otherStudent, path)).json()).tasks[0].answer, undefined);
  assert.equal((await solution({ ...task, exercise: detail.tasks[9].id })).status, 403);
  assert.equal((await (await call(student, path)).json()).tasks[0].answer, 'Bài giải');
  const retry = await call(student, path + '/submit', { ...task, answer: 'Sửa lại' }, { run: async () => { throw new Error(); } });
  assert.equal(retry.status, 200);
  assert.match((await retry.json()).feedback, /Chưa có nhận xét chi tiết/);
  assert.equal((await (await call(student, path)).json()).tasks[0].answer, 'Sửa lại');
  assert.equal((await call(student, 'progress', { lesson_id: draft.id })).status, 200);
  assert.equal((await (await call(student, path)).json()).positionIndex, undefined);
  assert.equal((await (await call(student, path)).json()).tasks[1].draft, undefined);
  assert.equal((await solution({ ...task, revision: 0 })).status, 409);
  assert.equal((await call(teacher, route, publish)).status, 409);
  assert.equal((await call(teacher, route, { ...draft, published: false, revision: 1 })).status, 200);
  assert.equal((await solution(task)).status, 404);
  assert.equal((await (await call(student, 'lessons?catalog=1')).json()).some(entry => entry.id === draft.id), false);
  result.practice.apply.pop();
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

test('Separate earlier combined narration and keep unmarked scripts out of student text', () => {
  const lines = ['• Đề bài và lời giải', 'Ví dụ 1. Tìm x', 'Ví dụ 2. Tìm y', '• Lời giảng của giáo viên'];
  const old = [...lines, 'Ở ví dụ một, rút gọn. Còn ở ví dụ hai, em nhân chéo.'];
  const display = lessonDisplayLines(exampleTitle, old);
  assert.deepEqual(display.filter(item => item.script), [
    { label: 'Ví dụ 1', script: 'Ở ví dụ một, rút gọn.' },
    { label: 'Ví dụ 2', script: 'Còn ở ví dụ hai, em nhân chéo.' }
  ]);
  assert.deepEqual(lessonDisplayLines(exampleTitle, [...lines, 'Nghe chung']).at(-1),
    { label: 'các ví dụ', script: 'Nghe chung' });
  assert.deepEqual(lessonDisplayLines('Lời giảng', ['Đoạn cũ']), [{ label: 'lời giảng', script: 'Đoạn cũ' }]);
  const block = lessonBlock(exampleTitle, old);
  block.values['Ví dụ 3'] = 'Tìm z';
  block.values[scriptLabel(3)] = 'Xem lại quy tắc.';
  assert.deepEqual(parseLesson(serializeLesson([block])), [block]);
});

test('Editing individual sections preserves legacy content, custom headings and drawings', () => {
  const legacy = 'Luyện tập\n• Mục tiêu\nĐo góc\n• Nội dung\nTìm góc đối đỉnh';
  assert.equal(serializeLesson(parseLesson(legacy)), legacy);
  assert.deepEqual(parseLesson('').map(block => block.title), ['Kiến thức cần nhớ', 'Ví dụ minh họa', 'Luyện tập', 'Bài tập về nhà']);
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
