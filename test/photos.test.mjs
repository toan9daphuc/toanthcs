import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { suggest, validImage } from '../grade9/photos.mjs';
import { splitQuestions } from '../grade9/study/source.mjs';

test('import preserves headings, decimal marks and subparts', () => {
  const rows = splitQuestions('Đề mẫu\nCâu I (1,5 điểm)\n1) A\n2) B\nCâu II (8,5 điểm)\nC');
  assert.deepEqual(rows.map(([n]) => n), [1.5, 8.5]);
  assert.match(rows[0][1], /2\) B/);
  assert.equal(splitQuestions('Bài 1. A\nBài 2. B\nBài 3. C').reduce((s,[n]) => s+n,0), 10);
});

const image = 'data:image/jpeg;base64,' +
  Buffer.from('ffd8ffc0000b080040004001011100ffda0008010100003f0001ffd9', 'hex').toString('base64');

test('photo validation and untrusted AI scores', async () => {
  assert.ok(validImage(image));
  for (const invalid of [null, 'data:text/html,hi', image.slice(0, -4), image + 'a'.repeat(880001)]) {
    assert.equal(validImage(invalid), false);
  }
  const ai = { run: async () => ({ response: '{"score":2,"feedback":"test"}' }) };
  await assert.rejects(suggest(ai, { maximum: 1.5 }));
  const latex = { run: async () => ({ response: '{"score":1,"feedback":"x \\le -3"}' }) };
  assert.equal((await suggest(latex, { maximum: 2 })).feedback, 'x ≤ -3');
});

