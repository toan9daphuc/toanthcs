import test from 'node:test';
import assert from 'node:assert/strict';
import { typeset } from '../grade9/study/math.mjs';
import { course } from '../grade9/assignments.mjs';

test('Self-study MathML covers radicals and fractions without changing units', t => {
  const original = globalThis.document;
  t.after(() => { if (original) globalThis.document = original; else delete globalThis.document; });
  globalThis.document = {
    createElementNS(ns, tag) {
      assert.equal(ns, 'http://www.w3.org/1998/Math/MathML');
      return {
        append(...children) { this.children = children; },
        setAttribute(name, value) { this[name] = value; },
        toString() { return '<' + tag + '>' + this.children.join('') + '</' + tag + '>'; }
      };
    }
  };
  const render = text => typeset({ replaceChildren(...nodes) { this.nodes = nodes; } }, text).nodes;
  const labels = text => render(text).filter(n => typeof n !== 'string').map(n => n['aria-label']);
  assert.deepEqual(labels('A=(√x+5)/(√x+2), B=√x/(√x−2)−1/(√x+2)+(x+4)/(4−x).'),
    ['(√x+5)/(√x+2)', '√x/(√x−2)', '1/(√x+2)', '(x+4)/(4−x)']);
  assert.deepEqual(labels('16,9/4,4/9,1/16,0. 6/0,15 km/h'), ['9/4', '4/9', '1/16', '6/0,15']);
  assert.deepEqual(labels('(1/(√x−1)−1/(√x+1))·(x−1)/√x'), ['1/(√x−1)', '1/(√x+1)', '(x−1)/√x']);
  assert.match(render('√(4x²−4x+1)').join(''), /<msqrt><mrow><mn>4<\/mn><msup>.*<mn>1<\/mn><\/mrow><\/msqrt>/);
  assert.match(render('2√x/(x−4)').join(''), /<mfrac><mrow><mn>2<\/mn><msqrt>.*<\/msqrt><\/mrow><mrow>/);
  for (const unit of course) {
    for (const text of unit.tasks.flat().filter(value => typeof value === 'string')) {
      const plain = render(text).filter(n => typeof n === 'string').join('');
      assert.doesNotMatch(plain, /√|\d\/|\/\d/, text);
    }
  }
});
