import { exampleLabel, exampleTitle, lessonSections, lessonBlock, narration, parseLesson, scriptLabel, serializeLesson, templateHeadings } from './lesson-sections.mjs';
import { showDrawing, validDrawingSet } from './drawings.mjs';

export function setupLessonEditor({ el, node, button, board, status }) {
  const form = el('lesson-form');
  const list = el('lesson-blocks');
  const picker = el('lesson-block-type');
  const headings = Object.keys(lessonSections);
  for (const title of headings) picker.add(new Option(title, title));
  let blocks = [];
  let drawings = {};
  const content = () => serializeLesson(blocks, drawings);
  const changed = () => form.dispatchEvent(new Event('input', { bubbles: true }));
  function count() {
    const length = content().length;
    el('lesson-length').textContent = length.toLocaleString('vi-VN') + ' / 18.000 ký tự';
    el('lesson-length').classList.toggle('over-limit', length > 18000);
    for (const section of list.children) {
      const { title, values } = section.block;
      const filled = Object.values(values).filter(value => value.trim()).length;
      const total = Object.keys(values).length;
      section.querySelector('small').textContent = total > 1 ? filled + '/' + total + ' ô' :
        filled || drawings[title]?.length ? 'Có nội dung' : 'Trống';
    }
  }
  form.addEventListener('input', count);
  function add(title) {
    const existing = title && blocks.find(block => block.title === title);
    if (existing) return focus(blocks.indexOf(existing));
    const block = lessonBlock(title);
    if (!title) block.custom = '';
    blocks.push(block);
    render(blocks.length - 1);
  }
  function focus(index = 0) {
    const card = list.children[index];
    if (!card) return picker.focus();
    card.open = true;
    card.querySelector('input, textarea').focus();
  }
  function card(block, index) {
    const { title, values } = block;
    const section = node('details', '', 'lesson-card');
    const caption = () => (index + 1) + '. ' + (title || block.custom || 'Nội dung bổ sung');
    const summary = node('summary');
    const heading = node('span', caption());
    summary.append(heading, node('small'));
    const body = node('div', '', 'lesson-card-body');
    section.append(summary, body);
    if (title) body.append(node('p', lessonSections[title], 'muted'));
    else {
      const label = node('label', 'Tên khung');
      const input = node('input');
      input.maxLength = 120;
      input.placeholder = 'Ví dụ: Phương pháp giải dạng 1';
      input.value = block.custom || '';
      input.oninput = () => { block.custom = input.value; heading.textContent = caption(); };
      label.append(input);
      body.append(label);
    }
    let active;
    for (const [key, value] of Object.entries(values)) {
      const label = node('label', title === exampleTitle && key === narration ? 'Lời giảng chung của bài cũ' : key);
      const area = node('textarea');
      area.value = value;
      area.rows = Math.min(12, Math.max(Object.keys(values).length > 1 ? 2 : 4, Math.ceil(value.length / 55)));
      area.placeholder = 'Nhập ' + key.toLowerCase() + '…';
      area.onfocus = () => { active = area; };
      area.oninput = () => { values[key] = area.value; };
      active ??= area;
      label.append(area);
      body.append(label);
    }
    if (title === exampleTitle) {
      const count = Object.keys(values).filter(key => /^Ví dụ \d+$/.test(key)).length;
      const actions = node('div', '', 'actions');
      actions.append(button('+ Thêm ví dụ', () => {
        values[exampleLabel(count + 1)] = '';
        values[scriptLabel(count + 1)] = '';
        render(index);
        list.children[index].querySelectorAll('textarea')[Object.keys(values).length - 2].focus();
      }));
      if (count > 1) actions.append(button('Xóa ví dụ cuối', () => {
        if ((values[exampleLabel(count)] || values[scriptLabel(count)]) &&
            !window.confirm('Xóa ví dụ ' + count + ' và lời giảng đi kèm?')) return;
        delete values[exampleLabel(count)];
        delete values[scriptLabel(count)];
        render(index);
      }));
      body.append(actions);
    }
    const tools = node('div', '', 'lesson-writing-tools');
    for (const [name, snippet] of [['Phân số', '$\\dfrac{a}{b}$'], ['Lũy thừa', '$x^{2}$'], ['Căn bậc hai', '$\\sqrt{x}$']]) {
      tools.append(button(name, () => {
        active.setRangeText(snippet, active.selectionStart, active.selectionEnd, 'end');
        active.focus();
        active.dispatchEvent(new Event('input', { bubbles: true }));
      }));
    }
    body.append(tools);
    if (title && blocks.find(item => item.title === title) === block) {
      const figure = node('div');
      showDrawing(figure, drawings[title]);
      const draw = button(drawings[title]?.length ? 'Sửa hình' : 'Vẽ hình', () => {
        board.openDrawing(drawings[title], drawing => {
          const next = { ...drawings };
          if (drawing.length) next[title] = drawing;
          else delete next[title];
          if (!validDrawingSet(next, headings)) {
            status('Bài giảng đã đạt giới hạn hình vẽ.', 'error');
            return false;
          }
          drawings = next;
          draw.textContent = drawing.length ? 'Sửa hình' : 'Vẽ hình';
          showDrawing(figure, drawing);
          changed();
        });
      });
      tools.append(draw);
      body.append(figure);
    }
    const actions = node('div', '', 'actions');
    for (const [delta, name] of [[-1, '↑ Lên'], [1, '↓ Xuống']]) {
      const move = button(name, () => {
        blocks.splice(index, 1);
        blocks.splice(index + delta, 0, block);
        render(index + delta);
      });
      move.disabled = !blocks[index + delta];
      actions.append(move);
    }
    actions.append(button('Xóa khung', () => {
      if ((Object.values(values).some(Boolean) || drawings[title]?.length) &&
          !window.confirm('Xóa khung “' + caption() + '” và nội dung trong khung này?')) return;
      blocks.splice(index, 1);
      if (!blocks.some(item => item.title === title)) delete drawings[title];
      render(Math.min(index, blocks.length - 1));
    }, 'quiet delete-action'));
    body.append(actions);
    return section;
  }
  function render(index) {
    const opened = new Set(Array.from(list.children).filter(item => item.open).map(item => item.block));
    list.replaceChildren(...blocks.map((block, i) => {
      const section = card(block, i);
      section.block = block;
      section.open = index === undefined ? i === 0 : opened.has(block);
      return section;
    }));
    for (const option of picker.options) option.disabled = !!option.value && blocks.some(item => item.title === option.value);
    picker.value = '';
    count();
    if (index !== undefined) {
      changed();
      focus(index);
    }
  }
  el('lesson-add').onclick = () => add(picker.value);
  el('lesson-template').onclick = () => {
    for (const title of templateHeadings) {
      if (blocks.some(item => item.title === title)) continue;
      const index = blocks.findIndex(item => headings.indexOf(item.title) > headings.indexOf(title));
      blocks.splice(index < 0 ? blocks.length : index, 0, lessonBlock(title));
    }
    render(0);
  };
  el('lesson-expand').onclick = () => {
    const open = Array.from(list.children).some(item => !item.open);
    for (const section of list.children) section.open = open;
  };
  return {
    load(lesson) {
      blocks = lesson?.blocks?.map(block => block.title === exampleTitle && !Object.hasOwn(block.values, exampleLabel(1))
        ? parseLesson(serializeLesson([block]) || exampleTitle)[0] : block) ?? parseLesson(lesson?.content);
      drawings = { ...lesson?.drawings };
      render();
    },
    data() { return { content: content(), drawings }; },
    draft() { return { blocks, drawings }; },
    valid() {
      const length = content().trim().length;
      if (length && length <= 18000) return true;
      status(length ? 'Hãy rút gọn bài giảng xuống tối đa 18.000 ký tự.' : 'Hãy nhập nội dung vào ít nhất một khung.', 'error');
      focus();
      return false;
    },
    focus
  };
}