test('only the chosen teacher sees the draft and can release or revise a mark', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  for (const name of ['schema', 'photos', 'assignments', 'study', 'imports']) sql.exec(readFileSync('grade9/' + name + '.sql', 'utf8'));
  for (const id of ['a','b','c','d']) {
    const student = id < 'c';
    if (student) sql.prepare("INSERT INTO students VALUES (?, ?, 'An', '9', '', '', 1)").run(id, id.repeat(3));
    else sql.prepare("INSERT INTO teachers VALUES (?, ?, ?, '', '', 1)").run(id, id, id);
    sql.prepare('INSERT INTO sessions VALUES (?, ?, ?, 9999999999, ?)')
      .run(createHash('sha256').update(id.repeat(64)).digest('hex'), student ? 'student' : 'teacher',
        student ? id : null, student ? null : id);
  }
  const db = {
    withSession: () => db,
    prepare(query) {
      const s = sql.prepare(query);
      return { bind: (...v) => ({ first: () => s.get(...v), run: () => ({ meta: s.run(...v) }), all: () => ({ results: s.all(...v) }) }),
        all: () => ({ results: s.all() }) };
    }
  };
  const origin = 'https://example.test';
  const background = [];
  const AI = { run: async () => ({ choices: [{ message: { content: '{"score":1,"feedback":"draft"}' } }] }) };
  const call = (user, data, query = '', teacher = user >= 'c', path = 'study/photos') => worker.fetch(new Request(origin +
    '/api/' + (teacher ? 'teacher/' : '') + path + query, {
    method: data ? 'POST' : 'GET', body: data ? JSON.stringify(data) : undefined,
    headers: { origin, cookie: 'toan7_session=' + user.repeat(64), 'Content-Type': 'application/json' }
  }), { DB: db, AI, STUDY_2027: '1' }, { waitUntil: p => background.push(p) });
  const entry = { teacher: 'c', unit: 1, question: 1, image };
  const course = (user, data, teacher = user >= 'c') => call(user, data, '', teacher, 'study/assignments');
  const first = async user => (await (await course(user)).json())[0];
  const { version, tasks } = await first('c');
  assert.equal(tasks.length, 5);
  assert.equal((await course('a', null, true)).status, 403);
  assert.equal((await course('a', { action: 'approve' })).status, 403);
  const change = (action, extra = {}) => course('c', { version, action, unit: 1, username: 'aaa', student: 'a', ...extra });
  const save = () => call('a', { unit: 1, score: 8, done: true, review: false, note: '' }, '', false, 'study');
  assert.equal((await save()).status, 403);
  assert.equal((await change('assign')).status, 409);
  assert.equal((await change('approve', { version: 'outdated' })).status, 409);
  assert.equal((await change('approve')).status, 200);
  assert.equal((await first('a')).tasks, undefined);
  assert.equal((await first('d')).approved, undefined);
  assert.equal((await call('a', entry)).status, 403);
  assert.equal((await (await change('lookup')).json()).id, 'a');
  assert.equal((await change('assign')).status, 200);
  assert.equal((await save()).status, 200);
  assert.equal((await first('b')).tasks, undefined);
  assert.deepEqual((await first('a')).tasks, tasks);
  assert.equal((await call('a', { ...entry, teacher: 'd' })).status, 403);
  assert.equal((await change('revoke')).status, 200);
  assert.equal((await first('a')).locked, true);
  assert.equal((await change('assign')).status, 200);
  sql.exec("UPDATE study_approvals SET version = 'old'");
  assert.equal((await first('a')).locked, true);
  assert.equal((await change('approve')).status, 200);
  assert.equal((await first('a')).locked, true);
  assert.equal((await change('assign')).status, 200);
  for (const bad of [{ image: '' }, { question: 6 }, { unit: 45 }]) {
    assert.equal((await call('a', { ...entry, ...bad })).status, 400);
  }
  const response = await call('a', entry);
  assert.equal(response.status, 201);
  const { id } = await response.json();
  await Promise.all(background);
  const query = '?id=' + id;
  const read = async user => (await call(user, null, query)).json();
  assert.equal((await call('a', null, query, true)).status, 403);
  for (const other of ['b','d']) {
    assert.equal((await call(other, null, query)).status, 404);
    assert.deepEqual(await (await call(other)).json(), []);
  }
  const draft = await read('c');
  assert.equal(draft.ai_score, 1);
  assert.equal(draft.maximum, 1.5);
  assert.equal(draft.image, image);
  const hidden = await read('a');
  assert.equal(hidden.score, null);
  assert.equal(hidden.feedback, null);
  assert.ok(!('ai_feedback' in hidden) && !('ai_score' in hidden) && !('rubric' in hidden));
  const release = { id, score: 1.25, feedback: 'ok', revision: 0 };
  assert.equal((await call('d', release)).status, 404);
  assert.equal((await call('c', { ...release, score: 2 })).status, 400);
  assert.equal((await call('c', release)).status, 200);
  assert.equal((await call('c', release)).status, 409);
  assert.equal((await read('a')).score, 1.25);
  assert.equal((await read('a')).feedback, 'ok');
  assert.deepEqual(await (await call('c', null, '?pending=1')).json(), []);
  AI.run = async () => { throw Error('unavailable'); };
  const fallback = await (await call('a', entry)).json();
  await Promise.all(background);
  const manual = await (await call('c', null, '?id=' + fallback.id)).json();
  assert.equal(manual.ai_state, 'failed');
  AI.run = async () => ({ response: '{"score":0.75,"feedback":"retry"}' });
  assert.equal((await call('d', { id: fallback.id, retry: true })).status, 409);
  assert.equal((await call('c', { id: fallback.id, retry: true })).status, 200);
  assert.equal((await (await call('c', null, '?id=' + fallback.id)).json()).ai_score, 0.75);
  assert.equal((await call('c', { ...release, id: fallback.id })).status, 200);
  assert.equal((await change('withdraw')).status, 200);
  assert.equal((await first('a')).locked, true);
  assert.equal((await read('a')).score, 1.25);
  assert.notEqual((await read('a')).prompt, tasks[0][1]);
  const lesson = (await (await course('c')).json())[4];
  const target = { unit: 5, version: lesson.version };
  assert.equal((await change('approve', target)).status, 200);
  assert.equal((await change('assign', target)).status, 200);
  const sixth = await (await call('a', { ...entry, unit: 5, question: 6 })).json();
  await Promise.all(background);
  const received = await (await call('c', null, '?id=' + sixth.id)).json();
  assert.deepEqual([received.maximum, received.prompt, received.rubric], lesson.tasks[5].slice(0, 3));
  assert.equal(received.maximum, 3);
  assert.equal((await call('a', { ...entry, unit: 5, question: 7 })).status, 400);
  await t.test('private import, AI, explicit publication, scoring and withdrawal', async () => {
    const imports = (user, data) => call(user, data, '', user >= 'c', 'study/imports');
    const draft = { action: 'save', title: 'Đề mới', tasks: [[10, '2+3', '']] };
    assert.equal((await imports('a', draft)).status, 403);
    assert.equal((await imports('c', { action: 'read', image: 'invalid' })).status, 400);
    const read = () => imports('c', { action: 'read', image });
    AI.run = async () => ({ choices: [{ finish_reason: 'length', message: { content: '' } }] });
    assert.equal((await read()).status, 502);
    AI.run = async (_, options) => {
      assert.equal(options.chat_template_kwargs.enable_thinking, false);
      assert.ok(options.max_completion_tokens > 0);
      return { choices: [{ finish_reason: 'stop', message: { content: 'Câu I. Tính 2+3' } }] };
    };
    assert.equal((await (await read()).json()).text, 'Câu I. Tính 2+3');
    AI.run = async () => ({ response: 'Kết quả 5' });
    const solution = await (await imports('c', { action: 'solve', prompt: '2+3' })).json();
    assert.equal(solution.text, 'Kết quả 5');
    const { id } = await (await imports('c', draft)).json();
    const edit = (action, revision, extra) => imports('c', { id, revision, action, ...extra });
    assert.equal((await imports('d', { id, action:'open' })).status, 404);
    const recipient = { student: 'a', username: 'aaa' };
    assert.equal((await edit('publish', 1, recipient)).status, 409);
    assert.equal((await edit('approve', 1)).status, 400);
    draft.tasks[0][2] = solution.text;
    assert.equal((await edit('save', 1, draft)).status, 200);
    assert.equal((await edit('approve', 1)).status, 409);
    assert.equal((await edit('approve', 2)).status, 200);
    assert.equal((await edit('save', 3, draft)).status, 409);
    assert.deepEqual(await (await imports('a')).json(), []);
    assert.equal((await edit('publish', 3, recipient)).status, 200);
    const [paper] = await (await imports('a')).json();
    assert.deepEqual(paper.tasks, [[10,'2+3']]);
    assert.deepEqual(await (await imports('b')).json(), []);
    const submit = { ...entry, unit: paper.number, revision: paper.revision };
    assert.equal((await call('b', submit)).status, 403);
    const photo = await (await call('a', submit)).json();
    await Promise.all(background);
    assert.equal((await (await call('c', null, '?id='+photo.id)).json()).rubric, solution.text);
    const result = await (await call('a', null, '?id='+photo.id)).json();
    assert.equal(result.prompt, '2+3');
    assert.equal(result.rubric, undefined);
    assert.equal((await edit('withdraw', 3)).status, 200);
    assert.equal((await edit('approve', 4)).status, 200);
    assert.deepEqual(await (await imports('a')).json(), []);
    assert.equal((await call('a', submit)).status, 403);
  });
});
