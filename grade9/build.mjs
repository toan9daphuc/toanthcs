import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { lessonWork } from '../src/lesson-work.mjs';

const read = path => readFileSync(path, 'utf8');
const grade = process.argv[2] ?? '9';
assert(['6', '8', '9'].includes(grade));
const out = '.toan' + grade;
// Use a clean directory for each build so removed public files cannot be deployed.
for (const dir of ['public', 'src']) {
  rmSync(out + '/' + dir, { recursive: true, force: true });
  cpSync(dir, out + '/' + dir, { recursive: true,
    filter: path => !/^public[\\/](toan7|index\.html|home\.css)$/.test(path) });
  if (dir === 'public') cpSync('public/toan7/index.html', out + '/public/index.html');
  for (const file of readdirSync(out + '/' + dir, { recursive: true })) {
    if (!/\.(html|mjs)$/.test(file) || ['ask.mjs', 'free-tutor.mjs', 'topics.mjs'].includes(file)) continue;
    const path = out + '/' + dir + '/' + file;
    const source = read(path);
    const adapted = source.replaceAll('Toán 7', 'Toán ' + grade).replaceAll('lớp 7', 'lớp ' + grade)
      .replace(/<a data-grade="([689])" [^>]+>Khối \1<\/a>/g, (link, target) => target === grade
        ? '<span data-grade="' + grade + '" aria-current="page">Khối ' + grade + '</span>' : link)
      .replace('<span data-grade="7" aria-current="page">Khối 7</span>',
        '<a data-grade="7" href="https://toanthayphuc.com/teacher/" target="_blank" rel="noopener">Khối 7</a>')
      .replace('class="brand" href="/"', 'class="brand" href="https://toanthayphuc.com/"')
      .replaceAll('href="/toan7/"', 'href="/"')
      .replaceAll('Lớp 7', 'Lớp ' + grade).replaceAll('kntt7-', 'toan' + grade + '-').replaceAll('toan7_session', 'toan' + grade + '_session')
      .replace('Học sinh | Toán ' + grade + ' Đa Phúc', 'Giáo viên AI Toán ' + grade + ' | Đa Phúc')
      .replace('√49 <span>·</span> 2/3 <span>·</span> 180°', {
        6: '2³ <span>·</span> 3/4 <span>·</span> 90°',
        8: 'a² − b² <span>·</span> y = 2x + 1 <span>·</span> 360°',
        9: '√81 <span>·</span> y = x² <span>·</span> sin 30°'
      }[grade]);
    if (adapted !== source) writeFileSync(path, adapted);
  }
}

