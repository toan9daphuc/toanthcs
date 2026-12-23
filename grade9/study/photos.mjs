import { units } from './plan.mjs';
import { papers } from './papers.mjs';

async function compress(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) {
    throw Error('Chọn ảnh JPG, PNG hoặc WebP tối đa 15 MB.');
  }
  const source = await createImageBitmap(file).catch(() => null);
  if (!source) throw Error('Không mở được ảnh. Hãy chọn ảnh khác.');
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let scale = Math.min(1, 2048 / Math.max(source.width, source.height));
    for (let attempt = 0; attempt < 5; attempt++, scale *= 0.8) {
      canvas.width = Math.round(source.width * scale);
      canvas.height = Math.round(source.height * scale);
      if (Math.min(canvas.width, canvas.height) < 32) break;
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      const jpeg = canvas.toDataURL('image/jpeg', 0.87);
      if (jpeg.startsWith('data:image/jpeg;base64,') && jpeg.length <= 880000) return jpeg;
    }
    throw Error('Cần chụp lại ảnh rõ hơn, vừa đủ một bài.');
  } finally { source.close(); }
}

export function photoForm({ node, api }, i, onSent) {
  const box = node('details', '', 'photo-box');
  const unit = units[i];
  const form = node('form');
  const teacher = node('select');
  const question = node('select');
  const prompt = node('p');
  const file = node('input');
  const preview = node('img');
  const message = node('p');
  const send = node('button', 'Nộp ảnh cho giáo viên', 'primary');
  teacher.required = true;
  file.type = 'file';
  file.accept = 'image/jpeg,image/png,image/webp';
  file.required = true;
  preview.alt = 'Ảnh bài giải trước khi gửi';
  preview.hidden = true;
  message.setAttribute('role', 'status');
  const tasks = unit.paper === undefined ? [[10, unit.question]] : papers[unit.paper];
  tasks.forEach(([points], index) => question.add(new Option(
    (unit.paper === undefined ? 'Câu tự kiểm tra' : 'Bài ' + (index + 1)) + ' · ' + points + ' điểm', index + 1)));
  question.onchange = () => { prompt.textContent = tasks[question.selectedIndex][1]; };
  question.onchange();
  for (const [title, input] of [['Bài cần chấm', question], ['Giáo viên phụ trách', teacher], ['Ảnh bài giải (JPG, PNG, WebP · tối đa 15 MB)', file]]) {
    const label = node('label', title);
    label.append(input);
    form.append(label);
    if (input === question) form.append(prompt);
  }
  form.append(preview, send, message);
  box.append(node('summary', 'Nộp ảnh bài giải để chấm'), node('p',
    'Chụp trọn một bài trong một ảnh, không để lộ tên, khuôn mặt hoặc thông tin liên hệ. Ảnh được lưu cùng bài nộp và chuyển đến Cloudflare Workers AI để chấm sơ bộ. Chỉ giáo viên em chọn được duyệt và trả điểm.'), form);
  let loading = false;
  box.ontoggle = async () => {
    if (!box.open || teacher.options.length || loading) return;
    loading = true;
    try {
      const teachers = await api('study/photos?teachers=1');
      if (!teachers.length) return void (message.textContent = 'Chưa có giáo viên nhận bài.');
      teacher.add(new Option('Chọn giáo viên', ''));
      for (const row of teachers) teacher.add(new Option(row.name + ' · ' + row.id.slice(-6), row.id));
      message.textContent = '';
    } catch (error) { message.textContent = error.message; }
    finally { loading = false; }
  };
  file.onchange = async () => {
    const selected = file.files[0];
    preview.hidden = true;
    preview.removeAttribute('src');
    message.textContent = '';
    if (!selected) return;
    try {
      const url = await compress(selected);
      if (selected !== file.files[0]) return;
      preview.src = url;
      preview.hidden = false;
    } catch (error) { message.textContent = error.message; }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (preview.hidden || !teacher.value) {
      message.textContent = 'Kiểm tra ảnh xem trước và chọn giáo viên trước khi nộp.';
      return;
    }
    for (const control of form.elements) control.disabled = true;
    message.textContent = 'Đang gửi bài…';
    try {
      await api('study/photos', { unit: i + 1, question: Number(question.value), teacher: teacher.value, image: preview.src });
      file.value = '';
      preview.hidden = true;
      preview.removeAttribute('src');
      message.textContent = 'Đã nộp. Xem kết quả sau khi duyệt trong mục “Ảnh đã nộp và nhận xét của giáo viên”.';
      onSent();
    } catch (error) { message.textContent = error.message; }
    finally { for (const control of form.elements) control.disabled = false; }
  };
  return box;
}

