import { setupDocuments } from './documents.mjs';
import { setupLessonFiles } from './lesson-files.mjs';
import { setupAdmin } from './admin.mjs';
import { searchText, setupClassroom, speakLesson } from './classroom.mjs';
import { setupBoard } from './board.mjs';
import { showDrawing } from './drawings.mjs';
import { lessonDisplayLines, lessonSections, narration, splitLesson } from './lesson-sections.mjs';
import { setupLessonEditor } from './lesson-editor.mjs';

const el = (id) => document.getElementById(id);
const role = document.body.dataset.role;
let lessons = [];
let selected = null;
let session = null;
let refreshStudy = null;
async function api(path, data, timeout) {
  const options = data === undefined ? {} : data instanceof FormData ? { method: 'POST', body: data } : {
    method: 'POST', headers: { 'Content-Type': data instanceof Blob ? data.type : 'application/json' },
    body: data instanceof Blob ? data : JSON.stringify(data)
  };
  if (timeout) options.signal = AbortSignal.timeout(timeout);
  const response = await fetch('/api/' + path, options);
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw Object.assign(new Error(result?.error || 'Không kết nối được với máy chủ.'), { status: response.status });
  }
  return response.json();
}
const notification = node('div', '', 'notification');
const notificationTitle = node('strong');
const notificationMessage = node('p');
const closeNotification = button('×', () => status());
closeNotification.setAttribute('aria-label', 'Đóng thông báo');
notification.hidden = true;
notification.setAttribute('popover', 'manual');
notification.append(notificationTitle, notificationMessage, closeNotification);
const statusAnnouncement = node('p', '', 'notification-announcement');
statusAnnouncement.setAttribute('role', 'status');
const errorAnnouncement = node('p', '', 'notification-announcement');
errorAnnouncement.setAttribute('role', 'alert');
document.body.append(notification, statusAnnouncement, errorAnnouncement);
document.addEventListener('close', event => {
  if (notification.parentElement === event.target) status();
}, true);

