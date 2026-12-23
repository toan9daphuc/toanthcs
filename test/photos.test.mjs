import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker, { suggest, validImage } from '../grade9/photos.mjs';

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
  for (const name of ['schema', 'photos']) sql.exec(readFileSync('grade9/' + name + '.sql', 'utf8'));
  for (const id of ['a','b','c','d']) {
    const student = id < 'c';
    if (student) sql.prepare("INSERT INTO students VALUES (?, ?, 'An', '9', '', '', 1)").run(id, id);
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
  const call = (user, data, query = '', teacher = user >= 'c') => worker.fetch(new Request(origin +
    '/api/' + (teacher ? 'teacher/' : '') + 'study/photos' + query, {
    method: data ? 'POST' : 'GET', body: data ? JSON.stringify(data) : undefined,
    headers: { origin, cookie: 'toan7_session=' + user.repeat(64), 'Content-Type': 'application/json' }
  }), { DB: db, AI }, { waitUntil: p => background.push(p) });
  const entry = { teacher: 'c', unit: 1, question: 1, image };
  assert.equal((await (await call('a', null, '?teachers=1')).json()).length, 2);
  for (const bad of [{ teacher: 'x' }, { image: '' }, { question: 6 }, { unit: 45 }]) {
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
});
