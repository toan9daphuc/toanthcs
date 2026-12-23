import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.mjs';
import { units } from '../grade9/study/plan.mjs';
import { papers } from '../grade9/study/papers.mjs';
import { matches, nextUnit } from '../grade9/study/view.mjs';

test('22 weeks of independent study and self-marking', () => {
  assert.equal(units.length, 44);
  assert.equal(papers.length, 6);
  for (const unit of units) {
    if (unit.paper !== undefined) {
      assert.equal(papers[unit.paper].reduce((sum, [points]) => sum + points, 0), 10);
    } else {
      assert.ok(unit.instruction && unit.question && unit.hint && unit.solution);
      assert.ok(matches(String(unit.answer).replace('.', ','), unit.answer));
      if (unit.lesson) assert.ok(unit.lesson >= 1 && unit.lesson <= 32);
    }
  }
  assert.equal(matches('', 0), false);
  assert.equal(nextUnit([{ unit: 2, completed: 1 }], units), 0);
  assert.equal(nextUnit([{ unit: 1, completed: 1 }], units), 1);
  assert.equal(nextUnit([], [{ locked: true }, {}]), 1);
  assert.equal(nextUnit(units.map((_, i) => ({ unit: i + 1, completed: 1 })), units), -1);
});

test('study records are validated, scoped to the signed-in student and grade gated', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  for (const file of ['schema', 'study']) sql.exec(readFileSync('grade9/' + file + '.sql', 'utf8'));
  for (const id of ['a', 'b']) {
    sql.prepare("INSERT INTO students VALUES (?, ?, 'Student', '9', '', '', 1)").run(id, id);
    sql.prepare("INSERT INTO sessions VALUES (?, 'student', ?, 9999999999, NULL)")
      .run(createHash('sha256').update(id.repeat(64)).digest('hex'), id);
  }
  const db = {
    withSession: () => db,
    prepare(query) {
      const s = sql.prepare(query);
      return { bind: (...v) => ({ first: () => s.get(...v), run: () => s.run(...v), all: () => ({ results: s.all(...v) }) }) };
    }
  };
  const origin = 'https://example.test';
  const call = (id, data, enabled = '1') => worker.fetch(new Request(origin + '/api/study', {
    method: data ? 'POST' : 'GET', body: JSON.stringify(data),
    headers: { origin, cookie: 'toan7_session=' + id.repeat(64), 'Content-Type': 'application/json' }
  }), { DB: db, STUDY_2027: enabled });
  const entry = { unit: 1, done: true, score: 7.5, review: true, note: 'Đổi dấu' };
  assert.equal((await call('a', undefined, '0')).status, 404);
  assert.equal((await call('a', entry)).status, 200);
  assert.deepEqual(await (await call('b')).json(), []);
  for (const bad of [{ score: 11 }, { unit: 45 }, { note: 'x'.repeat(401) }, { done: 1 }]) {
    assert.equal((await call('a', { ...entry, ...bad })).status, 400);
  }
  await call('a', { ...entry, review: false });
  assert.deepEqual(await (await call('a')).json(), [{ unit: 1, completed: 1, score: 7.5, review: 0, note: entry.note }]);
});