function status(message = '', kind = 'success') {
  notification.hidePopover?.();
  notification.hidden = !message;
  statusAnnouncement.textContent = '';
  errorAnnouncement.textContent = '';
  if (!message) return;

  const dialog = [...document.querySelectorAll('dialog[open]')].at(-1);
  const container = dialog || document.body;
  if (notification.parentElement !== container) container.append(notification);
  notification.dataset.kind = kind;
  notificationTitle.textContent = { success: 'Thành công', error: 'Có lỗi xảy ra', progress: 'Đang xử lý' }[kind];
  notificationMessage.textContent = message;
  notification.showPopover?.();
  const announcement = kind === 'error' ? errorAnnouncement : statusAnnouncement;
  if (announcement.parentElement !== container) container.append(announcement);
  announcement.textContent = message;
}
function queued(button, operation, after) {
  return async (event) => {
    event?.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status();
    try { await operation(); }
    catch (error) {
      if (error.status === 401 && session) show(null);
      status(error.message, 'error');
    } finally {
      button.disabled = false;
      after?.();
    }
  };
}
function onSubmit(id, operation, after) {
  const form = el(id);
  form.addEventListener('submit', queued(form.querySelector('button[type=submit], button:not([type])'), () =>
    operation(Object.fromEntries(new FormData(form)), form), after));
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
function deleteButton(kind, id, label, afterDelete) {
  const control = button('Xóa', null, 'quiet delete-action');
  control.setAttribute('aria-label', 'Xóa ' + label);
  control.onclick = queued(control, async () => {
    if (!window.confirm('Bạn có muốn xóa ' + label + ' này?')) return;
    const current = session;
    await api('teacher/' + kind + '/delete', { id });
    if (session !== current) return;
    await afterDelete();
    if (session === current) status('Đã xóa ' + label + '.');
  });
  return control;
}
function show(value) {
  session = value?.role === role ? value : null;
  el('login').hidden = Boolean(session);
  el('workspace').hidden = !session;
  el('logout').hidden = !session;
  if (!session) {
    refreshStudy = null;
    classroom?.reset();
    admin?.reset();
      if (role === 'admin') el('admin-password').reset();
    documents?.reset();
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
    } else if (role === 'teacher') {
      el('photos-panel')?.replaceChildren();
      el('review-panel')?.replaceChildren();
      if (el('photos-panel')) showPanel('lessons-panel');
      el('manage-lessons').replaceChildren();
      el('manage-lesson-search').value = '';
      el('teacher-name').textContent = '';
      el('lesson-upload').reset();
      editLesson();
    }
  }
}
async function openWorkspace(value) {
  if (value.role !== role) return show(null);
  show(value);
  if (role === 'admin') {
    await admin.load();
  } else if (role === 'teacher') {
    el('teacher-name').textContent = 'Xin chào, ' + value.name;
      el('document-provider').textContent = value.workers_documents
        ? 'Cloudflare Workers AI đọc ảnh từng trang và soạn lời giải. PDF tối đa 10 trang.'
        : 'Tệp được gửi tới Gemini để soạn và giải.';
    await Promise.all([loadManagedLessons(), classroom.load(), documents.load()]);
    restoreLessonDraft();
  } else {
    el('greeting').textContent = 'Chào ' + value.name;
    el('class-name').textContent = 'Lớp ' + value.class_name;
    el('tutor').hidden = !value.tutor_enabled;
    await loadLessons();
  }
}
let catalogRequest = 0;
async function loadLessons(background = false) {
  const current = session;
  const request = ++catalogRequest;
  const result = await api('lessons?catalog=1');
  if (session !== current || request !== catalogRequest || (background && el('catalog').hidden)) return;
  if (background && JSON.stringify(lessons) === JSON.stringify(result)) return;
  lessons = result;
  el('progress').textContent = lessons.filter(lesson => lesson.completed_at).length + '/' + lessons.length + ' bài đã hoàn thành';
  renderCatalog();
  if (!el('lesson-detail').hidden && selected) {
    const entry = lessons.find(lesson => lesson.id === selected.id);
    if (entry) el('complete').hidden = Boolean(entry.completed_at && !entry.paused_at);
  }
}
function renderCatalog() {
  const term = searchText(el('lesson-search').value);
  const volume = el('lesson-volume').value;
  const filtered = lessons.filter(lesson => (!volume || String(lesson.volume) === volume) &&
    searchText([lesson.label, lesson.title, lesson.topic].join(' ')).includes(term));
  const groups = new Map();
  for (const lesson of filtered) {
    const heading = lesson.teacher_lesson ? 'Bài giảng của giáo viên' :
      [lesson.volume && 'Tập ' + lesson.volume, lesson.topic].filter(Boolean).join(' · ');
    if (!groups.has(heading)) groups.set(heading, []);
    groups.get(heading).push(lesson);
  }
  el('lesson-count').textContent = filtered.length + ' bài học, ôn tập và thực hành';
  el('lessons').replaceChildren(...Array.from(groups.entries(), ([heading, entries], index) => {
    const section = node('details', '', 'chapter');
    section.open = index === 0 || Boolean(term) || entries.some(lesson => lesson.paused_at);
    section.append(node('summary', heading));
    for (const lesson of entries) {
      const row = node('div', '', 'course-row');
      const info = node('div');
      info.append(node('small', [lesson.teacher_lesson && lesson.volume && 'Tập ' + lesson.volume,
        lesson.teacher_lesson && lesson.topic, lesson.label, lesson.paused_at ? 'Đang học' : lesson.completed_at && 'Đã hoàn thành'].filter(Boolean).join(' · ')),
        node('strong', lesson.title));
      const open = button(lesson.paused_at ? 'Học tiếp' : 'Mở bài', null, lesson.paused_at ? 'primary' : 'quiet');
      open.setAttribute('aria-label', open.textContent + ' ' + lesson.title);
      open.onclick = queued(open, () => selectLesson(lesson));
      row.append(info, open);
      section.append(row);
    }
    return section;
  }));
  if (!filtered.length) el('lessons').append(node('p', 'Không tìm thấy bài học phù hợp.', 'muted'));
}
async function selectLesson(lesson, from = 'catalog') {
  const current = session;
  const detail = await api('lessons/' + encodeURIComponent(lesson.id));
  if (session !== current || el(from).hidden) return;
  selected = { ...lesson, ...detail, pending: new Set() };
  el('tutor').reset();
  el('answer').textContent = '';
  const exercise = classroom.lesson(lesson);
  renderLesson();
  const resume = lessonAnchors()[detail.positionIndex];
  if (resume) {
    resume.scrollIntoView({ block: 'start' });
    resume.querySelector('textarea:not([readonly])')?.focus({ preventScroll: true });
  } else el('lesson-title').focus();
  await exercise;
}
function lessonAnchors() {
  return [...el('lesson-content').querySelectorAll('.lesson-block > *')];
}
function updateLessonProgress() {
  const tasks = selected?.tasks || [];
  el('lesson-progress').textContent = tasks.length ? 'Đã nộp ' + tasks.filter(task => task.answer).length + '/' + tasks.length + ' câu' : '';
}
async function pauseLesson(explicit = false) {
  const lesson = selected;
  if (!lesson || el('lesson-detail').hidden) return;
  if (lesson.pending.size) throw new Error('Em đợi hệ thống nhận xét xong trước khi rời bài nhé.');
  const drafts = {};
  for (const input of el('lesson-content').querySelectorAll('textarea[data-task]:not([readonly])')) {
    if (input.value.trim()) drafts[input.dataset.task] = input.value;
  }
  if (!explicit && !Object.keys(drafts).length && !lesson.paused_at && !lesson.dirty) return;
  const anchors = lessonAnchors();
  const top = el('pause-lesson').closest('.lesson-controls').getBoundingClientRect().bottom;
  const editing = anchors.findIndex(item => item.dataset.editing && item.getBoundingClientRect().bottom > top &&
    item.getBoundingClientRect().top < innerHeight);
  const position = editing >= 0 ? editing : anchors.findIndex(item => item.getBoundingClientRect().bottom > top + 5);
  await api('lessons/' + encodeURIComponent(lesson.id) + '/pause', {
    revision: lesson.revision, drafts, position: position < 0 ? Math.max(0, anchors.length - 1) : position
  });
  lesson.paused_at = Date.now();
}
function renderLesson() {
  el('lesson-title').textContent = selected.title;
  renderLessonContent(el('lesson-content'), selected.content, selected.drawings, selected.formatted, selected.tasks, selected);
  updateLessonProgress();
  el('complete').hidden = Boolean(selected.completed_at && !selected.paused_at);
}
function exercisePanel(task, lesson) {
  const panel = node('div', '', 'exercise-panel');
  const label = node('label', 'Bài làm của em');
  const input = node('textarea');
  input.rows = 4;
  input.maxLength = 5000;
  input.placeholder = 'Trình bày các bước giải và kết quả…';
  input.value = task.draft ?? task.answer ?? '';
  if (lesson) {
    input.dataset.task = task.id;
    input.onfocus = () => {
      for (const other of el('lesson-content').querySelectorAll('[data-editing]')) delete other.dataset.editing;
      panel.dataset.editing = 'true';
    };
    input.oninput = () => { lesson.dirty = true; };
  }
  label.append(input);
  const actions = node('div', '', 'actions');
  const hint = button('Gợi ý cách giải');
  const submit = button('Nộp bài', null, 'primary');
  const solution = button('Xem đáp án');
  const retry = button('Làm lại');
  const notice = node('p', '', 'muted');
  notice.setAttribute('role', 'status');
  const request = (action, extra) => api('lessons/' + encodeURIComponent(lesson.id) + '/' + action,
    { exercise: task.id, revision: lesson.revision, ...extra });
  function help(control, action, title) {
    const box = node('div', '', 'exercise-help');
    box.hidden = true;
    const original = control.textContent;
    control.onclick = queued(control, async () => {
      if (!box.childElementCount) {
        const result = lesson ? await request(action) : { html: task[action] };
        if (control.hidden || !panel.isConnected) return;
        const body = node('div');
        if (result.html) body.innerHTML = result.html;
        else body.textContent = 'Chưa có nội dung soạn sẵn. Học sinh có thể yêu cầu AI hỗ trợ.';
        box.append(node('strong', title + (result.generated ? ' tham khảo từ AI' : '')), body);
      }
      box.hidden = !box.hidden;
      control.setAttribute('aria-expanded', String(!box.hidden));
      control.textContent = box.hidden ? original : 'Ẩn ' + title.toLowerCase();
    });
    panel.append(box);
    return box;
  }
  actions.append(hint, submit, solution, retry);
  const feedback = node('div', '', 'exercise-feedback');
  feedback.setAttribute('aria-live', 'polite');
  panel.append(label, actions, notice, feedback);
  help(hint, 'hint', 'Gợi ý');
  const key = help(solution, 'solution', 'Đáp án');
  function submitted(done) {
    input.readOnly = done;
    submit.hidden = done;
    solution.hidden = retry.hidden = !done;
    key.hidden = true;
    solution.textContent = 'Xem đáp án';
    solution.setAttribute('aria-expanded', 'false');
    notice.textContent = done ? lesson ? 'Đã nộp bài. Em có thể xem đáp án để đối chiếu.' : 'Đã nộp thử. Bản xem trước không lưu bài làm.' : '';
    feedback.hidden = !done || !task.feedback;
    if (!feedback.hidden) {
      const message = node('div');
      message.innerHTML = task.feedback;
      feedback.replaceChildren(node('strong', 'Nhận xét tham khảo'), message);
    }
  }
  submitted(Boolean(task.answer) && task.draft === undefined);
  submit.onclick = queued(submit, async () => {
    const answer = input.value.trim();
    if (!answer) {
      notice.textContent = 'Em hãy nhập bài làm trước khi nộp.';
      input.focus();
      return;
    }
    input.readOnly = true;
    notice.textContent = 'Đang lưu bài và chuẩn bị nhận xét…';
    try {
      if (lesson) {
        lesson.pending.add(task.id);
        const result = await request('submit', { answer });
        task.answer = answer;
        task.feedback = result.feedback;
        delete task.draft;
        if (selected === lesson) updateLessonProgress();
      }
      submitted(true);
    } catch (error) {
      input.readOnly = false;
      notice.textContent = 'Chưa xác nhận được bài nộp. Em hãy thử lại.';
      throw error;
    } finally { lesson?.pending.delete(task.id); }
  });
  retry.onclick = () => {
    submitted(false);
    notice.textContent = 'Em có thể sửa bài và nộp lại để thay thế bài làm trước.';
    input.focus();
  };
  return panel;
}
function renderLessonContent(target, content, drawings = {}, formatted = {}, tasks = [], lesson = null) {
  const renderedFigures = new Set();
  const markup = (tag, text) => {
    const item = node(tag, text);
    if (Object.hasOwn(formatted, text)) item.innerHTML = formatted[text];
    return item;
  };
  target.replaceChildren(...splitLesson(content).map(([title, ...lines], sectionIndex) => {
    const section = node('section', '', 'lesson-block');
    const voiceOnly = title === 'Lời giảng' || title === narration;
    const custom = title.startsWith('## ');
    if (!voiceOnly && !custom && !Object.hasOwn(lessonSections, title)) {
      for (const line of [title, ...lines]) if (line) section.append(markup('p', line));
      return section;
    }
    if (!voiceOnly) section.append(node('h3', custom ? title.slice(3) : title));
    const exercises = new Map(tasks.filter(task => task.section === sectionIndex).map(task => [task.end, task]));
    let list;
    const display = lessonDisplayLines(title, lines);
    for (let index = 0; index <= display.length; index++) {
      if (exercises.has(index)) {
        section.append(exercisePanel(exercises.get(index), lesson));
        list = null;
      }
      if (index === display.length) break;
      const line = display[index];
      if (typeof line !== 'string') {
        const controls = node('div', '', 'actions lesson-listen');
        controls.append(button('Nghe ' + line.label, () => speakLesson(line.script, status)),
          button('Dừng đọc', () => window.speechSynthesis?.cancel()));
        section.append(controls);
        list = null;
        continue;
      }
      const illustration = line.match(/^\[Hình: (\d{1,2}(?:-van-dung)?)\] (.+)$/);
      const bullet = line.match(/^(-|\d+\.) (.+)$/);
      if (bullet) {
        const tag = bullet[1] === '-' ? 'ul' : 'ol';
        if (list?.localName !== tag) {
          list = node(tag);
          section.append(list);
        }
        list.append(markup('li', bullet[2]));
        continue;
      }
      list = null;
      if (illustration) {
        const figure = node('figure', '', 'lesson-illustration');
        const img = node('img');
        img.src = '/lesson-figures/' + illustration[1] + '.svg';
        img.alt = '';
        img.loading = 'lazy';
        figure.append(img, node('figcaption', illustration[2]));
        section.append(figure);
      } else if (line.startsWith('• ')) {
        section.append(markup('h4', line.slice(2)));
      } else if (line) section.append(markup('p', line));
    }
    if (Object.hasOwn(drawings, title) && !renderedFigures.has(title)) {
      const figure = node('figure');
      showDrawing(figure, drawings[title]);
      section.append(figure);
      renderedFigures.add(title);
    }
    return section;
  }));
}
function record(title, details, control) {
  const row = node('li', '');
  const text = node('div', '');
  text.append(node('strong', title), node('small', details));
  row.append(text, control);
  return row;
}
async function loadManagedLessons() {
  const current = session;
  const result = await api('teacher/lessons');
  if (current !== session) return;
  lessons = result.sort((a, b) => Number(Boolean(b.teacher_id)) - Number(Boolean(a.teacher_id)));
  renderManagedLessons();
}
function lessonDeleteButton(lesson) {
  const control = button('Xóa bài giảng', null, 'quiet delete-action');
  const state = lesson.published ? 'đã công bố' : 'bản nháp';
  control.setAttribute('aria-label', 'Xóa bài giảng ' + lesson.title + ' (' + state + ')');
  control.onclick = queued(control, async () => {
    const warning = !lesson.teacher_id ? 'Đây là bài mẫu dùng chung. Bài sẽ bị xóa trên toàn hệ thống.' :
      lesson.published ? 'Học sinh sẽ không còn xem được bài này.' : 'Bản nháp sẽ bị xóa khỏi danh sách của thầy cô.';
    if (!window.confirm('Xóa bài giảng “' + lesson.title + '” (' + state + ')?\n' + lesson.topic + '\n' + warning)) return;
    const current = session;
    await api('teacher/lessons/delete', { id: lesson.id, revision: lesson.revision });
    if (session !== current) return;
    if (el('lesson-form').elements.id.value === lesson.id) {
      editLesson();
      clearLessonDraft();
    }
    await loadManagedLessons();
    if (session === current) status('Đã xóa bài giảng “' + lesson.title + '”.');
  });
  return control;
}
function renderManagedLessons() {
  const query = searchText(el('manage-lesson-search').value);
  const result = lessons.filter(lesson => searchText(lesson.title + ' ' + lesson.topic).includes(query));
  el('manage-lessons').replaceChildren(...result.map(lesson => {
    const controls = node('div', '', 'actions record-actions');
    controls.append(button('Sửa', () => {
      editLesson(lesson, true);
      saveLessonDraft();
    }));
    if (!lesson.published) controls.append(button('Mở và duyệt', () => {
      editLesson(lesson, true);
      saveLessonDraft();
      el('preview-lesson').click();
    }));
    controls.append(button('Nhân bản', () => { editLesson({ ...lesson, id: '', published: false }, true); saveLessonDraft(); }));
    if (lesson.teacher_id || lesson.id.startsWith('kntt7-bai-')) controls.append(lessonDeleteButton(lesson));
    return record(lesson.title, lesson.topic + (lesson.published ? ' · Đã công bố' : ' · Bản nháp') +
      (lesson.teacher_id ? '' : ' · Bài mẫu dùng chung'), controls);
  }));
}
function editLesson(lesson, focus = false) {
  el('lesson-preview').hidden = true;
  const form = el('lesson-form');
  form.reset();
  form.elements.id.value = lesson?.id || '';
  form.elements.revision.value = lesson?.id ? lesson.revision ?? '' : '';
  const saved = lessons.find(item => item.id === lesson?.id && item.teacher_id);
  for (const slot of document.querySelectorAll('[data-delete-lesson]')) {
    slot.replaceChildren();
    slot.hidden = !saved;
    if (saved) slot.append(lessonDeleteButton({ ...saved, revision: Number(lesson.revision) }));
  }
  el('shared-lesson-notice').hidden = !lesson?.id || Boolean(lesson.teacher_id);
  for (const key of ['title', 'topic', 'volume', 'position', 'label']) form.elements[key].value = lesson?.[key] ?? '';
  el('lesson-editor-title').textContent = lesson?.published ? 'Chỉnh sửa bài đã công bố' : lesson?.id ? 'Bản nháp' : 'Soạn bài mới';
  el('save-lesson').textContent = lesson?.published ? 'Ẩn bài và lưu nháp' : 'Lưu nháp';
  lessonEditor.load(lesson);
  el('new-lesson').hidden = false;
  if (focus) form.elements.title.focus();
}

