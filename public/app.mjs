const el = (id) => document.getElementById(id);
const role = document.body.dataset.role;
let lessons = [];
let selected = null;
let session = null;

async function api(path, data) {
  const response = await fetch('/api/' + path, data === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw Object.assign(new Error(result?.error || 'Không kết nối được với máy chủ.'), { status: response.status });
  }
  return response.json();
}
function status(message = '', error = false) {
  const target = el('status');
  target.textContent = message;
  target.dataset.error = String(error);
  target.hidden = !message;
}
function queued(button, operation) {
  return async (event) => {
    event?.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status();
    try { await operation(); }
    catch (error) {
      if (error.status === 401 && session) show(null);
      status(error.message, true);
    } finally { button.disabled = false; }
  };
}
function onSubmit(id, operation) {
  const form = el(id);
  form.addEventListener('submit', queued(form.querySelector('button[type=submit], button:not([type])'), () =>
    operation(Object.fromEntries(new FormData(form)), form)));
}
function node(tag, text, className) {
  const item = document.createElement(tag);
  item.textContent = text;
  if (className) item.className = className;
  return item;
}
function button(text, handler, className = 'quiet') {
  const item = node('button', text, className);
  item.type = 'button';
  if (handler) item.addEventListener('click', handler);
  return item;
}
function show(value) {
  session = value?.role === role ? value : null;
  el('login').hidden = Boolean(session);
  el('workspace').hidden = !session;
  el('logout').hidden = !session;
  if (!session) {
    el('login-form').reset();
    selected = null;
    lessons = [];
    if (role === 'student') {
      el('register-form').reset();
      el('register-form').hidden = true;
      el('login-form').hidden = false;
      el('lesson-detail').hidden = true;
      el('lessons').replaceChildren();
      el('answer').textContent = '';
    } else {
      el('students').replaceChildren();
      el('manage-lessons').replaceChildren();
      el('student-form').reset();
      editLesson();
    }
  }
}
async function openWorkspace(value) {
  if (value.role !== role) return show(null);
  show(value);
  if (role === 'admin') {
    await Promise.all([loadStudents(), loadManagedLessons()]);
  } else {
    el('greeting').textContent = 'Chào ' + value.name;
    el('class-name').textContent = 'Lớp ' + value.class_name;
    el('tutor').hidden = !value.tutor_enabled;
    await loadLessons();
  }
}
async function loadLessons() {
  const result = await api('lessons');
  if (!session) return;
  lessons = result;
  el('progress').textContent = lessons.filter(lesson => lesson.completed_at).length + '/' + lessons.length + ' bài đã hoàn thành';
  el('lessons').replaceChildren(...lessons.map(lesson => {
    const tile = button('', () => selectLesson(lesson), 'lesson-tile');
    tile.setAttribute('aria-pressed', String(selected?.id === lesson.id));
    tile.append(node('small', lesson.topic), node('strong', lesson.title),
      node('small', lesson.completed_at ? 'Đã hoàn thành' : 'Chưa hoàn thành'));
    return tile;
  }));
  if (!lessons.length) el('lessons').append(node('p', 'Chưa có bài học được công bố.', 'muted'));
  const current = lessons.find(lesson => lesson.id === selected?.id);
  if (current) {
    selected = current;
    renderLesson();
  } else {
    selected = null;
    el('lesson-detail').hidden = true;
  }
}
function selectLesson(lesson) {
  selected = lesson;
  for (const [index, tile] of Array.from(el('lessons').children).entries()) {
    tile.setAttribute('aria-pressed', String(lessons[index].id === selected.id));
  }
  el('tutor').reset();
  el('answer').textContent = '';
  renderLesson();
  el('lesson-title').focus();
}
function renderLesson() {
  el('lesson-detail').hidden = false;
  el('lesson-title').textContent = selected.title;
  el('lesson-content').textContent = selected.content;
  el('complete').hidden = Boolean(selected.completed_at);
}
function record(title, details, control) {
  const row = node('li', '');
  const text = node('div', '');
  text.append(node('strong', title), node('small', details));
  row.append(text, control);
  return row;
}
async function loadStudents() {
  const students = await api('admin/students');
  if (!session) return;
  el('students').replaceChildren(...students.map(student => {
    const toggle = button(student.active ? 'Khóa' : 'Mở khóa');
    toggle.onclick = queued(toggle, async () => {
      await api('admin/students/' + student.id, { active: !student.active });
      await loadStudents();
      status(student.active ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.');
    });
    return record(student.name,
      student.class_name + ' · ' + student.username + ' · ' + student.completed + ' bài đã học' +
      (student.active ? '' : ' · Đã khóa'), toggle);
  }));
  if (!students.length) el('students').append(node('li', 'Chưa có học sinh.'));
}
async function loadManagedLessons() {
  const result = await api('admin/lessons');
  if (!session) return;
  el('manage-lessons').replaceChildren(...result.map(lesson =>
    record(lesson.title, lesson.topic + (lesson.published ? ' · Đã công bố' : ' · Bản nháp'),
      button('Chỉnh sửa', () => editLesson(lesson, true)))));
}
function editLesson(lesson, focus = false) {
  const form = el('lesson-form');
  form.reset();
  form.elements.id.value = lesson?.id || '';
  for (const key of ['title', 'topic', 'content']) form.elements[key].value = lesson?.[key] || '';
  form.elements.published.checked = Boolean(lesson?.published);
  el('new-lesson').hidden = !lesson;
  if (focus) form.elements.title.focus();
}
onSubmit('login-form', async (data, form) => {
  await api(role === 'admin' ? 'admin/login' : 'login', data);
  form.reset();
  await openWorkspace(await api('session'));
});
el('logout').addEventListener('click', queued(el('logout'), async () => {
  await api('logout', {});
  show(null);
  el('login-form').querySelector('input').focus();
}));
if (role === 'admin') {
  onSubmit('student-form', async (data, form) => {
    await api('admin/students', data);
    form.reset();
    await loadStudents();
    status('Đã tạo tài khoản học sinh.');
  });
  onSubmit('lesson-form', async (data, form) => {
    await api('admin/lessons', { ...data, published: form.elements.published.checked });
    editLesson();
    await loadManagedLessons();
    status('Đã lưu bài học.');
  });
  el('new-lesson').addEventListener('click', () => editLesson(null, true));
} else {
  el('show-register').addEventListener('click', () => showRegistration(true));
  el('show-login').addEventListener('click', () => showRegistration(false));
  onSubmit('register-form', async (data, form) => {
    const { username } = await api('register', data);
    form.reset();
    el('login-form').elements.username.value = username;
    showRegistration(false);
    el('login-form').elements.password.focus();
    status('Đã tạo tài khoản. Em có thể đăng nhập bằng mật khẩu vừa đặt.');
  });
  el('complete').addEventListener('click', queued(el('complete'), async () => {
    await api('progress', { lesson_id: selected.id });
    await loadLessons();
    status('Đã ghi nhận bài hoàn thành.');
  }));
  onSubmit('tutor', async ({ question }) => {
    const lessonId = selected.id;
    el('answer').textContent = 'Đang soạn câu trả lời…';
    try {
      const result = await api('tutor', { lesson_id: lessonId, question });
      if (selected?.id === lessonId) el('answer').textContent = result.answer;
    } catch (error) {
      if (selected?.id === lessonId) el('answer').textContent = '';
      throw error;
    }
  });
}
function showRegistration(visible) {
  const registration = el('register-form');
  const login = el('login-form');
  registration.hidden = !visible;
  login.hidden = visible;
  if (!visible) registration.elements.password.value = '';
  (visible ? registration.elements.name : login.elements.username).focus();
  status();
}
try {
  await openWorkspace(await api('session'));
} catch (error) {
  if (error.status !== 401) status(error.message, true);
}
