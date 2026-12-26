import { documentRoutes, workersDocuments } from './documents.mjs';
import { assessmentRoutes } from './assessment.mjs';
import { syncExam } from './exam-bank.mjs';
import { renderPaper } from './papers.mjs';
import { validDrawingSet } from '../public/drawings.mjs';
import { lessonDisplayLines, lessonSections, splitLesson } from '../public/lesson-sections.mjs';
import { mathHtml } from './math.mjs';
import { getGuidance, lessonFeedback, lessonWork, workHtml } from './lesson-work.mjs';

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
const assessment = assessmentRoutes({ json, fail, field, now, limit });
const documents = documentRoutes({ json, fail, field, limit });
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
async function body(request, serverRequest = false, maxSize = serverRequest ? 1200000 : 100000) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') fail(415, 'Dữ liệu gửi lên phải ở dạng JSON.');
  if (!serverRequest && request.headers.get('origin') !== new URL(request.url).origin) fail(403, 'Yêu cầu phải gửi từ trang này.');
  const reader = request.body?.getReader();
  if (!reader) fail(400, 'Thiếu dữ liệu.');
  let size = 0;
  let input = '';
  const decoder = new TextDecoder();
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxSize) {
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
  return db.prepare(`SELECT s.role, s.student_id, s.teacher_id, COALESCE(u.name, t.name) AS name, u.class_name FROM sessions s
    LEFT JOIN students u ON u.id = s.student_id
    LEFT JOIN teachers t ON t.id = s.teacher_id
    WHERE s.token_hash = ? AND s.expires_at > ? AND (s.role = 'admin' OR (s.role = 'student' AND u.active = 1) OR (s.role = 'teacher' AND t.active = 1))`)
    .bind(hash, now()).first();
}
async function limit(db, key, max, period) {
  const window = Math.floor(now() / period);
  const row = await db.prepare(`INSERT INTO request_limits (key, window, hits) VALUES (?, ?, 1)
    ON CONFLICT(key) DO UPDATE SET hits = CASE WHEN window = excluded.window THEN hits + 1 ELSE 1 END,
    window = excluded.window RETURNING hits`).bind(key, window).first();
  if (row.hits > max) fail(429, 'Quá nhiều lượt thử. Vui lòng thử lại sau.');
}
async function verifyAdmin(db, env, password) {
  const { salt, password_hash } = await db.prepare('SELECT salt, password_hash FROM admin_password WHERE id = 1').first();
  if (password_hash === null && !env.ADMIN_PASSWORD) fail(503, 'Chưa cấu hình mật khẩu quản trị.');
  const valid = password_hash === null ? await equal(password, env.ADMIN_PASSWORD)
    : await equal(await passwordHash(password, salt), password_hash);
  return { valid, salt };
}
async function changeAdminPassword(request, env, db, data) {
  const current = field(data, 'current', 1, 128, false);
  const password = field(data, 'password', 1, 128, false);
  if (Array.from(password.trim()).length < 15) fail(400, 'Mật khẩu mới cần ít nhất 15 ký tự, không tính khoảng trắng ở hai đầu.');
  if (password !== data.confirm) fail(400, 'Hai lần nhập mật khẩu mới chưa khớp.');
  if (password === current) fail(400, 'Hãy chọn mật khẩu khác mật khẩu hiện tại.');
  await limit(db, 'admin-change', 8, 300);
  const verified = await verifyAdmin(db, env, current);
  if (!verified.valid) fail(403, 'Mật khẩu hiện tại chưa đúng.');
  const [salt, hash] = await newPassword(data);
  const [updated] = await db.batch([
    db.prepare(`UPDATE admin_password SET salt = ?, password_hash = ?
      WHERE id = 1 AND salt IS ? AND EXISTS (
        SELECT 1 FROM sessions WHERE token_hash = ? AND role = 'admin' AND expires_at > ?
      )`).bind(salt, hash, verified.salt, await sessionHash(request), now()),
    db.prepare(`DELETE FROM sessions WHERE role = 'admin' AND EXISTS (
      SELECT 1 FROM admin_password WHERE id = 1 AND salt = ?
    )`).bind(salt)
  ]);
  if (!updated.meta.changes) fail(401, 'Phiên đã hết hạn. Vui lòng đăng nhập lại.');
  return json({ ok: true }, 200, { 'Set-Cookie': cookie(request, '', 0) });
}
async function login(request, env, db, data, role) {
  const username = role === 'admin' ? 'admin' : field(data, 'username', 3, 32).toLowerCase();
  const password = field(data, 'password', 1, 128, false);
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  await limit(db, 'login-ip:' + role + ':' + await digest(ip), role === 'admin' ? 12 : 150, 300);
  // Bound account-specific counters to existing users so arbitrary names cannot grow this table.
  const table = role === 'teacher' ? 'teachers' : 'students';
  const account = role === 'admin' ? null
    : await db.prepare('SELECT * FROM ' + table + ' WHERE username = ?').bind(username).first();
  if (account || role === 'admin') await limit(db, 'login-account:' + (account?.id || role), 12, 300);
  const admin = role === 'admin' ? await verifyAdmin(db, env, password) : null;
  const valid = admin ? admin.valid
    : await equal(await passwordHash(password, account?.salt || 'missing-account'), account?.password_hash || '');
  if (!valid || (role !== 'admin' && !account?.active)) fail(401, 'Thông tin đăng nhập không hợp lệ.');
  const old = await sessionHash(request);
  const token = random(32);
  const operations = [
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now()),
    db.prepare(`INSERT INTO sessions (token_hash, role, student_id, expires_at, teacher_id)
      SELECT ?, ?, ?, ?, ? ${account ? `WHERE EXISTS (
        SELECT 1 FROM ${table} WHERE id = ? AND active = 1 AND password_hash = ?
      )` : 'WHERE EXISTS (SELECT 1 FROM admin_password WHERE id = 1 AND salt IS ?)'}`)
      .bind(await digest(token), role, role === 'student' ? account.id : null, now() + sessionLife,
        role === 'teacher' ? account.id : null, ...(account ? [account.id, account.password_hash] : [admin.salt]))
  ];
  if (old) operations.unshift(db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(old));
  const results = await db.batch(operations);
  if (!results.at(-1).meta.changes) fail(401, 'Thông tin đăng nhập không hợp lệ.');
  return json({ role }, 200, { 'Set-Cookie': cookie(request, token, sessionLife) });
}
async function accountInsert(db, data, table) {
  const username = field(data, 'username', 3, 32).toLowerCase();
  if (!/^[a-z0-9._-]+$/.test(username)) fail(400, 'Tên đăng nhập chỉ dùng chữ không dấu, số, dấu chấm, gạch nối và gạch dưới.');
  const name = field(data, 'name', 1, 100);
  const [salt, hash] = await newPassword(data);
  const credentials = [crypto.randomUUID(), username, name, salt, hash];
  const className = table === 'students' ? field(data, 'class_name', 1, 30) : null;
  const statement = table === 'students'
    ? db.prepare('INSERT INTO students (id, username, name, salt, password_hash, class_name) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(username) DO NOTHING')
      .bind(...credentials, className)
    : db.prepare('INSERT INTO teachers (id, username, name, salt, password_hash) VALUES (?, ?, ?, ?, ?) ON CONFLICT(username) DO NOTHING')
      .bind(...credentials);
  return { statement, username };
}
async function newPassword(data) {
  const password = field(data, 'password', 1, 128, false);
  if (Array.from(password).length < 6) fail(400, 'Mật khẩu phải có ít nhất 6 ký tự.');
  const salt = random(16);
  return [salt, await passwordHash(password, salt)];
}
async function createAccount(db, data, table = 'students', managed = false) {
  const { statement, username } = await accountInsert(db, data, table);
  const actions = [statement];
  if (managed) actions.push(db.prepare(`INSERT INTO admin_audit (action, target)
    SELECT 'Tạo tài khoản', ? WHERE changes() = 1`).bind(table + '/' + username));
  const [result] = await db.batch(actions);
  if (!result.meta.changes) fail(409, 'Tên đăng nhập đã tồn tại.');
  return json({ ok: true, username }, 201);
}
async function importStudents(db, data) {
  if (!Array.isArray(data.students) || data.students.length < 1 || data.students.length > 30) {
    fail(400, 'Mỗi lượt nhập cần có từ 1 đến 30 học sinh.');
  }
  const prepared = [];
  for (const [index, item] of data.students.entries()) {
    try {
      if (!item || typeof item !== 'object' || Array.isArray(item)) fail(400, 'Thông tin học sinh không hợp lệ.');
      prepared.push(await accountInsert(db, item, 'students'));
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      fail(error.status, 'Học sinh dòng ' + (index + 2) + ' trong CSV. ' + error.message);
    }
  }
  const results = await db.batch(prepared.flatMap(({ statement, username }) => [
    statement, db.prepare(`INSERT INTO admin_audit (action, target)
      SELECT 'Nhập tài khoản từ CSV', ? WHERE changes() = 1`).bind('students/' + username)
  ]));
  const duplicates = prepared.filter((_, index) => !results[index * 2].meta.changes).map(item => item.username);
  return json({ created: prepared.length - duplicates.length, duplicates });
}
async function accounts(db, path, method, data) {
  const match = path.split('/');
  const table = match[3];
  const id = match[4];
  if (!['students', 'teachers'].includes(table) || match.length > 5) return;
  const student = table === 'students';
  if (!id && method === 'GET') {
    const extra = student ? ', class_name, (SELECT COUNT(*) FROM progress WHERE student_id = u.id) AS completed' : '';
    const { results } = await db.prepare(`SELECT id, username, name, active${extra}
      FROM ${table} u ORDER BY ${student ? 'class_name, ' : ''}name`).all();
    return json(results);
  }
  if (method !== 'POST') return;
  if (!id) return createAccount(db, data, table, true);
  if (student && id === 'import') return importStudents(db, data);
  const columns = [];
  const values = [];
  if (Object.hasOwn(data, 'active')) {
    if (typeof data.active !== 'boolean') fail(400, 'Trạng thái tài khoản không hợp lệ.');
    columns.push('active = ?');
    values.push(Number(data.active));
  }
  if (Object.hasOwn(data, 'name')) {
    columns.push('name = ?');
    values.push(field(data, 'name', 1, 100));
  }
  if (student && Object.hasOwn(data, 'class_name')) {
    columns.push('class_name = ?');
    values.push(field(data, 'class_name', 1, 30));
  }
  if (Object.hasOwn(data, 'password')) {
    columns.push('salt = ?', 'password_hash = ?');
    values.push(...await newPassword(data));
  }
  if (!columns.length) fail(400, 'Chưa có thông tin cần cập nhật.');
  const actions = [db.prepare(`UPDATE ${table} SET ${columns.join(', ')} WHERE id = ?`).bind(...values, id)];
  if (data.active === false || Object.hasOwn(data, 'password')) {
    actions.push(db.prepare(`DELETE FROM sessions WHERE ${student ? 'student_id' : 'teacher_id'} = ?`).bind(id));
  }
  const label = data.active === false ? 'Khóa tài khoản' : data.active === true ? 'Mở khóa tài khoản'
    : data.password ? 'Cấp lại mật khẩu' : 'Cập nhật tài khoản';
  actions.push(db.prepare(`INSERT INTO admin_audit (action, target)
    SELECT ?, ? || '/' || username FROM ${table} WHERE id = ?`).bind(label, table, id));
  const [result] = await db.batch(actions);
  if (!result.meta.changes) fail(404, 'Không tìm thấy tài khoản.');
  return json({ ok: true });
}
async function oversight(db, path, method, data) {
  if (path === '/api/admin/audit' && method === 'GET') {
    const { results } = await db.prepare('SELECT action, target, created_at FROM admin_audit ORDER BY id DESC LIMIT 100').all();
    return json(results);
  }
  const match = path.match(/^\/api\/admin\/(lessons|exams)\/hide$/);
  if (!match || method !== 'POST') return;
  const table = match[1];
  const id = field(data, 'id', 1, 64);
  const [result] = await db.batch([
    db.prepare(`UPDATE ${table} SET published = 0${table === 'lessons' ? ', revision = revision + 1' : ''} WHERE id = ? AND published = 1`).bind(id),
    db.prepare(`INSERT INTO admin_audit (action, target)
      SELECT ?, title FROM ${table} WHERE id = ? AND changes() = 1`)
      .bind(table === 'lessons' ? 'Ẩn bài giảng' : 'Ẩn đề kiểm tra', id)
  ]);
  if (!result.meta.changes) fail(404, 'Nội dung đã ẩn hoặc không còn tồn tại.');
  return json({ ok: true });
}
async function content(db, path, method, data, teacher = null, reviewKey = null) {
  if (path === '/api/admin/lessons/delete' && method === 'POST') {
    const id = field(data, 'id', 1, 64);
    const revision = data.revision ?? null;
    if (revision !== null && (!Number.isSafeInteger(revision) || revision < 0)) fail(400, 'Phiên bản bài giảng không hợp lệ.');
    const result = await db.prepare(`UPDATE lessons SET deleted_at = unixepoch(), published = 0, revision = revision + 1
      WHERE id = ? AND deleted_at IS NULL AND (? IS NULL OR revision = ?) AND (? IS NULL OR teacher_id = ? OR
        (teacher_id IS NULL AND id GLOB 'kntt7-bai-*'))`)
      .bind(id, revision, revision, teacher, teacher).run();
    if (!result.meta.changes && revision !== null && await db.prepare(
      'SELECT id FROM lessons WHERE id = ? AND deleted_at IS NULL AND (teacher_id = ? OR teacher_id IS NULL)')
      .bind(id, teacher).first()) fail(409, 'Bài giảng đã thay đổi. Hãy tải lại trang và kiểm tra trước khi xóa.');
    if (!result.meta.changes) fail(404, 'Không tìm thấy bài giảng có thể xóa.');
    return json({ ok: true });
  }
  if (path === '/api/admin/lessons' && method === 'GET') {
    const {results} = await db.prepare('SELECT * FROM lessons WHERE deleted_at IS NULL AND (? IS NULL OR teacher_id IS NULL OR teacher_id = ?) ORDER BY position IS NULL, position, rowid').bind(teacher, teacher).all();
    return json(results.map(lesson => ({ ...lesson, drawings: JSON.parse(lesson.drawings) })));
  }
  const preview = teacher && path === '/api/admin/lessons/preview';
  if ((preview || path === '/api/admin/lessons') && method === 'POST') {
    const title = field(data, 'title', 1, 150);
    const topic = field(data, 'topic', 1, 100);
    const content = field(data, 'content', 1, 18000);
    if (data.drawings !== undefined && !validDrawingSet(data.drawings, Object.keys(lessonSections))) {
      fail(400, 'Hình minh họa không hợp lệ hoặc bài đã vượt quá dung lượng hình.');
    }
    const drawings = data.drawings === undefined ? null : JSON.stringify(data.drawings);
    if (!preview && typeof data.published !== 'boolean') fail(400, 'Trạng thái bài học không hợp lệ.');
    const hasMetadata = ['volume', 'position', 'label'].some(key => Object.hasOwn(data, key));
    const volume = data.volume === '' || data.volume === undefined ? null : Number(data.volume);
    const position = data.position === '' || data.position === undefined ? null : Number(data.position);
    if ((volume !== null && ![1, 2].includes(volume)) ||
        (position !== null && (!Number.isInteger(position) || position < 1 || position > 9999))) {
      fail(400, 'Tập sách hoặc thứ tự không hợp lệ.');
    }
    const label = field(data, 'label', 0, 60) || null;
    if (teacher && (preview || data.published)) {
      const review = await digest(JSON.stringify([reviewKey, teacher, data.id, data.revision, title, topic,
        content, drawings, volume, position, label]));
      if (preview) {
        const work = lessonWork(content);
        return json({ content: work.content, formatted: lessonMarkup(work.content), review,
          tasks: work.tasks.map(({ section, end, hint, solution }) => ({
            section, end, hint: workHtml(hint), solution: workHtml(solution)
          })) });
      }
      if (!drawings || data.approved !== true || data.review !== review) {
        fail(409, 'Hãy xem trước và duyệt đúng phiên bản bài giảng trước khi công bố.');
      }
    }
    const values = [title, topic, content, Number(data.published)];
    if (data.id) {
      const id = field(data, 'id', 1, 64);
      const revision = data.revision ?? null;
      if (revision !== null && (!Number.isSafeInteger(revision) || revision < 0)) fail(400, 'Phiên bản bài giảng không hợp lệ.');
      const result = hasMetadata
        ? await db.prepare('UPDATE lessons SET title = ?, topic = ?, content = ?, published = ?, revision = revision + 1, drawings = COALESCE(?, drawings), volume = ?, position = ?, label = ? WHERE id = ? AND deleted_at IS NULL AND (? IS NULL OR teacher_id IS NULL OR teacher_id = ?) AND (? IS NULL OR revision = ?)')
          .bind(...values, drawings, volume, position, label, id, teacher, teacher, revision, revision).run()
        : await db.prepare('UPDATE lessons SET title = ?, topic = ?, content = ?, published = ?, revision = revision + 1, drawings = COALESCE(?, drawings) WHERE id = ? AND deleted_at IS NULL AND (? IS NULL OR teacher_id IS NULL OR teacher_id = ?) AND (? IS NULL OR revision = ?)')
          .bind(...values, drawings, id, teacher, teacher, revision, revision).run();
      if (!result.meta.changes) {
        const lesson = await db.prepare('SELECT revision FROM lessons WHERE id = ? AND deleted_at IS NULL AND (? IS NULL OR teacher_id IS NULL OR teacher_id = ?)')
          .bind(id, teacher, teacher).first();
        if (!lesson) fail(404, 'Không tìm thấy bài học.');
        fail(409, 'Bài giảng đã được người khác cập nhật. Hãy mở lại bài để xem bản mới.');
      }
      return json({ ok: true });
    }
    await db.prepare('INSERT INTO lessons (title, topic, content, published, volume, position, label, id, teacher_id, drawings) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(...values, volume, position, label, crypto.randomUUID(), teacher, drawings ?? '{}').run();
    return json({ ok: true }, 201);
  }
  fail(404, 'Không tìm thấy chức năng.');
}
function lessonMarkup(content) {
  // Format the same text the client displays after separating example titles and narration.
  const lines = new Set();
  for (const [title, ...body] of splitLesson(content)) {
    if (!Object.hasOwn(lessonSections, title) && !title.startsWith('## ')) {
      for (const line of [title, ...body]) lines.add(line);
      continue;
    }
    for (const line of lessonDisplayLines(title, body)) {
      if (typeof line === 'string') lines.add(line.replace(/^(?:[-•]|\d+\.) /, ''));
    }
  }
  return Object.fromEntries([...lines].flatMap(line => {
    const html = mathHtml(line);
    return html.includes('<math') ? [[line, html]] : [];
  }));
}
function tutorEnabled(env) {
  return Boolean(env.OPENAI_API_KEY || (env.WORKERS_TUTOR === '1' && env.AI));
}
async function askTutor(db, env, studentId, data) {
  if (!tutorEnabled(env)) fail(503, 'Giáo viên AI chưa được bật.');
  const id = field(data, 'lesson_id', 1, 64);
  const question = field(data, 'question', 1, 1000);
  const lesson = await db.prepare('SELECT title, content FROM lessons WHERE id = ? AND published = 1').bind(id).first();
  if (!lesson) fail(404, 'Không tìm thấy bài học.');
  await limit(db, 'tutor:' + studentId, 12, 3600);
  await limit(db, 'tutor:global', 300, 3600);
  const instructions = 'Bạn là giáo viên Toán lớp 7. Trả lời bằng tiếng Việt, bám sát câu hỏi Toán, ưu tiên gợi ý từng bước. Nếu câu hỏi ngoài phạm vi, mời học sinh hỏi về bài Toán.';
  const input = 'Bài học: ' + lesson.title + '\n' + lessonWork(lesson.content).content + '\n\nCâu hỏi: ' + question;
  if (!env.OPENAI_API_KEY) {
    const result = await env.AI.run('@cf/openai/gpt-oss-20b', {
      messages: [{ role: 'system', content: instructions + ' Chỉ dùng văn bản thuần và ký hiệu Unicode, không dùng Markdown hay LaTeX.' },
        { role: 'user', content: input }],
      max_tokens: 1600, temperature: 0.2
    }).catch(() => null);
    const answer = result?.choices?.[0]?.message?.content ?? result?.response;
    if (typeof answer !== 'string' || !answer.trim()) fail(503, 'Giáo viên AI đang bận. Em hãy thử lại sau.');
    return json({ answer });
  }
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.OPENAI_API_KEY, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model: env.OPENAI_MODEL || 'gpt-4.1-mini', max_output_tokens: 500, store: false,
      instructions, input
    })
  }).catch(() => null);
  if (!response?.ok) fail(response?.status === 429 ? 429 : 502, 'Giáo viên AI đang bận. Em hãy thử lại sau.');
  const result = await response.json();
  const answer = result.output?.flatMap(item => item.type === 'message' ? item.content || [] : [])
    .filter(item => item.type === 'output_text').map(item => item.text).join('\n');
  if (!answer) fail(502, 'Giáo viên AI chưa trả lời được câu hỏi này.');
  return json({ answer });
}
async function api(request, env, path, ctx, study) {
  const method = request.method;
  if (method !== 'GET' && method !== 'POST') fail(405, 'Phương thức không được hỗ trợ.');
  if (path === '/api/exam-bank/sync' && method === 'POST') {
    const key = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    if (!key || !env.EXAM_BANK_KEY || !await equal(key, env.EXAM_BANK_KEY)) fail(403, 'Yêu cầu đồng bộ không hợp lệ.');
    await syncExam(env.DB, await body(request, true), field, fail);
    return json({ ok: true });
  }
  const binaryUpload = path === '/api/teacher/documents/generate' || path === '/api/teacher/lessons/generate';
  const expandedBody = /^\/api\/(?:exams\/(?:submit|draft)|lessons\/[\w-]+\/pause|teacher\/(?:lessons(?:\/preview)?|results\/attempts\/[^/]+))$/.test(path);
  const photoRoute = study && (path === '/api/study/photos' || path === '/api/teacher/study/photos');
  const assignmentRoute = study && (path === '/api/study/assignments' || path === '/api/teacher/study/assignments');
  const importRoute = study?.imports && (path === '/api/study/imports' || path === '/api/teacher/study/imports');
  const data = method === 'POST' && !binaryUpload ? await body(request, false,
    importRoute || (photoRoute && path === '/api/study/photos') ? 900000 : expandedBody ? 500000 : undefined) : {};
  // Keep a request on the primary so authorization reflects the latest account status.
  const db = env.DB.withSession('first-primary');
  if (path === '/api/login' && method === 'POST') return login(request, env, db, data, 'student');
  if (path === '/api/register' && method === 'POST') {
    const ip = request.headers.get('cf-connecting-ip') || 'local';
    await limit(db, 'register-ip:' + await digest(ip), 60, 600);
    return createAccount(db, data);
  }
  if (path === '/api/teacher/login' && method === 'POST') return login(request, env, db, data, 'teacher');
  if (path === '/api/admin/login' && method === 'POST') return login(request, env, db, data, 'admin');
  if (path === '/api/logout' && method === 'POST') {
    const hash = await sessionHash(request);
    if (hash) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(hash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(request, '', 0) });
  }
  const session = await currentSession(db, request);
  if (!session) fail(401, 'Vui lòng đăng nhập.');
  if (photoRoute || assignmentRoute || importRoute) {
    const teacher = path.startsWith('/api/teacher/');
    if (session.role !== (teacher ? 'teacher' : 'student')) fail(403, 'Không có quyền xem bài.');
    const route = importRoute ? study.imports : photoRoute ? study.photos : study.assignments;
    return route({ db, session, teacher, method, data, params: new URL(request.url).searchParams,
      ai: env.AI, ctx, fail, field, limit, json });
  }
  if (path === '/api/session' && method === 'GET') return json({
    role: session.role, name: session.name, class_name: session.class_name,
    ...(session.teacher_id ? { teacher_id: session.teacher_id } : {}),
    tutor_enabled: session.role === 'student' && tutorEnabled(env),
    workers_documents: session.role === 'teacher' && workersDocuments(env)
  });
  const paper = path.match(/^\/api\/papers\/([a-z0-9-]{1,64})\/(exam|key|matrix)$/);
  if (paper && method === 'GET') {
    const [, id, section] = paper;
    if (session.role === 'student') fail(403, 'Tài liệu dành cho giáo viên.');
    return await renderPaper(db, id, section, session) ?? fail(404, 'Không tìm thấy đề.');
  }
  if (path.startsWith('/api/admin/')) {
    if (session.role !== 'admin') fail(403, 'Chức năng dành cho quản trị viên.');
    if (path === '/api/admin/password' && method === 'POST') return changeAdminPassword(request, env, db, data);
    return await accounts(db, path, method, data) ?? await oversight(db, path, method, data) ??
      await assessment.manage(db, path, method, data) ?? content(db, path, method, data);
  }
  if (path.startsWith('/api/teacher/')) {
    if (session.role !== 'teacher') fail(403, 'Chức năng dành cho giáo viên.');
    if (binaryUpload || path === '/api/teacher/documents' || path.startsWith('/api/teacher/documents/')) {
      return documents(request, env, db, path, method, data, session.teacher_id);
    }
    const route = path.replace('/api/teacher/', '/api/admin/');
    return await assessment.manage(db, route, method, data, session.teacher_id) ??
      content(db, route, method, data, session.teacher_id, await sessionHash(request));
  }
  if (session.role !== 'student') fail(403, 'Chức năng dành cho học sinh.');
  if (env.STUDY_2027 === '1' && path === '/api/study') {
    if (method === 'POST') {
      const { unit, score, note, done, review } = data;
      if (!Number.isInteger(unit) || unit < 1 || unit > 44 ||
          (score !== null && (!Number.isFinite(score) || score < 0 || score > 10)) ||
          typeof note !== 'string' || note.length > 400 || typeof done !== 'boolean' || typeof review !== 'boolean') {
        fail(400, 'Kiểm tra lại số buổi, điểm và ghi chú.');
      }
      if (study && !await study.allowed(db, session.student_id, unit)) fail(403, 'Buổi học chưa được giao.');
      await db.prepare(`INSERT INTO study_2027 (student_id, unit, score, note, completed, review)
        VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(student_id, unit) DO UPDATE SET
        score = excluded.score, note = excluded.note, completed = excluded.completed, review = excluded.review`)
        .bind(session.student_id, unit, score, note.trim(), Number(done), Number(review)).run();
    }
    const { results } = await db.prepare('SELECT unit, score, note, completed, review FROM study_2027 WHERE student_id = ? ORDER BY unit')
      .bind(session.student_id).all();
    return json(results);
  }
  if (path === '/api/lessons' && method === 'GET') {
    const catalog = new URL(request.url).searchParams.get('catalog') === '1';
    const {results} = await db.prepare(`SELECT l.id, l.title, l.topic, ${catalog ? '' : 'l.content,'}
      l.volume, l.position, l.label, l.revision, l.teacher_id IS NOT NULL AS teacher_lesson, p.completed_at, r.updated_at AS paused_at
      FROM lessons l LEFT JOIN progress p ON p.lesson_id = l.id AND p.student_id = ?
      LEFT JOIN lesson_resume r ON r.lesson_id = l.id AND r.student_id = ? AND r.revision = l.revision
      WHERE l.published = 1 AND l.deleted_at IS NULL
      ORDER BY teacher_lesson DESC, l.position IS NULL, l.position, l.rowid`).bind(session.student_id, session.student_id).all();
    if (!catalog) for (const lesson of results) lesson.content = lessonWork(lesson.content).content;
    return json(results);
  }
  const lessonDetail = path.match(/^\/api\/lessons\/([a-zA-Z0-9_-]{1,64})(?:\/(submit|hint|solution|pause))?$/);
  if (lessonDetail && method === (lessonDetail[2] ? 'POST' : 'GET')) {
    const [, id, action] = lessonDetail;
    const lesson = await db.prepare('SELECT content, drawings, revision FROM lessons WHERE id = ? AND published = 1 AND deleted_at IS NULL')
      .bind(id).first();
    if (!lesson) fail(404, 'Không tìm thấy bài học.');
    const { content, tasks } = lessonWork(lesson.content);
    const params = [session.student_id, id, lesson.revision];
    if (!action) {
      const resume = await db.prepare(`SELECT position, drafts FROM lesson_resume
        WHERE student_id = ? AND lesson_id = ? AND revision = ?`).bind(...params).first();
      const drafts = resume ? JSON.parse(resume.drafts) : {};
      const { results } = tasks.length ? await db.prepare(`SELECT exercise, answer, feedback FROM lesson_submissions
        WHERE student_id = ? AND lesson_id = ? AND revision = ?`).bind(...params).all() : { results: [] };
      const submitted = new Map(results.map(row => [row.exercise, row]));
      return json({ content, revision: lesson.revision, drawings: JSON.parse(lesson.drawings), formatted: lessonMarkup(content),
        positionIndex: resume?.position,
        tasks: tasks.map(({ id, section, end }) => {
          const row = submitted.get(id);
          return { id, section, end, answer: row?.answer, draft: drafts[id],
            feedback: row?.feedback ? workHtml(row.feedback) : undefined };
        }) });
    }
    if (lesson.revision !== data.revision) fail(409, 'Bài giảng đã thay đổi. Em hãy mở lại bài.');
    if (action === 'pause') {
      const { position, drafts } = data;
      const ids = new Set(tasks.map(task => task.id));
      if (!Number.isSafeInteger(position) || position < 0 || position > 50000 ||
          !drafts || typeof drafts !== 'object' || Array.isArray(drafts) ||
          Object.entries(drafts).some(([key, value]) => !ids.has(key) || typeof value !== 'string' || value.length > 5000)) {
        fail(400, 'Vị trí học hoặc nội dung đang làm không hợp lệ.');
      }
      await db.prepare(`INSERT INTO lesson_resume (student_id, lesson_id, revision, position, drafts) VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(student_id, lesson_id) DO UPDATE SET revision = excluded.revision, position = excluded.position,
        drafts = excluded.drafts, updated_at = unixepoch()`).bind(...params, position, JSON.stringify(drafts)).run();
      return json({ ok: true });
    }
    const task = tasks.find(item => item.id === data.exercise);
    if (!task) fail(404, 'Không tìm thấy bài tập.');
    if (action === 'submit') {
      const answer = field(data, 'answer', 1, 5000);
      await db.prepare(`INSERT INTO lesson_submissions (student_id, lesson_id, revision, exercise, answer)
        VALUES (?, ?, ?, ?, ?) ON CONFLICT(student_id, lesson_id, revision, exercise)
        DO UPDATE SET answer = excluded.answer, feedback = NULL, submitted_at = unixepoch()`).bind(...params, task.id, answer).run();
      await db.prepare(`UPDATE lesson_resume SET drafts = json_remove(drafts, ?)
        WHERE student_id = ? AND lesson_id = ? AND revision = ?`).bind('$."' + task.id + '"', ...params).run();
      const feedback = await lessonFeedback(task, answer, env.AI, async () => {
        await limit(db, 'lesson-feedback:' + session.student_id, 50, 3600);
        await limit(db, 'lesson-feedback:global', 1500, 3600);
      });
      await db.prepare(`UPDATE lesson_submissions SET feedback = ? WHERE student_id = ? AND lesson_id = ?
        AND revision = ? AND exercise = ? AND answer = ?`).bind(feedback, ...params, task.id, answer).run();
      return json({ ok: true, feedback: workHtml(feedback) });
    }
    if (action === 'solution' && !await db.prepare(`SELECT 1 FROM lesson_submissions
      WHERE student_id = ? AND lesson_id = ? AND revision = ? AND exercise = ?`).bind(...params, task.id).first()) {
      fail(403, 'Em cần nộp bài này trước khi xem đáp án.');
    }
    return json(await getGuidance(task, action, env.AI, async () => {
      await limit(db, 'lesson-help:' + session.student_id, 30, 3600);
      await limit(db, 'lesson-help:global', 500, 3600);
    }, fail));
  }
  if (path === '/api/progress' && method === 'POST') {
    const id = field(data, 'lesson_id', 1, 64);
    const [lesson] = await db.batch([
      db.prepare('SELECT id FROM lessons WHERE id = ? AND published = 1').bind(id),
      db.prepare(`INSERT OR IGNORE INTO progress (student_id, lesson_id)
        SELECT ?, id FROM lessons WHERE id = ? AND published = 1`).bind(session.student_id, id),
      db.prepare('DELETE FROM lesson_resume WHERE student_id = ? AND lesson_id = ?').bind(session.student_id, id)
    ]);
    if (!lesson.results.length) fail(404, 'Không tìm thấy bài học.');
    return json({ ok: true });
  }
  if (path === '/api/tutor' && method === 'POST') return askTutor(db, env, session.student_id, data);
  const response = await assessment.student(db, path, method, session.student_id, data, env.AI, ctx);
  if (response) return response;
  fail(404, 'Không tìm thấy chức năng.');
}
export const createWorker = study => ({
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, path, ctx, study);
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.message }, error.status);
      console.error('API failure', error.name);
      return json({ error: 'Hệ thống đang bận. Vui lòng thử lại.' }, 500);
    }
  }
});
export default createWorker();