function lessonDraftKey() {
  return 'lesson-draft:' + session.teacher_id;
}
function saveLessonDraft() {
  if (!session) return;
  const form = el('lesson-form');
  const data = Object.fromEntries(new FormData(form));
  Object.assign(data, lessonEditor.draft());
  try { sessionStorage.setItem(lessonDraftKey(), JSON.stringify(data)); } catch {}
}
function clearLessonDraft() {
  try { sessionStorage.removeItem(lessonDraftKey()); } catch {}
}
function restoreLessonDraft() {
  if (!session) return;
  let data;
  try { data = JSON.parse(sessionStorage.getItem(lessonDraftKey())); } catch {}
  if (!data) return;
  const source = lessons.find(lesson => lesson.id === data.id);
  if (data.id && !source) return;
  editLesson({ ...data, teacher_id: source?.teacher_id, published: source?.published });
}
const board = role === 'admin' ? null : setupBoard(el);
const tools = { el, api, node, button, deleteButton, onSubmit, queued, status, record, board, loadLessons, pauseLesson,
  async openStudy() {
    const current = session;
    const host = el('study');
    if (refreshStudy) return refreshStudy();
    host.textContent = 'Đang tải lộ trình…';
    try {
      const [{ mount }, progress, units] = await Promise.all([import('./study/view.mjs'), api('study'), api('study/assignments')]);
      if (session === current) refreshStudy = mount(host, tools, progress, lessons, lesson => selectLesson(lesson, 'study'), units);
    } catch (error) {
      if (session === current) host.textContent = 'Chưa tải được lộ trình. Chọn lại Tự học vào 10 để thử lại.';
      throw error;
    }
  },
  refreshDocuments: () => documents.load() };
