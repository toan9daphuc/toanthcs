import { paragraph } from './math.mjs';

export const questionName = (unit, i) => unit.paper === undefined ? 'Bài ' + (i + 1) :
  'Câu ' + ['I', 'II', 'III', 'IV', 'V'][i];

function frequencyTable(lines, print) {
  const table = document.createElement('table');
  table.setAttribute('aria-label', 'Bảng tần số ghép nhóm');
  const rows = lines.map(line => line.split(' | '));
  // Use two columns on narrow screens so no interval is cut off.
  const vertical = !print && window.matchMedia('(max-width: 640px)').matches;
  const data = vertical ? rows[0].map((_, i) => rows.map(row => row[i])) : rows;
  data.forEach((values, i) => {
    const row = table.insertRow();
    values.forEach((value, j) => {
      const header = vertical ? !i : !j;
      const cell = document.createElement(header ? 'th' : 'td');
      if (header) cell.scope = vertical ? 'col' : 'row';
      cell.textContent = value;
      row.append(cell);
    });
  });
  return table;
}

function diagram(shape, radius, dimension, length) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 200 160');
  svg.setAttribute('aria-hidden', 'true');
  function add(tag, attrs, label = '') {
    const el = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    el.textContent = label;
    svg.append(el);
  }
  const cylinder = shape === 'trụ';
  const slant = dimension === 'đường sinh';
  const stroke = { stroke: 'currentColor', fill: 'none', 'stroke-width': 1.5 };
  add('ellipse', { ...stroke, cx: 80, cy: 22, rx: 60, ry: 16 });
  add('path', { ...stroke, d: cylinder ? 'M20 22V132A60 16 0 0 0 140 132V22' : 'M20 22L80 140L140 22' });
  if (cylinder) add('path', { ...stroke, d: 'M20 132A60 16 0 0 1 140 132', 'stroke-dasharray': 4 });
  add('path', { ...stroke, d: 'M80 22H140' });
  add('path', { ...stroke, d: cylinder ? 'M80 22V132' : 'M80 22V140', 'stroke-dasharray': 4 });
  add('text', { x: 88, y: 18 }, radius + ' cm');
  add('text', { x: slant ? 125 : 86, y: slant ? 73 : 59 }, length + ' cm');
  return svg;
}

export function content(text, print = false) {
  if (!text.includes('\n')) return paragraph(text);
  const block = document.createElement('div');
  block.className = 'exam-content';
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('Nhóm | ') && lines[i + 1]?.startsWith('Tần số | ')) {
      block.append(frequencyTable([line, lines[++i]], print));
      continue;
    }
    const solid = /^1\) .*hình (trụ|nón).*bán kính (?:đáy|miệng) (\d+) cm, (chiều cao|đường sinh) (\d+) cm/.exec(line);
    if (solid) block.append(diagram(...solid.slice(1)));
    block.append(paragraph(line));
  }
  return block;
}

export function printPaper(unit, node) {
  const paper = node('div', '', 'exam-print');
  paper.append(node('h2', 'ĐỀ LUYỆN THI VÀO LỚP 10 THPT HÀ NỘI · 2027'),
    node('p', unit.title + ' · Môn Toán · Thời gian làm bài 120 phút', 'exam-center'));
  unit.tasks.forEach(([points, question], i) => {
    const mark = points.toFixed(1).replace('.', ',');
    paper.append(node('h3', questionName(unit, i) + ' (' + mark + ' điểm)'), content(question, true));
  });
  paper.append(node('p', '— HẾT —', 'exam-center'),
    node('p', 'Họ và tên thí sinh: ..........................................................     Số báo danh: ...................'));
  document.body.append(paper);
  window.addEventListener('afterprint', () => paper.remove(), { once: true });
  window.print();
}
