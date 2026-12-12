function parseStudentCsv(input) {
  const lines = input.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim());
  const keys = ['username', 'name', 'class_name', 'password'];
  if (lines.length < 2 || lines.length > 31) throw new Error('Tệp CSV cần có từ 1 đến 30 học sinh.');
  const rows = lines.map((line, index) => {
    const values = [];
    const cell = /(?:"((?:[^"]|"")*)"|([^",]*))(?:,|$)/gy;
    let offset = 0;
    do {
      cell.lastIndex = offset;
      const result = cell.exec(line);
      if (!result) throw new Error('Dòng ' + (index + 1) + ' có dấu ngoặc kép không hợp lệ.');
      values.push(result[1] === undefined ? result[2] : result[1].replaceAll('""', '"'));
      offset = cell.lastIndex;
      if (!result[0].endsWith(',')) break;
    } while (offset <= line.length);
    if (values.length !== keys.length) throw new Error('Dòng ' + (index + 1) + ' phải có đủ 4 cột.');
    return values;
  });
  const header = rows.shift().map(value => value.trim());
  if (keys.some(key => !header.includes(key))) throw new Error('Hàng đầu phải có username, name, class_name, password.');
  return rows.map(values => Object.fromEntries(header.map((key, index) => [key, values[index]])));
}

export function setupAdmin({ el, api, node, button, queued, onSubmit, status, record }) {
  const groups = ['teachers', 'students'];
  const accounts = {};
  let content = {};
  let editing = null;
  let generation = 0;
  const dialog = el('account-dialog');

  function filter(items, input, describe) {
    const query = el(input).value.trim().toLocaleLowerCase('vi');
    return items.filter(item => describe(item).toLocaleLowerCase('vi').includes(query));
  }

  function renderAccounts(group) {
    const rows = filter(accounts[group] || [], group + '-search',
      account => [account.name, account.username, account.class_name].join(' '));
    el(group).replaceChildren(...rows.map(account => {
      const controls = node('div', '', 'actions');
      const toggle = button(account.active ? 'Khóa' : 'Mở khóa');
      toggle.onclick = queued(toggle, async () => {
        await api('admin/' + group + '/' + account.id, { active: !account.active });
        await Promise.all([loadAccounts(group), loadContent()]);
        status(account.active ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.');
      });
      controls.append(button('Chỉnh sửa', () => edit(group, account)), toggle);
      const parts = [account.username, account.class_name,
        group === 'students' && account.completed + ' bài đã học', !account.active && 'Đã khóa'];
      return record(account.name, parts.filter(Boolean).join(' · '), controls);
    }));
    if (!rows.length) el(group).append(node('li', 'Không tìm thấy tài khoản.'));
  }

  function edit(group, account) {
    editing = { group, id: account.id };
    const form = el('account-edit');
    form.reset();
    el('account-error').textContent = '';
    form.elements.name.value = account.name;
    form.elements.class_name.value = account.class_name || '';
    form.elements.class_name.required = group === 'students';
    el('edit-class').hidden = group !== 'students';
    dialog.showModal();
  }

  async function loadAccounts(group) {
    const current = generation;
    const rows = await api('admin/' + group);
    if (current !== generation) return;
    accounts[group] = rows;
    renderAccounts(group);
  }

  const formatDate = seconds => new Date(seconds * 1000).toLocaleString('vi-VN');
  function renderContent() {
    for (const group of ['lessons', 'exams']) {
      const rows = filter(content[group] || [], 'oversight-search', item => item.title + ' ' + (item.topic || ''));
      el('oversight-' + group).replaceChildren(...rows.map(item => {
        const action = node('div', '', 'actions');
        if (item.published) {
          const hide = button('Ẩn');
          hide.onclick = queued(hide, async () => {
            await api('admin/' + group + '/hide', { id: item.id });
            await loadContent();
            status('Đã ẩn nội dung.');
          });
          action.append(hide);
        }
        return record(item.title, [item.topic, item.bank_only ? 'Trong ngân hàng giáo viên' : item.published ? 'Đã công bố' : 'Chưa công bố']
          .filter(Boolean).join(' · '), action);
      }));
      if (!rows.length) el('oversight-' + group).append(node('li', 'Không tìm thấy nội dung.'));
    }
    const results = filter(content.results || [], 'oversight-search', item => [item.name, item.class_name, item.title].join(' '));
    el('oversight-results').replaceChildren(...results.map(item => record(item.name + ' · ' + item.class_name,
      item.title + ' · ' + item.score + '/10 · ' + formatDate(item.submitted_at), node('span'))));
    if (!results.length) el('oversight-results').append(node('li', 'Chưa có kết quả phù hợp.'));
    el('oversight-audit').replaceChildren(...(content.audit || []).map(item => record(item.action,
      item.target + ' · ' + formatDate(item.created_at), node('span'))));
    if (!content.audit?.length) el('oversight-audit').append(node('li', 'Chưa có hoạt động quản trị.'));
  }

  async function loadContent() {
    const current = generation;
    const keys = ['lessons', 'exams', 'results', 'audit'];
    const rows = await Promise.all(keys.map(key => api('admin/' + key)));
    if (current !== generation) return;
    content = Object.fromEntries(keys.map((key, index) => [key, rows[index]]));
    renderContent();
  }

  for (const group of groups) {
    el(group + '-search').addEventListener('input', () => renderAccounts(group));
    onSubmit(group + '-form', async (data, form) => {
      await api('admin/' + group, data);
      form.reset();
      await Promise.all([loadAccounts(group), loadContent()]);
      status('Đã tạo tài khoản.');
    });
  }
  onSubmit('students-import', async ({ file }, form) => {
    if (file.size > 50000) throw new Error('Tệp CSV phải nhỏ hơn 50 KB.');
    const students = parseStudentCsv(await file.text());
    const { created, duplicates } = await api('admin/students/import', { students });
    form.reset();
    await Promise.all([loadAccounts('students'), loadContent()]);
    status('Đã tạo ' + created + ' tài khoản.' +
      (duplicates.length ? ' Tên đăng nhập đã có: ' + duplicates.join(', ') + '.' : ''));
  });
  el('oversight-search').addEventListener('input', renderContent);
  el('cancel-account').onclick = () => dialog.close();
  dialog.addEventListener('close', () => el('account-edit').reset());
  onSubmit('account-edit', async data => {
    const { group, id } = editing;
    if (!data.password) delete data.password;
    if (group !== 'students') delete data.class_name;
    el('account-error').textContent = '';
    try {
      await api('admin/' + group + '/' + id, data);
    } catch (error) {
      if (error.status === 401) throw error;
      el('account-error').textContent = error.message;
      return;
    }
    dialog.close();
    await Promise.all([loadAccounts(group), loadContent()]);
    status('Đã cập nhật tài khoản.');
  });

  return {
    load: () => Promise.all([...groups.map(loadAccounts), loadContent()]),
    reset() {
      generation++;
      if (dialog.open) dialog.close();
      content = {};
      for (const group of groups) {
        delete accounts[group];
        el(group + '-form').reset();
        el(group + '-search').value = '';
        el(group).replaceChildren();
      }
      el('students-import').reset();
      el('oversight-search').value = '';
      renderContent();
    }
  };
}
