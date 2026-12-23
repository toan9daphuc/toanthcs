import { showDrawing, validDrawingSet } from './drawings.mjs';

export function speakLesson(text, status) {
  if (!window.speechSynthesis) return status('Trình duyệt này chưa hỗ trợ đọc lời giảng.', 'error');
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'vi-VN';
  window.speechSynthesis.speak(speech);
}

const pointsFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const displayPoints = value => pointsFormat.format(value);

function richText(node, tag, plain, html, className = 'bank-question') {
  const item = node(tag, plain, className);
  if (html) item.innerHTML = html;
  return item;
}

function drawingPreview(node, drawing) {
  const preview = node('div');
  showDrawing(preview, drawing);
  return preview;
}

function paperLink(node, title, id, section) {
  const link = node('a', title, 'quiet paper-link');
  link.href = '/api/papers/' + encodeURIComponent(id) + '/' + section;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function examResult(result, teacher = false) {
  if (result.score != null) return displayPoints(result.score) + '/10 điểm';
  if (result.provisional_score != null) {
    const score = displayPoints(result.provisional_score) + '/10 điểm';
    return teacher ? 'Dự kiến ' + score + ' · Chờ giáo viên duyệt' : score;
  }
  if (result.ai_essay_max != null) return 'Phần tự luận đã chấm ' + displayPoints(result.ai_essay_score) + '/' +
    displayPoints(result.ai_essay_max) + ' điểm · Còn câu chưa chấm';
  const objectiveMax = Math.round((10 - result.essay_max) * 100) / 100;
  return (objectiveMax > 0 ? displayPoints(result.auto_score) + '/' + displayPoints(objectiveMax) + ' điểm tự động · ' : '') +
    (result.ai_pending ? 'AI đang chấm tự luận' : 'Chờ chấm tự luận');
}

export function setupClassroom({ el, api, node, button, deleteButton, onSubmit, queued, status, refreshDocuments, board, loadLessons, pauseLesson, openStudy }) {
  let generation = 0;

  if (document.body.dataset.role === 'teacher') {
    const form = el('question-form');
    const examForm = el('exam-form');
    const examEditor = el('exam-editor');
    let questions = [];
    let exams = [];
    let results = [];
    let bankDrawing = [];
    let examDrawings = {};
    const picker = el('exam-question-list');
    const picked = () => [...picker.querySelectorAll('input:checked')].map(input => input.value);

    function updatePicker() {
      const query = searchText(el('exam-search').value);
      const ids = picked();
      const checked = [...picker.children].filter(item => item.querySelector('input').checked);
      checked.forEach((item, index) => {
        const [up, down] = item.querySelectorAll('button');
        up.disabled = index === 0;
        down.disabled = index === checked.length - 1;
      });
      for (const item of picker.children) {
        const input = item.querySelector('input');
        item.hidden = !input.checked && !searchText(item.dataset.search).includes(query);
        item.querySelector('.actions').hidden = !input.checked;
      }
      const chosen = ids.map(id => questions.find(question => question.id === id)).filter(Boolean);
      const choice = chosen.filter(question => question.choices.length).length;
      const essay = chosen.filter(question => question.essay).length;
      const short = chosen.length - choice - essay;
      const split = essay && (choice || short) ? ' · 4 điểm phần chấm tự động + 6 điểm tự luận'
        : choice && short ? ' · 4 điểm trắc nghiệm + 6 điểm trả lời ngắn'
        : ids.length ? ' · 10 điểm, chia đều' : '';
      el('exam-summary').textContent = choice + ' câu trắc nghiệm · ' + short + ' câu trả lời ngắn · ' + essay + ' câu tự luận' + split;
      el('exam-preview').hidden = true;
    }

    function move(item, direction) {
      const checked = [...picker.children].filter(row => row.querySelector('input').checked);
      const other = checked[checked.indexOf(item) + direction];
      if (other) {
        if (direction < 0) other.before(item);
        else other.after(item);
        updatePicker();
      }
    }

    function editQuestion(question) {
      form.reset();
      for (const key of ['id', 'topic', 'prompt', 'explanation', 'hint', 'short_answer', 'correct', 'level']) {
        if (question) form.elements[key].value = question[key] ?? '';
      }
      form.elements.type.value = question ? questionType(question) : 'choice';
      for (let i = 0; i < 4; i++) form.elements['choice' + i].value = question?.choices[i] ?? '';
      form.elements.active.checked = question ? Boolean(question.active) : true;
      form.elements.practice.checked = Boolean(question?.practice);
      bankDrawing = question?.drawing ?? [];
      showDrawing(el('bank-drawing-preview'), bankDrawing);
      updateQuestionType();
    }

    function questionType(question) {
      return question.essay ? 'essay' : question.choices.length ? 'choice' : 'short';
    }

    function updateQuestionType() {
      const type = form.elements.type.value;
      const essay = type === 'essay';
      el('question-options').hidden = type !== 'choice';
      el('bank-answer').hidden = essay;
      form.elements.prompt.maxLength = essay ? 3500 : 1000;
      form.elements.explanation.maxLength = essay ? 9002 : 1500;
      if (essay) form.elements.practice.checked = false;
      form.elements.practice.disabled = essay;
    }

    function editExam(exam) {
      examForm.reset();
      el('exam-search').value = '';
      for (const key of ['id', 'title', 'minutes']) if (exam) examForm.elements[key].value = exam[key];
      examForm.elements.published.checked = Boolean(exam?.published);
      examDrawings = { ...exam?.drawings };
      const selected = exam?.question_ids || [];
      const ordered = [...selected.map(id => questions.find(q => q.id === id)).filter(Boolean),
        ...questions.filter(q => !selected.includes(q.id))];
      picker.replaceChildren(...ordered.filter(q => (!q.practice && q.active) || selected.includes(q.id))
        .map(q => {
          const label = node('label', '', 'check');
          const item = node('div', '', 'exam-picker-row');
          item.dataset.search = q.topic + ' ' + q.prompt;
          const input = node('input');
          input.type = 'checkbox';
          input.name = 'question_ids';
          input.value = q.id;
          input.checked = selected.includes(q.id);
          const prompt = richText(node, 'span', q.prompt, q.prompt_html);
          if (!q.active || q.practice) prompt.append(' (không khả dụng)');
          label.append(input, prompt);
          const controls = node('div', '', 'actions');
          const up = button('↑', () => move(item, -1));
          const down = button('↓', () => move(item, 1));
          up.setAttribute('aria-label', 'Đưa câu lên');
          down.setAttribute('aria-label', 'Đưa câu xuống');
          const preview = drawingPreview(node, examDrawings[q.id] ?? q.drawing);
          const draw = button('Vẽ hình', () => board.openDrawing(examDrawings[q.id] ?? q.drawing, drawing => {
            const drawings = { ...examDrawings, [q.id]: drawing };
            if (!validDrawingSet(drawings, pickerIds())) {
              status('Đề đã vượt quá dung lượng hình. Hãy xóa bớt nét vẽ.', 'error');
              return false;
            }
            examDrawings = drawings;
            showDrawing(preview, drawing);
            el('exam-preview').hidden = true;
          }));
          controls.append(up, down, draw);
          const question = node('div');
          question.append(label, preview);
          item.append(question, controls);
          return item;
        }));
      updatePicker();
    }

    const pickerIds = () => [...picker.querySelectorAll('input')].map(input => input.value);

    function row(title, description, action, html) {
      const item = node('li');
      const info = node('div');
      info.append(richText(node, 'strong', title, html), node('small', description));
      item.append(info);
      if (action) item.append(action);
      return item;
    }

    function renderBank() {
      const query = searchText(el('question-search').value);
      const type = el('filter-type').value;
      const level = el('filter-level').value;
      const purpose = el('filter-purpose').value;
      const rows = questions.filter(q => searchText(q.topic + ' ' + q.prompt + ' ' + q.id).includes(query) &&
        (!type || type === questionType(q)) &&
        (!level || level === String(q.level)) && (!purpose || purpose === String(q.practice)));
      el('question-records').replaceChildren(...rows.map(q => {
        const controls = node('div', '', 'actions record-actions');
        const open = (question) => { editQuestion(question); form.elements.topic.focus(); };
        const sharedCourse = !q.teacher_id && q.id.startsWith('kntt7-');
        if (q.teacher_id || q.lesson_id || sharedCourse) controls.append(button('Sửa', () => open(q)));
        controls.append(button('Nhân bản', () => open({ ...q, id: '' })));
        if (q.teacher_id || sharedCourse) controls.append(deleteButton('questions', q.id, 'câu hỏi', async () => {
          if (form.elements.id.value === q.id) editQuestion();
          await load();
        }));
        return row(q.prompt, q.topic + (q.practice ? ' · Luyện tập' : ' · Kiểm tra') +
          (q.essay ? ' · Tự luận' : '') + (q.active ? '' : ' · Đã ẩn') + (q.teacher_id ? '' : ' · Mẫu'), controls, q.prompt_html);
      }));
      if (!rows.length) el('question-records').append(node('li', 'Không tìm thấy câu hỏi.'));
    }

    function renderResults() {
      const query = searchText(el('results-search').value);
      const rows = results.filter(entry => searchText([entry.name, entry.class_name, entry.title].join(' ')).includes(query));
      el('exam-results').replaceChildren(...rows.map(entry => {
        const review = entry.essay_max > 0 ? button(entry.score != null ? 'Xem bài đã chấm' :
          entry.ai_essay_max != null ? 'Duyệt điểm AI' : 'Chấm tự luận') : null;
        if (review) review.onclick = queued(review, () => openGrading(entry.id));
        return row(entry.name + ' · ' + entry.class_name, entry.title + ' · ' + examResult(entry, true) +
          ' · ' + date(entry.submitted_at), review);
      }));
      if (!rows.length) el('exam-results').append(node('li', 'Chưa có kết quả phù hợp.'));
    }

    const gradingDialog = el('essay-grading');
    const gradingForm = el('essay-grading-form');
    let grading = null;
    async function openGrading(id) {
      const current = generation;
      const data = await api('teacher/results/attempts/' + id);
      if (current !== generation) return;
      grading = data;
      el('essay-grading-title').textContent = data.name + ' · ' + data.title;
      el('essay-grading-work').replaceChildren(...data.essays.map(essay => {
        const part = node('section', '', 'quiz-question');
        part.dataset.questionId = essay.id;
        const points = node('input');
        points.type = 'number';
        points.name = 'points';
        points.min = '0';
        points.max = essay.max;
        points.step = '0.01';
        points.required = true;
        points.value = essay.review?.points ?? essay.suggestion?.points ?? '';
        const pointsLabel = node('label', 'Điểm câu này / ' + displayPoints(essay.max));
        pointsLabel.append(points);
        const feedback = node('textarea');
        feedback.name = 'feedback';
        feedback.rows = 3;
        feedback.maxLength = 2500;
        feedback.value = essay.review?.feedback ?? essay.suggestion?.feedback ?? '';
        const feedbackLabel = node('label', 'Nhận xét và lời giải gửi học sinh');
        feedbackLabel.append(feedback);
        part.append(node('h3', essay.label), richText(node, 'p', '', essay.prompt_html), drawingPreview(node, essay.drawing),
          node('h4', 'Bài làm của học sinh'), node('p', essay.answer || (essay.answer_drawing?.length ? 'Chỉ nộp hình vẽ' : 'Bỏ trống'), 'bank-question'),
          drawingPreview(node, essay.answer_drawing), node('h4', 'Hướng dẫn chấm'), richText(node, 'p', '', essay.explanation_html));
        if (essay.suggestion) part.append(node('p', 'Điểm đề xuất ' + displayPoints(essay.suggestion.points) + '/' + displayPoints(essay.max), 'muted'));
        part.append(pointsLabel, feedbackLabel);
        return part;
      }));
      el('essay-grading-summary').textContent = 'Điểm tự động ' + displayPoints(data.auto_score) + ' · Tự luận tối đa ' + displayPoints(data.essay_max) +
        (data.score == null ? ' · ' + examResult(data, true) : ' · Tổng điểm đã lưu ' + displayPoints(data.score));
      gradingDialog.showModal();
    }
    el('close-essay-grading').onclick = () => gradingDialog.close();
    onSubmit('essay-grading-form', async () => {
      const current = generation;
      const review = grading;
      const reviews = [...gradingForm.querySelectorAll('[data-question-id]')].map(part => ({ id: part.dataset.questionId,
        points: part.querySelector('[name="points"]').valueAsNumber, feedback: part.querySelector('[name="feedback"]').value }));
      const { score } = await api('teacher/results/attempts/' + review.id, { reviews, revision: review.revision });
      if (current !== generation) return;
      const result = results.find(entry => entry.id === review.id);
      if (result) result.score = score;
      if (gradingDialog.open && grading === review) gradingDialog.close();
      renderResults();
      status('Đã lưu điểm và lời giải · ' + displayPoints(score) + '/10.');
    });

    async function load() {
      const current = generation;
      const result = await Promise.all([api('teacher/questions'), api('teacher/exams'), api('teacher/results')]);
      if (current !== generation) return;
      const ongoing = {
        id: examForm.elements.id.value, title: examForm.elements.title.value, minutes: examForm.elements.minutes.value,
        question_ids: picked(), published: examForm.elements.published.checked, drawings: examDrawings
      };
      [questions, exams, results] = result;
      renderBank();
      editExam(ongoing);
      renderExams();
      renderResults();
    }

    async function loadExamBank() {
      const current = generation;
      const latest = await api('teacher/exams', undefined, 15000);
      if (current !== generation) return;
      exams = latest;
      renderExams();
    }

    async function loadResults() {
      const current = generation;
      const latest = await api('teacher/results', undefined, 15000);
      if (current !== generation) return;
      results = latest;
      renderResults();
    }

    function renderExams() {
      el('exam-records').replaceChildren(...exams.map(exam => {
        const controls = node('div', '', 'actions record-actions');
        const open = value => {
          editExam(value);
          examEditor.showModal();
          examForm.elements.title.focus();
        };
        const remove = exam.teacher_id || exam.paper ? deleteButton('exams', exam.id, 'đề thi', async () => {
          if (examForm.elements.id.value === exam.id) editExam();
          await Promise.all([load(), ...(exam.bank_only ? [refreshDocuments()] : [])]);
        }) : null;
        if (exam.paper || exam.document_id) {
          controls.append(paperLink(node, 'Đề', exam.id, 'exam'), paperLink(node, 'Đáp án', exam.id, 'key'));
          if (exam.paper) controls.append(paperLink(node, 'Ma trận và đặc tả', exam.id, 'matrix'));
          controls.append(button('Sửa câu hỏi', () => {
            if (exam.document_id) {
              document.dispatchEvent(new CustomEvent('open-document-draft', { detail: exam.document_id }));
              return;
            }
            for (const id of ['filter-type', 'filter-level', 'filter-purpose']) el(id).value = '';
            el('question-search').value = exam.id + '-c';
            renderBank();
            document.querySelector('[data-panel="bank-panel"]').click();
            el('question-search').focus();
          }));
          const visibility = button(exam.published ? 'Ẩn với học sinh' : 'Hiện cho học sinh');
          visibility.onclick = queued(visibility, async () => {
            await api('teacher/exams/visibility', { id: exam.id, published: !exam.published });
            await loadExamBank();
          });
          controls.append(visibility);
          if (remove) controls.append(remove);
          const item = row(exam.title, exam.minutes + ' phút · ' + exam.question_ids.length + ' câu/ý · ' +
            (exam.document_id ? 'Soạn từ tài liệu' : 'Đề tham khảo') +
            (exam.published ? ' · Hiện với học sinh' : ' · Đã ẩn'), controls);
          item.dataset.examId = exam.id;
          return item;
        }
        if (exam.bank_only) {
          if (remove) controls.append(remove);
          return row(exam.title, 'Bản soạn gốc không còn trong Tài liệu đã soạn', controls);
        }
        if (exam.teacher_id) controls.append(button('Sửa', () => open(exam)));
        if (exam.teacher_id && exam.question_ids.length) controls.append(paperLink(node, 'Đề', exam.id, 'exam'), paperLink(node, 'Đáp án', exam.id, 'key'));
        controls.append(button('Nhân bản', () => open({ ...exam, id: '', published: false })));
        if (remove) controls.append(remove);
        return row(exam.title, exam.minutes + ' phút · ' + exam.question_ids.length + ' câu · ' +
          (exam.published ? 'Đã công bố' : 'Bản nháp') + (exam.teacher_id ? '' : ' · Mẫu'), controls);
      }));
      if (!exams.length) el('exam-records').append(node('li', 'Chưa có đề trong ngân hàng.'));
      const select = el('report-exam');
      const selection = select.value;
      const placeholder = node('option', 'Chọn đề');
      placeholder.value = '';
      select.replaceChildren(placeholder, ...exams.filter(exam => exam.teacher_id || exam.paper).map(exam => {
        const option = node('option', exam.title);
        option.value = exam.id;
        return option;
      }));
      select.value = [...select.options].some(option => option.value === selection) ? selection : '';
      if (select.value !== selection) clearReport();
    }

    function clearReport() {
      el('report-count').textContent = '';
      el('report-questions').replaceChildren();
    }

    el('report-exam').addEventListener('change', clearReport);
    el('load-report').onclick = queued(el('load-report'), async () => {
      const id = el('report-exam').value;
      if (!id) return;
      const current = generation;
      const report = await api('teacher/results/' + id);
      if (generation !== current || el('report-exam').value !== id) return;
      el('report-count').textContent = report.attempts + ' lượt nộp gần nhất';
      el('report-questions').replaceChildren(...report.questions.map(q =>
        row(q.prompt, q.wrong + ' sai · ' + q.blank + ' bỏ trống · ' + q.total + ' lượt gặp câu này')));
    });
    el('question-search').addEventListener('input', renderBank);
    for (const id of ['filter-type', 'filter-level', 'filter-purpose']) el(id).addEventListener('change', renderBank);
    el('results-search').addEventListener('input', renderResults);
    el('exam-search').addEventListener('input', updatePicker);
    picker.addEventListener('change', updatePicker);
    el('preview-exam').onclick = () => {
      if (!examForm.reportValidity()) return;
      const preview = el('exam-preview');
      const list = node('ol');
      for (const id of picked()) {
        const question = questions.find(q => q.id === id);
        const item = node('li');
        item.append(richText(node, 'span', question.prompt, question.prompt_html), drawingPreview(node, examDrawings[id] ?? question.drawing));
        if (question.choices.length) {
          const options = node('ol');
          options.type = 'A';
          options.append(...question.choices.map((choice, index) => richText(node, 'li', choice, question.choices_html?.[index])));
          item.append(options);
        }
        list.append(item);
      }
      preview.replaceChildren(node('h3', examForm.elements.title.value),
        node('p', examForm.elements.minutes.value + ' phút'), list);
      preview.hidden = false;
      preview.scrollIntoView({ block: 'nearest' });
    };
    form.elements.type.addEventListener('change', updateQuestionType);
    el('draw-bank-question').onclick = () => board.openDrawing(bankDrawing, drawing => {
      bankDrawing = drawing;
      showDrawing(el('bank-drawing-preview'), bankDrawing);
    });
    el('new-question').onclick = () => { editQuestion(); form.elements.topic.focus(); };
    el('new-exam').onclick = () => {
      editExam();
      examEditor.showModal();
      examForm.elements.title.focus();
    };
    el('close-exam-editor').onclick = () => examEditor.close();
    onSubmit('question-form', async data => {
      await api('teacher/questions', { ...data, drawing: bankDrawing, choices: [data.choice0, data.choice1, data.choice2, ...(data.choice3?.trim() ? [data.choice3] : [])],
        correct: Number(data.correct), level: Number(data.level), active: form.elements.active.checked,
        practice: form.elements.practice.checked });
      editQuestion();
      await load();
      status('Đã lưu câu hỏi.');
    });
    onSubmit('exam-form', async data => {
      const ids = picked();
      const drawings = Object.fromEntries(Object.entries(examDrawings).filter(([id]) => ids.includes(id)));
      await api('teacher/exams', { ...data, minutes: Number(data.minutes), published: examForm.elements.published.checked,
        question_ids: ids, drawings });
      if (examEditor.open) examEditor.close();
      editExam();
      await load();
      status('Đã lưu đề kiểm tra.');
    });
    return { load, loadExamBank, loadResults, reset() {
      generation++;
      board.reset();
      questions = [];
      exams = [];
      results = [];
      el('report-exam').replaceChildren();
      clearReport();
      for (const id of ['question-search', 'filter-type', 'filter-level', 'filter-purpose', 'results-search']) el(id).value = '';
      editQuestion();
      editExam();
      if (examEditor.open) examEditor.close();
      if (gradingDialog.open) gradingDialog.close();
      grading = null;
      for (const id of ['question-records', 'exam-records', 'exam-results']) el(id).replaceChildren();
    } };
  }

  let attempt = null;
  let examForm = null;
  let timer = null;
  let draftTimer = null;
  let saving = Promise.resolve();
  let view = 'catalog';
  let practiceTopics = [];
  let lessonRequest = 0;

  function answers(form) {
    return Object.fromEntries(Array.from(new FormData(form)).filter(([, value]) => value.trim())
      .map(([id, value]) => [id, ['text', 'textarea'].includes(form.elements[id].type) ? value.trim() : Number(value)]));
  }

  function quiz(questions, draft = {}, exam = null) {
    const form = node('form');
    const essayIds = exam ? questions.filter(question => question.essay).map(question => question.id) : [];
    questions.forEach((question, index) => {
      const fieldset = node('fieldset', '', 'quiz-question');
      const legend = node('legend', (question.label || 'Câu ' + (index + 1)) + '. ');
      const prompt = node('span', question.prompt, 'bank-question');
      if (question.prompt_html) prompt.innerHTML = question.prompt_html;
      legend.append(prompt);
      fieldset.append(legend);
      if (question.drawing?.length) fieldset.append(drawingPreview(node, question.drawing));
      if (question.choices.length) {
        question.choices.forEach((choice, choiceIndex) => {
          const label = node('label', '', 'check quiz-option');
          const input = node('input');
          input.type = 'radio';
          input.name = question.id;
          input.value = choiceIndex;
          input.checked = draft[question.id] === choiceIndex;
          const option = node('span', String.fromCharCode(65 + choiceIndex) + '. ');
          const content = node('span', choice, 'bank-question');
          if (question.choices_html) content.innerHTML = question.choices_html[choiceIndex];
          option.append(content);
          label.append(input, option);
          fieldset.append(label);
        });
      } else {
        const label = node('label', question.essay ? 'Bài làm tự luận' : 'Đáp án ngắn');
        const input = node(question.essay ? 'textarea' : 'input');
        input.name = question.id;
        if (question.essay) input.rows = 5;
        else input.type = 'text';
        input.maxLength = question.essay ? 2500 : 200;
        input.autocomplete = 'off';
        input.value = draft[question.id] ?? '';
        label.append(input);
        fieldset.append(label);
      }
      if (exam && question.essay) {
        const image = drawingPreview(node, exam.drawings[question.id]);
        const draw = button(exam.drawings[question.id]?.length ? 'Sửa hình bài làm' : 'Vẽ hình vào bài làm', () => {
          board.openDrawing(exam.drawings[question.id], drawing => {
            if (attempt !== exam || exam.submitting) return;
            const drawings = { ...exam.drawings };
            if (drawing.length) drawings[question.id] = drawing;
            else delete drawings[question.id];
            if (!validDrawingSet(drawings, essayIds)) {
              status('Bài làm đã vượt quá dung lượng hình. Hãy xóa bớt nét vẽ.', 'error');
              return false;
            }
            exam.drawings = drawings;
            draw.textContent = drawing.length ? 'Sửa hình bài làm' : 'Vẽ hình vào bài làm';
            showDrawing(image, drawing);
            form.dispatchEvent(new Event('input', { bubbles: true }));
            saveDraft().catch(error => status(error.message, 'error'));
          });
        });
        fieldset.append(draw, image);
      }
      if (question.hint) {
        const hint = node('details');
        hint.append(node('summary', 'Gợi ý làm bài'), node('p', question.hint));
        fieldset.append(hint);
      }
      form.append(fieldset);
    });
    return form;
  }

  function practice(target, questions, short) {
    target.replaceChildren();
    if (!questions.length) {
      target.append(node('p', 'Chưa có bài tập cho lựa chọn này.', 'muted'));
      return;
    }
    const form = quiz(questions);
    const result = node('div');
    result.setAttribute('aria-live', 'polite');
    if (short) {
      const label = node('label', 'Cách làm của em');
      const notes = node('textarea');
      notes.rows = 3;
      label.append(notes);
      form.prepend(label);
    }
    const submit = button('Kiểm tra đáp án', null, 'primary');
    submit.type = 'submit';
    const actions = node('div', '', 'actions');
    actions.append(submit, button('Làm lại', () => { form.reset(); result.replaceChildren(); }));
    form.append(actions, result);
    form.addEventListener('submit', queued(submit, async () => {
      const graded = await api('practice/check', { ids: questions.map(q => q.id), answers: answers(form), short });
      result.replaceChildren(...graded.map((q, i) => node('p',
        (i + 1) + '. ' + (q.isCorrect ? 'Đúng' : 'Đáp án: ' + (q.choices.length ? q.choices[q.correct] : q.short_answer)) +
        ' · ' + q.explanation)));
    }));
    target.append(form);
  }

  function options() {
    const levels = new Set(practiceTopics.filter(row => row.topic === el('practice-topic').value).map(row => row.level));
    for (const option of el('practice-level').options) option.disabled = !levels.has(Number(option.value));
    if (!levels.has(Number(el('practice-level').value))) el('practice-level').value = levels.values().next().value ?? '';
  }

  async function loadPractice() {
    const current = generation;
    practiceTopics = await api('practice');
    if (current !== generation) return;
    const topic = el('practice-topic');
    const previous = topic.value;
    topic.replaceChildren(...Array.from(new Set(practiceTopics.map(row => row.topic)), name => node('option', name)));
    if (Array.from(topic.options).some(option => option.value === previous)) topic.value = previous;
    options();
  }

  function saveDraft() {
    clearTimeout(draftTimer);
    if (!attempt || !examForm) return saving;
    const id = attempt.id;
    const data = answers(examForm);
    const drawings = attempt.drawings;
    const current = generation;
    saving = saving.catch(() => {}).then(() => {
      if (current !== generation || attempt?.id !== id) return;
      return api('exams/draft', { id, answers: data, drawings });
    });
    return saving;
  }

  async function submitExam() {
    const active = attempt;
    if (!active || active.submitting) return;
    const current = generation;
    active.submitting = true;
    const data = answers(examForm);
    board.close();
    clearInterval(timer);
    clearTimeout(draftTimer);
    try {
      const result = await api('exams/submit', { id: active.id, answers: data, drawings: active.drawings });
      if (attempt !== active) return;
      attempt = null;
      examForm = null;
      const history = await loadExams();
      const latest = history?.find(entry => entry.id === active.id) ?? result;
      if (current === generation && view === 'exams' && !attempt) status('Đã nộp bài · ' + examResult(latest) + '.');
    } catch (error) {
      if (attempt === active) active.submitting = false;
      throw error;
    }
  }

  function renderAttempt(data) {
    const work = el('exam-work');
    work.hidden = false;
    el('exam-list').hidden = true;
    const clock = node('p', '', 'progress');
    const answered = node('p', '', 'muted');
    const remaining = performance.now() + (data.deadline - data.serverTime) * 1000;
    const sorted = data.paper ? data.questions : [...data.questions.filter(q => q.choices.length), ...data.questions.filter(q => !q.choices.length)];
    const form = quiz(sorted, data.draft, data);
    if (!data.paper && sorted.some(q => q.choices.length)) form.prepend(node('h3', 'Phần I · Trắc nghiệm'));
    const shortIndex = sorted.findIndex(q => !q.choices.length);
    if (!data.paper && shortIndex >= 0) form.querySelectorAll('fieldset')[shortIndex].before(node('h3',
      shortIndex ? 'Phần II · Trả lời ngắn' : 'Trả lời ngắn'));
    attempt = data;
    examForm = form;
    const submit = button('Nộp bài kiểm tra', null, 'primary');
    submit.type = 'submit';
    if (sorted.some(question => question.essay)) form.append(node('p',
      'AI chấm phần tự luận dựa trên bài viết và mô tả hình vẽ. Em hãy ghi rõ cách dựng và lập luận khi cần.', 'muted'));
    form.append(submit);
    form.addEventListener('submit', queued(submit, submitExam));
    function updateAnswered() {
      const answeredIds = new Set([...Object.keys(answers(form)), ...Object.keys(data.drawings)]);
      answered.textContent = 'Đã trả lời ' + answeredIds.size + '/' + sorted.length + ' câu';
    }
    updateAnswered();
    form.addEventListener('input', () => {
      updateAnswered();
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => saveDraft().catch(error => status(error.message, 'error')), 350);
    });
    const controls = node('div', '', 'actions');
    const drawing = button('Bảng vẽ nháp', board.openScratch);
    controls.append(button('Về danh sách đề', () => {
      work.hidden = true;
      el('exam-list').hidden = false;
      saveDraft().catch(error => status(error.message, 'error'));
    }), drawing);
    work.replaceChildren(node('h3', data.title), clock, answered, controls, form);
    clearInterval(timer);
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((remaining - performance.now()) / 1000));
      clock.textContent = 'Còn ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      if (!seconds) submitExam().catch(error => {
        el('exams').hidden = false;
        work.hidden = false;
        status(error.message, 'error');
      });
    };
    timer = setInterval(tick, 250);
    tick();
  }

  function renderReview(result, review) {
    const questions = [...review.objective, ...review.essays].sort((a, b) => a.index - b.index);
    result.replaceChildren(...questions.map(question => {
      const part = node('section', '', 'review-question');
      const essay = question.max != null;
      const graded = !essay || question.points != null;
      const correct = essay ? question.points === question.max : question.isCorrect;
      const partial = essay && !correct && question.points > 0;
      const verdict = !graded ? 'Chưa chấm' : correct ? 'Đúng' : partial ? 'Đúng một phần' : 'Sai';
      const points = essay && graded ? ' · ' + displayPoints(question.points) + '/' + displayPoints(question.max) + ' điểm' : '';
      const heading = node('h4', question.label + ' · ');
      heading.append(node('span', verdict + points, !graded || partial ? 'muted' : correct ? 'review-correct' : 'review-wrong'));
      part.append(heading, richText(node, 'p', '', question.prompt_html));
      if (question.drawing?.length) part.append(drawingPreview(node, question.drawing));
      const answer = node('p');
      answer.append(node('strong', 'Bài làm của em '));
      if (essay) {
        answer.append(node('span', question.answer || (question.answer_drawing?.length ? 'Hình vẽ' : 'Bỏ trống'), 'bank-question'));
      } else {
        answer.append(richText(node, 'span', 'Bỏ trống', question.chosen_html));
      }
      part.append(answer);
      if (question.answer_drawing?.length) part.append(drawingPreview(node, question.answer_drawing));
      if (question.feedback_html) {
        const feedback = node('p');
        feedback.append(node('strong', 'Nhận xét '), richText(node, 'span', '', question.feedback_html));
        part.append(feedback);
      }
      const solution = question.correct_html || question.solution_html;
      if (solution) {
        const key = node('p');
        key.append(node('strong', essay ? 'Lời giải tham khảo ' : 'Đáp án đúng ', 'review-correct'),
          richText(node, 'span', '', solution));
        part.append(key);
      }
      return part;
    }));
    if (review.teacher_reviewed) {
      result.append(node('p', 'Đã được giáo viên đánh giá', 'review-note'));
    } else if (review.ai_essay_max != null) {
      result.append(node('p', 'Bài tự luận được AI chấm, giáo viên chưa đánh giá lại', 'review-note'));
    }
  }

  function historyEntry(entry) {
    const details = node('details', '', 'quiz-question exam-review');
    const description = review => entry.title + ' · ' + examResult(review) + ' · ' + date(entry.submitted_at);
    const summary = node('summary', description(entry));
    const result = node('div');
    const path = 'exams/results/' + encodeURIComponent(entry.id);
    details.append(summary, result);
    let revision = 0;
    async function refreshDetails() {
      const request = ++revision;
      if (!details.open) return;
      if (!result.childElementCount) result.textContent = 'Đang tải bài làm…';
      try {
        const review = await api(path);
        if (request !== revision || !details.open || !details.isConnected) return;
        summary.textContent = description(review);
        renderReview(result, review);
      } catch (error) {
        if (request === revision && details.open) result.replaceChildren(node('p', error.message));
      }
    }
    details.addEventListener('toggle', refreshDetails);
    async function watchEssay() {
      for (let check = 0; check < 15; check++) {
        await new Promise(resolve => setTimeout(resolve, 3000));
        if (!details.isConnected || view !== 'exams') return;
        const updated = await api(path + '/status', undefined, 7500).catch(() => null);
        if (!updated || updated.ai_pending) continue;
        if (!details.isConnected || view !== 'exams') return;
        summary.textContent = description(updated);
        if (details.open) await refreshDetails();
        if (details.isConnected && view === 'exams' && !attempt) status(examResult(updated) + '.');
        return;
      }
    }
    if (entry.ai_pending) void watchEssay();
    return details;
  }

  async function loadExams() {
    const current = generation;
    const { exams, history } = await api('exams');
    if (current !== generation) return;
    const list = el('exam-list');
    const rows = exams.map(exam => {
      const row = node('div', '', 'course-row');
      const details = node('div');
      details.append(node('strong', exam.title), node('small',
        (exam.minutes ? exam.minutes + ' phút · ' : '') + exam.total + (exam.paper ? ' câu/ý' : ' câu')));
      const control = button(exam.attempt_id ? 'Tiếp tục' : 'Bắt đầu làm bài');
      control.onclick = queued(control, async () => {
        if (attempt && attempt.id !== exam.attempt_id) throw new Error('Hãy nộp đề đang làm trước khi mở đề khác.');
        if (attempt?.id === exam.attempt_id) {
          el('exam-work').hidden = false;
          list.hidden = true;
          return;
        }
        const current = generation;
        const data = await api('exams/start', { id: exam.id });
        if (current === generation) renderAttempt(data);
      });
      row.append(details, control);
      return row;
    });
    list.replaceChildren(node('p', exams.length ? 'Đồng hồ bắt đầu khi em chọn Bắt đầu làm bài.' :
      'Chưa có đề được công bố.'), ...rows);
    if (history.length) list.append(node('h3', 'Lịch sử kiểm tra'), ...history.map(historyEntry));
    if (!attempt) {
      el('exam-work').replaceChildren();
      el('exam-work').hidden = true;
      list.hidden = false;
    }
    return history;
  }

  function switchView(target) {
    view = target;
    for (const panel of document.querySelectorAll('#workspace > .course-view, #lesson-detail')) panel.hidden = panel.id !== target;
    for (const tab of document.querySelectorAll('[data-view]')) {
      tab.setAttribute('aria-pressed', String(tab.dataset.view === target || (target === 'lesson-detail' && tab.dataset.view === 'catalog')));
    }
    if (target !== 'lesson-detail') window.speechSynthesis?.cancel();
  }

  for (const tab of document.querySelectorAll('[data-view]')) tab.onclick = queued(tab, async () => {
    if (view === 'lesson-detail') await pauseLesson();
    switchView(tab.dataset.view);
    if (view === 'study') await openStudy();
    if (view === 'catalog') await loadLessons(true);
    if (view === 'practice') await loadPractice();
    if (view === 'exams') await loadExams();
  });
  for (const id of ['back-lessons', 'pause-lesson']) {
    el(id).onclick = queued(el(id), async () => {
      const pause = id === 'pause-lesson';
      await pauseLesson(pause);
      switchView('catalog');
      el('lesson-search').focus();
      await loadLessons(true);
      if (pause) status('Đã lưu vị trí và bài đang làm. Chọn Học tiếp để quay lại.');
    });
  }
  el('practice-topic').onchange = options;
  onSubmit('practice-form', async ({ topic, level }) => {
    const current = generation;
    const questions = await api('practice/start', { topic, level: Number(level) });
    if (current === generation) practice(el('practice-work'), questions, true);
  });
  switchView('catalog');

  return {
    reset() {
      generation++;
      lessonRequest++;
      el('study')?.replaceChildren();
      clearTimeout(draftTimer);
      clearInterval(timer);
      attempt = null;
      examForm = null;
      practiceTopics = [];
      switchView('catalog');
      board.reset();
      el('lesson-search').value = '';
      el('lesson-volume').value = '';
      for (const id of ['lesson-content', 'lesson-exercise', 'practice-work', 'exam-list', 'exam-work']) el(id).replaceChildren();
    },
    async lesson(lesson) {
      const request = ++lessonRequest;
      switchView('lesson-detail');
      const target = el('lesson-exercise');
      target.replaceChildren();
      const questions = await api('practice/start', { lesson_id: lesson.id });
      if (request !== lessonRequest || view !== 'lesson-detail' || !questions.length) return;
      const exercises = questions.filter(question => !question.application);
      const application = questions.filter(question => question.application);
      for (const [heading, list, short] of [['Luyện tập', exercises, false], ['Vận dụng', application, true]]) {
        if (!list.length) continue;
        const section = node('section', '', 'lesson-block');
        const work = node('div');
        section.append(node('h3', heading), work);
        target.append(section);
        practice(work, list, short);
      }
    }
  };
}

export function searchText(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd').trim();
}

function date(seconds) {
  return new Date(seconds * 1000).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
}
