import { paragraph } from './math.mjs';
import { content, questionName, printPaper } from './exam.mjs';
import { topicPicker } from './topics.mjs';
import { designer } from './designer.mjs';

const route = 'teacher/study/assignments';
const studentLabel = s => s.name + ' · Lớp ' + s.class_name + ' · ' + s.username;

export async function review(host, { node, api, button, queued, status }) {
  const root = node('div', '', 'assignment-review');
  host.replaceChildren(designer({ node, api, button, queued, status }), root);
  root.append(node('h2', 'Duyệt đề tự học vào 10'),
    node('p', 'Xem đề và hướng dẫn chấm, sau đó duyệt từng buổi. Chỉ học sinh được giao mới mở được bài. Khi nội dung thay đổi, cần duyệt và giao lại.'));
  const picker = node('select');
  const filter = topicPicker(node, populate);
  const heading = node('label', 'Chọn buổi để xem trước');
  heading.append(picker);
  const detail = node('div');
  const reload = button('Làm mới');
  const actions = node('div', '', 'actions');
  const count = node('strong');
  actions.append(count, reload);
  root.append(actions, filter.label, heading, detail);
  let units;
  let username = '';
  let generation = 0;
  async function load(number) {
    const request = ++generation;
    const latest = await api(route);
    if (request !== generation || !host.contains(root)) return;
    units = latest;
    count.textContent = units.filter(u => u.approved).length + '/44 buổi đã duyệt';
    populate(number);
  }
  function populate(number) {
    picker.replaceChildren(...filter.options(units, units[number - 1]).map(u => new Option(
      'Tuần ' + Math.ceil(u.number / 2) + ' · Buổi ' + ((u.number - 1) % 2 + 1) + ' — ' + u.title +
      (u.students.length ? ' · Đã giao ' + u.students.length : u.approved ? ' · Đã duyệt' : ' · Chưa duyệt'), u.number)));
    picker.value = number;
    render();
  }
  reload.onclick = queued(reload, () => load(picker.value || 1));
  picker.onchange = render;
  function render() {
    const unit = units[Number(picker.value) - 1];
    const post = (action, fields) => api(route, { action, unit: unit.number, version: unit.version, ...fields });
    const state = node('p', unit.approved ? 'Đã duyệt · ' + new Date(unit.approved * 1000).toLocaleString('vi-VN') :
      'Chưa duyệt · Học sinh chưa nhận được đề từ thầy cô.', 'eyebrow');
    detail.replaceChildren(state, node('p', unit.topicName, 'muted'), node('h2', unit.title), paragraph(unit.focus));
    if (unit.instruction) detail.append(paragraph(unit.instruction));
    detail.append(node('p', unit.paper !== undefined ? '5 câu · Thang điểm 10 · 120 phút' :
      unit.tasks.length + ' bài · Thang điểm 10', 'muted'));
    if (unit.paper !== undefined) detail.append(button('In đề 2 trang', () => printPaper(unit, node)));
    for (const [i, [points, question, solution, hint, stage]] of unit.tasks.entries()) {
      const article = node('article');
      article.append(node('h3', questionName(unit, i) + (stage ? ' · ' + stage : '') + ' · ' + points.toLocaleString('vi-VN') + ' điểm'),
        content(question), node('strong', 'Đáp án và hướng dẫn chấm'), content(solution));
      if (i === 0 && unit.answer !== undefined) article.append(paragraph('Đáp số tự kiểm tra: ' + unit.answer));
      if (hint) article.append(paragraph('Gợi ý cho học sinh: ' + hint));
      detail.append(article);
    }
    function control(text, action, args, message, confirmText) {
      const btn = button(text, null, confirmText ? 'quiet' : 'primary');
      btn.onclick = queued(btn, async () => {
        if (confirmText && !window.confirm(confirmText)) return;
        await post(action, args);
        if (!root.contains(btn)) return;
        await load(unit.number);
        status(message);
        if (action === 'approve') detail.querySelector('input')?.focus();
      });
      return btn;
    }
    if (!unit.approved) {
      detail.append(control('Duyệt đề này', 'approve', {}, 'Đã duyệt. Hãy chọn học sinh để giao bài.'));
      return;
    }
    const form = node('form');
    const lookup = node('label', 'Tên đăng nhập của học sinh');
    const name = node('input');
    name.required = true;
    name.autocomplete = 'off';
    name.minLength = 3;
    name.maxLength = 32;
    name.value = username;
    lookup.append(name);
    const search = node('button', 'Kiểm tra học sinh', 'quiet');
    const match = node('div', '', 'actions');
    name.oninput = () => match.replaceChildren();
    form.append(lookup, search);
    form.onsubmit = queued(search, async () => {
      match.replaceChildren();
      const value = name.value.trim();
      const student = await post('lookup', { username: value });
      if (!root.contains(form) || value !== name.value.trim()) return;
      username = student.username;
      match.append(node('strong', studentLabel(student)));
      if (unit.students.some(s => s.id === student.id)) match.append('Đã nhận bài này.');
      else match.append(control('Giao bài cho học sinh này', 'assign', { username, student: student.id },
        'Đã giao bài cho ' + student.name + '.'));
    });
    detail.append(node('h3', 'Giao bài'), form, match, node('h3', 'Đã giao cho ' + unit.students.length + ' học sinh'));
    for (const s of unit.students) {
      const row = node('div', '', 'photo-row');
      row.append(node('span', studentLabel(s)), control('Thu hồi', 'revoke', { student: s.id },
        'Đã thu hồi bài.', 'Thu hồi bài đã giao cho ' + studentLabel(s) + '?'));
      detail.append(row);
    }
    detail.append(control('Hủy duyệt đề', 'withdraw', {}, 'Đã hủy duyệt và thu hồi các lượt giao của thầy cô.',
      'Hủy duyệt và thu hồi buổi này từ tất cả học sinh thầy cô đã giao? Điểm và bài đã nộp được giữ lại.'));
  }
  await load(1);
}
