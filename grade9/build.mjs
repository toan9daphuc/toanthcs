import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { lessonWork } from '../src/lesson-work.mjs';

const read = path => readFileSync(path, 'utf8');
const out = '.toan9';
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
    const adapted = source.replaceAll('Toán 7', 'Toán 9').replaceAll('lớp 7', 'lớp 9')
      .replace('class="brand" href="/"', 'class="brand" href="https://toanthayphuc.com/"')
      .replaceAll('href="/toan7/"', 'href="/"')
      .replaceAll('Lớp 7', 'Lớp 9').replaceAll('kntt7-', 'toan9-').replaceAll('toan7_session', 'toan9_session')
      .replace('Học sinh | Toán 9 Đa Phúc', 'Giáo viên AI Toán 9 | Đa Phúc')
      .replace('√49 <span>·</span> 2/3 <span>·</span> 180°', '√81 <span>·</span> y = x² <span>·</span> sin 30°');
    if (adapted !== source) writeFileSync(path, adapted);
  }
}

const db = new DatabaseSync(':memory:');
const schema = read('grade9/schema.sql');
db.exec(schema);
const statements = [];
function insert(table, fields) {
  const values = Object.values(fields).map(v => typeof v === 'number' ? v : "'" + v.replaceAll("'", "''") + "'");
  const sql = 'INSERT INTO ' + table + ' (' + Object.keys(fields).join(',') + ') VALUES (' + values.join(',') + ');';
  db.exec(sql);
  statements.push(sql);
}
function groups(name) {
  return read('grade9/' + name + '.txt').trim().split(/^# /m).slice(1).map(group => group.trim().split(/\r?\n/));
}
let position = 0;
for (const [index, [chapter, ...lines]] of groups('course').entries()) {
  const topic = 'Chương ' + chapter;
  for (const line of lines) {
    const [title, theory, example, prompt, hint, explanation, short_answer] = line.split('|');
    const id = 'toan9-bai-' + ++position;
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
  const id = 'toan9-de-' + (i + 1);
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
  insert('exams', { id, title: period + ' · Toán 9 · Ôn tập nhanh', minutes: 15, question_ids: JSON.stringify(ids), published: 1 });
}
assert.equal(position, 32);
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
mkdirSync(out + '/migrations', { recursive: true });
writeFileSync(out + '/migrations/0001_schema.sql', schema);
writeFileSync(out + '/migrations/0002_course.sql', statements.join('\n') + '\n');
const narration = read('grade9/narration.sql');
db.exec(narration);
assert.equal(db.prepare("SELECT count(*) AS n FROM lessons WHERE content LIKE '%Lời giảng%'").get().n, position);
writeFileSync(out + '/migrations/0003_narration.sql', narration);
const adminPassword = read('migrations/0017_admin_password.sql');
db.exec(adminPassword);
writeFileSync(out + '/migrations/0004_admin_password.sql', adminPassword);
db.close();
