'use strict';

const statusNote = document.querySelector('.share-status');
let statusTimer;
function say(message) {
  clearTimeout(statusTimer);
  statusNote.textContent = message;
  statusTimer = setTimeout(() => { statusNote.textContent = ''; }, 2400);
}

async function shareLink(event) {
  const url = document.querySelector('meta[property="og:url"]').content;
  if (event.currentTarget.hasAttribute('data-share') && navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    say('링크를 복사했어요.');
  } catch {
    window.prompt('이 주소를 복사해 주세요.', url);
  }
}
document.querySelectorAll('[data-copy], [data-share]').forEach(button => {
  button.addEventListener('click', shareLink);
});
