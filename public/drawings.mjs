export const drawingWidth = 900;
export const drawingHeight = 540;
export const drawingLimit = 6000;
export const drawingSetLimit = 36000;

const counts = { point: [1, 1], line: [2, 2], segment: [2, 2], circle: [2, 2], arc: [3, 3],
  right: [3, 3], polygon: [3, 26], vertices: [3, 26], free: [2, 160] };
const coordinate = value => Number.isInteger(value) && Math.abs(value) <= 2400;
const encoder = new TextEncoder();
const byteLength = value => encoder.encode(JSON.stringify(value)).length;
const positions = values => Array.from({ length: values.length / 2 }, (_, index) =>
  ({ x: values[index * 2], y: values[index * 2 + 1] }));

export function validDrawing(drawing) {
  return Array.isArray(drawing) && drawing.length <= 64 && drawing.every(shape => {
    if (!Array.isArray(shape) || shape.length < 2 || shape.length > 3) return false;
    const [type, points, name] = shape;
    if (typeof type !== 'string' || !Object.hasOwn(counts, type) || !Array.isArray(points) ||
        points.length % 2 || !points.every(coordinate)) return false;
    const [minimum, maximum] = counts[type];
    if (points.length < minimum * 2 || points.length > maximum * 2) return false;
    return name === undefined || (type === 'point' && typeof name === 'string' && name.length <= 8);
  }) && byteLength(drawing) <= drawingLimit;
}

export function validDrawingSet(drawings, keys) {
  if (!drawings || typeof drawings !== 'object' || Array.isArray(drawings)) return false;
  const allowed = new Set(keys);
  return Object.entries(drawings).every(([key, drawing]) => allowed.has(key) && validDrawing(drawing)) &&
    byteLength(drawings) <= drawingSetLimit;
}

export function encodeDrawing(shapes) {
  return shapes.map(({ type, points, name }) => {
    const shape = [type, points.flatMap(point => [Math.round(point.x), Math.round(point.y)])];
    if (name) shape.push(name);
    return shape;
  });
}

export function decodeDrawing(drawing) {
  return drawing.map(([type, coords, name]) => ({ type, points: positions(coords), name }));
}

const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;',
  '"': '&quot;', "'": '&#39;' })[char]);
const xy = ({ x, y }) => x + ',' + y;
const pointMarkup = ({ x, y }, name) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#182b48" stroke="none"/>' +
  (name ? '<text x="' + (x + 10) + '" y="' + (y - 10) + '" fill="#182b48" stroke="none">' + escape(name) + '</text>' : '');

export function drawingSvg(drawing) {
  if (!drawing?.length || !validDrawing(drawing)) return '';
  const markup = decodeDrawing(drawing).map(({ type, points, name }) => {
    const [a, b, c] = points;
    if (type === 'point') return pointMarkup(a, name);
    if (type === 'vertices') return points.map((point, index) => pointMarkup(point, String.fromCharCode(65 + index))).join('');
    if (type === 'line') {
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const dx = (b.x - a.x) * 1800 / length;
      const dy = (b.y - a.y) * 1800 / length;
      return '<path d="M' + (a.x - dx) + ',' + (a.y - dy) + ' L' + (a.x + dx) + ',' + (a.y + dy) + '"/>';
    }
    if (type === 'circle' || type === 'arc') {
      const radius = Math.hypot(b.x - a.x, b.y - a.y);
      if (type === 'circle') return '<circle cx="' + a.x + '" cy="' + a.y + '" r="' + radius + '"/>';
      const start = Math.atan2(b.y - a.y, b.x - a.x);
      const end = Math.atan2(c.y - a.y, c.x - a.x);
      const span = (end - start + 2 * Math.PI) % (2 * Math.PI);
      return '<path d="M' + xy(b) + ' A' + radius + ',' + radius + ' 0 ' + Number(span > Math.PI) + ' 1 ' +
        (a.x + radius * Math.cos(end)) + ',' + (a.y + radius * Math.sin(end)) + '"/>';
    }
    const tag = type === 'polygon' || type === 'right' ? 'polygon' : 'polyline';
    return '<' + tag + ' points="' + points.map(xy).join(' ') + '"/>';
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" class="geometry-figure" role="img" aria-label="Hình vẽ hình học" viewBox="0 0 900 540">' +
    '<rect width="900" height="540" fill="white"/><g fill="none" stroke="#1847a6" stroke-width="4" font-family="sans-serif" font-size="27">' +
    markup.join('') + '</g></svg>';
}

export function showDrawing(node, drawing) {
  const svg = drawingSvg(drawing);
  node.innerHTML = svg;
  node.hidden = !svg;
}
