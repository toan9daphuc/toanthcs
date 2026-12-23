// The same linear notation is stored in approved assignments and photo rubrics.
// Only typeset it at display time. Never interpret feedback as HTML.
const number = String.raw`\d+(?:,\d+)?`;
const symbol = '[A-Z]{1,3}|[a-zπ]';
const atom = '(?:' + number + '|' + symbol + ')';
const group = String.raw`\((?:[^()\n]|\([^()\n]*\))*\)|\[[^\[\]\n]+\]|∣[^∣\n]+∣`;
const root = '√\\s*(?:' + group + '|' + atom + ')';
const factor = '(?:' + root + '|' + group + '|' + atom + ')[²³⁴₁₂]?';
// Keep explicit multiplication outside the fraction, including long products of sums.
const product = '(?:' + number + ')?(?:' + root + '|' + group + '|' + symbol + ')[²³⁴₁₂]?|' + number + '[²³⁴]?';
const formula = new RegExp('(?<![\\p{L}\\p{N}])(' + product + ')\\s*/\\s*(' + factor +
  ')(?![\\p{L}\\p{N}])|' + root, 'gu');

function math(tag, ...children) {
  const element = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag);
  element.append(...children);
  return element;
}

function row(value) {
  const tokens = value.match(/\d+(?:,\d+)?|[^\s]/gu) || [];
  const children = [];
  for (const token of tokens) {
    if (/[²³⁴₁₂]/u.test(token) && children.length) {
      children.push(math('₁₂'.includes(token) ? 'msub' : 'msup', children.pop(), math('mn', token.normalize('NFKC'))));
    } else {
      children.push(math(/^\d/.test(token) ? 'mn' : /[a-zπ]/i.test(token) ? 'mi' : 'mo', token));
    }
  }
  return children;
}

function operand(value) {
  if (value.startsWith('(') && value.endsWith(')')) value = value.slice(1, -1);
  return math('mrow', ...parts(value, true));
}

function parts(value, nested = false) {
  const output = [];
  const plain = s => output.push(...(nested ? row(s) : [s]));
  let end = 0;
  for (const { index, 0: raw, 1: top, 2: bottom } of value.matchAll(formula)) {
    if (top && /^(?:km|m|g|kg|cm|mg)\/(?:h|s|l|cm³|m³)$/.test(raw)) continue;
    plain(value.slice(end, index));
    const term = top ? math('mfrac', operand(top), operand(bottom)) : math('msqrt', operand(raw.slice(1).trim()));
    if (nested) output.push(term);
    else {
      const display = math('math', term);
      display.setAttribute('displaystyle', 'true');
      display.setAttribute('aria-label', raw);
      display.setAttribute('class', 'study-math');
      output.push(display);
    }
    end = index + raw.length;
  }
  plain(value.slice(end));
  return output;
}

export function typeset(element, text) {
  // Separate lists of solutions from Vietnamese decimal commas.
  const value = text.replace(/(?<![\d,])\d+(?:\/\d+)?(?:,\d+(?:\/\d+)?){2,}/g,
    list => list.includes('/') ? list.replaceAll(',', ', ') : list);
  element.replaceChildren(...parts(value));
  return element;
}

export const paragraph = text => typeset(document.createElement('p'), text);
