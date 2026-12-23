export function topicPicker(node, selectUnit) {
  const label = node('label', 'Lọc theo chuyên đề', 'study-filter');
  const select = node('select');
  label.append(select);
  let catalog;
  select.onchange = () => {
    const matching = catalog.filter(u => !select.value || String(u.topic) === select.value);
    selectUnit((matching.find(u => !u.locked) || matching[0]).number);
  };
  return {
    label,
    options(units, current) {
      catalog = units;
      if (!select.options.length) {
        select.add(new Option('Tất cả 44 buổi', ''));
        for (const id of [1, 2, 3, 4, 5, 6, 7, 0]) {
          const group = units.filter(u => u.topic === id);
          if (group.length) select.add(new Option((id ? id + '. ' : '') + group[0].topicName + ' · ' + group.length + ' buổi', id));
        }
      }
      if (select.value !== String(current.topic)) select.value = '';
      return select.value ? units.filter(u => u.topic === current.topic) : units;
    }
  };
}
