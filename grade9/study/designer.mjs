import { readSources, splitQuestions } from './source.mjs';
import { content } from './exam.mjs';

export function designer({ api, node, button, queued, status }) {
  const root = node('details', '', 'study-designer panel');
  const list = node('div');
  const work = node('fieldset');
  const route = 'teacher/study/imports';
  const request = data => api(route, data, 120000);
  const action = (label, run, style) => {
    const b = button(label, null, style);
    b.onclick = queued(b, async () => {
      work.disabled = true;
      try { await run(); } finally { work.disabled = false; }
    });
    return b;
  };
  const label = (title, control) => {
    const field = node('label', title);
    field.append(control);
    return field;
  };
  const notice = node('p', '', 'muted');
  notice.setAttribute('role', 'status');
  const editor = node('div');
  let dirty = false;
  const leave = () => !dirty || confirm('Bỏ các thay đổi chưa lưu?');
  async function refresh() {
    const papers = await api(route);
    list.replaceChildren();
    for (const p of papers) {
      list.append(action((p.approved ? 'Đã duyệt · ' : 'Nháp · ') + p.title, () => leave() && open(p.id)));
    }
  }
  const controls = node('div', '', 'actions');
  controls.append(action('Tạo đề từ tệp', () => { if (leave()) edit(); }, 'primary'), action('Tải lại danh sách', refresh));
  work.append(controls, list, notice, editor);
  root.append(node('summary', 'Thiết kế đề từ tệp · Giáo viên AI giải'), work);
  let initialized = false;
  root.ontoggle = async () => {
    if (!root.open || initialized) return;
    initialized = true;
    edit();
    try { await refresh(); } catch (e) { notice.textContent = e.message; }
  };

  async function open(id) {
    const paper = await request({ action: 'open', id });
    dirty = false;
    notice.textContent = '';
    if (paper.approved) publish(paper);
    else edit(paper);
  }

  function preview(tasks, host) {
    host.replaceChildren();
    tasks.forEach(([points, prompt, solution], i) => {
      host.append(node('h3', 'Câu ' + (i + 1) + ' · ' + points + ' điểm'), content(prompt),
        node('strong', 'Lời giải và hướng dẫn chấm'), content(solution || 'Chưa có lời giải'));
    });
  }

  function edit(paper = {}) {
    dirty = false;
    notice.textContent = '';
    const title = node('input');
    title.value = paper.title || '';
    title.maxLength = 150;
    const files = node('input');
    files.type = 'file';
    files.multiple = true;
    files.accept = '.pdf,.docx,.txt,.jpg,.jpeg,.png,.webp';
    const source = node('textarea');
    let lastSplit = '';
    source.rows = 8;
    source.placeholder = 'Mỗi câu bắt đầu một dòng bằng Câu I, Câu II… hoặc Bài 1, Bài 2…';
    const failed = new Map();
    const originals = node('div', '', 'source-pages');
    const marker = page => '[Chưa đọc được trang ' + page + ']';
    const recognize = async (image, page) => {
      if (!originals.children[page - 1]) {
        const panel = node('details');
        const preview = node('img');
        preview.src = image;
        preview.alt = 'Trang đề ' + page;
        panel.append(node('summary', 'Đối chiếu ảnh trang ' + page), preview);
        originals.append(panel);
      }
      notice.textContent = 'AI đang đọc trang ' + page + '…';
      try {
        const { text } = await request({ action: 'read', image });
        failed.delete(page);
        return text;
      } catch (error) {
        failed.set(page, { image, message: error.message });
        return marker(page);
      }
    };
    function report() {
      retry.hidden = !failed.size;
      notice.textContent = failed.size ? 'Chưa đọc được trang ' + [...failed.keys()].join(', ') +
        '. ' + failed.values().next().value.message + ' Có thể thử lại hoặc thay dòng đánh dấu bằng nội dung trang.' :
        'Đã đọc tệp. Hãy đối chiếu số câu, dấu căn, phân số và hình với bản gốc trước khi tách câu.';
    }
    const retry = action('Đọc lại các trang lỗi', async () => {
      for (const [page, { image }] of [...failed]) {
        if (!source.value.includes(marker(page))) { failed.delete(page); continue; }
        const text = await recognize(image, page);
        source.value = source.value.replace(marker(page), () => text);
        changed();
      }
      report();
    });
    retry.hidden = true;
    const read = action('Đọc tệp nguồn', async () => {
      if (source.value && !confirm('Thay văn bản nguồn hiện tại bằng nội dung tệp đã chọn?')) return;
      if (!files.files.length) throw Error('Hãy chọn tệp đề trước.');
      const pages = [];
      originals.replaceChildren();
      failed.clear();
      retry.hidden = true;
      notice.textContent = 'Đang đọc tệp…';
      try {
        await readSources([...files.files], recognize, text => {
          pages.push(text);
          source.value = pages.join('\n').trim();
          if (!title.value) title.value = files.files[0].name.replace(/\.[^.]+$/, '').slice(0,150);
          changed();
        });
        report();
      } catch (err) { retry.hidden = !failed.size; notice.textContent = 'Chưa đọc xong. Kiểm tra các trang đã nhận.'; throw err; }
    });
    const rows = node('div');
    const total = node('strong');
    const check = node('div');
    const items = [];
    const values = () => items.map(row => [Number(row.points.value.replace(',', '.')), row.prompt.value.trim(), row.solution.value.trim()]);
    const approve = action('Duyệt đề và lời giải', async () => {
      if (dirty || !paper.id) throw Error('Lưu bản nháp trước khi duyệt.');
      await request({ action: 'approve', id: paper.id, revision: paper.revision });
      await open(paper.id);
      await refresh();
      status('Đã duyệt. Chọn học sinh để công bố.');
    }, 'primary');
    function update() {
      const sum = values().reduce((n, row) => n + row[0], 0);
      total.textContent = items.length + ' câu · Tổng điểm ' + (Number.isFinite(sum) ? sum.toLocaleString('vi-VN') : '?') + '/10';
      approve.disabled = dirty || !paper.id;
    }
    function changed() {
      dirty = true;
      check.replaceChildren();
      update();
    }
    async function solve(row) {
      if (!row.prompt.value.trim()) throw Error('Nhập đề bài trước khi giải.');
      const answer = await request({ action: 'solve', prompt: 'Thang điểm ' + row.points.value + '\n' + row.prompt.value.trim() });
      row.solution.value = answer.text;
      changed();
    }
    function add([n, q, s]) {
      const item = node('section', '', 'custom-question');
      const row = { points: node('input'), prompt: node('textarea'), solution: node('textarea') };
      row.points.value = String(n);
      row.points.inputMode = 'decimal';
      row.points.maxLength = 5;
      row.prompt.value = q;
      row.prompt.rows = 5;
      row.prompt.maxLength = 6000;
      row.solution.value = s;
      row.solution.rows = 6;
      row.solution.maxLength = 12000;
      const actions = node('div', '', 'actions');
      actions.append(action('AI giải câu này', async () => {
        if (row.solution.value && !confirm('Thay lời giải hiện tại?')) return;
        notice.textContent = 'Đang giải…';
        try { await solve(row); } finally { notice.textContent = ''; }
      }), button('Xóa câu', () => {
        if (row.prompt.value && !confirm('Xóa câu này khỏi bản soạn?')) return;
        items.splice(items.indexOf(row), 1);
        item.remove();
        changed();
      }));
      item.append(label('Điểm', row.points), label('Đề bài', row.prompt), actions, label('Lời giải và hướng dẫn chấm', row.solution));
      items.push(row);
      rows.append(item);
    }
    const split = button('Tách câu từ văn bản', () => {
      if ([...failed.keys()].some(page => source.value.includes(marker(page)))) {
        return status('Đọc lại hoặc bổ sung trang bị thiếu trước khi tách câu.', 'error');
      }
      if (!source.value.trim()) return status('Hãy đọc tệp hoặc dán văn bản đề.', 'error');
      const parts = splitQuestions(source.value);
      if (parts.length > 20) return status('Mỗi đề tối đa 20 câu. Hãy chia nhỏ văn bản.', 'error');
      if (items.length && !confirm('Thay các câu và lời giải hiện có bằng văn bản vừa tách?')) return;
      items.length = 0;
      rows.replaceChildren();
      parts.forEach(add);
      lastSplit = source.value;
      changed();
      notice.textContent = 'Kiểm tra từng câu và phân bổ điểm trước khi giải.';
    });
    const batch = action('AI giải các câu còn trống', async () => {
      if (!items.length) throw Error('Tách câu hoặc thêm câu trước.');
      for (const [i, row] of items.entries()) {
        if (row.solution.value.trim()) continue;
        notice.textContent = 'AI đang giải câu ' + (i+1) + '/' + items.length + '…';
        try { await solve(row); }
        catch (e) { notice.textContent = 'Chưa giải xong câu ' + (i+1) + '. Có thể lưu nháp và thử lại.'; throw e; }
      }
      notice.textContent = 'Hãy kiểm tra lời giải, điều kiện và điểm từng ý trước khi duyệt.';
    });
    const save = action('Lưu bản nháp', async () => {
      if (source.value.trim() && source.value !== lastSplit) {
        throw Error('Văn bản nguồn đã thay đổi. Tách câu lại hoặc xóa văn bản nguồn để giữ các câu đang soạn.');
      }
      if (!title.value.trim() || !items.length || values().some(([n,q]) => !q || !Number.isFinite(n))) {
        throw Error('Điền tên đề, tách câu và kiểm tra nội dung, điểm từng câu.');
      }
      const result = await request({ action: 'save', title: title.value, tasks: values(), id: paper.id, revision: paper.revision });
      await open(result.id);
      await refresh();
      status('Đã lưu bản nháp riêng. Kiểm tra bản xem trước rồi duyệt.');
    }, 'primary');
    const actions = node('div', '', 'actions');
    actions.append(button('Thêm câu', () => {
      if (items.length >= 20) return status('Tối đa 20 câu.', 'error');
      add([0,'','']); changed();
    }), batch, save);
    const input = node('details');
    input.open = !paper.id;
    input.append(node('summary', 'Tệp và văn bản nguồn'),
      node('p', 'PDF, DOCX, TXT, JPG, PNG, WebP · 15 MB mỗi tệp, tối đa 10 trang ảnh. Với Word có hình, hãy xuất PDF. Ảnh trang đề và câu cần giải được gửi tới Cloudflare Workers AI. Không tải thông tin cá nhân.'),
      label('Chọn tệp theo thứ tự trang', files), read, retry, originals,
      label('Văn bản nguồn · chỉ các câu đã tách được lưu', source), split);
    editor.replaceChildren(label('Tên đề', title), input, rows, total, actions, check, approve);
    editor.oninput = event => { if (event.target !== files) changed(); };
    if (paper.tasks) {
      paper.tasks.forEach(add);
      preview(paper.tasks, check);
    }
    update();
  }

  function publish(paper) {
    editor.oninput = null;
    const post = (action, fields) => request({ action, id: paper.id, revision: paper.revision, ...fields });
    const change = (title, operation, fields, confirmText) => action(title, async () => {
      if (confirmText && !confirm(confirmText)) return;
      await post(operation, fields);
      await open(paper.id);
      await refresh();
      status(operation === 'publish' ? 'Đã công bố cho học sinh đã chọn.' : 'Đã thu hồi.');
    });
    const name = node('input');
    const match = node('div');
    name.oninput = () => match.replaceChildren();
    const studentLabel = s => s.name + ' · ' + s.class_name + ' · ' + s.username;
    editor.replaceChildren(node('h3', paper.title + ' · Đã duyệt'), label('Tên đăng nhập học sinh', name),
      action('Kiểm tra người nhận', async () => {
        match.replaceChildren();
        const s = await post('lookup', { username: name.value.trim() });
        match.append(node('p', studentLabel(s)));
        if (!paper.students.some(row => row.id === s.id)) match.append(change('Công bố cho học sinh này', 'publish', { student: s.id, username: s.username }));
        else match.append('Đã nhận đề.');
      }), match, node('h3', 'Đã công bố cho ' + paper.students.length + ' học sinh'));
    for (const s of paper.students) {
      const row = node('div', '', 'photo-row');
      row.append(studentLabel(s), change('Thu hồi', 'revoke', { student: s.id }, 'Thu hồi đề của ' + s.name + '?'));
      editor.append(row);
    }
    const check = node('div');
    preview(paper.tasks, check);
    editor.append(change('Hủy duyệt để chỉnh sửa', 'withdraw', {}, 'Thu hồi đề từ tất cả học sinh để sửa? Bài đã nộp được giữ lại.'), check);
  }
  return root;
}
