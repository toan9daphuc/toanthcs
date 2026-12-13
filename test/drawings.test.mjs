import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeDrawing, drawingSvg, encodeDrawing, lineGeometry, validDrawing } from '../public/drawings.mjs';

test('Named lines and rays round-trip alongside existing drawings', () => {
  const drawing = [['line', [60, 30, 90, 30]], ['line', [60, 90, 60, 120], 'd'],
    ['ray', [90, 90, 120, 90], 'Ox']];
  assert.equal(validDrawing(drawing), true);
  assert.deepEqual(encodeDrawing(decodeDrawing(drawing)), drawing);
  const svg = drawingSvg(drawing);
  assert.match(svg, /M0,30 L900,30/);
  assert.match(svg, /M60,0 L60,540/);
  assert.match(svg, />d<\/text>/);
  assert.match(svg, />Ox<\/text>/);
  assert.match(svg, /<polyline/);
  assert.match(svg, /<circle cx="90" cy="90"/);
  assert.match(drawingSvg([['line', [0, 0, 90, 30], '<x>']]), /&lt;x&gt;/);
  assert.equal(validDrawing([['ray', [30, 30, 30, 30]]]), false);
  assert.equal(validDrawing([['line', [0, 0, 90, 30], '123456789']]), false);
});

test('Rays start at the first point and extend forward to a visible arrow', () => {
  const a = { x: 450, y: 270 };
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [-1, 1], [1, -1]]) {
    const b = { x: a.x + dx * 30, y: a.y + dy * 30 };
    const { start, end, arrow, label } = lineGeometry({ type: 'ray', points: [a, b], name: 'Ox' });
    assert.deepEqual(start, a);
    assert.deepEqual(arrow[1], end);
    assert.ok((end.x - b.x) * dx + (end.y - b.y) * dy > 0);
    for (const p of [...arrow, label]) assert.ok(p.x >= 0 && p.x <= 900 && p.y >= 0 && p.y <= 540);
  }
});