const db = new DatabaseSync(':memory:');
const schema = read('grade9/schema.sql');
db.exec(schema);
if (grade === '9') {
  const index = out + '/public/index.html';
  const html = read(index)
    .replace('Ôn kiến thức, luyện tập và theo dõi các bài em đã hoàn thành.',
      'Đăng nhập và chọn “Tự học vào 10” để ôn thi Hà Nội 2027 theo lộ trình 22 tuần.')
    .replace('<button type="button" class="quiet" data-view="catalog">',
      '<button type="button" class="quiet" data-view="study">Tự học vào 10</button>\n$&')
    .replace('<section id="catalog"', '<section id="study" class="course-view" hidden></section>\n$&')
    .replace('</head>', '<link rel="stylesheet" href="/study.css">\n</head>');
  assert(html.includes('data-view="study"') && html.includes('id="study"'));
  writeFileSync(index, html);
  for (const name of ['photos.mjs', 'view.mjs', 'review.mjs', 'topics.mjs', 'math.mjs', 'exam.mjs', 'designer.mjs', 'source.mjs']) {
    cpSync('grade9/study/' + name, out + '/public/study/' + name);
  }
  for (const name of ['pdf.min.mjs', 'pdf.worker.min.mjs']) {
    cpSync('node_modules/pdfjs-dist/build/' + name, out + '/public/study/' + name);
  }
  cpSync('node_modules/fflate/esm/browser.js', out + '/public/study/fflate.mjs');
  for (const name of ['pdfjs-dist', 'fflate']) cpSync('node_modules/' + name + '/LICENSE', out + '/public/study/' + name + '-LICENSE.txt');
  cpSync('grade9/study.css', out + '/public/study.css');
  const teacher = out + '/public/teacher/index.html';
  const review = read(teacher)
    .replace('</head>', '<link rel="stylesheet" href="/study.css">\n</head>')
    .replace('<button type="button" class="quiet" data-panel="results-panel">',
      '<button type="button" class="quiet" data-panel="review-panel">Duyệt đề tự học</button>\n' +
      '<button type="button" class="quiet" data-panel="photos-panel">Chấm bài ảnh</button>\n$&')
    .replace('<section id="results-panel"', '<section id="review-panel" class="panel workspace-panel" data-workspace-panel hidden></section>\n' +
      '<section id="photos-panel" class="panel workspace-panel" data-workspace-panel hidden></section>\n$&');
  assert(review.includes('data-panel="photos-panel"') && review.includes('id="photos-panel"'));
  writeFileSync(teacher, review);
  // Keep the grade 9 entry points and lazy imports on the same release across edge caches.
  for (const file of [index, teacher, out + '/public/app.mjs', ...['view','designer','source','review'].map(name => out + '/public/study/' + name + '.mjs')]) {
    writeFileSync(file, read(file).replace(/(app\.mjs|documents\.mjs|study\.css|study\/view\.mjs|photos\.mjs|review\.mjs|designer\.mjs)(?=['"])/g, '$1?v=import3'));
  }
  const headers = out + '/public/_headers';
  writeFileSync(headers, read(headers).replace("default-src 'self';", "default-src 'self'; img-src 'self' data:;"));
  for (const name of ['photos.mjs', 'imports.mjs', 'assignments.mjs', 'practice.mjs', 'study/plan.mjs', 'study/papers.mjs']) {
    cpSync('grade9/' + name, out + '/grade9/' + name);
  }
}
const statements = [];
function insert(table, fields) {
  const values = Object.values(fields).map(v => typeof v === 'number' ? v : "'" + v.replaceAll("'", "''") + "'");
  const sql = 'INSERT INTO ' + table + ' (' + Object.keys(fields).join(',') + ') VALUES (' + values.join(',') + ');';
  db.exec(sql);
  statements.push(sql);
}
function groups(name) {
  return read('grade' + grade + '/' + name + '.txt').trim().split(/^# /m).slice(1).map(group => group.trim().split(/\r?\n/));
}
let position = 0;
for (const [index, [chapter, ...lines]] of groups('course').entries()) {
  const topic = 'Chương ' + chapter;
  for (const line of lines) {
    const [title, theory, example, prompt, hint, explanation, short_answer] = line.split('|');
    const id = 'toan' + grade + '-bai-' + ++position;
    const content = ['Kiến thức cần nhớ\n' + theory, 'Ví dụ có lời giải\n' + example,
      'Luyện tập\n• Thông hiểu\nBài 1. ' + prompt + '\n• Hướng dẫn và đáp án\nBài 1. Gợi ý: ' + hint + '\n' + explanation].join('\n\n');
    const work = lessonWork(content);
    assert.equal(work.tasks.length, 1);
    assert.equal(work.tasks[0].solution, explanation);
    assert.equal(work.tasks[0].hint, hint);
    assert(!work.content.includes(explanation));
    insert('lessons', { id, title, topic, content, published: 1, volume: index < 5 ? 1 : 2, position, label: 'Bài ' + position });
    insert('questions', { id: id + '-bt', lesson_id: id, topic, prompt, hint, explanation, short_answer, choices: '[]', correct: 0, practice: 1 });
  }
}
for (const [i, [period, ...lines]] of groups('quizzes').entries()) {
  const id = 'toan' + grade + '-de-' + (i + 1);
  const ids = lines.map((line, j) => {
    const [prompt, a, b, c, d, explanation] = line.split('|');
    const choices = [a,b,c,d];
    assert.equal(new Set(choices).size, 4);
    const qid = id + '-c' + (j + 1);
    insert('questions', { id: qid, topic: period, prompt, choices: JSON.stringify(choices),
      correct: 'ABCD'.indexOf(['ABCDB', 'BCADB', 'CADBC', 'DACBD'][i][j]), explanation, practice: 0 });
    return qid;
  });
  assert.equal(ids.length, 5);
  insert('exams', { id, title: period + ' · Toán ' + grade + ' · Ôn tập nhanh', minutes: 15, question_ids: JSON.stringify(ids), published: 1 });
}
assert.equal(position, grade === '6' ? 37 : 32);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
mkdirSync(out + '/migrations', { recursive: true });
writeFileSync(out + '/migrations/0001_schema.sql', schema);
writeFileSync(out + '/migrations/0002_course.sql', statements.join('\n') + '\n');
const narration = read('grade9/narration.sql').replace('toan9-', 'toan' + grade + '-');
db.exec(narration);
assert.equal(db.prepare("SELECT count(*) AS n FROM lessons WHERE content LIKE '%Lời giảng%'").get().n, position);
writeFileSync(out + '/migrations/0003_narration.sql', narration);
const adminPassword = read('migrations/0017_admin_password.sql');
db.exec(adminPassword);
writeFileSync(out + '/migrations/0004_admin_password.sql', adminPassword);
if (grade === '9') {
  const study = read('grade9/study.sql');
  db.exec(study);
  writeFileSync(out + '/migrations/0005_study.sql', study);
  const photos = read('grade9/photos.sql');
  db.exec(photos);
  writeFileSync(out + '/migrations/0006_photos.sql', photos);
  const assignments = read('grade9/assignments.sql');
  db.exec(assignments);
  writeFileSync(out + '/migrations/0007_assignments.sql', assignments);
  const imports = read('grade9/imports.sql');
  db.exec(imports);
  writeFileSync(out + '/migrations/0008_imports.sql', imports);
}
db.close();
