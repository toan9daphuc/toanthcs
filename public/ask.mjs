const root = document.querySelector('[data-free-tutor]').attachShadow({ mode: 'open' });
root.innerHTML = `
  <link rel="stylesheet" href="/ask.css">
  <button id="ask" aria-haspopup="dialog" aria-controls="tutor">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 18a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-6 4Z"/><path d="M7 9h10M7 13h6"/></svg>
    Hỏi giáo viên AI <small>Miễn phí</small>
  </button>
  <dialog id="tutor" aria-labelledby="ask-title">
    <form method="dialog"><button aria-label="Đóng" class="close">×</button></form>
    <h2 id="ask-title">Hỏi giáo viên AI</h2>
    <p>Tra cứu 138 bài Toán lớp 6 đến lớp 9, tính phân số hoặc giải phương trình bậc nhất, bậc hai. Câu hỏi được xử lý miễn phí trên thiết bị của em.</p>
    <form id="question">
      <label for="prompt">Câu hỏi của em</label>
      <textarea id="prompt" rows="3" required autofocus maxlength="600" placeholder="Ví dụ: Giải phương trình 2x + 5 = 17"></textarea>
      <div class="examples">
        <button type="button">Cộng hai phân số thế nào?</button>
        <button type="button">Đường trung bình của tam giác là gì?</button>
        <button type="button">x² − 5x + 6 = 0</button>
        <button type="button">Góc nội tiếp là gì?</button>
      </div>
      <button class="send">Gửi câu hỏi</button>
    </form>
    <section id="reply" aria-live="polite" tabindex="-1"></section>
  </dialog>
`;
const dialog = root.querySelector('#tutor');
const input = root.querySelector('#prompt');
const reply = root.querySelector('#reply');
root.querySelector('#ask').onclick = () => dialog.showModal();
dialog.addEventListener('close', () => {
  input.value = '';
  reply.textContent = '';
});
root.querySelector('.examples').onclick = event => {
  if (event.target.matches('button')) {
    input.value = event.target.textContent;
    input.focus();
    reply.textContent = '';
  }
};
root.querySelector('#question').onsubmit = async event => {
  event.preventDefault();
  if (!input.value.trim()) return input.focus();
  try {
    const { answer } = await import('./free-tutor.mjs');
    reply.textContent = answer(input.value);
  } catch {
    reply.textContent = 'Chưa tải được bài học. Em kiểm tra kết nối và thử lại nhé.';
  }
  reply.focus();
  reply.scrollIntoView({ block: 'nearest' });
};