const lessonEditor = role === 'teacher' ? setupLessonEditor(tools) : null;
const classroom = role === 'admin' ? null : setupClassroom(tools);
const admin = role === 'admin' ? setupAdmin(tools) : null;
const documents = role === 'teacher' ? setupDocuments({ ...tools, workersEnabled: () => session?.workers_documents, refreshExamBank: classroom.loadExamBank, openExamBank: async (id, stillCurrent) => {
  await classroom.loadExamBank();
  if (!session || !stillCurrent()) return;
  const item = el('exam-records').querySelector(`[data-exam-id="${CSS.escape(id)}"]`);
  if (!item) throw new Error('Chưa thấy đề trong ngân hàng. Hãy tải lại bản đã lưu để kiểm tra trạng thái.');
  showPanel('exams-panel');
  item.querySelector('a, button')?.focus();
} }) : null;
const panelButtons = [...document.querySelectorAll('[data-panel]')];
function showPanel(id) {
  for (const item of panelButtons) item.setAttribute('aria-pressed', String(item.dataset.panel === id));
  for (const panel of document.querySelectorAll('[data-workspace-panel]')) panel.hidden = panel.id !== id;
}
for (const item of panelButtons) {
  if (item.dataset.panel === 'review-panel') {
    item.onclick = queued(item, async () => {
      const current = session;
      const { review } = await import('./study/review.mjs');
      if (current !== session) return;
      showPanel('review-panel');
      await review(el('review-panel'), tools);
    });
    continue;
  }
  if (item.dataset.panel === 'photos-panel') {
    item.onclick = queued(item, async () => {
      const current = session;
      const { inbox } = await import('./study/photos.mjs');
      if (current !== session) return;
      showPanel('photos-panel');
      inbox(el('photos-panel'), tools, true, current.teacher_id);
    });
    continue;
  }
  item.onclick = role === 'teacher' && item.dataset.panel === 'results-panel' ? queued(item, async () => {
    showPanel('results-panel');
    await classroom.loadResults();
  }) : () => showPanel(item.dataset.panel);
}
if (panelButtons.length) showPanel(panelButtons[0].dataset.panel);
if (role === 'admin') {
  onSubmit('admin-password', async data => {
    await api('admin/password', data);
    show(null);
    showPanel('teachers-panel');
    el('login-form').querySelector('input').focus();
    status('Đã đổi mật khẩu quản trị. Vui lòng đăng nhập bằng mật khẩu mới.');
  });
}
onSubmit('login-form', async (data, form) => {
  await api(role === 'student' ? 'login' : role + '/login', data);
  form.reset();
  await openWorkspace(await api('session'));
});
el('logout').addEventListener('click', queued(el('logout'), async () => {
  if (role === 'student') {
    try { await pauseLesson(); }
    catch (error) {
      if (!window.confirm(error.message + ' Chưa lưu được phần đang làm. Em vẫn muốn đăng xuất?')) return;
    }
  }
  await api('logout', {});
  if (role === 'teacher') clearLessonDraft();
  show(null);
  el('login-form').querySelector('input').focus();
}));
if (role === 'teacher') {
  const form = el('lesson-form');
  lessonEditor.load();
  form.addEventListener('input', () => { el('lesson-preview').hidden = true; saveLessonDraft(); });
  el('manage-lesson-search').addEventListener('input', renderManagedLessons);
  const approval = el('approve-lesson');
  const publish = el('publish-lesson');
  const preview = el('lesson-preview');
  let reviewed = null;
  let saving = false;
  function lessonData() {
    const data = Object.fromEntries(new FormData(form));
    return { ...data, ...lessonEditor.data(), revision: data.revision === '' ? null : Number(data.revision) };
  }
  const unchanged = data => JSON.stringify(data) === JSON.stringify(lessonData());
  const lessonFiles = setupLessonFiles(el('lesson-upload'), status);
  onSubmit('lesson-upload', async (_, upload) => {
    const body = lessonFiles();
    const before = lessonData();
    const current = session;
    const empty = !before.id && !before.title && !before.topic && !before.content && !before.label && !before.volume && !before.position;
    status('Gemini đang đọc tài liệu và soạn bài. Bản nháp sẽ được lưu riêng trong danh sách bài giảng.', 'progress');
    el('lesson-sources').disabled = true;
    const draft = await api('teacher/lessons/generate', body).finally(() => { el('lesson-sources').disabled = false; });
    if (session !== current) return;
    upload.reset();
    el('manage-lesson-search').value = '';
    await loadManagedLessons();
    if (session !== current) return;
    if (!empty || !unchanged(before)) {
      status('Đã lưu bản nháp “' + draft.title + '”. Chọn Mở và duyệt trong danh sách khi hoàn tất bài đang soạn.');
      return;
    }
    editLesson(draft, true);
    saveLessonDraft();
    status('Đã lưu bản nháp. Hãy đối chiếu tài liệu nguồn, chỉnh sửa rồi chọn Xem trước và duyệt.');
  });
  approval.onchange = () => { publish.disabled = !approval.checked || saving; };
  el('revise-lesson').onclick = () => { preview.hidden = true; lessonEditor.focus(); };
  el('preview-lesson').onclick = queued(el('preview-lesson'), async () => {
    if (saving || !form.reportValidity() || !lessonEditor.valid()) return;
    const data = lessonData();
    const current = session;
    preview.hidden = true;
    const { formatted, review, content, tasks } = await api('teacher/lessons/preview', data);
    if (session !== current || !unchanged(data)) return;
    reviewed = { data, review };
    approval.checked = false;
    publish.disabled = true;
    el('preview-title').textContent = data.title.trim();
    renderLessonContent(el('preview-content'), content, data.drawings, formatted, tasks);
    preview.hidden = false;
    preview.scrollIntoView({ block: 'start' });
  });
  async function saveLesson(published) {
    if (saving || !form.reportValidity() || !lessonEditor.valid()) return;
    const data = lessonData();
    if (published && (preview.hidden || !approval.checked || !reviewed || !unchanged(reviewed.data))) {
      throw new Error('Hãy xem trước và duyệt lại sau khi chỉnh sửa.');
    }
    if (!published && lessons.some(item => item.id === data.id && item.published) &&
        !window.confirm('Lưu nháp sẽ ẩn bài này khỏi trang học sinh. Tiếp tục?')) return;
    const current = session;
    saving = true;
    try {
      await api('teacher/lessons', { ...data, published, ...(published ? { approved: true, review: reviewed.review } : {}) });
      if (session !== current) return;
      if (unchanged(data)) {
        clearLessonDraft();
        editLesson();
      }
      await loadManagedLessons();
      if (session === current) status(published ? 'Đã công bố bài giảng cho học sinh.' : 'Đã lưu bản nháp.');
    } finally { saving = false; }
  }
  onSubmit('lesson-form', () => saveLesson(false));
  publish.onclick = queued(publish, () => saveLesson(true), approval.onchange);
  el('new-lesson').addEventListener('click', () => { clearLessonDraft(); editLesson(null, true); });
} else if (role === 'student') {
  function refreshCatalog() {
    if (!session || document.hidden || el('catalog').hidden) return;
    loadLessons(true).catch(error => {
      if (error.status === 401 && session) show(null);
    });
  }
  document.addEventListener('visibilitychange', refreshCatalog);
  window.setInterval(refreshCatalog, 60000);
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
    if (selected.pending.size) throw new Error('Em đợi nhận xét trước khi kết thúc bài nhé.');
    if ([...el('lesson-content').querySelectorAll('textarea[data-task]:not([readonly])')].some(input => input.value.trim()) &&
        !window.confirm('Còn bài đang làm chưa nộp. Kết thúc sẽ bỏ phần nháp. Em có muốn kết thúc không?')) return;
    const lesson = selected;
    await api('progress', { lesson_id: lesson.id });
    if (selected !== lesson) return;
    selected.paused_at = null;
    selected.dirty = false;
    for (const task of selected.tasks || []) delete task.draft;
    selected.completed_at = true;
    renderLesson();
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
  if (error.status !== 401) status(error.message, 'error');
}
