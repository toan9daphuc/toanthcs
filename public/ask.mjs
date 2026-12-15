const dialog = document.querySelector('#tutor');
const input = document.querySelector('#prompt');
const reply = document.querySelector('#reply');
document.querySelector('#ask').onclick = () => dialog.showModal();
dialog.addEventListener('close', () => {
  input.value = '';
  reply.textContent = '';
});
document.querySelector('.examples').onclick = event => {
  if (event.target.matches('button')) {
    input.value = event.target.textContent;
    input.focus();
    reply.textContent = '';
  }
};
document.querySelector('#question').onsubmit = async event => {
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
