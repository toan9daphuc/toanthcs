import { assessmentRoutes } from './assessment.mjs';

const encoder = new TextEncoder();
const cookieName = 'toan7_session';
const sessionLife = 8 * 60 * 60;
const tokenPattern = /^[0-9a-f]{64}$/;
const random = (size) => hex(crypto.getRandomValues(new Uint8Array(size)));
const now = () => Math.floor(Date.now() / 1000);
const json = (data, status = 200, headers = {}) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', ...headers }
});
class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function fail(status, message) { throw new ApiError(status, message); }
const assessment = assessmentRoutes({ json, fail, field, now });
function hex(bytes) { return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join(''); }
async function digest(value) { return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)))); }
async function equal(left, right) {
  const values = await Promise.all([digest(left), digest(right)]);
  let difference = 0;
  for (let i = 0; i < 64; i++) difference |= values[0].charCodeAt(i) ^ values[1].charCodeAt(i);
  return difference === 0;
}
async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: 100000, hash: 'SHA-256'
  }, key, 256)));
}
function field(data, key, minimum, maximum, trim = true) {
  const value = typeof data[key] === 'string' ? (trim ? data[key].trim() : data[key]) : '';
  if (value.length < minimum || value.length > maximum) fail(400, 'Vui lòng kiểm tra độ dài các trường đã nhập.');
  return value;
}
async function body(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') fail(415, 'Dữ liệu gửi lên phải ở dạng JSON.');
  if (request.headers.get('origin') !== new URL(request.url).origin) fail(403, 'Yêu cầu phải gửi từ trang này.');
  const reader = request.body?.getReader();
  if (!reader) fail(400, 'Thiếu dữ liệu.');
  let size = 0;
  let input = '';
  const decoder = new TextDecoder();
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 100000) {
      await reader.cancel();
      fail(413, 'Dữ liệu quá lớn.');
    }
    input += decoder.decode(value, { stream: true });
  }
  let data;
  try { data = JSON.parse(input + decoder.decode()); } catch { fail(400, 'Dữ liệu JSON không hợp lệ.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail(400, 'Dữ liệu không hợp lệ.');
  return data;
}
function cookie(request, token, age) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return cookieName + '=' + token + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + secure;
}
async function sessionHash(request) {
  const token = request.headers.get('cookie')?.split(';').map(item => item.trim())
    .find(item => item.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return tokenPattern.test(token || '') ? digest(token) : null;
}
async function currentSession(db, request) {
  const hash = await sessionHash(request);
  if (!hash) return null;
  return db.prepare(`SELECT s.role, s.student_id, u.name, u.class_name FROM sessions s
    LEFT JOIN students u ON u.id = s.student_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND (s.role = 'admin' OR u.active = 1)`)
    .bind(hash, now()).first();
}
async function limit(db, key, max, period) {
  const window = Math.floor(now() / period);
  const row = await db.prepare(`INSERT INTO request_limits (key, window, hits) VALUES (?, ?, 1)
    ON CONFLICT(key) DO UPDATE SET hits = CASE WHEN window = excluded.window THEN hits + 1 ELSE 1 END,
    window = excluded.window RETURNING hits`).bind(key, window).first();
  if (row.hits > max) fail(429, 'Quá nhiều lượt thử. Vui lòng thử lại sau.');
}
async function login(request, env, db, data, role) {
  const username = role === 'admin' ? 'admin' : field(data, 'username', 3, 32).toLowerCase();
  const password = field(data, 'password', 1, 128, false);
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  await limit(db, 'login-ip:' + role + ':' + await digest(ip), role === 'admin' ? 12 : 150, 300);
  // Bound account-specific counters to existing users so arbitrary names cannot grow this table.
  const student = role === 'student'
    ? await db.prepare('SELECT * FROM students WHERE username = ?').bind(username).first()
    : null;
  if (student || role === 'admin') await limit(db, 'login-account:' + (student?.id || role), 12, 300);
  if (role === 'admin' && !env.ADMIN_PASSWORD) fail(503, 'Chưa cấu hình mật khẩu quản trị.');
  const valid = role === 'admin' ? await equal(password, env.ADMIN_PASSWORD)
    : await equal(await passwordHash(password, student?.salt || 'missing-account'), student?.password_hash || '');
  if (!valid || (role === 'student' && !student?.active)) fail(401, 'Thông tin đăng nhập không hợp lệ.');
  const old = await sessionHash(request);
  const token = random(32);
  const operations = [
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now()),
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?)').bind(await digest(token), role, student?.id || null, now() + sessionLife)
  ];
  if (old) operations.unshift(db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(old));
  await db.batch(operations);
  return json({ role }, 200, { 'Set-Cookie': cookie(request, token, sessionLife) });
}
async function createStudent(db, data) {
  const username = field(data, 'username', 3, 32).toLowerCase();
  if (!/^[a-z0-9._-]+$/.test(username)) fail(400, 'Tên đăng nhập chỉ dùng chữ không dấu, số, dấu chấm, gạch nối và gạch dưới.');
  const name = field(data, 'name', 1, 100);
  const className = field(data, 'class_name', 1, 30);
  const password = data.password;
  if (typeof password !== 'string' || password.length > 128 || Array.from(password).length < 6) {
    fail(400, 'Mật khẩu phải có ít nhất 6 ký tự và tối đa 128 ký tự.');
  }
  const salt = random(16);
  const result = await db.prepare(`INSERT INTO students (id, username, name, class_name, salt, password_hash)
    VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(username) DO NOTHING`)
    .bind(crypto.randomUUID(), username, name, className, salt, await passwordHash(password, salt)).run();
  if (!result.meta.changes) fail(409, 'Tên đăng nhập đã tồn tại.');
  return json({ ok: true, username }, 201);
}
async function admin(db, path, method, data) {
  if (path === '/api/admin/students' && method === 'GET') {
    const {results} = await db.prepare(`SELECT s.id, s.username, s.name, s.class_name, s.active,
      (SELECT COUNT(*) FROM progress p WHERE p.student_id = s.id) AS completed
      FROM students s ORDER BY s.class_name, s.name`).all();
    return json(results);
  }
  if (path === '/api/admin/students' && method === 'POST') {
    return createStudent(db, data);
  }
  const student = path.match(/^\/api\/admin\/students\/([\w-]+)$/);
  if (student && method === 'POST') {
    if (typeof data.active !== 'boolean') fail(400, 'Trạng thái tài khoản không hợp lệ.');
    const actions = [db.prepare('UPDATE students SET active = ? WHERE id = ?').bind(Number(data.active), student[1])];
    if (!data.active) actions.push(db.prepare('DELETE FROM sessions WHERE student_id = ?').bind(student[1]));
    const [result] = await db.batch(actions);
    if (!result.meta.changes) fail(404, 'Không tìm thấy học sinh.');
    return json({ ok: true });
  }
  if (path === '/api/admin/lessons' && method === 'GET') {
    const {results} = await db.prepare('SELECT * FROM lessons ORDER BY position IS NULL, position, rowid').all();
    return json(results);
  }
  if (path === '/api/admin/lessons' && method === 'POST') {
    const title = field(data, 'title', 1, 150);
    const topic = field(data, 'topic', 1, 100);
    const content = field(data, 'content', 1, 18000);
    if (typeof data.published !== 'boolean') fail(400, 'Trạng thái bài học không hợp lệ.');
    const hasMetadata = ['volume', 'position', 'label'].some(key => Object.hasOwn(data, key));
    const volume = data.volume === '' || data.volume === undefined ? null : Number(data.volume);
    const position = data.position === '' || data.position === undefined ? null : Number(data.position);
    if ((volume !== null && ![1, 2].includes(volume)) ||
        (position !== null && (!Number.isInteger(position) || position < 1 || position > 9999))) {
      fail(400, 'Tập sách hoặc thứ tự không hợp lệ.');
    }
    const label = field(data, 'label', 0, 60) || null;
    const values = [title, topic, content, Number(data.published)];
    if (data.id) {
      const id = field(data, 'id', 1, 64);
      const result = hasMetadata
        ? await db.prepare('UPDATE lessons SET title = ?, topic = ?, content = ?, published = ?, volume = ?, position = ?, label = ? WHERE id = ?')
          .bind(...values, volume, position, label, id).run()
        : await db.prepare('UPDATE lessons SET title = ?, topic = ?, content = ?, published = ? WHERE id = ?')
          .bind(...values, id).run();
      if (!result.meta.changes) fail(404, 'Không tìm thấy bài học.');
      return json({ ok: true });
    }
    await db.prepare('INSERT INTO lessons (title, topic, content, published, volume, position, label, id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(...values, volume, position, label, crypto.randomUUID()).run();
    return json({ ok: true }, 201);
  }
  fail(404, 'Không tìm thấy chức năng.');
}
async function askTutor(db, env, studentId, data) {
  if (!env.OPENAI_API_KEY) fail(503, 'Giáo viên AI chưa được bật.');
  const id = field(data, 'lesson_id', 1, 64);
  const question = field(data, 'question', 1, 1000);
  const lesson = await db.prepare('SELECT title, content FROM lessons WHERE id = ? AND published = 1').bind(id).first();
  if (!lesson) fail(404, 'Không tìm thấy bài học.');
  await limit(db, 'tutor:' + studentId, 12, 3600);
  await limit(db, 'tutor:global', 300, 3600);
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4.1-mini', max_output_tokens: 500, store: false,
      instructions: 'Bạn là giáo viên Toán lớp 7. Trả lời bằng tiếng Việt, bám sát câu hỏi Toán, ưu tiên gợi ý từng bước. Nếu câu hỏi ngoài phạm vi, mời học sinh hỏi về bài Toán.',
      input: 'Bài học: ' + lesson.title + '\n' + lesson.content + '\n\nCâu hỏi: ' + question
    })
  }).catch(() => null);
  if (!response?.ok) fail(response?.status === 429 ? 429 : 502, 'Giáo viên AI đang bận. Em hãy thử lại sau.');
  const result = await response.json();
  const answer = result.output?.flatMap(item => item.type === 'message' ? item.content || [] : [])
    .filter(item => item.type === 'output_text').map(item => item.text).join('\n');
  if (!answer) fail(502, 'Giáo viên AI chưa trả lời được câu hỏi này.');
  return json({ answer });
}
async function api(request, env, path) {
  const method = request.method;
  if (method !== 'GET' && method !== 'POST') fail(405, 'Phương thức không được hỗ trợ.');
  const data = method === 'POST' ? await body(request) : {};
  // Keep a request on the primary so authorization reflects the latest account status.
  const db = env.DB.withSession('first-primary');
  if (path === '/api/login' && method === 'POST') return login(request, env, db, data, 'student');
  if (path === '/api/register' && method === 'POST') {
    const ip = request.headers.get('cf-connecting-ip') || 'local';
    await limit(db, 'register-ip:' + await digest(ip), 60, 600);
    return createStudent(db, data);
  }
  if (path === '/api/admin/login' && method === 'POST') return login(request, env, db, data, 'admin');
  if (path === '/api/logout' && method === 'POST') {
    const hash = await sessionHash(request);
    if (hash) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(request, '', 0) });
  }
  const session = await currentSession(db, request);
  if (!session) fail(401, 'Vui lòng đăng nhập.');
  if (path === '/api/session' && method === 'GET') return json({
    role: session.role, name: session.name, class_name: session.class_name,
    tutor_enabled: session.role === 'student' && Boolean(env.OPENAI_API_KEY)
  });
  if (path.startsWith('/api/admin/')) {
    if (session.role !== 'admin') fail(403, 'Chức năng dành cho quản trị viên.');
    const response = await assessment.manage(db, path, method, data);
    if (response) return response;
    return admin(db, path, method, data);
  }
  if (session.role !== 'student') fail(403, 'Chức năng dành cho học sinh.');
  if (path === '/api/lessons' && method === 'GET') {
    const {results} = await db.prepare(`SELECT l.id, l.title, l.topic, l.content, l.volume, l.position, l.label, p.completed_at
      FROM lessons l LEFT JOIN progress p ON p.lesson_id = l.id AND p.student_id = ?
      WHERE l.published = 1 ORDER BY l.position IS NULL, l.position, l.rowid`).bind(session.student_id).all();
    return json(results);
  }
  if (path === '/api/progress' && method === 'POST') {
    const id = field(data, 'lesson_id', 1, 64);
    const [lesson] = await db.batch([
      db.prepare('SELECT id FROM lessons WHERE id = ? AND published = 1').bind(id),
      db.prepare(`INSERT OR IGNORE INTO progress (student_id, lesson_id)
        SELECT ?, id FROM lessons WHERE id = ? AND published = 1`).bind(session.student_id, id)
    ]);
    if (!lesson.results.length) fail(404, 'Không tìm thấy bài học.');
    return json({ ok: true });
  }
  if (path === '/api/tutor' && method === 'POST') return askTutor(db, env, session.student_id, data);
  const response = await assessment.student(db, path, method, session.student_id, data);
  if (response) return response;
  fail(404, 'Không tìm thấy chức năng.');
}
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, path);
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.message }, error.status);
      console.error('API failure', error.name);
      return json({ error: 'Hệ thống đang bận. Vui lòng thử lại.' }, 500);
    }
  }
};
