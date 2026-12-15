import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import worker from '../src/worker.mjs';

test('Admin password rotation replaces bootstrap login and revokes only admin sessions', async t => {
  const sql = new DatabaseSync(':memory:');
  t.after(() => sql.close());
  for (const file of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort()) {
    sql.exec(readFileSync('migrations/' + file, 'utf8'));
  }
  const db = {
    withSession: () => db,
    batch: statements => statements.map(s => s.run()),
    prepare(query) {
      const statement = sql.prepare(query);
      const bind = (...args) => ({
        bind, first: () => statement.get(...args), run: () => ({ meta: statement.run(...args) })
      });
      return bind();
    }
  };
  const origin = 'https://example.test';
  const current = crypto.randomUUID();
  const env = { DB: db, ADMIN_PASSWORD: current };
  const call = (route, data, cookie = '') => worker.fetch(new Request(origin + '/api/' + route, {
    method: data ? 'POST' : 'GET', headers: { origin, cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }), env);
  const login = async password => {
    const response = await call('admin/login', { password });
    assert.equal(response.status, 200);
    return response.headers.get('set-cookie').split(';')[0];
  };
  const first = await login(current);
  const second = await login(current);
  const student = { username: 'student', name: 'Test', class_name: '9', password: crypto.randomUUID() };
  assert.equal((await call('register', student)).status, 201);
  const pupil = (await call('login', student)).headers.get('set-cookie').split(';')[0];
  const password = 'một cụm từ để thử nghiệm';
  const data = { current, password, confirm: password };
  const change = (cookie, overrides) => call('admin/password', { ...data, ...overrides }, cookie);
  assert.equal((await change('')).status, 401);
  assert.equal((await change(pupil)).status, 403);
  assert.equal((await change(first, { current: 'wrong' })).status, 403);
  assert.equal((await change(first, { confirm: 'other' })).status, 400);
  assert.equal((await change(first, { password: 'short', confirm: 'short' })).status, 400);
  const result = await change(first);
  assert.equal(result.status, 200);
  assert.match(result.headers.get('set-cookie'), /Max-Age=0/);
  for (const cookie of [first, second]) assert.equal((await call('session', undefined, cookie)).status, 401);
  assert.equal((await call('session', undefined, pupil)).status, 200);
  assert.equal((await call('admin/login', { password: current })).status, 401);
  const next = crypto.randomUUID();
  assert.equal((await change(await login(password), { current: password, password: next, confirm: next })).status, 200);
  assert.equal((await call('admin/login', { password })).status, 401);
  await login(next);
});