const label = row => units[row.unit - 1].title + ' · Bài ' + row.question;
const time = row => new Date(row.created * 1000).toLocaleString('vi-VN');
export function inbox(host, { node, api, button, queued, status }, teacher, teacherId) {
  const route = (teacher ? 'teacher/' : '') + 'study/photos';
  let page = 0;
  let pending = teacher;
  let request = 0;
  const content = node('div', '', 'photo-box');
  host.replaceChildren(node('h2', teacher ? 'Chấm bài ảnh' : 'Bài của em'), content);
  if (teacherId) host.firstChild.after(node('p', 'Mã để học sinh nhận biết giáo viên khi trùng tên: ' + teacherId.slice(-6)));
  async function load() {
    const current = ++request;
    content.replaceChildren(node('p', 'Đang tải…'));
    try {
      const rows = await api(route + '?page=' + page + (pending ? '&pending=1' : ''));
      if (current !== request) return;
      const actions = node('div', '', 'actions');
      if (teacher) actions.append(button(pending ? 'Xem tất cả' : 'Chỉ xem bài chưa duyệt', () => {
        pending = !pending;
        page = 0;
        load();
      }));
      actions.append(button('Làm mới', load));
      if (page) actions.append(button('Trang trước', () => { page--; load(); }));
      if (rows.length > 20) actions.append(button('Trang sau', () => { page++; load(); }));
      content.replaceChildren(actions);
      if (!rows.length) content.append(node('p', pending ? 'Không có bài chờ duyệt.' : 'Chưa có bài nộp.'));
      for (const row of rows.slice(0, 20)) {
        const entry = node('div', '', 'photo-row');
        const info = node('div');
        const person = teacher ? row.name + ' · ' + row.class_name : row.teacher_name;
        const state = row.reviewed ? 'Đã duyệt · ' + row.score + '/' + row.maximum :
          teacher ? ({ ready: 'AI đã nhận xét', failed: 'Cần chấm tay', pending: 'Chờ AI' })[row.ai_state] : 'Chờ giáo viên duyệt';
        info.append(node('strong', label(row)), node('p', person + ' · ' + time(row) + ' · ' + state));
        const view = button(teacher ? 'Xem và chấm' : 'Xem bài');
        view.onclick = queued(view, async () => {
          const item = await api(route + '?id=' + encodeURIComponent(row.id));
          if (current === request) show(item);
        });
        entry.append(info, view);
        content.append(entry);
      }
    } catch (error) { content.replaceChildren(node('p', error.message), button('Thử lại', load)); }
  }
  function show(item) {
    const back = button('Về danh sách', load);
    const image = node('img');
    image.src = item.image;
    image.alt = 'Bài giải đã nộp';
    const grid = node('div', '', 'photo-grid');
    const body = node('div');
    const viewer = node('div', '', 'photo-viewer');
    viewer.append(image);
    const zoom = button('Phóng to ảnh', () => {
      zoom.textContent = viewer.classList.toggle('zoom') ? 'Thu nhỏ ảnh' : 'Phóng to ảnh';
    });
    const controls = node('div', '', 'actions');
    controls.append(back, zoom);
    content.replaceChildren(controls, node('h3', label(item)), node('p',
      (teacher ? item.name + ' · ' + item.class_name : item.teacher_name) + ' · ' + time(item)), node('p', item.prompt), grid);
    grid.append(viewer, body);
    back.focus();
    if (!teacher) {
      body.append(node('h3', item.reviewed ? 'Điểm đã duyệt · ' + item.score + '/' + item.maximum : 'Chờ giáo viên duyệt'),
        node('p', item.feedback || 'Em hãy quay lại sau để xem nhận xét.'));
      return;
    }
    body.append(node('h3', 'Hướng dẫn chấm'), node('p', item.rubric), node('h3', 'Đề xuất của AI'),
      node('p', item.ai_score === null ? 'Chưa có điểm đề xuất.' : item.ai_score + '/' + item.maximum),
      node('p', item.ai_feedback || (item.ai_state === 'pending' ?
        'Đang chờ AI. Mở lại bài sau hoặc chấm trực tiếp.' : 'AI chưa đọc được bài. Hãy chấm trực tiếp từ ảnh.')));
    const form = node('form');
    const score = node('input');
    score.type = 'number';
    score.min = 0;
    score.max = item.maximum;
    score.step = 'any';
    score.required = true;
    score.value = item.score ?? item.ai_score ?? '';
    const feedback = node('textarea');
    feedback.rows = 7;
    feedback.required = true;
    feedback.maxLength = 2500;
    feedback.value = item.feedback ?? item.ai_feedback ?? '';
    const points = node('label', 'Điểm giáo viên duyệt (tối đa ' + item.maximum + ')');
    const comment = node('label', 'Nhận xét trả cho học sinh');
    points.append(score);
    comment.append(feedback);
    const submit = node('button', item.reviewed ? 'Cập nhật kết quả đã duyệt' : 'Duyệt và trả bài', 'primary');
    if (!item.reviewed && item.ai_state !== 'ready') {
      const retry = button('Thử chấm lại bằng AI');
      const info = node('p');
      info.setAttribute('role', 'status');
      retry.onclick = queued(retry, async () => {
        info.textContent = 'Đang chấm lại…';
        try {
          await api(route, { id: item.id, retry: true });
          const updated = await api(route + '?id=' + encodeURIComponent(item.id));
          if (updated.ai_state !== 'ready') {
            info.textContent = 'Chưa có đề xuất. Thầy cô có thể chấm trực tiếp.';
            return;
          }
          info.textContent = 'AI đề xuất ' + (updated.ai_score === null ? 'chấm tay' : updated.ai_score + '/' + item.maximum) +
            '. ' + updated.ai_feedback;
          if (!score.value && !feedback.value) {
            score.value = updated.ai_score ?? '';
            feedback.value = updated.ai_feedback;
          }
          retry.hidden = true;
        } finally {
          if (info.textContent === 'Đang chấm lại…') info.textContent = '';
        }
      });
      body.append(retry, info);
    }
    form.append(points, comment, submit);
    form.onsubmit = queued(submit, async () => {
      await api(route, { id: item.id, revision: item.revision, score: Number(score.value), feedback: feedback.value });
      status('Học sinh đã có thể xem điểm và nhận xét.');
      await load();
    });
    body.append(form);
  }
  load();
}
