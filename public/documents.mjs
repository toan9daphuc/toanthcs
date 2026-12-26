import { showDrawing, validDrawingSet } from './drawings.mjs';

const formats = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' };

export function setupDocuments({ el, api, node, button, record, onSubmit, queued, status, openExamBank, refreshExamBank, board, workersEnabled }) {
  const base = 'teacher/documents';
  const form = el('document-question');
  const examForm = el('document-exam');
  let questionDrawing = [];
  let draft = null;
  let selected = 0;
  let busy = false;
  let publishing = false;
  let dirty = false;
  let metadataDirty = false;
  let generation = 0;

  const reviewFields = ['prompt', 'choice0', 'choice1', 'choice2', 'choice3', 'answer', 'explanation', 'note'];
  const previews = new Map();
  let previewVersion = 0;
  let previewTimer;
  function setEditing(field, editing) {
    field.toggle.hidden = !field.input.value.trim();
    field.input.hidden = !editing;
    field.toggle.textContent = editing ? 'Xong' : 'Sửa';
    field.toggle.setAttribute('aria-expanded', String(editing));
    field.toggle.setAttribute('aria-label', (editing ? 'Xong · ' : 'Sửa · ') + field.title);
  }
  for (const key of reviewFields) {
    const input = form.elements[key];
    const label = input.closest('label');
    const title = label.textContent.trim();
    const wrapper = node('div', '', 'document-math-field');
    const header = node('div', '', 'document-math-header');
    const toggle = button('Sửa');
    const preview = node('div', '', 'document-math-preview');
    input.id = 'document-field-' + key;
    label.htmlFor = input.id;
    toggle.setAttribute('aria-controls', input.id);
    label.before(wrapper);
    header.append(label, toggle);
    wrapper.append(header, input, preview);
    const field = { input, toggle, preview, title };
    previews.set(key, field);
    toggle.onclick = () => {
      const opening = input.hidden;
      setEditing(field, opening);
      if (opening) input.focus();
      else refreshPreview();
    };
    input.addEventListener('invalid', () => setEditing(field, true));
    input.addEventListener('input', () => {
      toggle.hidden = !input.value.trim();
      previewVersion++;
      clearTimeout(previewTimer);
      preview.textContent = 'Đang cập nhật…';
      preview.hidden = false;
      previewTimer = setTimeout(refreshPreview, 350);
    });
  }
  async function refreshPreview(reset = false) {
    clearTimeout(previewTimer);
    const version = ++previewVersion;
    const values = {};
    for (const [key, field] of previews) {
      values[key] = field.input.value;
      if (reset) {
        setEditing(field, !values[key].trim());
        field.preview.hidden = !values[key].trim();
        field.preview.textContent = 'Đang hiển thị…';
      }
    }
    try {
      const formatted = await api(base + '/preview', values, 12000);
      if (version !== previewVersion) return;
      for (const [key, field] of previews) {
        field.preview.innerHTML = formatted[key] || '';
        field.preview.hidden = !formatted[key];
        if (!formatted[key]) setEditing(field, true);
      }
    } catch {
      if (version !== previewVersion) return;
      for (const field of previews.values()) {
        setEditing(field, true);
        field.preview.hidden = true;
      }
      status('Chưa tải được bản xem trước. Nội dung gốc vẫn được giữ trong ô sửa.', 'error');
    }
  }

  function updateControls() {
    if (!draft) return;
    const locked = busy || Boolean(draft.exam_id);
    el('document-question-fields').disabled = busy || Boolean(draft.exam_deleted_at);
    el('approve-document-question').hidden = Boolean(draft.exam_id);
    el('reload-document').disabled = busy;
    examForm.elements.title.disabled = locked;
    examForm.elements.minutes.disabled = locked;
    el('approve-document-exam').disabled = locked || dirty || draft.questions.some(q => !q.approved);
    el('publish-document-exam').disabled = locked || dirty || metadataDirty || !draft.approved;
    el('approve-document-exam').hidden = Boolean(draft.exam_id);
    el('publish-document-exam').hidden = Boolean(draft.exam_id);
    el('open-published-exam').hidden = !draft.exam_id || Boolean(draft.exam_deleted_at);
    el('document-publish-state').textContent = publishing ? 'Đang công bố đề…' :
      draft.exam_deleted_at ? 'Đề đã được xóa khỏi ngân hàng.' :
      draft.exam_id ? 'Đề đã có trong Ngân hàng đề. Câu hỏi và lời giải được cập nhật khi lưu.' :
      dirty || draft.questions.some(q => !q.approved) ? 'Hãy lưu và duyệt từng câu trước.' :
      metadataDirty || !draft.approved ? 'Bấm Duyệt cả đề để lưu thông tin và bật nút công bố.' :
      'Đề đã duyệt. Sau khi công bố, học sinh có thể xem và làm bài trực tuyến.';
    const type = form.elements.type.value;
    el('document-choices').hidden = type !== 'choice';
    form.elements.prompt.maxLength = type === 'essay' ? 3500 : 1000;
    form.elements.explanation.maxLength = type === 'essay' ? 6000 : 1500;
    form.elements.answer.maxLength = type === 'essay' ? 3000 : 200;
    for (const item of el('document-questions').querySelectorAll('button')) item.disabled = busy || dirty;
  }

  function renderQuestion() {
    const question = draft.questions[selected];
    questionDrawing = question.drawing ?? [];
    showDrawing(el('document-drawing-preview'), questionDrawing);
    const label = question.label || 'Câu ' + (selected + 1);
    el('document-question-heading').textContent = label + (question.approved ? ' · Đã duyệt' : ' · Chờ duyệt');
    el('document-page').textContent = question.page ? 'Trang ' + question.page + ' trong tài liệu gốc' : '';
    for (const key of ['topic', 'type', 'level', 'prompt', 'correct', 'answer', 'explanation', 'note']) {
      form.elements[key].value = question[key];
    }
    for (let index = 0; index < 4; index++) form.elements['choice' + index].value = question.choices[index] || '';
    refreshPreview(true);
    updateControls();
  }

  function render() {
    el('document-review').hidden = !draft;
    if (!draft) return;
    const count = draft.questions.filter(question => question.approved).length;
    el('document-heading').textContent = draft.title;
    el('document-progress').textContent = count + '/' + draft.questions.length + ' câu đã duyệt' +
      (draft.exam_deleted_at ? ' · Đã xóa đề khỏi ngân hàng' : draft.exam_id ? ' · Đã công bố vào ngân hàng' :
        draft.approved ? ' · Đã duyệt cả đề' : '');
    el('document-source').href = '/api/' + base + '/' + draft.id + '/source';
    el('document-questions').replaceChildren(...draft.questions.map((question, index) => {
      const item = node('li');
      const control = button((question.label || 'Câu ' + (index + 1)) + (question.approved ? ' · Đã duyệt' : ' · Chờ duyệt'), () => {
        selected = index;
        render();
        el('document-question-heading').scrollIntoView({ block: 'nearest' });
      });
      control.setAttribute('aria-pressed', String(selected === index));
      item.append(control);
      return item;
    }));
    renderQuestion();
  }

  async function load() {
    const current = generation;
    const rows = await api(base, undefined, 15000);
    if (current !== generation) return;
    const currentRow = rows.find(item => item.id === draft?.id);
    if (currentRow?.exam_deleted_at && !draft.exam_deleted_at) {
      draft.exam_deleted_at = currentRow.exam_deleted_at;
      render();
    }
    el('document-records').replaceChildren(...rows.map(item => {
      const controls = node('div', '', 'actions record-actions');
      const action = button('Mở');
      action.onclick = queued(action, () => open(item.id));
      const remove = button('Xóa', null, 'quiet delete-action');
      remove.setAttribute('aria-label', 'Xóa tài liệu ' + item.title);
      remove.onclick = queued(remove, () => removeDraft(item));
      controls.append(action, remove);
      return record(item.title, item.filename + ' · ' + item.total + ' câu · ' +
        (item.exam_deleted_at ? 'Đã xóa đề khỏi ngân hàng' : item.exam_id ? 'Trong ngân hàng' :
          item.approved ? 'Đã duyệt cả đề' : 'Chờ duyệt'), controls);
    }));
    if (!rows.length) el('document-records').append(node('li', 'Chưa có tài liệu đã soạn.'));
  }

  function setDraft(value) {
    draft = value;
    selected = 0;
    dirty = false;
    metadataDirty = false;
    examForm.elements.title.value = value.title;
    examForm.elements.minutes.value = value.minutes;
    render();
    el('document-review').scrollIntoView({ block: 'start' });
  }

  async function open(id, discard = false) {
    if (busy) throw new Error('Hãy chờ thao tác hiện tại hoàn tất.');
    if (!discard && (dirty || metadataDirty)) throw new Error('Hãy lưu thay đổi hoặc tải lại bản đã lưu trước khi mở tài liệu khác.');
    const current = generation;
    busy = true;
    updateControls();
    try {
      const result = await api(base + '/' + id);
      if (current === generation) setDraft(result);
    } finally {
      if (current === generation) {
        busy = false;
        updateControls();
      }
    }
  }

  function clearDraft() {
    previewVersion++;
    clearTimeout(previewTimer);
    for (const field of previews.values()) field.preview.replaceChildren();
    draft = null;
    dirty = false;
    metadataDirty = false;
    examForm.reset();
    form.reset();
    el('document-questions').replaceChildren();
    el('document-source').removeAttribute('href');
    render();
  }

  async function removeDraft(item) {
    if (busy) throw new Error('Hãy chờ thao tác hiện tại hoàn tất.');
    const linked = item.exam_id && !item.exam_deleted_at;
    if (!window.confirm('Xóa tài liệu và tệp gốc?' + (linked ? ' Đề liên kết cũng sẽ bị gỡ khỏi Ngân hàng đề.' : ''))) return;
    const current = generation;
    busy = true;
    updateControls();
    try {
      await api(base + '/' + item.id + '/delete', {});
      if (current !== generation) return;
      if (draft?.id === item.id) clearDraft();
      const refreshed = await Promise.allSettled([load(), ...(linked ? [refreshExamBank()] : [])]);
      if (current === generation) status(refreshed.some(result => result.status === 'rejected') ?
        'Đã xóa tài liệu. Hãy tải lại trang để cập nhật danh sách.' : 'Đã xóa tài liệu.');
    } finally {
      if (current === generation) {
        busy = false;
        updateControls();
      }
    }
  }

  async function mutate(action, data) {
    if (!draft || busy) return;
    const current = generation;
    busy = true;
    publishing = action === 'publish';
    updateControls();
    try {
      const result = await api(base + '/' + draft.id + '/' + action, { ...data, revision: draft.revision },
        publishing ? 20000 : undefined);
      if (current !== generation) return;
      draft = result;
      if (action === 'question') {
        dirty = false;
        if (data.approved) {
          const next = draft.questions.findIndex((question, index) => index > selected && !question.approved);
          if (next !== -1) selected = next;
        }
      } else {
        metadataDirty = false;
        examForm.elements.title.value = draft.title;
        examForm.elements.minutes.value = draft.minutes;
      }
      if (action === 'publish') {
        publishing = false;
        render();
        status('Đã công bố đề vào Ngân hàng đề.');
        const publishedDraft = draft;
        const stillCurrent = () => current === generation && draft === publishedDraft &&
          !el('documents-panel').hidden;
        void load().catch(() => {});
        void openExamBank(draft.exam_id, stillCurrent).catch(() => {
          if (stillCurrent()) status('Đề đã công bố. Hãy bấm Mở trong ngân hàng đề để tải lại danh sách.');
        });
        return;
      }
      render();
      await load();
      if (current !== generation) return;
      status(action === 'approve' ? 'Đã duyệt cả đề. Có thể công bố vào ngân hàng.' :
          draft.exam_id ? 'Đã cập nhật câu trong đề.' :
          data.approved ? 'Đã duyệt câu.' : 'Đã lưu câu. Câu này cần duyệt trước khi công bố.');
    } catch (error) {
      if (action === 'publish' && error.name === 'TimeoutError') {
        throw new Error('Chưa nhận được xác nhận công bố. Hãy bấm Tải lại bản đã lưu để kiểm tra trước khi thử lại.');
      }
      throw error;
    } finally {
      if (current === generation) {
        busy = false;
        publishing = false;
        updateControls();
      }
    }
  }

  function questionData(approved) {
    const current = draft.questions[selected];
    const data = Object.fromEntries(new FormData(form));
    return { ...data, id: current.id, label: current.label, page: current.page, approved, drawing: questionDrawing,
      level: Number(data.level), correct: Number(data.correct),
      choices: [data.choice0, data.choice1, data.choice2, data.choice3] };
  }

  onSubmit('document-upload', async ({ file, kind, count }, uploadForm) => {
    if (busy) return;
    if (dirty || metadataDirty) throw new Error('Hãy lưu câu đang sửa hoặc hoàn tất duyệt đề trước khi tải tệp khác.');
    const mime = formats[file.name.split('.').pop().toLowerCase()];
    if (!mime || !file.size || file.size > 8 * 1024 * 1024) throw new Error('Hãy chọn PDF, JPG hoặc PNG có dung lượng tối đa 8 MB.');
    const current = generation;
    busy = true;
    updateControls();
    try {
      const params = new URLSearchParams({ filename: file.name, kind, count });
      const original = new File([file], file.name, { type: mime });
      let body = original;
      if (workersEnabled()) {
        const { readSources } = await import('./study/source.mjs');
        const pages = [];
        await readSources([original], async (image, page) => {
          if (current !== generation) throw Error('Phiên làm việc đã thay đổi.');
          status('AI đang đọc trang ' + page + '…', 'progress');
          const { text } = await api('teacher/study/imports', { action: 'read', image });
          return 'Trang ' + page + '\n' + text;
        }, text => pages.push(text));
        if (current !== generation) return;
        body = new FormData();
        body.append('file', original);
        body.append('transcript', pages.join('\n\n'));
      }
      status('AI đang soạn câu hỏi và lời giải…', 'progress');
      const result = await api(base + '/generate?' + params, body);
      if (current !== generation) return;
      uploadForm.reset();
      setDraft(result);
      status('Đã soạn ' + result.questions.length + ' câu. Hãy đối chiếu đề gốc và duyệt đáp án.');
      await load();
    } finally {
      if (current === generation) {
        busy = false;
        updateControls();
      }
    }
  });

  el('draw-document-question').onclick = () => board.openDrawing(questionDrawing, drawing => {
    const drawings = Object.fromEntries(draft.questions.map((question, index) =>
      [question.id, index === selected ? drawing : question.drawing ?? []]));
    if (!validDrawingSet(drawings, draft.questions.map(question => question.id))) {
      status('Đề đã vượt quá dung lượng hình. Hãy xóa bớt nét vẽ.', 'error');
      return false;
    }
    questionDrawing = drawing;
    showDrawing(el('document-drawing-preview'), drawing);
    dirty = true;
    updateControls();
  });
  form.addEventListener('input', () => {
    dirty = true;
    updateControls();
  });
  examForm.addEventListener('input', () => {
    metadataDirty = true;
    updateControls();
  });
  onSubmit('document-question', () => mutate('question', questionData(true)), updateControls);
  el('save-document-question').onclick = queued(el('save-document-question'), () => {
    if (form.reportValidity()) return mutate('question', questionData(false));
  }, updateControls);
  onSubmit('document-exam', ({ title, minutes }) => mutate('approve', { title, minutes: Number(minutes) }), updateControls);
  el('publish-document-exam').onclick = queued(el('publish-document-exam'), () => mutate('publish', {}), updateControls);
  const openPublished = el('open-published-exam');
  openPublished.onclick = queued(openPublished, async () => {
    const current = draft;
    await openExamBank(current.exam_id, () => draft === current && !el('documents-panel').hidden);
  });
  el('reload-document').onclick = queued(el('reload-document'), () => open(draft.id, true), updateControls);
  document.addEventListener('open-document-draft', queued(button(''), async event => {
    await open(event.detail);
    document.querySelector('[data-panel="documents-panel"]').click();
    el('document-review').scrollIntoView({ block: 'start' });
  }));

  return {
    load,
    reset() {
      generation++;
      busy = false;
      publishing = false;
      el('document-upload').reset();
      el('document-records').replaceChildren();
      clearDraft();
    }
  };
}
