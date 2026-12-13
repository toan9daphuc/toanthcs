import assert from 'node:assert/strict';
import test from 'node:test';
import { mathHtml } from '../src/math.mjs';
import { lessonFeedback, normalizeWorkMath, workHtml } from '../src/lesson-work.mjs';

test('Restore JSON control characters in both saved and new AI feedback', async () => {
  const raw = String.raw`{"feedback":"Giả thiết $\frac{a}{b}=\frac{c}{d}$, tính $\frac{2a+c}{2b+d}$ và so với $\frac{c}{d}$. Điều kiện $2b \neq -d$."}`;
  const saved = JSON.parse(raw).feedback;
  const fixed = normalizeWorkMath(saved);
  assert.equal(normalizeWorkMath(fixed), fixed);
  const html = workHtml(saved);
  assert.equal(html.match(/<mfrac/g)?.length, 4);
  assert.match(html, /≠/);
  assert.doesNotMatch(html, /\$|<br>|rac\{|\\neq/);
  for (const response of [raw, { feedback: saved }]) {
    const ai = { run: async () => ({ response }) };
    assert.equal(await lessonFeedback({ prompt: 'Tỉ lệ thức' }, 'ad=bc', ai, async () => {}), fixed);
  }
  assert.equal(workHtml('Dòng 1\nDòng 2: $\\frac{1}{2}$'), 'Dòng 1<br>' + mathHtml('Dòng 2: $\\frac{1}{2}$'));
  assert.equal(normalizeWorkMath('$x \times y$ và $bar$'), '$x \\times y$ và $bar$');
});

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
