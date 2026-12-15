import topics from './topics.mjs';

const normalize = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ','d');
const aliases = new Map([
  ['Cộng, trừ, nhân, chia số hữu tỉ', 'cộng hai phân số trừ phân số nhân phân số chia phân số quy đồng mẫu'],
  ['Định lí Viète', 'vi et viet hệ thức tổng tích hai nghiệm'],
  ['Công thức nghiệm', 'phương trình bậc hai giải phương trình bậc hai delta biệt thức'],
  ['Giải tam giác vuông', 'pitago pythagore pytago'],
  ['Đồ thị hàm số y = ax²', 'parabol hàm số bậc hai']
]);
// Nearest lesson by TF-IDF cosine similarity using words and adjacent word pairs.
function features(text) {
  const words = normalize(text).match(/[a-z]+/g) || [];
  const terms = new Map();
  const add = (key, weight) => terms.set(key, (terms.get(key) || 0) + weight);
  words.forEach((word,i) => {
    if (i) add(words[i-1] + ' ' + word, 2);
    add(word, 1);
  });
  return terms;
}
const freq = new Map();
const samples = topics.map(([,title,rule]) => {
  const terms = features([title,title,rule,aliases.get(title)].join(' '));
  for (const key of terms.keys()) freq.set(key, (freq.get(key) || 0) + 1);
  return terms;
});
function vector(terms) {
  let norm = 0;
  for (const [key, count] of terms) {
    const weight = Math.sqrt(count) * Math.log((topics.length + 1) / (freq.get(key) || 1));
    terms.set(key, weight);
    norm += weight ** 2;
  }
  for (const [key, weight] of terms) terms.set(key, weight / Math.sqrt(norm));
  return terms;
}
const index = samples.map(vector);
function related(text) {
  const query = vector(features(normalize(text).replace(/\b(la gi|nhu the nao|the nao|cho em hoi|giai thich|cach tinh)\b/g,' ')));
  let best = 0.13, lesson;
  index.forEach((sample,i) => {
    let score = 0;
    for (const [key, weight] of query) score += weight * (sample.get(key) || 0);
    if (score > best) { best = score; lesson = topics[i]; }
  });
  if (!lesson) return;
  const [grade,title,rule,example] = lesson;
  const definition = title === 'Góc nội tiếp' ? 'Góc nội tiếp có đỉnh nằm trên đường tròn và hai cạnh chứa hai dây cung. ' : '';
  return 'Bài liên quan · Toán ' + grade + ' · ' + title + '\n\n' + definition + rule + '\n\nVí dụ minh họa\n' + example;
}

const format = x => Number(x.toPrecision(10)).toString().replace('.', ',');
const result = x => (Number(format(x).replace(',', '.')) === x ? ' = ' : ' ≈ ') + format(x);
function equation(text) {
  const sides = text.split('=');
  if (sides.length !== 2 || !text.includes('x')) return;
  const coefficients = [0,0,0];
  for (const [i,side] of sides.entries()) {
    const terms = side.match(/[+-]?(?:\d{1,6}\*?x(?:\^2)?|x(?:\^2)?|\d{1,6})/g);
    if (!terms || terms.join('') !== side || terms.length > 10 || terms.slice(1).some(t => !/^[+-]/.test(t))) return;
    for (const term of terms) {
      const degree = term.endsWith('^2') ? 2 : term.endsWith('x') ? 1 : 0;
      const magnitude = Number(term.match(/^[+-]?(\d+)/)?.[1] ?? 1);
      coefficients[degree] += (i ? -1 : 1) * (term.startsWith('-') ? -1 : 1) * magnitude;
    }
  }
  const [c,b,a] = coefficients;
  if (!a) {
    if (!b) return c ? 'Rút gọn được 0 = ' + (-c) + '. Phương trình vô nghiệm.' : 'Hai vế bằng nhau với mọi x thực.';
    return 'Chuyển vế và thu gọn được ' + b + 'x = ' + (-c) + '.\nChia hai vế cho ' + b + ' ta được x' + result(-c/b) + '.';
  }
  const d = b*b - 4*a*c;
  const intro = 'Đưa về ax² + bx + c = 0 với a = ' + a + ', b = ' + b + ', c = ' + c + '.\nΔ = b² − 4ac = ' + d + '.\n';
  if (d < 0) return intro + 'Vì Δ < 0, phương trình không có nghiệm thực.';
  if (d === 0) return intro + 'Phương trình có nghiệm kép x = −b/(2a)' + result(-b/(2*a)) + '.';
  return intro + 'Vì Δ > 0, có hai nghiệm.\nx₁ = (−b + √Δ)/(2a)' + result((-b + Math.sqrt(d))/(2*a)) +
    '\nx₂ = (−b − √Δ)/(2a)' + result((-b - Math.sqrt(d))/(2*a));
}

function calculate(text) {
  const root = /^√(\d{1,10})$/.exec(text);
  if (root) return 'Căn bậc hai số học là số không âm có bình phương bằng ' + root[1] + '.\n' + text + result(Math.sqrt(+root[1]));
  const parts = /^(-?\d{1,6})(?:\/(\d{1,6}))?([+*/÷-])(-?\d{1,6})(?:\/(\d{1,6}))?$/.exec(text);
  if (!parts) return;
  const [,left,den1 = '1',op,right,den2 = '1'] = parts;
  if (op === '/' && (parts[2] || parts[5])) return 'Em hãy dùng dấu ÷ để phân biệt phép chia hai phân số, ví dụ 1/2 ÷ 3/4.';
  const [a,b,c,d] = [left,den1,right,den2].map(Number);
  if (!b || !d || (op === '/' && !c)) return 'Không thể chia cho 0. Em hãy kiểm tra lại mẫu số hoặc số chia.';
  let n, m, step;
  if (op === '+' || op === '-') {
    n = a*d + (op === '+' ? 1 : -1)*c*b;
    m = b*d;
    step = m === 1 ? 'Tính trực tiếp.' : 'Quy đồng mẫu số ' + m + ' rồi tính ' + a*d + ' ' + op + ' (' + c*b + ') ở tử.';
  } else if (op === '*') {
    n = a*c; m = b*d;
    step = 'Nhân hai tử với nhau và hai mẫu với nhau.';
  } else {
    n = a*d; m = b*c;
    step = 'Nhân với nghịch đảo của số chia.';
  }
  if (m < 0) { n = -n; m = -m; }
  let x = Math.abs(n), y = m;
  while (y) [x,y] = [y,x%y];
  return step + '\nKết quả là ' + (n/x) + (m === x ? '' : '/' + m/x) + '.';
}

export function answer(question) {
  const clean = normalize(question).trim().replace(/[?.!]+$/, '').replace(/^(?:giai(?: phuong trinh)?|tim x|tinh(?: gia tri)?)\s*:?\s*/, '')
    .replace(/^can bac hai so hoc (?:cua )?/, '√').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/:/g,'÷').replaceAll('²','^2');
  if (!/\d\s+\d/.test(clean)) {
    const math = clean.replace(/\s/g,'');
    const solved = equation(math) || calculate(math);
    if (solved) return solved;
  }
  return (/[a-z]{2}/.test(clean) && related(question)) || 'Mình chưa giải được câu này. Em thử hỏi tên một kiến thức Toán từ lớp 6 đến lớp 9, hoặc nhập một dạng như 2/3 + 1/4, 3x − 2 = 7 hay x² − 4 = 0.';
}
