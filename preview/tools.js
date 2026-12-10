'use strict';

{
  // On a computer, show this page in a phone-sized frame. The button is hidden on narrow screens.
  const editing = new URLSearchParams(location.search).has('edit');
  document.querySelector('[data-phone]').addEventListener('click', () => {
    // The mobile preview runs its own player while its dialog is open.
    document.querySelector('audio[data-bgm]')?.pause();
    const frame = document.createElement('dialog');
    frame.className = 'phone-frame';
    frame.innerHTML = '<button type="button" class="phone-close" aria-label="모바일 화면 닫기">×</button><iframe title="모바일 화면"></iframe>';
    frame.querySelector('iframe').src = location.href;
    const shut = () => {
      frame.remove();
      // Edits made inside the frame were saved; reload so this page shows them too.
      if (editing) location.reload();
      else document.dispatchEvent(new Event('wedding-phone-closed'));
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
  // Coming back from an edition in edit mode keeps the switch on.
  if (editing) editSwitch?.click();

  // On the collection, what edit mode changed in every edition, copied in one go.
  const edits = document.querySelector('.edits');
  if (edits) {
    let gathered;
    // Gathered each time the page shows, back from an edition too, so a tap copies at once.
    addEventListener('pageshow', async () => {
      gathered = await gatherEdits();
      edits.querySelector('ul').replaceChildren(...gathered.summary.map(text => Object.assign(document.createElement('li'), { textContent: text })));
      const files = edits.querySelector('.edits-files');
      files.textContent = `${gathered.files}은 복사되지 않으니 따로 보내주세요.`;
      files.hidden = !gathered.files;
      edits.hidden = !gathered.text;
    });
    edits.querySelector('[data-copy-edits]').addEventListener('click', async () => {
      if (await copyText(gathered.text)) say('복사했어요. 청첩장을 만들어준 분께 보내주세요.');
      else window.prompt('아래 내용을 길게 눌러 복사해 주세요.', gathered.text);
    });
  }
}
