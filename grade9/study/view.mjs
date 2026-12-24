import { paragraph, typeset } from './math.mjs';
import { content, questionName } from './exam.mjs';
import { photoForm, inbox } from './photos.mjs';
import { topicPicker } from './topics.mjs';

const label = i => 'Tuần ' + (Math.floor(i / 2) + 1) + ' · Buổi ' + (i % 2 + 1);
export const nextUnit = (rows, units) => units.findIndex((u, i) => !u.locked && !rows.some(row => row.unit === i + 1 && row.completed));
export const matches = (value, answer) => /^[-+]?\d+(?:[.,]\d+)?$/.test(value.trim()) &&
  Number(value.trim().replace(',', '.')) === answer;

export function mount(host, { api, node, button, queued, status }, rows, lessons, open, units) {
  const header = node('div', '', 'study-header');
  const intro = node('div');
  intro.append(node('p', 'HÀ NỘI 2027', 'eyebrow'), node('h2', 'Tự học vào lớp 10'),
    node('span', '22 tuần · 2 buổi mỗi tuần · Chọn buổi giáo viên đã giao để bắt đầu.'));
  const meter = node('progress');
  meter.max = units.length;
  meter.setAttribute('aria-label', 'Tiến độ tự học');
  const count = node('strong');
  const resume = button('Học tiếp', () => render(nextUnit(rows, units)), 'primary');
  const refresh = button('Cập nhật bài được giao');
  async function updateAssignments() {
    await loadImports();
    const latest = await api('study/assignments');
    if (!host.contains(refresh) || JSON.stringify(latest) === JSON.stringify(units)) return;
    units = latest;
    render(start());
  }
  refresh.onclick = queued(refresh, updateAssignments);
  const progress = node('div', '', 'study-progress');
  progress.append(count, meter, resume, refresh);
  header.append(intro, progress);
  const grid = node('div', '', 'study-grid');
  const main = node('article', '', 'panel');
  const sidebar = node('aside', '', 'panel');
  const picker = node('select');
  const filter = topicPicker(node, number => render(number - 1));
  const choose = node('label', 'Chọn tuần và buổi');
  choose.append(picker);
  picker.onchange = () => render(Number(picker.value));
  const reviewList = node('div', '', 'study-list');
  const results = node('div', '', 'study-list');
  sidebar.append(node('h3', 'Cần ôn lại'), reviewList, node('h3', 'Điểm tự chấm'), results,
    node('p', 'Sau 48 giờ, làm lại câu sai trên giấy trắng. Sau 7 ngày, đổi số và thử lại. Khi làm đúng cả hai lần, bỏ dấu cần ôn và lưu.', 'muted'));
  grid.append(main, sidebar);
  const history = node('details', '', 'photo-history panel');
  const list = node('div');
  history.append(node('summary', 'Ảnh đã nộp và nhận xét của giáo viên'), list);
  const tools = { api, node, button, queued, status };
  history.ontoggle = () => { if (history.open) inbox(list, tools, false); };
  const extra = node('div', '', 'extra-papers');
  host.replaceChildren(header, extra, history, filter.label, choose, grid);
  let lastImports;
  let importRequest = 0;
  async function loadImports() {
    const pending = ++importRequest;
    const papers = await api('study/imports');
    if (pending !== importRequest || !host.contains(extra) || JSON.stringify(papers) === lastImports) return;
    lastImports = JSON.stringify(papers);
    extra.replaceChildren();
    for (const paper of papers) {
      const panel = node('details', '', 'panel');
      panel.append(node('summary', 'Đề giáo viên giao · ' + paper.title + ' · ' + paper.teachers[0].name));
      const upload = photoForm(tools, paper.number - 1, paper, () => {
        if (history.open) inbox(list, tools, false);
      });
      paper.tasks.forEach(([points, prompt], index) => {
        panel.append(node('h3', 'Bài ' + (index + 1) + ' · ' + points + ' điểm'), content(prompt),
          button('Nộp ảnh bài ' + (index + 1), () => {
            const choice = upload.querySelector('select');
            choice.selectedIndex = index;
            choice.onchange();
            upload.open = true;
            choice.focus();
          }));
      });
      panel.append(upload);
      extra.append(panel);
    }
  }
  loadImports().catch(error => { extra.textContent = error.message; });

  function details(title, text) {
    const block = node('details');
    block.append(node('summary', title), paragraph(text));
    return block;
  }

  function render(i) {
    const unit = units[i];
    const saved = rows.find(row => row.unit === i + 1);
    const completed = rows.filter(row => row.completed).length;
    count.textContent = completed + ' / 44 buổi đã hoàn thành';
    meter.value = completed;
    resume.hidden = nextUnit(rows, units) < 0;
    resume.textContent = completed ? 'Học tiếp' : 'Bắt đầu học';
    picker.replaceChildren(...filter.options(units, unit).map(u => {
      const j = u.number - 1;
      const row = rows.find(item => item.unit === j + 1);
      return new Option(label(j) + ' — ' + u.title + (u.locked ? ' · Chưa giao' : ' · Đã giao') + (row?.completed ? ' ✓' : '') + (row?.review ? ' · Cần ôn' : ''), j);
    }));
    picker.value = i;
    reviewList.replaceChildren();
    results.replaceChildren();
    for (const row of rows) {
      const j = row.unit - 1;
      if (row.review) reviewList.append(button(label(j) + ' — ' + units[j].title, () => render(j)));
      if (row.score !== null) results.append(button(units[j].title + ' · ' + row.score + '/10', () => render(j)));
    }
    if (!reviewList.childElementCount) reviewList.append('Đánh dấu những buổi em chưa tự làm được.');
    if (!results.childElementCount) results.append('Chưa có điểm.');
    const isPaper = unit.paper !== undefined;
    const minutes = isPaper ? 120 : i === 10 || i === 11 ? 15 : i === 42 ? 60 : i === 43 ? 45 : 90;
    const title = node('h2', unit.title);
    title.tabIndex = -1;
    main.replaceChildren(node('p', label(i) + (unit.locked ? '' : ' · ' + minutes + ' phút · ' + unit.tasks.length + (isPaper ? ' câu' : ' bài')), 'eyebrow'), title);
    title.before(node('p', unit.topicName, 'muted'));
    if (unit.locked) {
      main.append(node('p', 'Giáo viên chưa giao buổi này. Khi được giao bài, em chọn “Cập nhật bài được giao”.'));
      return;
    }
    main.append(node('p', 'Giáo viên giao bài: ' + unit.teachers.map(t => t.name).join(', '), 'muted'), paragraph(unit.focus));
    const review = node('input');
    review.type = 'checkbox';
    review.checked = Boolean(saved?.review);
    const upload = photoForm(tools, i, unit, () => {
      if (history.open) inbox(list, tools, false);
    });
    const submitTask = index => button('Nộp ảnh ' + questionName(unit, index).replace(/^Bài/, 'bài'), () => {
      const choice = upload.querySelector('select');
      choice.selectedIndex = index;
      choice.onchange();
      upload.open = true;
      choice.focus();
    });
    if (isPaper) {
      main.append(node('p', 'Làm trên giấy và ghi rõ từng bước. Chỉ mở hướng dẫn sau khi hết giờ. Đánh dấu câu chưa học để ôn sau.'));
      const guide = node('details');
      guide.append(node('summary', 'Đã làm xong · Mở hướng dẫn tự chấm'));
      unit.tasks.forEach(([points, question, solution], k) => {
        const name = questionName(unit, k);
        main.append(node('h3', name + ' (' + points.toFixed(1).replace('.', ',') + ' điểm)'), content(question), submitTask(k));
        guide.append(node('strong', name), content(solution));
      });
      main.append(guide);
    } else {
      main.append(paragraph(unit.instruction));
      main.append(node('p', minutes === 90 ?
        'Dành 10 phút ôn cách làm, 15 phút cho bài 1–2, 20 phút cho bài 3–4, 30 phút cho bài 5–6 và 15 phút tự chấm. Thử làm trên giấy trước khi mở gợi ý.' :
        minutes === 15 ? 'Buổi Tết 15 phút. Làm bài 1–2 trước, giữ bài 3–6 để luyện thêm sau Tết.' :
        'Ôn cuối đợt. Chọn bài theo các lỗi còn gặp và dành 10 phút cuối để kiểm tra lại.', 'muted'));
      const lesson = lessons.find(item => item.id === 'toan9-bai-' + unit.lesson);
      if (lesson) {
        const link = button('Mở bài ' + unit.lesson + ' · ' + lesson.title);
        link.onclick = queued(link, () => open(lesson));
        main.append(link, node('p', 'Nếu bí, hãy hỏi giáo viên AI trong bài. Sau đó chọn lại “Tự học vào 10” để tiếp tục.', 'muted'));
      }
      const check = node('form');
      const field = typeset(node('label'), unit.question);
      const answer = node('input');
      answer.required = true;
      answer.placeholder = 'Nhập số, không ghi đơn vị';
      field.append(answer);
      const submit = node('button', 'Kiểm tra đáp án', 'primary');
      const feedback = node('div');
      feedback.setAttribute('role', 'status');
      const solution = details('Xem cách giải', unit.solution);
      solution.hidden = true;
      check.append(field, submit, feedback);
      check.onsubmit = event => {
        event.preventDefault();
        const ok = matches(answer.value, unit.answer);
        feedback.textContent = ok ? 'Đúng rồi! Em hãy đối chiếu cả cách trình bày.' : 'Chưa đúng. Đọc gợi ý rồi thử lại nhé.';
        if (!ok) review.checked = true;
        solution.hidden = false;
      };
      unit.tasks.forEach(([points, question, worked, hint, stage], index) => {
        const article = node('section', '', 'study-question');
        article.append(node('h3', 'Bài ' + (index + 1) + ' · ' + stage + ' · ' + points.toLocaleString('vi-VN') + ' điểm'));
        if (index === 0) article.append(check, details('Gợi ý', hint), solution);
        else article.append(paragraph(question), details('Gợi ý', hint), details('Đối chiếu lời giải', worked));
        article.append(submitTask(index));
        main.append(article);
      });
    }

    const form = node('form', '', 'study-save');
    const score = node('input');
    {
      const field = node('label', 'Điểm tự chấm trên 10');
      score.type = 'number';
      score.min = 0;
      score.max = 10;
      score.step = 'any';
      score.value = saved?.score ?? '';
      field.append(score);
      form.append(field);
    }
    const note = node('textarea');
    note.maxLength = 400;
    note.rows = 2;
    note.value = saved?.note || '';
    note.placeholder = 'Ví dụ: Em quên đổi chiều khi chia cho số âm.';
    const noteLabel = node('label', 'Sổ lỗi của em');
    noteLabel.append(note);
    const flag = node('label', '', 'study-flag');
    flag.append(review, 'Cần ôn lại');
    const controls = node('div', '', 'actions');
    const save = node('button', 'Lưu ghi chú', 'quiet');
    const finish = node('button', saved?.completed ? 'Đã xong · Lưu và tiếp tục' : 'Hoàn thành buổi học', 'primary');
    controls.append(save, finish);
    const message = node('p', '', 'muted');
    message.setAttribute('role', 'status');
    form.append(noteLabel, flag, controls, message);
    form.onsubmit = async event => {
      event.preventDefault();
      const advance = event.submitter === finish;
      const data = { unit: i + 1, review: review.checked, note: note.value,
        score: score.value === '' ? null : Number(score.value), done: advance || Boolean(saved?.completed) };
      save.disabled = finish.disabled = true;
      try {
        rows = await api('study', data);
        if (!host.contains(form)) return;
        const next = nextUnit(rows, units);
        if (advance) {
          render(next < 0 ? i : next);
          titleFocus();
          status(next < 0 ? 'Em đã hoàn thành các buổi được giao. Hãy xem lại các buổi cần ôn.' : 'Đã lưu buổi học. Em có thể tiếp tục hoặc quay lại sau.');
        } else {
          render(i);
          status('Đã lưu vào sổ lỗi.');
        }
      } catch (error) {
        message.textContent = error.message + ' Chưa lưu được buổi học.';
      } finally {
        save.disabled = finish.disabled = false;
      }
    };
    main.append(upload, form);
  }
  function titleFocus() { main.querySelector('h2').focus(); }
  function start() {
    const next = nextUnit(rows, units);
    return next >= 0 ? next : Math.max(0, units.findIndex(u => !u.locked));
  }
  render(start());
  return updateAssignments;
}
