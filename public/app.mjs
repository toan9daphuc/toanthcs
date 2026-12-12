import { searchText, setupClassroom } from './classroom.mjs';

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
    classroom.reset();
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
    await Promise.all([loadStudents(), loadManagedLessons(), classroom.load()]);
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
  renderCatalog();
  const current = lessons.find(lesson => lesson.id === selected?.id);
  if (current) {
    selected = current;
    renderLesson();
  } else {
    selected = null;
    el('lesson-detail').hidden = true;
  }
}
function renderCatalog() {
  const term = searchText(el('lesson-search').value);
  const volume = el('lesson-volume').value;
  const filtered = lessons.filter(lesson => (!volume || String(lesson.volume) === volume) &&
    searchText([lesson.label, lesson.title, lesson.topic].join(' ')).includes(term));
  const groups = new Map();
  for (const lesson of filtered) {
    const heading = [lesson.volume && 'Tập ' + lesson.volume, lesson.topic].filter(Boolean).join(' · ');
    if (!groups.has(heading)) groups.set(heading, []);
    groups.get(heading).push(lesson);
  }
  el('lesson-count').textContent = filtered.length + ' bài học, ôn tập và thực hành';
  el('lessons').replaceChildren(...Array.from(groups.entries(), ([heading, entries], index) => {
    const section = node('details', '', 'chapter');
    section.open = index === 0 || Boolean(term);
    section.append(node('summary', heading));
    for (const lesson of entries) {
      const row = node('div', '', 'course-row');
      const info = node('div');
      info.append(node('small', [lesson.label, lesson.completed_at && 'Đã hoàn thành'].filter(Boolean).join(' · ')),
        node('strong', lesson.title));
      const open = button('Mở bài');
      open.setAttribute('aria-label', 'Mở ' + lesson.title);
      open.onclick = queued(open, () => selectLesson(lesson));
      row.append(info, open);
      section.append(row);
    }
    return section;
  }));
  if (!filtered.length) el('lessons').append(node('p', 'Không tìm thấy bài học phù hợp.', 'muted'));
}
function selectLesson(lesson) {
  selected = lesson;
  el('tutor').reset();
  el('answer').textContent = '';
  const exercise = classroom.lesson(lesson);
  renderLesson();
  el('lesson-title').focus();
  return exercise;
}
function renderLesson() {
  el('lesson-title').textContent = selected.title;
  el('lesson-content').replaceChildren(...selected.content.split(/\n{2,}/).map(block => {
    const section = node('section');
    const [title, ...lines] = block.split('\n');
    if (['Lý thuyết', 'Ví dụ có lời giải', 'Vận dụng'].includes(title)) {
      section.append(node('h3', title), node('p', lines.join('\n')));
    } else section.append(node('p', block));
    return section;
  }));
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
  for (const key of ['title', 'topic', 'content', 'volume', 'position', 'label']) form.elements[key].value = lesson?.[key] ?? '';
  form.elements.published.checked = Boolean(lesson?.published);
  el('new-lesson').hidden = !lesson;
  if (focus) form.elements.title.focus();
}
const classroom = setupClassroom({ el, api, node, button, onSubmit, queued, status });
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
  el('lesson-search').addEventListener('input', renderCatalog);
  el('lesson-volume').addEventListener('change', renderCatalog);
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
