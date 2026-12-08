'use strict';

{
  // On a computer, show this page in a phone-sized frame. The button is hidden on narrow screens.
  const editing = new URLSearchParams(location.search).has('edit');
  document.querySelector('[data-phone]').addEventListener('click', () => {
    const frame = document.createElement('dialog');
    frame.className = 'phone-frame';
    frame.innerHTML = '<button type="button" class="phone-close" aria-label="모바일 화면 닫기">×</button><iframe title="모바일 화면"></iframe>';
    frame.querySelector('iframe').src = location.href;
    const shut = () => {
      frame.remove();
      // Edits made inside the frame were saved; reload so this page shows them too.
      if (editing) location.reload();
    };
    frame.querySelector('.phone-close').addEventListener('click', shut);
    frame.addEventListener('close', shut); // Esc
    document.body.append(frame);
    frame.showModal();
  });

  // On the collection, the edit switch makes every edition open in edit mode.
  const editSwitch = document.querySelector('[data-edit-switch]');
  const shelfHeading = document.querySelector('.shelf-heading');
  const shelfTitle = shelfHeading?.textContent;
  editSwitch?.addEventListener('click', () => {
    const on = editSwitch.getAttribute('aria-pressed') !== 'true';
    editSwitch.setAttribute('aria-pressed', on);
    shelfHeading.textContent = on ? '편집할 시안을 고르세요' : shelfTitle;
    for (const link of document.querySelectorAll('.shelf a')) {
      const address = new URL(link.href);
      if (on) address.searchParams.set('edit', '');
      else address.searchParams.delete('edit');
      link.href = address;
    }
  });
}
