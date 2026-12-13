import { decodeDrawing, encodeDrawing, lineGeometry, validDrawing } from './drawings.mjs';

const tools = [
  ['point', 'Điểm', 1], ['label', 'Đặt tên điểm', 1], ['vertices', 'Đặt tên các đỉnh', 1],
  ['line', 'Đường thẳng', 2], ['ray', 'Tia', 2], ['segment', 'Đoạn thẳng', 2], ['intersection', 'Giao điểm', 2],
  ['circle', 'Đường tròn', 2], ['perpendicular', 'Đường vuông góc', 2],
  ['arc', 'Cung tròn', 3], ['polygon', 'Đa giác', Infinity], ['right', 'Tam giác vuông', 3], ['free', 'Nét tự do', 0]
];
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const contains = (type, t) => type === 'line' || (t >= 0 && (type === 'ray' || t <= 1));

export function setupBoard(el) {
  const dialog = el('drawing-board');
  const canvas = el('board-canvas');
  const ctx = canvas.getContext('2d');
  const tool = el('draw-tool');
  const instruction = el('draw-instruction');
  const grid = 30;
  const generalShapes = [];
  let shapes = generalShapes;
  let onSave = null;
  let pending = [];
  let stroke = null;
  let cursor = { x: 450, y: 270 };
  let keyboard = false;
  let message = '';

  for (const [value, name] of tools) tool.add(new Option(name, value));

  function path(points, closed = false) {
    ctx.beginPath();
    points.forEach((point, index) => index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
    if (closed) ctx.closePath();
    ctx.stroke();
  }

  function line(shape) {
    const { start, end, arrow, label } = lineGeometry(shape);
    path([start, end]);
    if (arrow) {
      path(arrow);
      dot(start);
    }
    if (shape.name) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shape.name, label.x, label.y);
      ctx.restore();
    }
  }

  function dot(point, name) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4, 0, 2 * Math.PI);
    ctx.fill();
    if (name) ctx.fillText(name, point.x + 8, point.y - 8);
  }

  function paint() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#d4e1e9';
    for (let x = grid; x < canvas.width; x += grid) path([{ x, y: 0 }, { x, y: canvas.height }]);
    for (let y = grid; y < canvas.height; y += grid) path([{ x: 0, y }, { x: canvas.width, y }]);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#1847a6';
    ctx.fillStyle = '#182b48';
    ctx.font = '23px system-ui';
    for (const shape of shapes) {
      const [a, b, c] = shape.points;
      if (shape.type === 'point') dot(a, shape.name);
      else if (shape.type === 'line' || shape.type === 'ray') line(shape);
      else if (shape.type === 'circle' || shape.type === 'arc') {
        ctx.beginPath();
        ctx.arc(a.x, a.y, distance(a, b), c ? angle(a, b) : 0, c ? angle(a, c) : Math.PI * 2);
        ctx.stroke();
      } else if (shape.type === 'vertices') {
        shape.points.forEach((point, index) => dot(point, String.fromCharCode(65 + index % 26)));
      } else path(shape.points, shape.type === 'polygon' || shape.type === 'right');
    }
    ctx.fillStyle = '#bd6817';
    pending.forEach(point => dot(point));
    if (stroke) path(stroke);
    if (keyboard) {
      ctx.strokeStyle = '#bd6817';
      ctx.strokeRect(cursor.x - 7, cursor.y - 7, 14, 14);
    }
    const [, label, count] = tools.find(([value]) => value === tool.value);
    instruction.textContent = message || ({
      line: 'Chọn hai điểm khác nhau rồi đặt tên đường thẳng.',
      ray: 'Chọn gốc tia, rồi chọn một điểm khác để xác định hướng tia.',
      perpendicular: 'Chọn đường thẳng, tia hoặc đoạn thẳng, rồi chọn điểm mà đường vuông góc đi qua.',
      intersection: 'Chọn hai hình đã vẽ trong các loại đường thẳng, tia, đoạn thẳng.',
      right: 'Chọn đỉnh góc vuông, một điểm theo cạnh thứ nhất rồi một điểm xác định chiều cao.',
      arc: 'Chọn tâm, điểm đầu và hướng đến điểm cuối của cung.',
      polygon: 'Chọn lần lượt các đỉnh rồi bấm Khép đa giác.',
      free: 'Kéo chuột hoặc bút trên lưới để vẽ.',
      vertices: 'Chọn một đỉnh của đa giác hoặc tam giác để đặt tên các đỉnh theo thứ tự.'
    }[tool.value] || label + ' · Chọn ' + count + ' điểm.') + (pending.length ? ' Đã chọn ' + pending.length + '.' : '');
    el('finish-shape').disabled = tool.value !== 'polygon' || pending.length < 3;
    el('undo-drawing').disabled = !shapes.length && !pending.length;
    el('clear-drawing').disabled = !shapes.length && !pending.length;
  }

  function lineAt(point) {
    return shapes.findLast(shape => {
      if (!['line', 'ray', 'segment'].includes(shape.type)) return false;
      const [a, b] = shape.points;
      const dx = b.x - a.x, dy = b.y - a.y;
      const projection = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy);
      return contains(shape.type, projection) &&
        distance(point, { x: a.x + projection * dx, y: a.y + projection * dy }) < 12;
    });
  }

  let reference = null;
  function add(type, points, name = '') {
    if (type === 'line' || type === 'ray') {
      const question = type === 'line' ? 'Đặt tên đường thẳng là gì? (Ví dụ: d, AB)' : 'Đặt tên tia là gì? (Ví dụ: Ox, AB)';
      do {
        name = window.prompt(question + '\n' + (name.length > 8 ? 'Tên quá dài. ' : '') +
          'Tối đa 8 ký tự. Để trống hoặc bấm Hủy để bỏ qua.', name)?.trim() || '';
      } while (name.length > 8);
    }
    const shape = { type, points, name };
    if (!validDrawing(encodeDrawing([...shapes, shape]))) {
      message = 'Hình đã đạt giới hạn. Hãy hoàn tác hoặc xóa bớt nét vẽ.';
    } else shapes.push(shape);
    pending = [];
    reference = null;
    paint();
  }

  function select(point, raw = point) {
    message = '';
    const mode = tool.value;
    if (mode === 'free') return;
    if (mode === 'vertices') {
      const shape = shapes.findLast(item => ['polygon', 'right'].includes(item.type) &&
        item.points.some(vertex => distance(vertex, raw) < 18));
      if (shape) add('vertices', shape.points);
      else { message = 'Hãy chọn gần một đỉnh của hình.'; paint(); }
      return;
    }
    if ((mode === 'intersection' || mode === 'perpendicular') && (!reference || mode === 'intersection')) {
      const chosen = lineAt(raw);
      if (!chosen || chosen === reference) { message = 'Hãy chọn đường thẳng, tia hoặc đoạn thẳng khác.'; paint(); return; }
      if (!reference) {
        reference = chosen;
        message = mode === 'intersection' ? 'Chọn đường thứ hai.' : 'Chọn điểm mà đường vuông góc đi qua.';
        paint();
        return;
      }
      const [a, b] = reference.points, [c, d] = chosen.points;
      const ux = b.x - a.x, uy = b.y - a.y, vx = d.x - c.x, vy = d.y - c.y;
      const cross = ux * vy - uy * vx;
      const t = ((c.x - a.x) * vy - (c.y - a.y) * vx) / cross;
      const s = ((c.x - a.x) * uy - (c.y - a.y) * ux) / cross;
      const hit = { x: a.x + t * ux, y: a.y + t * uy };
      const visible = hit.x >= 0 && hit.y >= 0 && hit.x <= canvas.width && hit.y <= canvas.height;
      if (!cross || !visible || !contains(reference.type, t) || !contains(chosen.type, s)) {
        message = 'Không có giao điểm trên lưới.'; reference = null; paint(); return;
      }
      add('point', [hit], el('draw-name').value.trim());
      return;
    }
    if (mode === 'perpendicular') {
      const [a, b] = reference.points;
      add('line', [point, { x: point.x - (b.y - a.y), y: point.y + (b.x - a.x) }]);
      return;
    }
    if (mode === 'point' || mode === 'label') {
      const existing = shapes.findLast(shape => shape.type === 'point' && distance(shape.points[0], raw) < 18);
      if (mode === 'label' && !existing) { message = 'Chọn gần một điểm đã vẽ.'; paint(); return; }
      add('point', [mode === 'label' ? existing.points[0] : point], el('draw-name').value.trim());
      return;
    }
    if (pending.length >= 26 || pending.some(p => distance(p, point) === 0)) return;
    pending.push(point);
    if (pending.length !== tools.find(([value]) => value === mode)[2]) { paint(); return; }
    if (mode === 'right') {
      const [a, b, c] = pending;
      const length = distance(a, b);
      const dx = -(b.y - a.y) / length, dy = (b.x - a.x) / length;
      const height = (c.x - a.x) * dx + (c.y - a.y) * dy;
      if (Math.abs(height) < 1) { pending.pop(); message = 'Chọn điểm nằm ngoài cạnh thứ nhất.'; paint(); return; }
      pending[2] = { x: a.x + height * dx, y: a.y + height * dy };
    }
    add(mode, pending);
  }

  function location(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clamp((event.clientX - rect.left) * canvas.width / rect.width, canvas.width),
      y: clamp((event.clientY - rect.top) * canvas.height / rect.height, canvas.height)
    };
  }
  const clamp = (value, maximum) => Math.max(0, Math.min(maximum, value));
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    keyboard = false;
    const raw = location(event);
    if (tool.value === 'free') {
      canvas.setPointerCapture(event.pointerId);
      stroke = [raw];
    } else select({ x: Math.round(raw.x / grid) * grid, y: Math.round(raw.y / grid) * grid }, raw);
  });
  canvas.addEventListener('pointermove', event => {
    if (!stroke || !canvas.hasPointerCapture(event.pointerId)) return;
    const point = location(event);
    if (distance(point, stroke.at(-1)) < 3) return;
    if (stroke.length === 160) stroke = stroke.filter((_, index) => index % 2 === 0);
    stroke.push(point);
    paint();
  });
  canvas.addEventListener('pointerup', event => {
    if (!stroke || !canvas.hasPointerCapture(event.pointerId)) return;
    const points = stroke;
    stroke = null;
    if (points.length >= 2) add('free', points);
  });
  canvas.addEventListener('pointercancel', () => { stroke = null; paint(); });
  canvas.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(cursor); return; }
    if (!offsets[event.key]) return;
    event.preventDefault();
    const [dx, dy] = offsets[event.key];
    cursor = { x: clamp(cursor.x + dx * grid, canvas.width), y: clamp(cursor.y + dy * grid, canvas.height) };
    keyboard = true;
    paint();
  });
  tool.onchange = () => { pending = []; reference = null; message = ''; paint(); };
  el('finish-shape').onclick = () => { if (pending.length >= 3) add('polygon', pending); };
  el('undo-drawing').onclick = () => { message = ''; if (pending.length) pending.pop(); else shapes.pop(); reference = null; paint(); };
  el('clear-drawing').onclick = () => { shapes.length = 0; tool.onchange(); };

  function switchDrawing(drawing) {
    shapes = drawing;
    stroke = null;
    cursor = { x: 450, y: 270 };
    keyboard = false;
    tool.value = 'point';
    el('draw-name').value = '';
    tool.onchange();
  }

  function open(drawing, save = null) {
    onSave = save;
    el('save-drawing').hidden = !save;
    if (shapes !== drawing) switchDrawing(drawing);
    dialog.showModal();
    paint();
  }

  el('save-drawing').onclick = () => {
    if (!onSave) return;
    if (onSave(encodeDrawing(shapes)) !== false) dialog.close();
  };
  dialog.addEventListener('close', () => { if (!dialog.open) onSave = null; });
  const generalButton = el('open-board');
  if (generalButton) generalButton.onclick = () => open(generalShapes);
  return {
    openScratch() { open(generalShapes); },
    openDrawing(drawing, save) { open(decodeDrawing(drawing || []), save); },
    close() { if (dialog.open) dialog.close(); },
    reset() {
      dialog.close();
      generalShapes.length = 0;
      onSave = null;
      switchDrawing(generalShapes);
    }
  };
}
