import { compress } from './photos.mjs';

async function word(file) {
  const { unzipSync, strFromU8 } = await import('./fflate.mjs');
  const xml = unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter: entry => entry.name === 'word/document.xml' && entry.originalSize < 8_000_000
  })['word/document.xml'];
  if (!xml) throw Error('Không đọc được tài liệu Word. Hãy xuất sang PDF.');
  const doc = new DOMParser().parseFromString(strFromU8(xml), 'application/xml');
  if (doc.querySelector('parsererror')) throw Error('Tệp Word không hợp lệ.');
  function text(node) {
    const child = name => text([...node.children].find(n => n.localName === name));
    if (!node) return '';
    switch (node.localName) {
      case 't': return node.textContent;
      case 'br': return '\n';
      case 'tab': return ' ';
      case 'drawing': case 'object': case 'pict': return ' [Hình hoặc công thức nhúng cần đối chiếu] ';
      case 'f': return '(' + child('num') + ')/(' + child('den') + ')';
      case 'rad': return (child('deg') === '3' ? '∛' : child('deg') ? 'căn bậc ' + child('deg') + ' của ' : '√') + '(' + child('e') + ')';
      case 'sSup': return child('e') + ({ 2:'²', 3:'³' }[child('sup')] || '^(' + child('sup') + ')');
      case 'sSub': return child('e') + '_' + child('sub');
      case 'd': return '(' + child('e') + ')';
      case 'tr': return [...node.children].map(text).map(s => s.trim()).filter(Boolean).join(' | ') + '\n';
      default: return [...node.children].map(text).join('') + (node.localName === 'p' ? '\n' : '');
    }
  }
  return text(doc.documentElement);
}

async function pdf(file, read) {
  const lib = await import('./pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.mjs', import.meta.url).href;
  const loading = lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false, useSystemFonts: true });
  try {
    const doc = await loading.promise;
    if (doc.numPages > 10) throw Error('Mỗi lần nhập tối đa 10 trang PDF.');
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const { width, height } = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 2048 / Math.max(width, height) });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvas, viewport }).promise;
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.93));
      await read(blob);
      page.cleanup();
    }
  } finally { await loading.destroy(); }
}

export async function readSources(files, recognize, append) {
  if (!files.length || files.length > 10) throw Error('Chọn từ 1 đến 10 tệp theo thứ tự trang.');
  let page = 0;
  const read = async file => {
    if (++page > 10) throw Error('Chỉ đọc tối đa 10 trang ảnh mỗi lần.');
    append(await recognize(await compress(file, 2), page));
  };
  for (const file of files) {
    if (file.size > 15 * 1024 * 1024) throw Error('Mỗi tệp tối đa 15 MB.');
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'pdf') await pdf(file, read);
    else if (ext === 'docx') append(await word(file));
    else if (ext === 'txt') append(await file.text());
    else await read(file);
  }
}

export function splitQuestions(text) {
  const lines = text.trim().split(/\r?\n/);
  const heading = /^\s*(?:Câu|Bài)\s+(?:\d+|[IVXL]+)(?=\s|[.:)–-]|$)/iu;
  const parts = [];
  for (const line of lines) {
    if (!parts.length || heading.test(line)) parts.push(line);
    else parts[parts.length - 1] += '\n' + line;
  }
  // Preserve introductory data shared by several questions.
  if (parts.length > 1 && !heading.test(parts[0])) parts.splice(0, 2, parts.slice(0, 2).join('\n'));
  const weights = parts.map(q => Number(q.match(/(\d+(?:[,.]\d+)?)\s*điểm/i)?.[1]?.replace(',', '.')));
  const step = Math.floor(1000 / parts.length);
  return parts.map((q, i) => [weights.every(n => n > 0 && n <= 10) ? weights[i] :
    (step + (i < 1000 % parts.length ? 1 : 0)) / 100, q.trim(), '']);
}
