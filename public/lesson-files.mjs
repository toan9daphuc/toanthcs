export const fileTypes = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', txt: 'text/plain' };
export const maxFiles = 10;
export const maxTotal = 8 * 1024 * 1024;
export const maxText = 100000;

export function setupLessonFiles(form, status) {
  const input = form.elements.file;
  const list = form.querySelector('ol[data-files]');
  const summary = form.querySelector('output');
  const files = [];
  const total = () => files.reduce((sum, file) => sum + file.size, 0);
  const mime = file => fileTypes[file.name.split('.').pop().toLowerCase()];
  const size = bytes => bytes < 1024 * 1024 ? Math.ceil(bytes / 1024) + ' KB' : (bytes / 1024 / 1024).toFixed(2) + ' MB';
  function render() {
    summary.textContent = files.length ? files.length + ' tệp · ' + size(total()) + ' / 8 MB' : '';
    list.replaceChildren(...files.map((file, index) => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = (index + 1) + '. ' + file.name + ' (' + size(file.size) + ')';
      row.append(label);
      for (const [text, title, offset] of [['↑', 'Đưa lên', -1], ['↓', 'Đưa xuống', 1], ['Bỏ', 'Bỏ', 0]]) {
        const action = document.createElement('button');
        action.type = 'button';
        action.className = 'quiet';
        action.textContent = text;
        action.setAttribute('aria-label', title + ' ' + file.name);
        action.disabled = !files[index + offset];
        action.onclick = () => {
          files.splice(index, 1);
          if (offset) files.splice(index + offset, 0, file);
          render();
        };
        row.append(action);
      }
      return row;
    }));
  }
  input.onchange = () => {
    const batch = Array.from(input.files);
    input.value = '';
    const errors = [];
    for (const file of batch) {
      const type = mime(file);
      if (!Object.values(fileTypes).includes(type) || !file.size) errors.push(file.name + ' trống hoặc sai định dạng.');
      else if (type === 'text/plain' && file.size > maxText) errors.push(file.name + ' vượt 100 KB.');
      else if (files.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) {
        errors.push(file.name + ' đã có trong danh sách.');
      } else if (files.length >= maxFiles || total() + file.size > maxTotal) {
        errors.push('Chỉ thêm được tối đa 10 tệp với tổng dung lượng 8 MB.');
        break;
      } else files.push(file);
    }
    render();
    status(errors.slice(0, 3).join(' '), 'error');
  };
  form.onreset = () => { files.length = 0; render(); };
  return () => {
    if (!files.length) throw new Error('Hãy chọn ít nhất một tệp tài liệu.');
    const body = new FormData();
    for (const file of files) body.append('file', file.slice(0, file.size, mime(file)), 'source');
    return body;
  };
}
