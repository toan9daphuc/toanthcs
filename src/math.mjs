import temml from 'temml';

export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const decimal = String.raw`\d+(?:[.,]\d+)?`;
const parentheses = String.raw`\((?:[^()\r\n]|\([^()\r\n]{1,40}\)){1,100}\)`;
const atom = '(?:' + parentheses + '|' + decimal + '|[A-Za-z])';
const signed = '[-−+]?' + atom;
const superscripts = '⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹';
const superscriptValue = Object.fromEntries(Array.from(superscripts, (symbol, index) => [symbol, '+-0123456789'[index]]));
const root = '(√|∛|∜|sqrt)\\s*(' + atom + ')';
const absolute = String.raw`\|([A-Za-z0-9 .,+−×÷·*/^⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹√∛∜()-]{1,80})\|`;
const power = '(' + atom + ')(?:\\s*\\^\\s*(' + signed + '|\\\\circ(?![A-Za-z])|\\{[^{}\r\n]{1,80}\\})|([' + superscripts + ']+))';
const fraction = '(' + signed + ')\\s*/\\s*(' + signed + ')';
const units = /^(?:m|l|g)\s*\/\s*(?:h|s|l)$/i;
const tokens = [root, absolute, power, fraction].map(source => new RegExp('^' + source + '$', 'u'));
const plainSource = String.raw`(?<![\p{L}\p{N}./\\])(?:` + [root, absolute, power, fraction].join('|') +
  String.raw`)(?![\p{L}\p{N}/]|\.\d)`;
const brace = String.raw`\{(?:[^{}\r\n]|\{[^{}\r\n]*\}){1,160}\}`;
const explicitSource = String.raw`\$\$([^$\r\n]+)\$\$|\$([^$\r\n]+)\$|\\\((.+?)\\\)|\\\[(.+?)\\\]|` +
  '(\\\\(?:dfrac|tfrac|frac)\\s*' + brace + '\\s*' + brace +
  '|\\\\(?:sqrt(?:\\[\\d+\\])?|widehat|hat)\\s*' + brace + ')';
const pieces = new RegExp(explicitSource + '|' + plainSource, 'gu');

function operand(value) {
  return value[0] === '(' && value.at(-1) === ')' ? value.slice(1, -1) : value;
}

function expression(value) {
  return value.replace(new RegExp(plainSource, 'gu'), token => plainTeX(token) ?? token)
    .replaceAll('−', '-').replaceAll('×', '\\times ').replaceAll('÷', '\\div ')
    .replaceAll('·', '\\cdot ').replaceAll(',', '{,}');
}

function plainTeX(token) {
  const [rootPattern, absPattern, powerPattern, fractionPattern] = tokens;
  let match = rootPattern.exec(token);
  if (match) {
    const index = match[1] === '∛' ? '[3]' : match[1] === '∜' ? '[4]' : '';
    return '\\sqrt' + index + '{' + expression(operand(match[2])) + '}';
  }
  match = absPattern.exec(token);
  if (match) return '\\left|' + expression(match[1]) + '\\right|';
  match = powerPattern.exec(token);
  if (match) {
    const exponent = match[2] ? expression(operand(match[2]).replace(/^\{(.*)\}$/u, '$1')) :
      Array.from(match[3], symbol => superscriptValue[symbol]).join('');
    const base = match[1].startsWith('(') ? '\\left(' + expression(operand(match[1])) + '\\right)' : expression(match[1]);
    return '{' + base + '}^{' + exponent + '}';
  }
  match = fractionPattern.exec(token);
  if (match && !units.test(token)) {
    const minus = /^[-−]/.test(match[1]);
    return (minus ? '-' : '') + '\\dfrac{' + expression(operand(minus ? match[1].slice(1) : match[1])) + '}{' +
      expression(operand(match[2])) + '}';
  }
}

export function mathHtml(value) {
  let html = '';
  let end = 0;
  for (const match of value.matchAll(pieces)) {
    const [raw, display, inline, parenthesized, bracketed, command] = match;
    html += escapeHtml(value.slice(end, match.index));
    const explicit = display ?? inline ?? parenthesized ?? bracketed ?? command;
    const tex = plainTeX((explicit ?? raw).trim()) ?? explicit;
    try {
      html += tex ? temml.renderToString(tex, { throwOnError: true, trust: false }) : escapeHtml(raw);
    } catch {
      html += escapeHtml(raw);
    }
    end = match.index + raw.length;
  }
  return html + escapeHtml(value.slice(end));
}
