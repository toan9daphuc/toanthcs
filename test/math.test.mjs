import assert from 'node:assert/strict';
import test from 'node:test';
import { mathHtml } from '../src/math.mjs';

test('Degree measures in choices render without math delimiters', () => {
  for (const number of ['25', '65', '90', '115', '22,5']) {
    const html = mathHtml(number + '^\\circ');
    assert.match(html, /<msup>/);
    assert.doesNotMatch(html, /\\circ/);
    assert.equal(html, mathHtml(number + '^{\\circ}'));
    assert.equal(mathHtml('A. ' + number + ' ^ \\circ.'), 'A. ' + html + '.');
  }
  assert.equal(mathHtml('65^\\circle'), '65^\\circle');
  assert.equal(mathHtml('65°'), '65°');
});

test('Standalone angle hats preserve primes in choices', () => {
  for (const angle of ["xOy'", "x'Oy", "x'Oy'", "xOx'"]) {
    const tex = '\\widehat{' + angle + '}';
    const html = mathHtml(tex);
    assert.match(html, /<mover>/);
    assert.equal(html, mathHtml('$' + tex + '$'));
    assert.equal(html.split('′').length, angle.split("'").length);
  }
});
