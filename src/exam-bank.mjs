function multipleChoice(question) {
  const lines = question.luaChon.trim().split(/\r?\n/).filter(line => line.trim());
  const options = lines.map(line => line.trim().match(/^([A-D])[.):]\s*(\S.*)$/i));
  const answer = question.dapAn.trim();
  if (options.length !== 4 || options.some((option, index) =>
    option?.[1].toUpperCase() !== 'ABCD'[index])) return null;
  const choices = options.map(option => option[2]);
  const label = answer.match(/^(?:đáp án\s*:?\s*)?([A-D])[.)]?$/i);
  const correct = label ? 'ABCD'.indexOf(label[1].toUpperCase()) : choices.indexOf(answer);
  if (correct < 0 || (!label && choices.lastIndexOf(answer) !== correct)) return null;
  return { choices, correct };
}

export async function syncExam(db, data, field, fail) {
  const sourceId = field(data, 'id', 36, 36).toLowerCase();
  const revision = Date.parse(data.capNhat);
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(sourceId) ||
      !Number.isSafeInteger(revision) || revision < 1 ||
      data.loai !== 'de' || !['Đã duyệt', 'Trong thùng rác'].includes(data.trangThai)) {
    fail(400, 'Bản ghi ngân hàng đề không hợp lệ.');
  }
  const id = 'bank-' + sourceId;
  const published = data.trangThai === 'Đã duyệt';
  const title = field(data, 'tieuDe', 1, 180);
  const duration = /^(\d{1,3})(?:\s*phút)?$/i.exec(field(data, 'thoiGian', 0, 30));
  const minutes = Number(duration?.[1]);
  let preview = !(minutes >= 1 && minutes <= 180);
  const questions = [];
  if (published) {
    if (!Array.isArray(data.cauHoi) || data.cauHoi.length < 1 || data.cauHoi.length > 40) {
      fail(400, 'Số câu trong đề không hợp lệ.');
    }
    for (const [index, question] of data.cauHoi.entries()) {
      if (question?.daDuyet !== true || !['trac-nghiem', 'tu-luan'].includes(question.loai)) {
        fail(400, 'Đề còn câu chưa duyệt hoặc có loại câu hỏi không hợp lệ.');
      }
      const prompt = field(question, 'deBai', 1, 6000);
      const options = field(question, 'luaChon', 0, 3000);
      const answer = field(question, 'dapAn', 1, 2000);
      const explanation = field(question, 'loiGiai', 1, 9000);
      const multiple = question.loai === 'trac-nghiem' && multipleChoice({ luaChon: options, dapAn: answer });
      if (!multiple) preview = true;
      questions.push({
        id: String(index + 1), prompt: !multiple && options ? prompt + '\n' + options : prompt,
        choices: multiple?.choices ?? [], correct: multiple?.correct, explanation
      });
    }
  }
  await db.prepare(`INSERT INTO exams (id, title, minutes, question_ids, published, published_questions, bank_revision, bank_preview)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET title = excluded.title, minutes = excluded.minutes,
      question_ids = excluded.question_ids, published = excluded.published,
      published_questions = excluded.published_questions, bank_revision = excluded.bank_revision,
      bank_preview = excluded.bank_preview
    WHERE exams.deleted_at IS NULL AND exams.bank_revision < excluded.bank_revision`)
    .bind(id, title, minutes >= 1 && minutes <= 180 ? minutes : 1, JSON.stringify(questions.map(question => question.id)),
      Number(published), JSON.stringify(questions), revision, Number(preview)).run();
}
