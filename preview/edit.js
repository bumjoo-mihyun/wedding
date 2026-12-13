'use strict';

// Opened with ?edit, each edition lets the couple try its own wording, fonts and photos.
// Changes stay in this browser until "보내기" copies every edition's changes as one text for whoever publishes the page.
if (new URLSearchParams(location.search).has('edit')) {
  const theme = document.body.className;
  const storageKey = 'wedding-edit:' + theme;
  const state = loadEdits(theme);
  // Each change is remembered, so Ctrl+Z (⌘Z on a Mac) takes it back and Ctrl+Shift+Z or Ctrl+Y brings it again
  // (see the end). Typing in one piece of wording, or running through the colour picker, counts as one change.
  const undoSteps = [];
  const redoSteps = [];
  let lastSaved;
  let lastRun;
  function save(run) {
    const now = JSON.stringify(state);
    if (now === lastSaved) return;
    localStorage.setItem(storageKey, now);
    const continuing = run && lastRun?.name === run && Date.now() - lastRun.at < 1500;
    if (lastSaved !== undefined && !continuing) undoSteps.push(lastSaved);
    redoSteps.length = 0;
    lastRun = run && { name: run, at: Date.now() };
    lastSaved = now;
  }
  const root = document.documentElement;
  const previewing = () => root.classList.contains('edit-preview');
  root.classList.add('editing');
  document.querySelector('.top-links a').search = 'edit';

  // The panel at the bottom shows one part at a time: the main buttons, or the font, menu or sending part.
  const panel = document.createElement('aside');
  panel.className = 'edit-panel';
  panel.setAttribute('aria-label', '편집 도구');
  panel.innerHTML = `
    <div data-mode="main">
      <p class="edit-note" role="status"></p>
      <div class="edit-actions">
        <button type="button" data-open="style">폰트·색</button>
        <button type="button" data-preview>손님 화면</button>
        <button type="button" data-open="more">더보기</button>
        <button type="button" class="edit-primary" data-open="send">보내기</button>
      </div>
    </div>
    <div data-mode="style" hidden>
      <div class="edit-sheet-head">
        <div class="edit-tabs">
          <button type="button" data-style="schemes" hidden>테마</button>
          <button type="button" data-style="fonts">폰트</button>
          <button type="button" data-style="inks">글자색</button>
          <button type="button" data-style="papers">배경색</button>
        </div>
        <button type="button" class="edit-primary" data-open="main">완료</button>
      </div>
      <div class="edit-chips"></div>
      <p class="edit-note" data-style-hint></p>
      <div class="edit-font-list"></div>
      <div class="edit-scheme-list" hidden></div>
      <div class="edit-swatches" data-style-swatches hidden></div>
    </div>
    <div data-mode="more" hidden>
      <div class="edit-sheet-head"><strong>더보기</strong><button type="button" data-open="main">닫기</button></div>
      <button type="button" class="edit-item" data-open="gallery-button">갤러리<small>사진을 추가하고 행마다 몇 장씩 놓을지, 사진 아래 '더보기' 버튼의 모양과 펼치는 움직임을 골라요.</small></button>
      <button type="button" class="edit-item" data-guide>사용법 다시 보기</button>
      <button type="button" class="edit-item" data-reset>처음부터 다시 하기<small>이 시안이나 모든 시안의 고친 내용을 지우고 편집을 이어 가요.</small></button>
      <button type="button" class="edit-item edit-danger" data-leave>편집 모드 종료<small>고친 내용을 모두 지우고 원래 청첩장으로 돌아가요.</small></button>
    </div>
    <div data-mode="gallery-button" hidden>
      <div class="edit-sheet-head">
        <div class="edit-tabs">
          <button type="button" data-button-tab="arrange">사진 배치</button>
          <button type="button" data-button-tab="looks">버튼 모양</button>
          <button type="button" data-button-tab="motion">펼치는 움직임</button>
        </div>
        <button type="button" class="edit-primary" data-open="main">완료</button>
      </div>
      <div class="edit-looks"></div>
      <div class="edit-arrange" hidden>
        <button type="button" class="edit-wide" data-add-photos>사진 추가</button>
        <button type="button" class="edit-wide" data-apply-all>다른 시안에도 이 사진 배치 적용</button>
        <div class="edit-motion-choices edit-row-ways">
          <button type="button" data-way="stack"><span>엇갈려 쌓기</span><small>시안 기본</small></button>
          <button type="button" data-way="rows"><span>행마다 정하기</span><small>한 행에 2장 또는 3장</small></button>
        </div>
        <div class="edit-rows" hidden></div>
      </div>
      <div class="edit-motion" hidden>
        <small>속도</small><div class="edit-motion-choices" data-motion="speed"></div>
        <small>움직임</small><div class="edit-motion-choices" data-motion="ease"></div>
        <button type="button" class="edit-wide" data-try>손님 화면에서 눌러 보기</button>
      </div>
      <p class="edit-note" data-button-hint></p>
    </div>
    <div data-mode="colors" hidden>
      <div class="edit-sheet-head">
        <div class="edit-tabs">
          <button type="button" data-paint="fonts">폰트·서식</button>
          <button type="button" data-paint="colors">글자색</button>
          <button type="button" data-paint="backgrounds">배경색</button>
        </div>
        <button type="button" class="edit-primary" data-open="main">완료</button>
      </div>
      <p class="edit-note" data-color-hint></p>
      <div class="edit-formats" role="group" aria-label="글자 서식">
        <fieldset class="edit-weight">
          <legend>글자 굵기</legend>
          <div>${[['', '기본'], ['400', '보통'], ['500', '중간'], ['600', '약간 굵게'], ['700', '굵게'], ['800', '매우 굵게']].map(([value, name]) =>
            `<label title="${name}"><input class="sr-only" type="radio" name="edit-weight" value="${value}" aria-label="${name}${value ? ' ' + value : ''}"><span>${value || name}</span></label>`).join('')}</div>
        </fieldset>
        <button type="button" data-format="italic"><i>기울임</i></button>
        <button type="button" data-format="underline"><u>밑줄</u></button>
      </div>
      <div class="edit-font-list" data-piece-fonts hidden></div>
      <div class="edit-swatches"></div>
    </div>
    <div data-mode="send" hidden>
      <div class="edit-sheet-head"><strong>고친 내용 보내기</strong><button type="button" data-open="main">닫기</button></div>
      <ul class="edit-summary"></ul>
      <p class="edit-note">모든 시안에서 고친 내용을 한 번에 복사해요. 복사한 뒤 청첩장을 만들어준 분께 보내주세요.</p>
      <p class="edit-send-files" hidden></p>
      <button type="button" class="edit-primary edit-wide" data-send>복사하기</button>
    </div>`;
  const returnButton = document.createElement('button');
  returnButton.type = 'button';
  returnButton.className = 'edit-return';
  returnButton.textContent = '편집으로 돌아가기';
  returnButton.hidden = true;
  document.body.append(panel, returnButton);
  function makeRoom() {
    const room = panel.offsetHeight + 'px';
    document.body.style.paddingBottom = room;
    root.style.scrollPaddingBottom = room;
  }
  new ResizeObserver(makeRoom).observe(panel);
  function open(mode) {
    for (const part of panel.querySelectorAll('[data-mode]')) part.hidden = part.dataset.mode !== mode;
    const leaving = root.classList.contains('edit-choosing-button') && mode !== 'gallery-button';
    root.classList.toggle('edit-choosing-button', mode === 'gallery-button');
    root.classList.toggle('edit-formatting', mode === 'colors');
    if (leaving) foldPhotosAtOnce(true); // every photo in view again, with the button reading 접기
    if (mode === 'style') showStyle();
    if (mode === 'send') prepareSending();
    if (mode === 'colors') showColors();
    if (mode === 'gallery-button') showGalleryButtons();
  }
  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-open]');
    if (button) open(button.dataset.open);
  });

  const note = panel.querySelector('.edit-note');
  const usualNote = '고친 내용은 이 기기에 자동으로 저장돼요.';
  let noteTimer;
  function tell(message, showFor = 4000) {
    note.textContent = message;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.textContent = usualNote; }, showFor);
  }
  note.textContent = usualNote;

  // One dialog serves the first-visit guide and the questions asked before anything is erased.
  const dialog = document.createElement('dialog');
  dialog.className = 'edit-dialog';
  document.body.append(dialog);
  function showDialog(html) {
    dialog.innerHTML = html;
    dialog.returnValue = '';
    dialog.showModal();
    return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue), { once: true }));
  }
  const ask = (title, message, yes) => showDialog(`
    <h2>${title}</h2><p>${message}</p>
    <form method="dialog"><button value="">취소</button><button value="yes" class="edit-dialog-danger">${yes}</button></form>`).then(answer => answer === 'yes');
  const storyTitle = document.querySelector('#story-title')?.textContent.trim() || '이야기';
  function showGuide() {
    showDialog(`
      <h2>이렇게 고쳐요</h2>
      <ol>
        <li><span><b>글자를 누르면</b> 바로 고칠 수 있어요. 위에 뜨는 버튼으로 그 글자만 크기와 색상을 바꾸고, ‘서식’에서 폰트와 굵기·기울임·밑줄을 골라요. 몇 글자만 바꾸려면 그 글자들을 선택한 뒤 버튼을 눌러요. 표지 글씨와 공유하기 버튼은 끌어서 바로 자리를 옮기고, 그림 글씨는 두 손가락으로 크기도 바꾸고 색상도 바꿔요. 전체 폰트와 색은 아래 '폰트·색'에서 한 번에 바꿔요.</span></li>
        <li><span><b>갤러리의 ‘사진 추가’</b>로 여러 장을 넣고, 꾹 누른 채 끌어서 순서를 옮겨요. 사진을 누르면 나오는 앞으로 · 뒤로 버튼도 써요. <span data-story></span> 사진은 '사진 바꾸기'로 청첩장 사진이나 이 기기의 사진을 고르고, 보일 부분을 정해요.</span></li>
        <li><span><b>다 고쳤으면 '보내기'</b>에서 '복사하기'를 누르고, 청첩장을 만들어준 분께 보내주세요. 다른 시안에서 고친 내용도 한 번에 복사돼요.</span></li>
      </ol>
      <p>고친 내용은 이 기기에만 저장되고 손님에게는 보이지 않아요. 잘못 고쳤으면 Ctrl+Z(맥은 ⌘Z)로 되돌려요. 편집 모드를 종료하면 고친 내용이 지워져요.</p>
      <form method="dialog"><button value="yes" class="edit-dialog-ok">시작하기</button></form>`);
    dialog.querySelector('[data-story]').textContent = `'${storyTitle}'`;
  }
  if (!localStorage.getItem('wedding-edit-guide')) {
    localStorage.setItem('wedding-edit-guide', 'seen');
    showGuide();
  }
  panel.querySelector('[data-guide]').addEventListener('click', () => {
    open('main');
    showGuide();
  });

  // Wording: every piece of visible text can be typed over, except the live countdown numbers, the calendar
  // and the gallery button, whose words follow it as it opens and closes. A note in small letters, like the story's
  // "첫 여행 to Sydney", stays one piece with its wording: its letters keep their smaller look (see below).
  // Each line is saved under its original wording, so the sent file reads as "before": "after".
  const fixed = '.top-links, .countdown, .days-left, table, .viewer, .opening, .sr-only, .invitation-footer, .more-photos, noscript';
  const isWords = node => node.nodeType === Node.TEXT_NODE && node.textContent.trim();
  const editables = [];
  function collect(element) {
    if (element.matches(fixed)) return;
    const nodes = [...element.childNodes];
    if (nodes.some(isWords) || element.querySelector(':scope > .edit-part')) {
      if ([...element.children].every(child => child.nodeName === 'BR' || child.nodeName === 'SMALL' && !child.children.length
        || child.matches('.days-left, .edit-part, .family-dot'))) {
        editables.push(element);
        return;
      }
      // Text mixed with elements, like "범주 <i>&</i> 미현": give each run of words its own span.
      for (const node of nodes.filter(isWords)) {
        const [, before, words, after] = node.textContent.match(/^(\s*)([\s\S]*?)(\s*)$/);
        const span = document.createElement('span');
        span.textContent = words;
        node.replaceWith(before, span, after);
      }
    }
    for (const child of element.children) collect(child);
  }
  collect(document.querySelector('.invitation'));

  // Lettering on the cover can be carried to another place, and lettering drawn as a picture resized too.
  // Each piece is saved under its original wording, moved by a share of the cover's width.
  const cover = document.querySelector('.cover');
  // The share button at the end can be carried too, anywhere on the invitation, and the gallery's 더보기 button
  // anywhere in the gallery. They do not grow with the screen, so they move by pixels.
  const shareButton = document.querySelector('.share-invite');
  const buttons = [shareButton, morePhotos];
  const movables = [...cover.querySelectorAll('.moon-words, .moon-names, .moon-date, .moon-place, .love-line, .camellia-cover h1, .garden-date, .forest-heading, .forest-imprint, .post-head > p, .address-lines, .film-meta, .negative p, .film-cover h1'), ...buttons];
  const moveKeys = new Map(movables.map(piece => [piece, piece === morePhotos ? galleryButtonKey // its words turn to 접기 and back
    : piece.alt ? piece.alt + ' 그림' : piece.textContent.replace(/\s+/g, ' ').trim()]));
  const drawnWords = movables.filter(piece => piece.nodeName === 'IMG');
  for (const piece of movables) piece.classList.add('edit-movable');
  for (const picture of drawnWords) {
    picture.dataset.edit = moveKeys.get(picture);
    picture.draggable = false;
  }
  const pieceOf = element => movables.find(piece => piece.contains(element));
  // The number of days left changes every day, so it cannot be typed over, but its size, font and colours can change
  // like any wording's. It sits in its sentence's wording as '[남은 날]', and its look is saved under a name of its own;
  // once the day has come, there is no number.
  const dayCounts = [...document.querySelectorAll('.days-left')];
  for (const count of dayCounts) count.dataset.edit = '남은 날 숫자';
  function applyMove(piece) {
    const [x, y] = state.moves[moveKeys.get(piece)] || [0, 0];
    const unit = buttons.includes(piece) ? 'px' : 'cqw';
    piece.style.translate = x || y ? `${x}${unit} ${y}${unit}` : '';
  }

  // Line breaks in the wording are <br>s, also inside letters given a look of their own (see below).
  const dayToken = '[남은 날]';
  const isDayCount = node => node.classList?.contains('days-left');
  const textOf = node => node.nodeName === 'BR' ? '\n' : node.nodeType === Node.TEXT_NODE ? node.textContent : Array.from(node.childNodes, child => isDayCount(child) ? dayToken : textOf(child)).join('');
  const readText = element => textOf(element).trim();
  const lines = text => text.split('\n').flatMap((line, i) => {
    const words = line.split(dayToken).flatMap((piece, j) => j ? [dayCounts[0], piece] : [piece]);
    return i ? [document.createElement('br'), ...words] : words;
  });
  function writeText(element, text) {
    element.replaceChildren(...lines(text));
    markFamilyDots(element);
  }

  // A few letters inside a piece of wording, picked by selecting them, can have a font, size and colours of their own.
  // They are drawn as spans in the wording, and saved as those letters with their look, and which time those
  // letters appear in the wording when they appear more than once.
  // 'small' marks letters of a note drawn smaller to begin with, which keep that look under any other.
  const lookNames = ['font', 'size', 'color', 'background', 'small', ...Object.keys(formats)];
  const sameLook = (a, b) => lookNames.every(name => (a?.[name] || '') === (b?.[name] || ''));
  // The wording as runs of letters, each with the look given to just those letters, or none.
  function runsOf(element) {
    const runs = [];
    for (const node of element.childNodes) {
      const text = isDayCount(node) ? dayToken : textOf(node);
      if (!text) continue;
      let look = node.classList?.contains('edit-part') ? Object.fromEntries(lookNames.filter(name => node.dataset[name]).map(name => [name, node.dataset[name]])) : null;
      if (look && !Object.keys(look).length) look = null;
      const last = runs.at(-1);
      if (last && sameLook(last.look, look)) last.text += text;
      else runs.push({ text, look });
    }
    return runs;
  }
  function paintPart(span) {
    const { font, size, color, background } = span.dataset;
    const family = fonts.get(font)?.[1];
    if (family) span.style.setProperty('font-family', `${family}, var(--serif)`, 'important');
    else span.style.removeProperty('font-family');
    if (span.nodeName === 'SMALL') sizeNote(span);
    else span.style.fontSize = size ? size / 100 + 'em' : '';
    span.style.color = color || '';
    span.style.backgroundColor = background || '';
    applyFormat(span, span.dataset);
  }
  // A note grows or shrinks from its own size, in pixels, so it is measured again when its wording's size changes.
  function sizeNote(note) {
    note.style.fontSize = '';
    if (note.dataset.size) note.style.fontSize = parseFloat(getComputedStyle(note).fontSize) * note.dataset.size / 100 + 'px';
  }
  function drawRuns(element, runs) {
    element.replaceChildren(...runs.flatMap(({ text, look }) => {
      if (!look) return lines(text);
      const span = document.createElement(look.small ? 'small' : 'span');
      span.className = 'edit-part';
      Object.assign(span.dataset, look);
      span.append(...lines(text));
      paintPart(span);
      return [span];
    }));
    markFamilyDots(element);
    element.querySelectorAll('small.edit-part').forEach(sizeNote); // measured once on the page
    element.querySelectorAll('.days-left').forEach(applySize);
  }
  // Letters from..to of the wording take on the change; a value of '' takes that part of their look away.
  function restyle(element, from, to, change) {
    const runs = [];
    let at = 0;
    for (const { text, look } of runsOf(element)) {
      const end = at + text.length;
      for (const [start, stop, inside] of [[at, Math.min(from, end), false], [Math.max(at, from), Math.min(to, end), true], [Math.max(at, to), end, false]]) {
        if (stop <= start) continue;
        let own = look;
        if (inside) {
          own = { ...look };
          for (const [name, value] of Object.entries(change)) {
            if (value) own[name] = String(value);
            else delete own[name];
          }
          if (!Object.keys(own).length) own = null;
        }
        const piece = text.slice(start - at, stop - at);
        const last = runs.at(-1);
        if (last && sameLook(last.look, own)) last.text += piece;
        else runs.push({ text: piece, look: own });
      }
      at = end;
    }
    drawRuns(element, runs);
  }
  const lookAt = (element, offset) => {
    let at = 0;
    for (const { text, look } of runsOf(element)) {
      at += text.length;
      if (offset < at) return look || {};
    }
    return {};
  };
  function partsOf(element) {
    return partsFrom(runsOf(element));
  }
  function partsFrom(runs) {
    const whole = runs.map(({ text }) => text).join('');
    const parts = [];
    let at = 0;
    for (const { text, look } of runs) {
      if (look && text.trim()) {
        let nth = 0;
        for (let found = whole.indexOf(text); found >= 0 && found <= at; found = whole.indexOf(text, found + 1)) nth++;
        parts.push({ text, ...(nth > 1 && { nth }), ...look });
      }
      at += text.length;
    }
    return parts;
  }
  // Letters looking as they did to begin with are saved as no change.
  function keepParts(element) {
    const key = element.dataset.edit;
    const parts = partsOf(element);
    if (JSON.stringify(parts) === JSON.stringify(originalParts.get(key) || [])) delete state.parts[key];
    else state.parts[key] = parts;
  }
  function* partRanges(whole, parts) {
    for (const { text, nth = 1, ...look } of parts || []) {
      let from = -1;
      for (let time = 0; time < nth; time++) {
        from = whole.indexOf(text, from + 1);
        if (from < 0) break;
      }
      if (from >= 0) yield { from, to: from + text.length, look };
    }
  }
  function applyParts(element) {
    const parts = state.parts[element.dataset.edit] ?? originalParts.get(element.dataset.edit);
    if (!parts && !element.querySelector('.edit-part')) return;
    const whole = textOf(element);
    drawRuns(element, [{ text: whole, look: null }]);
    for (const { from, to, look } of partRanges(whole, parts)) restyle(element, from, to, look);
    keepParts(element); // letters no longer in the wording let their look go
  }
  const seen = new Map();
  const originals = new Map();
  const originalParts = new Map();
  for (const element of editables) {
    for (const note of element.querySelectorAll('small')) {
      note.className = 'edit-part';
      note.dataset.small = '1';
    }
    for (const count of element.querySelectorAll('.days-left')) count.contentEditable = 'false'; // typed around, not into
    const original = readText(element);
    const wording = element.dataset.editOriginal ?? original;
    const occurrence = (seen.get(wording) || 0) + 1;
    seen.set(wording, occurrence);
    const key = occurrence > 1 ? `${wording} (${occurrence})` : wording;
    element.dataset.edit = key;
    originals.set(element, original);
    const parts = partsOf(element);
    if (parts.length) originalParts.set(key, parts);
    const hasOldNote = element.querySelector('small, .days-left')
      || theme === 'camellia' && element.matches('.milestone p') && element.querySelector('.edit-part');
    if (!(key in state.text) && !(key in state.parts) && hasOldNote) carryApart(element, key);
    if (key in state.text) writeText(element, state.text[key]);
    element.contentEditable = 'plaintext-only';
    element.addEventListener('input', () => {
      const text = readText(element);
      if (text === original) delete state.text[key];
      else state.text[key] = text;
      keepParts(element); // letters with a look of their own move along with the typing
      if (picked?.element === element) pick();
      save('typing ' + key);
    });
  }
  // A name and its note, or the words either side of the days left, were once pieces apart, saved under their own
  // wording: what was saved for them is carried into the one piece, the first piece's look as the whole's and the
  // others' as their letters'. Letters given a look within any of them are let go.
  function carryApart(element, key) {
    const looks = { font: state.fonts, size: state.sizes, color: state.colors, background: state.backgrounds };
    const pieces = [...element.childNodes].filter(node => node.matches?.('.edit-part') || isWords(node));
    const was = pieces.map(node => textOf(node).trim());
    if (!was.some(words => [state.text, ...Object.values(looks)].some(saved => words in saved))) return;
    for (const saved of Object.values(looks)) {
      if (was[0] in saved) saved[key] = saved[was[0]];
    }
    const runs = [];
    const add = (text, look) => {
      const last = runs.at(-1);
      if (text && last && sameLook(last.look, look)) last.text += text;
      else if (text) runs.push({ text, look });
    };
    for (const node of element.childNodes) {
      const index = pieces.indexOf(node);
      if (index < 0) {
        add(isDayCount(node) ? dayToken : textOf(node), null);
        continue;
      }
      const [words, whole] = [was[index], textOf(node)];
      const [before, after] = [whole.slice(0, whole.indexOf(words)), whole.slice(whole.indexOf(words) + words.length)];
      const base = Object.fromEntries(lookNames.filter(name => node.dataset?.[name]).map(name => [name, node.dataset[name]]));
      const own = Object.fromEntries(Object.entries(looks).filter(([, saved]) => index && saved[words]).map(([name, saved]) => [name, String(saved[words])]));
      const look = { ...base, ...own };
      const baseLook = Object.keys(base).length ? base : null;
      add(before, baseLook);
      add(state.text[words] ?? words, Object.keys(look).length ? look : null);
      add(after, baseLook);
    }
    const text = runs.map(run => run.text).join('').trim();
    if (text !== originals.get(element)) state.text[key] = text;
    const parts = partsFrom(runs);
    if (JSON.stringify(parts) !== JSON.stringify(originalParts.get(key) || [])) state.parts[key] = parts;
  }
  // Forget wording, sizes, fonts, colours and moves that no longer appear on the page.
  const onPage = new Set([...editables, ...drawnWords, ...dayCounts].map(element => element.dataset.edit));
  for (const saved of [state.text, state.sizes, state.fonts, state.colors, state.backgrounds, state.formats, state.parts]) {
    for (const key in saved) {
      if (!onPage.has(key)) delete saved[key];
    }
  }
  for (const key in state.moves) {
    if (![...moveKeys.values()].includes(key)) delete state.moves[key];
  }

  // Tapping a piece of wording or a gallery photo chooses it, and a small bar of tools appears just above:
  // letter size, font, colours and "원래대로" for wording, moving earlier or later for photos.
  // Font and colours open in the panel below, all for that piece alone.
  const gallery = document.querySelector('.photographs');
  const tools = document.createElement('div');
  tools.className = 'edit-tools';
  tools.hidden = true;
  tools.innerHTML = `
    <div data-for="text">
      <button type="button" data-step="-5">작게</button><output></output><button type="button" data-step="5">크게</button>
      <button type="button" data-fonts>서식</button><button type="button" data-colors>색상</button><button type="button" data-restore>원래대로</button>
    </div>
    <div data-for="photo">
      <button type="button" data-move="-1">← 앞으로</button><button type="button" data-move="1">뒤로 →</button>
    </div>
    <div data-for="place"><button type="button" data-button-look>모양 바꾸기</button><button type="button" data-restore>제자리로</button></div>`;
  document.body.append(tools);
  let chosen;
  let picked; // letters selected in the chosen wording (see below)
  const isPhoto = element => element.parentNode === gallery;
  const paintable = element => element && !isPhoto(element) && element.nodeName !== 'IMG';
  const tintable = element => drawnWords.includes(element); // lettering drawn as a picture takes a colour, but no font or box
  function applySize(element) {
    const size = state.sizes[element.dataset.edit];
    if (element.nodeName === 'IMG') {
      element.style.scale = size ? size / 100 : '';
      return;
    }
    element.style.fontSize = '';
    if (size) element.style.fontSize = parseFloat(getComputedStyle(element).fontSize) * size / 100 + 'px';
    element.querySelectorAll('small.edit-part').forEach(sizeNote);
    element.querySelectorAll('.days-left').forEach(applySize); // the number grows from its sentence's new size
  }
  // Lettering drawn as a picture is coloured by drawing its shape again in the colour picked.
  const drawnSources = new Map(drawnWords.map(picture => [picture, picture.src]));
  const drawnShapes = new Map();
  const tintsAsked = new Map();
  async function tint(picture) {
    const colour = state.colors[picture.dataset.edit];
    tintsAsked.set(picture, colour);
    if (!colour) {
      picture.src = drawnSources.get(picture);
      return;
    }
    if (!drawnShapes.has(picture)) {
      const shape = new Image();
      shape.src = drawnSources.get(picture);
      drawnShapes.set(picture, shape.decode().then(() => shape));
    }
    const shape = await drawnShapes.get(picture);
    if (tintsAsked.get(picture) !== colour) return; // another colour was picked meanwhile
    const canvas = Object.assign(document.createElement('canvas'), { width: shape.naturalWidth, height: shape.naturalHeight });
    const pen = canvas.getContext('2d');
    pen.drawImage(shape, 0, 0);
    pen.globalCompositeOperation = 'source-in';
    pen.fillStyle = colour;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    picture.src = canvas.toDataURL();
  }
  function applyColors(element) {
    if (tintable(element)) return tint(element);
    const key = element.dataset.edit;
    element.style.color = state.colors[key] || '';
    element.style.backgroundColor = state.backgrounds[key] || '';
    element.classList.toggle('edit-painted', key in state.backgrounds);
    applyFormat(element, state.formats[key]);
  }
  const changed = key => [state.text, state.sizes, state.fonts, state.colors, state.backgrounds, state.formats, state.parts].some(saved => key in saved);
  function placeTools() {
    tools.hidden = !chosen;
    if (!chosen) return;
    tools.dataset.kind = isPhoto(chosen) ? 'photo' : buttons.includes(chosen) ? 'place' : 'text';
    if (isPhoto(chosen)) {
      tools.querySelector('[data-move="-1"]').disabled = !chosen.previousElementSibling;
      tools.querySelector('[data-move="1"]').disabled = !chosen.nextElementSibling;
    } else if (buttons.includes(chosen)) {
      tools.querySelector('[data-for="place"] [data-restore]').disabled = !(moveKeys.get(chosen) in state.moves);
      tools.querySelector('[data-button-look]').hidden = chosen !== morePhotos;
    } else {
      const key = chosen.dataset.edit;
      const piece = pieceOf(chosen);
      const part = pickedIn(chosen);
      tools.querySelector('output').textContent = (part ? lookAt(chosen, part.from).size || 100 : state.sizes[key] || 100) + '%';
      tools.querySelector('[data-fonts]').hidden = chosen.nodeName === 'IMG';
      tools.querySelector('[data-restore]').disabled = part ? !hasLookWithin(chosen, part) : !changed(key) && !(piece && moveKeys.get(piece) in state.moves);
    }
    const box = chosen.getBoundingClientRect();
    const above = box.top - tools.offsetHeight - 8;
    tools.style.top = scrollY + (above < 4 ? box.bottom + 8 : above) + 'px';
    tools.style.left = scrollX + Math.max(4, Math.min(box.left + (box.width - tools.offsetWidth) / 2, root.clientWidth - tools.offsetWidth - 4)) + 'px';
  }
  let toldCarry = false;
  function choose(element) {
    chosen?.classList.remove('edit-chosen');
    if (picked && picked.element !== element) pick();
    chosen = element;
    chosen?.classList.add('edit-chosen');
    const piece = chosen && pieceOf(chosen);
    if (piece && !toldCarry) {
      toldCarry = true;
      tell(piece.nodeName === 'IMG' ? '끌어서 옮기고, 두 손가락으로 벌리거나 오므려 크기를 바꿔요.'
        : piece === shareButton ? '공유하기 버튼은 끌어서 옮겨요.' : piece === morePhotos ? '더보기 버튼은 끌어서 옮겨요.'
        : '표지 글씨는 끌어서 바로 옮길 수 있어요.', 6000);
    }
    placeTools();
    // The colour part of the panel follows the chosen wording, and closes when nothing is chosen.
    if (!panel.querySelector('[data-mode="colors"]').hidden) {
      if (paintable(chosen) || tintable(chosen)) showColors();
      else open('main');
    }
  }
  editables.forEach(applySize);
  editables.forEach(applyColors);
  drawnWords.forEach(applySize);
  drawnWords.forEach(applyColors);
  dayCounts.forEach(applySize);
  dayCounts.forEach(applyColors);
  movables.forEach(applyMove);
  // Drawn lettering and the day count are chosen with a tap, as they take no typing.
  for (const element of [...drawnWords, ...dayCounts]) {
    element.addEventListener('click', () => {
      if (previewing()) return;
      if (editables.includes(document.activeElement)) document.activeElement.blur();
      choose(element);
    });
  }
  document.addEventListener('focusin', event => {
    if (!editables.includes(event.target)) return;
    choose(event.target);
    root.classList.add('edit-typing');
  });
  document.addEventListener('focusout', event => {
    if (editables.includes(event.target)) {
      root.classList.remove('edit-typing');
      markFamilyDots(event.target);
    }
  });
  document.addEventListener('pointerdown', event => {
    if (event.target.closest('[data-edit], .edit-tools, .photographs, .share-invite, .more-photos, [data-mode="colors"]')) return;
    if (editables.includes(document.activeElement)) document.activeElement.blur(); // Phones keep the keyboard up otherwise.
    choose(undefined);
  });
  tools.addEventListener('mousedown', event => event.preventDefault()); // Keep the cursor in the text.
  tools.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !chosen) return;
    const key = chosen.dataset.edit;
    const part = pickedIn(chosen);
    if (button.dataset.step && part) {
      const size = Math.min(300, Math.max(50, Number(lookAt(chosen, part.from).size || 100) + Number(button.dataset.step)));
      restylePicked({ size: size === 100 ? '' : size });
    } else if (button.matches('[data-restore]') && part) {
      restyle(chosen, part.from, part.to, { font: '', size: '', color: '', background: '', bold: '', italic: '', underline: '' });
      for (const { from, to, look } of partRanges(textOf(chosen), originalParts.get(key))) {
        if (from < part.to && to > part.from) restyle(chosen, Math.max(from, part.from), Math.min(to, part.to), look);
      }
      keepParts(chosen);
      save();
      markPicked();
    } else if (button.dataset.step) {
      const size = Math.min(300, Math.max(50, (state.sizes[key] || 100) + Number(button.dataset.step)));
      if (size === 100) delete state.sizes[key];
      else state.sizes[key] = size;
      save();
      applySize(chosen);
    } else if (button.matches('[data-fonts], [data-colors]')) {
      if (button.matches('[data-fonts]')) paintTarget = 'fonts';
      else if (paintTarget === 'fonts') paintTarget = 'colors';
      open('colors');
      panel.querySelector('[data-paint][aria-pressed="true"]').focus({ preventScroll: true });
      if (part) getSelection().removeAllRanges(); // The editor keeps its own range while focus is on the controls.
    } else if (button.matches('[data-button-look]')) {
      buttonTab = 'looks';
      open('gallery-button');
      return; // the button is no longer chosen, so the tools stay away
    } else if (button.matches('[data-restore]') && buttons.includes(chosen)) {
      delete state.moves[moveKeys.get(chosen)];
      save();
      applyMove(chosen);
    } else if (button.matches('[data-restore]')) {
      for (const saved of [state.text, state.sizes, state.fonts, state.colors, state.backgrounds, state.formats, state.parts]) delete saved[key];
      if (originals.has(chosen)) {
        writeText(chosen, originals.get(chosen));
        applyParts(chosen); // a note in small letters gets them back
      }
      const piece = pieceOf(chosen);
      if (piece) {
        delete state.moves[moveKeys.get(piece)];
        applyMove(piece);
      }
      save();
      applySize(chosen);
      applyFont(chosen);
      applyColors(chosen);
      if (!panel.querySelector('[data-mode="colors"]').hidden) showColors();
    } else if (button.dataset.move) {
      if (button.dataset.move === '-1') chosen.previousElementSibling.before(chosen);
      else chosen.nextElementSibling.after(chosen);
      savePhotoOrder();
      chosen.scrollIntoView({ block: 'nearest' });
    }
    placeTools();
  });
  // Selecting some of the chosen wording picks those letters: until the wording is tapped again or other wording is
  // chosen, the tools above and the panel below change those letters alone. They stay marked while the panel is open.
  const pickedMark = window.Highlight && new Highlight();
  if (pickedMark) CSS.highlights.set('edit-picked', pickedMark);
  function pick(element, from, to) {
    picked = element && { element, from, to };
    markPicked();
  }
  function pickedIn(element) {
    return picked?.element === element ? picked : undefined;
  }
  function markPicked() {
    pickedMark?.clear();
    if (picked) pickedMark?.add(rangeOf(picked.element, picked.from, picked.to));
  }
  function restylePicked(change, run) {
    const { element, from, to } = picked;
    restyle(element, from, to, change);
    keepParts(element);
    save(run);
    markPicked();
  }
  function hasLookWithin(element, { from, to }) {
    let at = 0;
    const published = [...partRanges(textOf(element), originalParts.get(element.dataset.edit))];
    return published.some(part => part.from < to && part.to > from && Object.keys(part.look).some(name => name !== 'small'))
      || runsOf(element).some(({ text, look }) => {
        const start = at;
        at += text.length;
        return look && Object.keys(look).some(name => name !== 'small') && start < to && at > from;
      });
  }
  // Where a point in the wording falls, counted in letters, and the other way round.
  function offsetIn(element, node, offset) {
    const range = document.createRange();
    range.setStart(element, 0);
    range.setEnd(node, offset);
    return textOf(range.cloneContents()).length;
  }
  function rangeOf(element, from, to) {
    const range = document.createRange();
    range.selectNodeContents(element);
    let at = 0;
    let started = false;
    for (const walk = document.createTreeWalker(element); walk.nextNode();) {
      const node = walk.currentNode;
      if (isDayCount(node.parentNode)) continue; // the number counts as its place-holder's letters
      const length = node.nodeName === 'BR' ? 1 : isDayCount(node) ? dayToken.length : node.nodeType === Node.TEXT_NODE ? node.length : 0;
      if (isDayCount(node)) {
        if (!started && from < at + length) {
          range.setStartBefore(node);
          started = true;
        }
        if (started && to <= at + length) {
          range.setEndAfter(node);
          break;
        }
      }
      if (node.nodeType === Node.TEXT_NODE) {
        if (!started && from <= at + length) {
          range.setStart(node, from - at);
          started = true;
        }
        if (started && to <= at + length) {
          range.setEnd(node, to - at);
          break;
        }
      }
      at += length;
    }
    return range;
  }
  document.addEventListener('selectionchange', () => {
    const selection = getSelection();
    if (!editables.includes(chosen) || !selection.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (!chosen.contains(range.startContainer) || !chosen.contains(range.endContainer)) return;
    if (range.collapsed) {
      // A tap in the wording, or typing, lets the picked letters go.
      if (document.activeElement === chosen && pickedIn(chosen)) {
        pick();
        placeTools();
      }
      return;
    }
    const from = offsetIn(chosen, range.startContainer, range.startOffset);
    const to = offsetIn(chosen, range.endContainer, range.endOffset);
    const letters = textOf(chosen).slice(from, to).replace(/\s+/g, ' ').trim();
    if (!letters || (picked?.from === from && picked?.to === to && pickedIn(chosen))) return;
    pick(chosen, from, to);
    tell(`'${letters.length > 12 ? letters.slice(0, 12) + '…' : letters}'만 골랐어요. 위 버튼으로 이 글자만 바꿔요.`);
    placeTools();
    if (!panel.querySelector('[data-mode="colors"]').hidden) showColors();
  });

  // Cover lettering follows a finger or the mouse when dragged, with the rest of its line,
  // and lettering drawn as a picture grows or shrinks between two fingers. A tap without moving edits as before.
  // Swiping on the lettering moves it rather than scrolling, so the page scrolls from the rest of the cover.
  let gesture;
  let carried = false;
  const fingerGap = fingers => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function lettersBox(piece) {
    if (piece.nodeName === 'IMG' || buttons.includes(piece)) return piece.getBoundingClientRect();
    const range = document.createRange();
    const boxes = [];
    for (const walk = document.createTreeWalker(piece, NodeFilter.SHOW_TEXT); walk.nextNode();) {
      if (!walk.currentNode.textContent.trim()) continue;
      range.selectNodeContents(walk.currentNode);
      boxes.push(range.getBoundingClientRect());
    }
    return {
      left: Math.min(...boxes.map(box => box.left)), right: Math.max(...boxes.map(box => box.right)),
      top: Math.min(...boxes.map(box => box.top)), bottom: Math.max(...boxes.map(box => box.bottom)),
    };
  }
  document.addEventListener('pointerdown', event => {
    carried = false;
    const piece = !previewing() && pieceOf(event.target);
    if (!piece) return;
    const finger = { x: event.clientX, y: event.clientY };
    if (!gesture) {
      gesture = { piece, pressed: event.target, fingers: new Map([[event.pointerId, finger]]), start: finger, from: state.moves[moveKeys.get(piece)] || [0, 0] };
    } else if (gesture.piece === piece && piece.nodeName === 'IMG' && gesture.fingers.size === 1) {
      gesture.fingers.set(event.pointerId, finger);
      gesture.carry = undefined;
      gesture.pinch = { gap: fingerGap(gesture.fingers), size: state.sizes[piece.dataset.edit] || 100 };
    }
  });
  document.addEventListener('pointermove', event => {
    if (!gesture?.fingers.has(event.pointerId)) return;
    const { piece, fingers, start, from } = gesture;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (gesture.pinch) {
      const key = piece.dataset.edit;
      const size = Math.min(300, Math.max(50, Math.round(gesture.pinch.size * fingerGap(fingers) / gesture.pinch.gap)));
      if (size === 100) delete state.sizes[key];
      else state.sizes[key] = size;
      applySize(piece);
      gesture.changed = true;
      placeTools();
      return;
    }
    if (fingers.size > 1 || gesture.pinched) return;
    if (!gesture.carry) {
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return;
      // Moved far enough to be a drag: the letters themselves stay inside the cover, which hides anything past its edges,
      // the share button on the invitation, and the 더보기 button in the gallery.
      const edge = (piece === shareButton ? document.querySelector('.invitation') : piece === morePhotos ? piece.closest('.gallery') : cover).getBoundingClientRect();
      const unit = buttons.includes(piece) ? 1 : edge.width / 100; // a pixel, or one cqw
      const letters = lettersBox(piece);
      const [x, y] = from;
      gesture.carry = {
        unit,
        left: x + (edge.left - letters.left) / unit, right: x + (edge.right - letters.right) / unit,
        top: y + (edge.top - letters.top) / unit, bottom: y + (edge.bottom - letters.bottom) / unit,
      };
      root.classList.add('edit-carrying');
      try { piece.setPointerCapture(event.pointerId); } catch {}
      // The lettering being carried is chosen, so its tools follow it; typing elsewhere stops.
      const words = buttons.includes(piece) ? piece : gesture.pressed.closest('[data-edit]') || piece.querySelector('[data-edit]');
      if (editables.includes(document.activeElement) && !piece.contains(document.activeElement)) document.activeElement.blur();
      if (words && chosen !== words) choose(words);
    }
    getSelection().removeAllRanges(); // a mouse drag over words would otherwise select them
    const { unit, left, right, top, bottom } = gesture.carry;
    const keepIn = (value, low, high) => Math.round((low > high ? value : Math.min(Math.max(value, low), high)) * 10) / 10;
    let x = from[0] + (event.clientX - start.x) / unit;
    if (Math.abs(x) < (buttons.includes(piece) ? 6 : 1.5)) x = 0; // Close to its own column, it settles there, so centred lines stay centred.
    const move = [keepIn(x, left, right), keepIn(from[1] + (event.clientY - start.y) / unit, top, bottom)];
    if (move[0] || move[1]) state.moves[moveKeys.get(piece)] = move;
    else delete state.moves[moveKeys.get(piece)];
    applyMove(piece);
    gesture.changed = true;
    placeTools();
  });
  function liftFinger(event) {
    if (!gesture?.fingers.delete(event.pointerId)) return;
    if (gesture.pinch) {
      gesture.pinch = undefined;
      gesture.pinched = true; // the finger left behind does not start a drag
    }
    if (gesture.fingers.size) return;
    if (gesture.changed) save();
    carried = Boolean(gesture.carry); // the click this press still makes only ends the carry
    root.classList.remove('edit-carrying');
    gesture = undefined;
    placeTools();
  }
  document.addEventListener('pointerup', liftFinger);
  document.addEventListener('pointercancel', liftFinger);
  // Phones would otherwise turn the drag into scrolling or text selection.
  document.addEventListener('touchmove', event => {
    if (gesture?.carry || gesture?.pinch) event.preventDefault();
  }, { passive: false });

  addEventListener('resize', () => {
    editables.forEach(applySize); // Cover lettering follows the screen width, so measure again.
    placeTools();
  });
  document.addEventListener('input', placeTools);
  document.fonts.addEventListener('loadingdone', placeTools);

  // Colours: the chosen wording's letters or the box behind them, from a few colours that suit the editions,
  // or any colour from the device's own colour picker.
  const palette = [
    ['', '기본'], ['#ffffff', '흰색'], ['#f6f0e2', '아이보리'], ['#dccbb0', '베이지'], ['#f2c9d2', '연분홍'],
    ['#d9839a', '분홍'], ['#b03a55', '장미'], ['#74273a', '버건디'], ['#b8935a', '금색'], ['#7a5640', '갈색'],
    ['#6e7d4c', '올리브'], ['#2f4a3a', '숲색'], ['#a8c5dd', '하늘'], ['#263a5e', '남색'], ['#26221f', '검정'],
  ];
  const swatches = panel.querySelector('[data-mode="colors"] .edit-swatches');
  const pieceFonts = panel.querySelector('[data-piece-fonts]');
  const colorHint = panel.querySelector('[data-color-hint]');
  const swatchGrid = () => palette.map(([value, name]) =>
    `<button type="button" class="edit-swatch" data-value="${value}" aria-label="${name}" title="${name}" style="--swatch: ${value || 'transparent'}">${value ? '' : name}</button>`).join('')
    + '<label class="edit-swatch edit-swatch-own" title="직접 고르기">직접<input class="sr-only" type="color" aria-label="색 직접 고르기"></label>';
  function markSwatches(grid, current, emptyName) {
    for (const swatch of grid.querySelectorAll('[data-value]')) {
      swatch.setAttribute('aria-pressed', swatch.dataset.value === current);
      if (swatch.dataset.value) continue;
      swatch.textContent = emptyName;
      swatch.setAttribute('aria-label', emptyName);
    }
    const own = Boolean(current) && !palette.some(([value]) => value === current);
    grid.querySelector('.edit-swatch-own').classList.toggle('edit-swatch-on', own);
    grid.querySelector('input').value = current || '#ffffff';
  }
  swatches.innerHTML = swatchGrid();
  const ownColor = swatches.querySelector('input');
  let paintTarget = 'colors';
  const formatBar = panel.querySelector('.edit-formats');
  const weightInputs = [...formatBar.querySelectorAll('input[name="edit-weight"]')];
  formatBar.addEventListener('input', event => {
    if (event.target.name === 'edit-weight') changeFormat('bold', event.target.value);
  });
  formatBar.addEventListener('click', event => {
    const button = event.target.closest('button[data-format]');
    if (!button) return;
    const name = button.dataset.format;
    const [, on, off] = formats[name];
    changeFormat(name, button.getAttribute('aria-pressed') === 'true' ? off : on);
  });
  function changeFormat(name, next) {
    if (!paintable(chosen)) return;
    const [property] = formats[name];
    const key = chosen.dataset.edit;
    if (pickedIn(chosen)) {
      restylePicked({ [name]: name !== 'bold' && next === getComputedStyle(chosen)[property] ? '' : next });
    } else {
      const own = state.formats[key] || {};
      chosen.style[property] = '';
      if (!next || (name !== 'bold' && next === getComputedStyle(chosen)[property])) delete own[name];
      else own[name] = next;
      if (Object.keys(own).length) state.formats[key] = own;
      else delete state.formats[key];
      if (runsOf(chosen).some(run => run.look?.[name])) {
        restyle(chosen, 0, textOf(chosen).length, { [name]: '' });
        keepParts(chosen);
      }
      applyFormat(chosen, own);
      save();
    }
    placeTools();
    showFormatControls();
    keepWordingVisible();
  }
  function showFormatControls() {
    const part = pickedIn(chosen);
    const runs = runsOf(chosen);
    const style = getComputedStyle(chosen);
    for (const [name, [property, on]] of Object.entries(formats)) {
      const base = name === 'bold' ? state.formats[chosen.dataset.edit]?.bold || '' : style[property];
      let at = 0;
      const values = new Set();
      for (const { text, look } of runs) {
        const start = at;
        at += text.length;
        if (!part || (start < part.to && at > part.from)) values.add(look?.[name] || base);
      }
      if (!values.size) values.add(base);
      if (name === 'bold') {
        for (const input of weightInputs) input.checked = values.size === 1 && values.has(input.value);
      } else {
        formatBar.querySelector(`[data-format="${name}"]`).setAttribute('aria-pressed', values.size > 1 ? 'mixed' : String(values.has(on)));
      }
    }
  }
  function keepWordingVisible() {
    const part = pickedIn(chosen);
    const box = part ? rangeOf(chosen, part.from, part.to).getBoundingClientRect() : chosen.getBoundingClientRect();
    const bottom = panel.getBoundingClientRect().top - 12;
    if (bottom > 32 && (box.top < 12 || box.bottom > bottom)) {
      scrollBy({ top: box.top - Math.max(12, (bottom - box.height) / 2), behavior: 'instant' });
    }
  }
  // The same part of the panel picks the chosen wording's font.
  function showColors() {
    if (!paintable(chosen) && !tintable(chosen)) return open('main');
    const drawn = tintable(chosen);
    if (drawn) paintTarget = 'colors';
    for (const tab of panel.querySelectorAll('[data-paint]')) {
      tab.setAttribute('aria-pressed', tab.dataset.paint === paintTarget);
      tab.hidden = drawn && tab.dataset.paint !== 'colors';
    }
    const key = chosen.dataset.edit;
    // Letters picked inside the wording show and take their own look; the wording's own look shows through the rest.
    const part = pickedIn(chosen);
    const look = part && lookAt(chosen, part.from);
    const words = (drawn ? chosen.alt : part ? textOf(chosen).slice(part.from, part.to) : readText(chosen)).replace(/\s+/g, ' ').trim();
    const named = `'${words.length > 14 ? words.slice(0, 14) + '…' : words}'`;
    const only = part ? '고른 글자만 바뀌어요.' : '이 글자만 바뀌어요.';
    formatBar.hidden = paintTarget !== 'fonts';
    if (!formatBar.hidden) showFormatControls();
    pieceFonts.hidden = paintTarget !== 'fonts';
    swatches.hidden = paintTarget === 'fonts';
    if (paintTarget === 'fonts') {
      colorHint.textContent = part ? `${named}에만 적용해요.` : `${named} 문구 전체에 적용해요.`;
      if (part) {
        fillFonts(pieceFonts, look.font, fontSamples.titleFont, getComputedStyle(chosen).fontFamily, '이 글자 폰트대로');
      } else {
        chosen.style.removeProperty('font-family'); // to show, first, the font it has without a pick of its own
        const plainFamily = getComputedStyle(chosen).fontFamily;
        applyFont(chosen);
        fillFonts(pieceFonts, state.fonts[key], fontSamples.titleFont, plainFamily, '전체 폰트대로');
      }
    } else {
      colorHint.textContent = drawn ? `${named} 그림의 색을 골라요.`
        : `${named}의 ${paintTarget === 'colors' ? '글자색' : '배경색'}을 골라요.${part ? ' ' + only : ''}`;
      const current = part ? look[paintTarget === 'colors' ? 'color' : 'background'] : state[paintTarget][key];
      markSwatches(swatches, current || '', paintTarget === 'colors' ? '기본' : '없음');
    }
    keepWordingVisible();
  }
  function paint(value, run) {
    if (!paintable(chosen) && !tintable(chosen)) return;
    const key = chosen.dataset.edit;
    if (pickedIn(chosen)) {
      restylePicked({ [paintTarget === 'colors' ? 'color' : 'background']: value }, run);
    } else {
      if (value) state[paintTarget][key] = value;
      else delete state[paintTarget][key];
      save(run);
      applyColors(chosen);
    }
    placeTools();
    showColors();
  }
  panel.querySelector('[data-mode="colors"] .edit-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[data-paint]');
    if (!tab) return;
    paintTarget = tab.dataset.paint;
    showColors();
  });
  swatches.addEventListener('click', event => {
    const swatch = event.target.closest('button[data-value]');
    if (swatch) paint(swatch.dataset.value);
  });
  ownColor.addEventListener('input', () => paint(ownColor.value, 'colour picker'));
  pieceFonts.addEventListener('click', event => {
    const option = event.target.closest('button[data-font]');
    if (!option || !paintable(chosen)) return;
    const key = chosen.dataset.edit;
    if (pickedIn(chosen)) {
      restylePicked({ font: option.dataset.font });
    } else {
      if (option.dataset.font) state.fonts[key] = option.dataset.font;
      else delete state.fonts[key];
      save();
      applyFont(chosen);
    }
    markFontChoice(pieceFonts, option);
    placeTools();
    keepWordingVisible();
  });

  // "손님 화면": hide the outlines and this panel to see the page as guests will.
  function preview(on) {
    if (on) choose(undefined);
    foldPhotosAtOnce(!on); // guests first see the gallery folded; while editing, every photo is in view
    root.classList.toggle('edit-preview', on);
    for (const element of editables) element.contentEditable = on ? 'false' : 'plaintext-only';
    returnButton.hidden = !on;
  }
  panel.querySelector('[data-preview]').addEventListener('click', () => preview(true));
  // While editing, pressing the share button chooses it rather than sharing.
  document.addEventListener('click', event => {
    if (previewing() || !shareButton?.contains(event.target)) return;
    event.stopPropagation();
    choose(shareButton);
  }, true);
  returnButton.addEventListener('click', () => preview(false));

  // The page carries only the letters it shows. While editing, whole fonts are offered instead, so newly typed
  // words keep their look; the browser fetches each only once something is drawn in it. The font lists draw each
  // choice from its small peek copy, so opening a list does not fetch every font.
  const fontFolder = new URL('fonts/', document.currentScript.src);
  document.head.appendChild(document.createElement('style')).textContent = fontChoices
    .filter(([, [, , file]]) => file)
    .map(([id, [, family, file]]) => `@font-face { font-family: ${family}; src: url("${fontFolder}${file}.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "peek ${id}"; src: url("${fontFolder}peek/${file}.woff2") format("woff2"); font-display: swap; }`)
    .join('\n');

  // Fonts: the ones this site carries, plus files added on this device. Each choice is shown in its own letters.
  const fonts = new Map(fontChoices);
  const fontTargets = {
    titleFont: '#letter h2',
    bodyFont: '#letter :is(.letter-copy, .family .parent-name, .family strong, .milestone time, .milestone p, .wedding-date time, .days-to-go, .more-photos)',
  };
  const defaultFamily = Object.fromEntries(Object.entries(fontTargets)
    .map(([setting, selector]) => [setting, getComputedStyle(document.querySelector(selector)).fontFamily]));
  const fontStyle = document.head.appendChild(document.createElement('style'));
  function applyFonts() {
    fontStyle.textContent = Object.entries(fontTargets)
      .filter(([setting]) => fonts.get(state[setting])?.[1])
      .map(([setting, selector]) => `${selector} { font-family: ${fonts.get(state[setting])[1]}, var(--serif) !important; }`)
      .join('\n');
  }
  const fontList = panel.querySelector('.edit-font-list');
  const styleHint = panel.querySelector('[data-style-hint]');
  const fontFile = document.createElement('label');
  fontFile.className = 'edit-font';
  fontFile.innerHTML = '<small>내 폰트 파일 넣기</small><span>+ 파일 고르기</span><input class="sr-only" type="file" accept=".ttf,.otf,.woff,.woff2">';
  let fontTarget = 'titleFont';
  // Title fonts are tried on the couple's names, body fonts on a line from the greeting.
  const fontSamples = {
    titleFont: { korean: '범주와 미현', english: 'Bumjoo & Mihyun' },
    bodyFont: { korean: '평범한 날들을\n오래 나누며', english: 'Join us to\ncelebrate our day' },
  };
  // The fonts by kind, each shown in its own letters, with the one in use pressed. The first choice keeps the font
  // the wording has when nothing is picked; files added on this device come last.
  function fillFonts(list, current, sample, plainFamily, plainName) {
    if (!fonts.has(current)) current = '';
    let shelf = '';
    list.replaceChildren(...Array.from(fonts, ([id, [name, family, file, kind = id ? '내 폰트' : '']]) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'edit-font';
      option.dataset.font = id;
      option.setAttribute('aria-pressed', id === current);
      option.style.fontFamily = !id ? plainFamily : file ? `"peek ${id}", var(--serif)` : `${family}, var(--serif)`;
      option.innerHTML = '<small></small><span></span>';
      option.firstChild.textContent = id ? name : plainName;
      option.lastChild.textContent = sample[kind === '영문' ? 'english' : 'korean'];
      if (kind === shelf) return option;
      shelf = kind;
      const heading = document.createElement('p');
      heading.className = 'edit-font-shelf';
      heading.textContent = kind === '영문' ? '영문 · 한글은 그대로 보여요' : kind;
      return [heading, option];
    }).flat());
  }
  function markFontChoice(list, option) {
    list.querySelector('[data-font][aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    option.setAttribute('aria-pressed', 'true');
  }
  function fillFontList() {
    fontList.dataset.target = fontTarget;
    fillFonts(fontList, state[fontTarget], fontSamples[fontTarget], defaultFamily[fontTarget], '시안 기본');
    fontList.append(fontFile);
  }
  // A font picked for one piece of wording goes over the page's own and over one picked for all titles or all text.
  function applyFont(element) {
    const family = fonts.get(state.fonts[element.dataset.edit])?.[1];
    if (family) element.style.setProperty('font-family', `${family}, var(--serif)`, 'important');
    else element.style.removeProperty('font-family');
  }
  fontList.addEventListener('click', event => {
    const option = event.target.closest('button[data-font]');
    if (!option) return;
    state[fontTarget] = option.dataset.font;
    save();
    applyFonts();
    markFontChoice(fontList, option);
  });
  applyFonts();
  editables.forEach(applyFont);
  dayCounts.forEach(applyFont);
  editables.forEach(applyParts);

  // Added font files are kept in the browser's cache storage so they survive a reload.
  const fontShelf = window.caches?.open('wedding-fonts');
  async function addFont(id, name, file) {
    document.fonts.add(await new FontFace(id, await file.arrayBuffer()).load());
    fonts.set(id, [name, `"${id}"`]);
  }
  fontShelf?.then(async shelf => {
    for (const request of await shelf.keys()) {
      const address = new URL(request.url);
      const response = await shelf.match(request);
      await addFont(address.pathname.split('/').pop(), address.searchParams.get('name'), await response.blob());
    }
    fillFontList();
    applyFonts();
    editables.forEach(applyFont);
    dayCounts.forEach(applyFont);
    for (const part of document.querySelectorAll('.edit-part')) paintPart(part);
  });
  fontFile.querySelector('input').addEventListener('change', async event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    const id = 'upload-' + Date.now();
    try {
      await addFont(id, file.name, file);
    } catch {
      styleHint.textContent = '폰트 파일을 읽지 못했어요. ttf, otf, woff 파일인지 확인해 주세요.';
      return;
    }
    (await fontShelf)?.put(`/wedding-fonts/${id}?name=${encodeURIComponent(file.name)}`, new Response(file));
    state[fontTarget] = id;
    save();
    applyFonts();
    fillFontList();
  });

  // "폰트·색" also sets the two colours most wording follows, which also tint the decorations, and the background
  // of the whole page or of one section. Wording on dark sections and on the cover keeps its own colour;
  // it can still be changed piece by piece.
  const sections = [...document.querySelectorAll('#letter > section')];
  const sectionName = section => section.querySelector('h2')?.textContent.trim() || section.id;
  const themeColor = name => getComputedStyle(document.body).getPropertyValue(name).trim();
  const originalInks = { ink: themeColor('--ink'), accent: themeColor('--accent') };
  const originalPaper = themeColor('--paper');
  const isClear = color => color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
  const inkSamples = {};
  const probe = document.body.appendChild(document.createElement('i'));
  for (const name of Object.keys(inkNames)) {
    probe.style.color = `var(--${name})`;
    const color = getComputedStyle(probe).color;
    inkSamples[name] = editables.find(element => getComputedStyle(element).color === color);
  }
  probe.remove();
  for (const name in state.inks) if (!(name in inkNames)) delete state.inks[name];
  for (const name in state.papers) if (name !== 'page' && !sections.some(section => section.id === name)) delete state.papers[name];
  function applyPalette() {
    for (const [name, variable] of [['ink', '--ink'], ['accent', '--accent'], ['page', '--paper']]) {
      const color = name === 'page' ? state.papers.page : state.inks[name];
      if (color) document.body.style.setProperty(variable, color);
      else document.body.style.removeProperty(variable);
    }
    for (const section of sections) section.style.background = state.papers[section.id] || '';
  }
  applyPalette();

  // A theme changes the page, the wording and the accents together; the stylesheet works out the paler shades
  // once the body carries data-scheme. A colour picked under 글자색 or 배경색 still goes on top of it.
  const schemes = colorThemes[theme] || [];
  if (!schemes.some(([id]) => id === state.scheme)) state.scheme = '';
  const schemeStyle = document.head.appendChild(document.createElement('style'));
  function applyScheme() {
    const colors = schemes.find(([id]) => id === state.scheme)?.[2];
    if (colors) document.body.dataset.scheme = state.scheme;
    else delete document.body.dataset.scheme;
    schemeStyle.textContent = colors
      ? `body.${theme}[data-scheme] { ${Object.entries(colors).map(([name, value]) => `--${name}: ${value};`).join(' ')} }` : '';
  }
  applyScheme();
  const schemeList = panel.querySelector('.edit-scheme-list');
  panel.querySelector('[data-style="schemes"]').hidden = !schemes.length;
  function fillSchemeList() {
    const titleFamily = getComputedStyle(document.querySelector('#letter h2')).fontFamily;
    const plain = { paper: originalPaper, ink: originalInks.ink, accent: originalInks.accent };
    schemeList.replaceChildren(...[['', '시안 기본', plain], ...schemes].flatMap(([id, name, colors, group]) => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'edit-scheme';
      choice.dataset.scheme = id;
      choice.setAttribute('aria-pressed', id === state.scheme);
      choice.style.background = colors.paper;
      choice.style.color = colors.ink;
      choice.innerHTML = '<small></small><span></span>';
      choice.querySelector('small').textContent = name;
      const sample = choice.querySelector('span');
      sample.textContent = document.querySelector('#letter h2').textContent.trim();
      sample.style.color = colors.accent;
      sample.style.fontFamily = titleFamily;
      if (!group) return [choice];
      const heading = document.createElement('p');
      heading.className = 'edit-scheme-group';
      heading.textContent = group;
      return [heading, choice];
    }));
  }
  schemeList.addEventListener('click', event => {
    const choice = event.target.closest('button[data-scheme]');
    if (!choice) return;
    state.scheme = choice.dataset.scheme;
    save();
    applyScheme();
    for (const button of schemeList.querySelectorAll('button[data-scheme]')) {
      button.setAttribute('aria-pressed', button === choice);
    }
  });

  const styleChips = panel.querySelector('.edit-chips');
  const styleSwatches = panel.querySelector('[data-style-swatches]');
  styleSwatches.innerHTML = swatchGrid();
  let styleTab = schemes.length ? 'schemes' : 'fonts';
  const styleTarget = { inks: 'ink', papers: 'page' };
  function styleChoices() {
    if (styleTab === 'fonts') return [['titleFont', '제목'], ['bodyFont', '본문']];
    if (styleTab === 'schemes') return [];
    // Colours not picked here show what the page draws now, which follows the theme.
    if (styleTab === 'inks') return Object.entries(inkNames).map(([name, label]) => [name, label, state.inks[name] || themeColor(`--${name}`)]);
    const page = state.papers.page || themeColor('--paper');
    return [['page', '전체 바탕', page], ...sections.map(section => {
      const own = getComputedStyle(section).backgroundColor;
      return [section.id, sectionName(section), state.papers[section.id] || (isClear(own) ? page : own)];
    })];
  }
  // Bring what is being changed into view above the panel, so each choice shows at once.
  function reveal(element) {
    const box = element.getBoundingClientRect();
    if (box.top < 16 || box.top > innerHeight - panel.offsetHeight - 48) {
      scrollTo({ top: scrollY + box.top - innerHeight * 0.2, behavior: 'smooth' });
    }
  }
  function showStyle() {
    for (const tab of panel.querySelectorAll('[data-style]')) tab.setAttribute('aria-pressed', tab.dataset.style === styleTab);
    const target = styleTab === 'fonts' ? fontTarget : styleTarget[styleTab];
    styleChips.replaceChildren(...styleChoices().map(([value, label, color]) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'edit-chip';
      chip.dataset.choice = value;
      chip.setAttribute('aria-pressed', value === target);
      chip.textContent = label;
      if (color) {
        const dot = document.createElement('i');
        dot.style.background = color;
        chip.prepend(dot);
      }
      return chip;
    }));
    styleChips.hidden = styleTab === 'schemes';
    fontList.hidden = styleTab !== 'fonts';
    schemeList.hidden = styleTab !== 'schemes';
    styleSwatches.hidden = styleTab === 'fonts' || styleTab === 'schemes';
    const elsewhere = ' 표지와 어두운 바탕 위 글씨는 글자를 눌러 따로 바꿔요.';
    let sample;
    if (styleTab === 'schemes') {
      styleHint.textContent = '바탕, 글씨, 제목·강조 색을 한 번에 바꿔요. 글자색·배경색에서 따로 고른 색은 그대로예요.';
      fillSchemeList();
      sample = sections[0];
    } else if (styleTab === 'fonts') {
      styleHint.textContent = fontTarget === 'titleFont'
        ? `'${document.querySelector('#letter h2').textContent.trim()}'처럼 부분마다 맨 위에 있는 큰 글씨예요.`
        : '인사말, 날짜, 이야기처럼 제목이 아닌 글이에요.';
      fillFontList();
      sample = document.querySelector(fontTargets[fontTarget]);
    } else if (styleTab === 'inks') {
      styleHint.textContent = (target === 'ink'
        ? '인사말, 이야기처럼 대부분의 글씨 색이에요.'
        : '제목과 날짜 같은 강조 글씨, 장식 선의 색이에요.') + elsewhere;
      markSwatches(styleSwatches, state.inks[target] || '', '기본');
      sample = inkSamples[target];
    } else {
      const section = sections.find(each => each.id === target);
      styleHint.textContent = section ? `'${sectionName(section)}' 구간의 바탕색이에요.` : '청첩장 전체의 바탕색이에요. 따로 색을 정한 구간은 그대로예요.';
      markSwatches(styleSwatches, state.papers[target] || '', '기본');
      sample = section;
    }
    if (sample) reveal(sample);
  }
  panel.querySelector('[data-mode="style"] .edit-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[data-style]');
    if (!tab) return;
    styleTab = tab.dataset.style;
    showStyle();
  });
  styleChips.addEventListener('click', event => {
    const chip = event.target.closest('[data-choice]');
    if (!chip) return;
    if (styleTab === 'fonts') fontTarget = chip.dataset.choice;
    else styleTarget[styleTab] = chip.dataset.choice;
    showStyle();
  });
  function paintStyle(value, run) {
    const target = styleTarget[styleTab];
    if (value) state[styleTab][target] = value;
    else delete state[styleTab][target];
    save(run);
    applyPalette();
    showStyle();
  }
  styleSwatches.addEventListener('click', event => {
    const swatch = event.target.closest('button[data-value]');
    if (swatch) paintStyle(swatch.dataset.value);
  });
  styleSwatches.querySelector('input').addEventListener('input', event => paintStyle(event.target.value, 'colour picker'));

  // Photo order: tap a photo and move it with the buttons above it, or drag it to a new place.
  // On a touch screen a drag starts after holding for a moment, so a quick swipe still scrolls the page.
  // Each photo shows its place in the order, and a line above the gallery says how to change it.
  const orderHint = document.createElement('p');
  orderHint.className = 'edit-order-hint';
  orderHint.textContent = '사진을 꾹 누른 채 끌어서 옮기거나,\n사진을 누른 뒤 앞으로 · 뒤로 버튼을 눌러요';
  gallery.before(orderHint);
  const originalOrder = Array.from(gallery.children, photo => photo.dataset.name);
  const galleryCache = 'wedding-gallery:' + theme;
  let clearing = false;
  const shelf = document.createElement('section');
  shelf.className = 'gallery-shelf';
  shelf.setAttribute('aria-labelledby', 'unused-photo-title');
  shelf.innerHTML = '<h3 id="unused-photo-title">갤러리에 없는 사진</h3><p>모든 사진이 갤러리에 있어요.</p><div class="unused-photos"></div>';
  morePhotos.after(shelf);
  const unused = shelf.querySelector('.unused-photos');
  const cards = new Map();
  function makeCard(button) {
    const card = document.createElement('div');
    const id = button.dataset.name;
    card.dataset.name = id;
    if (button.dataset.full) card.dataset.full = button.dataset.full;
    card.className = button.className;
    button.className = 'gallery-pick';
    button.removeAttribute('data-name');
    button.style.removeProperty('width');
    button.style.removeProperty('grid-row-end');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'gallery-remove';
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7.5 7.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    remove.setAttribute('aria-label', button.querySelector('img').alt + ' 갤러리에서 빼기');
    card.append(button, remove);
    cards.set(id, card);
  }
  for (const button of [...gallery.children]) makeCard(button);
  for (const [id, description] of Object.entries(photoDescriptions)) {
    if (cards.has(id)) continue;
    const template = document.createElement('template');
    template.innerHTML = galleryPhotoMarkup(id, description);
    makeCard(template.content.firstElementChild);
  }
  function uploadedButton({ id, name, width, height }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'photo';
    button.dataset.name = id;
    button.dataset.upload = '';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', name + ', 전체 화면으로 보기');
    const image = Object.assign(new Image(), { width, height, alt: name, decoding: 'async', loading: 'lazy' });
    button.append(image);
    button.disabled = true;
    caches.open(galleryCache).then(cache => cache.match('/wedding-gallery/' + id)).then(async response => {
      if (!response) throw new Error();
      image.src = URL.createObjectURL(await response.blob());
      button.disabled = false;
    }).catch(() => tell('저장된 사진을 열지 못했어요. ' + name));
    return button;
  }
  function applyPhotoOrder() {
    const uploads = state.galleryUploads.map(photo => photo.id);
    for (const photo of state.galleryUploads) {
      if (!cards.has(photo.id)) makeCard(uploadedButton(photo));
    }
    const available = new Set([...Object.keys(photoDescriptions), ...uploads]);
    const included = new Set([...state.photos, ...originalOrder, ...uploads].filter(id =>
      available.has(id) && !state.excludedPhotos.includes(id)));
    if (chosen && isPhoto(chosen) && !included.has(chosen.dataset.name)) choose(undefined);
    for (const [id, card] of cards) {
      if (!available.has(id)) { card.remove(); continue; }
      const pick = card.querySelector('.gallery-pick');
      const label = card.querySelector('img').alt;
      if (!included.has(id)) {
        pick.setAttribute('aria-label', label + ' 갤러리에 넣기');
        pick.removeAttribute('aria-haspopup');
        if (card.parentElement !== unused) {
          card.style.removeProperty('width');
          card.style.removeProperty('grid-row-end');
          unused.append(card);
        }
      } else {
        pick.setAttribute('aria-label', label + ', 전체 화면으로 보기');
        pick.setAttribute('aria-haspopup', 'dialog');
      }
    }
    let index = 0;
    for (const id of included) {
      const card = cards.get(id);
      const slot = gallery.children[index++];
      if (slot !== card) gallery.insertBefore(card, slot || null);
    }
    shelf.querySelector('p').hidden = unused.childElementCount > 0;
  }
  applyPhotoOrder();
  // Photos laid out in rows take their widths from the others in their row, so a new order lays them out again.
  new MutationObserver(() => fitPhotos()).observe(gallery, { childList: true });
  // An order back where it started is saved as no order, so other pages can tell it has not changed.
  function savePhotoOrder() {
    const order = Array.from(gallery.children, photo => photo.dataset.name);
    state.photos = order.join() === originalOrder.join() ? [] : order;
    save();
  }
  if (state.photos.length && state.photos.join() === originalOrder.join()) savePhotoOrder();
  function changePhotoMembership(card, include) {
    const id = card.dataset.name;
    const order = Array.from(gallery.children, item => item.dataset.name).filter(name => name !== id);
    if (include) order.push(id);
    const previous = { photos: state.photos, excludedPhotos: state.excludedPhotos, galleryRows: state.galleryRows };
    state.photos = order.join() === originalOrder.join() ? [] : order;
    state.excludedPhotos = include ? state.excludedPhotos.filter(name => name !== id) : [...state.excludedPhotos, id];
    if (include && state.galleryRows.length && state.galleryRows.reduce((sum, size) => sum + size, 0) < order.length) {
      state.galleryRows = rowsFor(state.galleryRows, order.length);
    }
    try { save(); }
    catch {
      Object.assign(state, previous);
      tell('변경을 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.');
      return;
    }
    applyPhotoOrder();
    applyGalleryButton();
    card.querySelector('.gallery-pick').focus({ preventScroll: true });
    tell(include ? '갤러리 마지막에 넣었어요.' : '갤러리에서 뺐어요. 아래 목록에서 다시 넣을 수 있어요.');
  }
  unused.addEventListener('click', event => {
    const pick = event.target.closest('.gallery-pick');
    if (pick) changePhotoMembership(pick.parentElement, true);
  });
  let drag;
  let dragged = false;
  function startDrag() {
    drag.active = true;
    drag.photo.classList.add('dragging');
    tools.hidden = true;
  }
  function dropTarget(event) {
    const over = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-name]');
    return over?.parentNode === gallery && over !== drag.photo ? over : null;
  }
  function endDrag(target) {
    if (!drag) return;
    clearTimeout(drag.timer);
    if (drag.active) {
      drag.photo.classList.remove('dragging');
      drag.target?.classList.remove('drop-target');
      if (target) {
        const photos = [...gallery.children];
        if (photos.indexOf(drag.photo) < photos.indexOf(target)) target.after(drag.photo);
        else target.before(drag.photo);
        fitPhotos();
        savePhotoOrder();
      }
      dragged = true;
      placeTools();
    }
    drag = undefined;
  }
  gallery.addEventListener('pointerdown', event => {
    const photo = event.target.closest('[data-name]');
    if (event.target.closest('.gallery-remove') || !photo || !event.isPrimary || event.button !== 0 || previewing()) return;
    dragged = false;
    drag = { photo, id: event.pointerId, x: event.clientX, y: event.clientY, mouse: event.pointerType === 'mouse' };
    if (!drag.mouse) drag.timer = setTimeout(startDrag, 300);
  });
  window.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.active) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      if (!drag.mouse) return endDrag(); // The finger moved before the hold, so the page scrolls instead.
      startDrag();
    }
    const target = dropTarget(event);
    if (drag.target !== target) {
      drag.target?.classList.remove('drop-target');
      target?.classList.add('drop-target');
      drag.target = target;
    }
    if (event.clientY < 60) scrollBy(0, -12);
    else if (event.clientY > innerHeight - panel.offsetHeight - 60) scrollBy(0, 12);
  });
  window.addEventListener('pointerup', event => {
    if (drag?.id === event.pointerId) endDrag(drag.active && dropTarget(event));
  });
  window.addEventListener('pointercancel', event => {
    if (drag?.id === event.pointerId) endDrag();
  });
  window.addEventListener('blur', () => endDrag());
  gallery.addEventListener('touchmove', event => {
    if (drag?.active) event.preventDefault(); // Move the photo, not the page.
  }, { passive: false });
  gallery.addEventListener('click', event => {
    if (previewing()) return;
    event.stopPropagation(); // Choose the photo instead of opening the full-screen viewer.
    const photo = event.target.closest('[data-name]');
    if (photo && event.target.closest('.gallery-remove')) changePhotoMembership(photo, false);
    else if (photo && !dragged) choose(photo);
    dragged = false;
  }, true);

  // Gallery: how the photos are laid out (in rows of 2 or 3, if the couple likes), and the 더보기 button under them:
  // its look, and how fast and in what way the gallery opens and folds. The button shows below the photos while
  // editing too; the gear above them opens these choices, and so does 모양 바꾸기 over the button once it is tapped
  // (dragged, it moves; see above). While they are open, the gallery is shown folded with the
  // button in view above the panel, and does not open; '손님 화면에서 눌러 보기' tries it as a guest would, then
  // comes back here. While the rows are chosen, every row is shown instead.
  const buttonSheet = panel.querySelector('[data-mode="gallery-button"]');
  const looks = buttonSheet.querySelector('.edit-looks');
  const motion = buttonSheet.querySelector('.edit-motion');
  const arrangement = buttonSheet.querySelector('.edit-arrange');
  const rowWays = arrangement.querySelector('.edit-row-ways');
  const rowChoices = arrangement.querySelector('.edit-rows');
  const buttonHint = buttonSheet.querySelector('[data-button-hint]');
  // A motion this browser cannot draw is left out, rather than offered and not working.
  const eases = galleryEases.filter(([, , , curve]) => CSS.supports('transition-timing-function', curve));
  const motions = {
    speed: ['gallerySpeed', gallerySpeeds, '--unfold-time', design.gallerySpeed || '0.4'],
    ease: ['galleryEase', eases, '--unfold-ease', design.galleryEase || 'ease-out'],
  };
  if (!galleryButtonNames.has(state.galleryButton)) state.galleryButton = '';
  for (const [setting, choices] of Object.values(motions)) {
    if (!choices.some(([id]) => id === state[setting])) state[setting] = '';
  }
  function applyGalleryButton() {
    morePhotos.dataset.look = state.galleryButton || usualGalleryButton;
    for (const [setting, choices, variable] of Object.values(motions)) {
      const choice = choices.find(([id]) => id === state[setting]);
      if (choice) photoFold.style.setProperty(variable, choice[3]);
      else photoFold.style.removeProperty(variable);
    }
    photoRows = state.galleryRows;
    fitPhotos();
  }
  applyGalleryButton();
  foldPhotosAtOnce(true); // while editing, every photo is in view, so the button reads 접기
  let buttonTab = 'arrange';
  function showGalleryButtons() {
    choose(undefined);
    foldPhotosAtOnce(buttonTab === 'arrange'); // folded as guests first see it, but open while the rows are chosen
    for (const tab of buttonSheet.querySelectorAll('[data-button-tab]')) tab.setAttribute('aria-pressed', tab.dataset.buttonTab === buttonTab);
    looks.hidden = buttonTab !== 'looks';
    motion.hidden = buttonTab !== 'motion';
    arrangement.hidden = buttonTab !== 'arrange';
    if (buttonTab === 'arrange') {
      fillRows();
    } else if (buttonTab === 'looks') {
      fillLooks();
      buttonHint.textContent = "손님 화면에서 누르면 사진이 펼쳐지고, 같은 모양의 '접기' 버튼으로 바뀌어요.";
    } else {
      fillMotion();
      buttonHint.textContent = '펼칠 때와 접을 때 모두 이 속도와 움직임으로 움직여요.';
    }
    makeRoom(); // the taller panel needs its room below the page before the page can scroll that far
    // The rows are shown from the first down; the button, just above the panel (with every photo in view, there is none).
    const box = (buttonTab === 'arrange' || morePhotos.hidden ? photoFold : morePhotos).getBoundingClientRect();
    const by = buttonTab === 'arrange' ? box.top - 16 : box.bottom + 24 - (innerHeight - panel.offsetHeight);
    scrollTo({ top: scrollY + by, behavior: 'smooth' });
  }
  // How many photos each row holds, from the top, until every photo has its place; a row not yet chosen holds 2.
  function rowsFor(sizes, count = gallery.children.length) {
    const rows = [];
    for (let left = count; left > 0; left -= rows.at(-1)) rows.push(sizes[rows.length] || 2);
    return rows;
  }
  function fillRows() {
    const inRows = state.galleryRows.length > 0;
    for (const way of rowWays.children) way.setAttribute('aria-pressed', (way.dataset.way === 'rows') === inRows);
    rowChoices.hidden = !inRows;
    rowChoices.replaceChildren(...(inRows ? rowsFor(state.galleryRows) : []).map((size, row) => {
      const line = document.createElement('div');
      line.className = 'edit-row';
      line.setAttribute('role', 'group');
      line.setAttribute('aria-label', `${row + 1}행`);
      line.innerHTML = `<span>${row + 1}행</span>` + rowSizes.map(choice =>
        `<button type="button" data-row="${row}" data-size="${choice}" aria-pressed="${choice === size}">${choice}장</button>`).join('');
      return line;
    }));
    if (!inRows) buttonHint.textContent = "사진이 제 모양대로 두 줄에 엇갈려 쌓여 있어요. '행마다 정하기'를 고르면 행마다 2장이나 3장씩 놓을 수 있어요.";
    else buttonHint.textContent = '한 행의 사진은 높이를 맞추고, 사진 모양대로 너비를 나눠요. ' + (morePhotos.hidden
      ? "사진이 모두 한 번에 보여서 손님 화면에 '더보기' 버튼이 나오지 않아요."
      : "손님은 처음에 위쪽 두 행까지만 보고, '더보기'로 나머지를 펼쳐요.");
  }
  function changeRows(rows) {
    state.galleryRows = rows;
    save();
    applyGalleryButton();
    fillRows();
  }
  rowWays.addEventListener('click', event => {
    const way = event.target.closest('[data-way]');
    if (way) changeRows(way.dataset.way === 'rows' ? rowsFor(state.galleryRows) : []);
  });
  rowChoices.addEventListener('click', event => {
    const choice = event.target.closest('[data-size]');
    if (!choice) return;
    const sizes = [...state.galleryRows];
    sizes[choice.dataset.row] = Number(choice.dataset.size);
    changeRows(rowsFor(sizes)); // a row holding more or fewer can leave a row more or fewer below
  });
  // The photos as arranged here — their order, which are in, the photos added from this device, and the rows —
  // can be carried to every other edition at once. Each keeps its own button look and motion.
  arrangement.querySelector('[data-apply-all]').addEventListener('click', async () => {
    const others = Object.keys(editions).filter(name => name !== theme);
    const names = others.map(name => `'${editions[name]}'`).join(', ');
    if (!await ask('다른 시안에도 적용할까요?', `${names}의 갤러리를 지금 이 시안처럼 바꿔요. 사진 순서, 넣고 뺀 사진, 행 배치가 같아지고, 버튼 모양과 펼치는 움직임은 시안마다 그대로예요. 되돌리기로는 돌아오지 않아요.`, '적용하기')) return;
    const order = Array.from(gallery.children, photo => photo.dataset.name);
    const uploads = state.galleryUploads.filter(photo => order.includes(photo.id));
    try {
      const here = await caches.open(galleryCache);
      for (const name of others) {
        const saved = loadEdits(name);
        const there = await caches.open('wedding-gallery:' + name);
        for (const photo of uploads) {
          if (saved.galleryUploads.some(({ id }) => id === photo.id)) continue;
          const file = await here.match('/wedding-gallery/' + photo.id);
          if (!file) throw new Error('missing upload');
          await there.put('/wedding-gallery/' + photo.id, file);
          saved.galleryUploads.push(photo);
        }
        const design = submittedEditions[name].photos;
        saved.photos = String(order) === String(design) ? [] : order;
        saved.excludedPhotos = [...design, ...saved.galleryUploads.map(({ id }) => id)].filter(id => !order.includes(id));
        saved.galleryRows = [...state.galleryRows];
        localStorage.setItem('wedding-edit:' + name, JSON.stringify(saved));
      }
      tell(`${names}에도 같은 사진 배치를 적용했어요.`);
    } catch {
      tell('다른 시안에 적용하지 못했어요. 브라우저 저장 공간을 확인해 주세요.');
    }
  });
  function fillMotion() {
    for (const [kind, [setting, choices, , usual]] of Object.entries(motions)) {
      const current = state[setting] || usual;
      buttonSheet.querySelector(`[data-motion="${kind}"]`).replaceChildren(...choices.map(([id, name, note]) => {
        const choice = document.createElement('button');
        choice.type = 'button';
        choice.dataset.choice = id;
        choice.setAttribute('aria-pressed', id === current);
        choice.innerHTML = '<span></span><small></small>';
        choice.firstChild.textContent = name;
        choice.lastChild.textContent = note;
        return choice;
      }));
    }
  }
  function fillLooks() {
    // Each look is drawn on what lies behind the button, in its colour and its (perhaps newly chosen) lettering.
    const behind = getComputedStyle(morePhotos.closest('.gallery')).backgroundColor;
    const button = getComputedStyle(morePhotos);
    const current = state.galleryButton || usualGalleryButton;
    looks.replaceChildren(...galleryButtons.map(([id]) => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.className = 'edit-look';
      choice.dataset.choice = id;
      choice.setAttribute('aria-pressed', id === current);
      choice.style.background = isClear(behind) ? getComputedStyle(document.querySelector('.invitation')).backgroundColor : behind;
      choice.style.color = button.color;
      choice.style.fontFamily = button.fontFamily;
      choice.innerHTML = '<small></small><span class="more-photos">더보기</span>';
      choice.firstChild.textContent = galleryButtonNames.get(id);
      choice.lastChild.dataset.look = id;
      return choice;
    }));
  }
  buttonSheet.querySelector('.edit-tabs').addEventListener('click', event => {
    const tab = event.target.closest('[data-button-tab]');
    if (!tab) return;
    buttonTab = tab.dataset.buttonTab;
    showGalleryButtons();
  });
  for (const list of [looks, ...buttonSheet.querySelectorAll('[data-motion]')]) {
    list.addEventListener('click', event => {
      const choice = event.target.closest('[data-choice]');
      if (!choice) return;
      state[list === looks ? 'galleryButton' : motions[list.dataset.motion][0]] = choice.dataset.choice;
      save();
      applyGalleryButton();
      for (const each of list.children) each.setAttribute('aria-pressed', each === choice);
    });
  }
  let backTo;
  buttonSheet.querySelector('[data-try]').addEventListener('click', () => {
    backTo = 'gallery-button';
    open('main');
    preview(true);
    // The button sits a little above the middle of the screen, so the photos can be seen opening below it.
    scrollTo({ top: scrollY + morePhotos.getBoundingClientRect().top - innerHeight * 0.4, behavior: 'instant' });
  });
  returnButton.addEventListener('click', () => {
    if (backTo) open(backTo);
    backTo = undefined;
  });
  // While editing, a tap on the button chooses it instead of opening the photos; while the choices are open, it only shows its look.
  // A press from the keyboard reaching a photo (see invitation.js) opens nothing either.
  morePhotos.closest('.gallery').addEventListener('click', event => {
    if (previewing()) return;
    if (root.classList.contains('edit-choosing-button')) event.stopPropagation();
    else if (event.target.closest('.more-photos')) {
      event.stopPropagation();
      if (event.isTrusted && !carried) choose(morePhotos);
    }
  }, true);
  // A gear beside the hint above the photos opens these choices too, starting with how the photos are laid out.
  const gallerySettings = document.createElement('button');
  gallerySettings.type = 'button';
  gallerySettings.className = 'gallery-settings';
  gallerySettings.title = '갤러리 설정';
  gallerySettings.setAttribute('aria-label', '갤러리 설정');
  gallerySettings.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M19.34 10.03L21.89 10.52 21.89 13.48 19.34 13.97 18.58 15.80 20.04 17.95 17.95 20.04 15.80 18.58 13.97 19.34 13.48 21.89 10.52 21.89 10.03 19.34 8.20 18.58 6.05 20.04 3.96 17.95 5.42 15.80 4.66 13.97 2.11 13.48 2.11 10.52 4.66 10.03 5.42 8.20 3.96 6.05 6.05 3.96 8.20 5.42 10.03 4.66 10.52 2.11 13.48 2.11 13.97 4.66 15.80 5.42 17.95 3.96 20.04 6.05 18.58 8.20Z M15.3 12A3.3 3.3 0 1 0 8.7 12 3.3 3.3 0 1 0 15.3 12Z"/></svg>';
  gallerySettings.addEventListener('click', () => {
    buttonTab = 'arrange';
    open('gallery-button');
  });
  const addPhotos = document.createElement('button');
  addPhotos.type = 'button';
  addPhotos.className = 'gallery-add';
  addPhotos.textContent = '사진 추가';
  orderHint.after(addPhotos, gallerySettings);
  const uploadInput = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  const panelAdd = panel.querySelector('[data-add-photos]');
  document.body.append(uploadInput);
  for (const trigger of [addPhotos, panelAdd]) trigger.addEventListener('click', () => uploadInput.click());
  uploadInput.addEventListener('change', async () => {
    const files = [...uploadInput.files];
    uploadInput.value = '';
    if (!files.length) return;
    addPhotos.disabled = panelAdd.disabled = true;
    const added = [];
    const failed = [];
    try {
      const cache = await caches.open(galleryCache);
      for (const file of files) {
        try {
          const image = new Image();
          const url = URL.createObjectURL(file);
          try {
            image.src = url;
            await image.decode();
            const id = crypto.randomUUID();
            await cache.put('/wedding-gallery/' + id, new Response(file, { headers: { 'Content-Type': file.type } }));
            added.push({ id, name: file.name, width: image.naturalWidth, height: image.naturalHeight });
          } finally { URL.revokeObjectURL(url); }
        } catch { failed.push(file.name); }
      }
      if (clearing) return;
      open('main');
      if (added.length) {
        const previous = { galleryUploads: state.galleryUploads, photos: state.photos, galleryRows: state.galleryRows };
        state.galleryUploads = [...state.galleryUploads, ...added];
        state.photos = [...Array.from(gallery.children, button => button.dataset.name), ...added.map(photo => photo.id)];
        if (state.galleryRows.length) state.galleryRows = rowsFor(state.galleryRows, state.photos.length);
        try { save(); }
        catch (error) {
          Object.assign(state, previous);
          await Promise.all(added.map(photo => cache.delete('/wedding-gallery/' + photo.id)));
          throw error;
        }
        applyPhotoOrder();
        applyGalleryButton();
        const first = cards.get(added[0].id);
        first.scrollIntoView({ block: 'center' });
        choose(first);
      }
      tell((added.length ? `사진 ${added.length}장을 추가했어요. ` : '') +
        (failed.length ? '읽거나 저장하지 못한 파일: ' + failed.join(', ') : '사진을 선택해 순서를 바꿀 수 있어요.'));
    } catch {
      open('main');
      tell('사진을 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.');
    } finally {
      addPhotos.disabled = panelAdd.disabled = false;
    }
  });

  // Story pictures: each can be swapped for one of the invitation's own photos or a photo from this device, and framed
  // by dragging it and making it bigger. Like added fonts, the framed copy is kept in the browser's cache storage,
  // one set per edition, with where it came from and the part shown, so the sent text can say so (see edits.js).
  const pictureShelf = window.caches?.open('wedding-photos');
  const pictureAddress = (keepsake, edition = theme) => `/wedding-photos/${edition}/${keepsake.dataset.picture}`;
  const keepsakes = [...document.querySelectorAll('.keepsake')];
  const pictureInput = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', className: 'sr-only' });
  document.body.append(pictureInput);
  function showPicture(keepsake, picture) {
    keepsake.querySelector('img').src = URL.createObjectURL(picture);
  }
  for (const keepsake of keepsakes) {
    keepsake.dataset.picture = keepsake.querySelector('img').src.split('/').pop().split('.')[0];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'keepsake-change';
    button.innerHTML = '<span>사진 바꾸기</span>';
    button.addEventListener('click', () => changePicture(keepsake));
    keepsake.append(button);
  }
  // The story's own pictures lead the list of photos to choose from; loaded now, they know their shapes by then.
  const storyPictures = keepsakes.map(keepsake => {
    const picture = new Image();
    picture.src = `../assets/${keepsake.dataset.picture}.webp`;
    picture.alt = keepsake.querySelector('img').alt;
    return [keepsake.dataset.picture, picture];
  });
  pictureShelf?.then(async shelf => {
    for (const keepsake of keepsakes) {
      const saved = await shelf.match(pictureAddress(keepsake));
      if (saved) showPicture(keepsake, await saved.blob());
    }
  });
  async function changePicture(keepsake) {
    // The story's own pictures, then this edition's gallery, then the photos left out of it.
    const ids = [...new Set([...Array.from(gallery.children, photo => photo.dataset.name), ...Object.keys(photoDescriptions)])]
      .filter(id => id in photoDescriptions);
    const choices = [
      ...storyPictures.map(([id, picture]) => [id, picture.src, picture.naturalWidth || 420, picture.naturalHeight || 420, picture.alt]),
      ...ids.map(id => [id, `../assets/thumb-${id}.webp`, 520, thumbHeights[id], photoDescriptions[id]]),
    ];
    // '뒤로' from the framing comes back to the list, scrolled where it was.
    let scrolled = 0;
    let choice, file, image, area;
    do {
      const picked = new Promise(resolve => {
        pictureInput.onchange = () => resolve(pictureInput.files[0]);
        pictureInput.oncancel = () => resolve();
      });
      const choosing = showDialog(`
        <h2>사진 고르기</h2><p>청첩장 사진 중에서 고르거나, 이 기기의 사진을 골라요.</p>
        <form method="dialog">
          <div class="edit-picture-choices"><div>${choices.map(([id, src, width, height, alt]) => `<button value="${id}"><img src="${src}" width="${width}" height="${height}" alt="${alt.replaceAll('"', '&quot;')}" loading="lazy"></button>`).join('')}</div></div>
          <button value="">취소</button><button value="device" class="edit-dialog-ok">이 기기에서 고르기</button>
        </form>`);
      const list = dialog.querySelector('.edit-picture-choices');
      list.scrollTop = scrolled;
      list.addEventListener('scroll', () => { scrolled = list.scrollTop; });
      // The file chooser opens from the tap itself, as Safari requires.
      dialog.querySelector('[value="device"]').addEventListener('click', () => pictureInput.click());
      choice = await choosing;
      if (!choice) return;
      file = choice === 'device' && await picked;
      pictureInput.value = '';
      if (choice === 'device' && !file) return;
      image = new Image();
      image.src = file ? URL.createObjectURL(file) : `../assets/${choice}.webp`;
      try {
        await image.decode();
      } catch {
        tell('사진을 읽지 못했어요. jpg나 png 사진인지 확인해 주세요.');
        return;
      }
      area = await frameArea(image);
      if (file) URL.revokeObjectURL(image.src);
    } while (area === 'back');
    if (!area) return;
    // Phone photos are large; a square of at most 800 pixels is plenty for these little frames.
    const [x, y, side] = area;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(800, Math.round(side));
    canvas.getContext('2d').drawImage(image, x, y, side, side, 0, 0, canvas.width, canvas.height);
    const picture = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    const share = (part, whole) => Math.round(part / whole * 1e4) / 1e4;
    const from = { ...(file ? { file: file.name } : { photo: choice }), area: {
      x: share(x, image.naturalWidth), y: share(y, image.naturalHeight), width: share(side, image.naturalWidth), height: share(side, image.naturalHeight),
    } };
    showPicture(keepsake, picture);
    try {
      await (await pictureShelf)?.put(pictureAddress(keepsake), new Response(picture, { headers: { 'X-Picture-From': encodeURIComponent(JSON.stringify(from)) } }));
      tell('사진을 바꿨어요.');
    } catch {
      tell('사진을 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.');
    }
  }
  // The photo covers the square frame; dragged, and made bigger with the slider, it shows the part to keep:
  // its left, top and side in the photo's own pixels.
  async function frameArea(image) {
    const choosing = showDialog(`
      <h2>보일 부분 정하기</h2><p>사진을 끌어서 옮기고, 막대로 크게 해요.</p>
      <div class="edit-crop"></div>
      <input type="range" class="edit-crop-zoom" min="1" max="4" step="0.01" value="1" aria-label="사진 크기">
      <form method="dialog"><button value="back">뒤로</button><button value="yes" class="edit-dialog-ok">이 부분으로</button></form>`);
    const frame = dialog.querySelector('.edit-crop');
    const zoom = dialog.querySelector('.edit-crop-zoom');
    image.draggable = false;
    frame.append(image);
    const size = frame.clientWidth;
    const [width, height] = [image.naturalWidth, image.naturalHeight];
    const fit = size / Math.min(width, height);
    let scale = fit;
    let left = (size - width * fit) / 2;
    let top = (size - height * fit) / 2;
    // Growing keeps the middle of the frame on the same spot of the photo; the photo never leaves a gap.
    function place(next) {
      left = size / 2 - (size / 2 - left) / scale * next;
      top = size / 2 - (size / 2 - top) / scale * next;
      scale = next;
      left = Math.min(0, Math.max(size - width * scale, left));
      top = Math.min(0, Math.max(size - height * scale, top));
      image.style.cssText = `width: ${width * scale}px; left: ${left}px; top: ${top}px`;
    }
    place(fit);
    zoom.addEventListener('input', () => place(fit * zoom.value));
    frame.addEventListener('pointerdown', event => {
      frame.setPointerCapture(event.pointerId);
      let [lastX, lastY] = [event.clientX, event.clientY];
      const drag = moving => {
        left += moving.clientX - lastX;
        top += moving.clientY - lastY;
        [lastX, lastY] = [moving.clientX, moving.clientY];
        place(scale);
      };
      frame.addEventListener('pointermove', drag);
      frame.addEventListener('lostpointercapture', () => frame.removeEventListener('pointermove', drag), { once: true });
    });
    const answer = await choosing; // 'back', or '' when closed with Esc
    return answer === 'yes' ? [-left / scale, -top / scale, size / scale] : answer;
  }

  // The story's wording and pictures as they are here can be carried to every other edition at once.
  // Each entry is matched by its picture; each edition keeps its own dates, fonts, sizes and colours.
  // The same entry in another edition: the key its wording is saved under, and the wording it shows to begin with.
  function storyKey(edition, image) {
    const [, , name, note] = (stories[edition] || storyWithNotes).find(entry => entry[1] === image);
    const words = readText(Object.assign(document.createElement('p'), { innerHTML: timelineWording(image, name, note, edition) }));
    const key = (oldStoryWords(image, edition) || '').replace('&#10;', '\n') || words;
    return [key, submittedEditions[edition].text[key] ?? words];
  }
  // Worked out for this edition too, the keys must be the ones this page uses.
  for (const keepsake of keepsakes) {
    const [key] = storyKey(theme, keepsake.dataset.picture.replace('story-', ''));
    if (key !== keepsake.closest('li').querySelector('.milestone p').dataset.edit) console.warn('타임라인 키가 맞지 않아요', key);
  }
  const storyApply = Object.assign(document.createElement('button'), { type: 'button', className: 'story-apply', textContent: '다른 시안에도 이 타임라인 적용' });
  document.querySelector('.story').append(storyApply);
  storyApply.addEventListener('click', async () => {
    const others = Object.keys(editions).filter(name => name !== theme);
    const names = others.map(name => `'${editions[name]}'`).join(', ');
    if (!await ask('다른 시안에도 적용할까요?', `${names}의 타임라인 문구와 사진을 지금 이 시안처럼 바꿔요. 날짜와 폰트·글자 크기·색상은 시안마다 그대로예요. 되돌리기로는 돌아오지 않아요.`, '적용하기')) return;
    const squash = words => words.replace(/\s/g, '');
    try {
      const shelf = await pictureShelf;
      for (const name of others) {
        const saved = loadEdits(name);
        for (const keepsake of keepsakes) {
          const [key, shown] = storyKey(name, keepsake.dataset.picture.replace('story-', ''));
          const text = readText(keepsake.closest('li').querySelector('.milestone p'));
          if (squash(text) === squash(shown)) {
            // The same words: that edition's own wording, with its own line breaks and look.
            delete saved.text[key];
            delete saved.parts[key];
          } else if (text !== saved.text[key] || !saved.parts[key]) {
            // Other words take on the look that edition gave its wording there, its first letters' look, all through.
            const { text: was, nth, small, ...look } = (saved.parts[key] ?? submittedEditions[name].parts[key])?.[0] || {};
            saved.text[key] = text;
            if (Object.keys(look).length) saved.parts[key] = [{ text, ...look }];
            else delete saved.parts[key];
          }
          const picture = await shelf?.match(pictureAddress(keepsake));
          if (picture) await shelf.put(pictureAddress(keepsake, name), picture);
          else await shelf?.delete(pictureAddress(keepsake, name));
        }
        localStorage.setItem('wedding-edit:' + name, JSON.stringify(saved));
      }
      tell(`${names}에도 같은 타임라인을 적용했어요.`);
    } catch {
      tell('다른 시안에 적용하지 못했어요. 브라우저 저장 공간을 확인해 주세요.');
    }
  });

  // Sending: every edition's changes are copied as one text (see edits.js), to paste into a chat with whoever
  // publishes the page. Photos and added font files cannot travel as text, so the sheet asks for them separately.
  const summary = panel.querySelector('.edit-summary');
  const sendButton = panel.querySelector('[data-send]');
  const sendFiles = panel.querySelector('.edit-send-files');
  // The text is made when the sheet opens, so the tap on the button only copies it, as Safari requires.
  let sending;
  async function prepareSending() {
    sendButton.disabled = true;
    sending = await gatherEdits({ [theme]: state });
    summary.replaceChildren(...(sending.summary.length ? sending.summary : ['아직 고친 내용이 없어요.'])
      .map(text => Object.assign(document.createElement('li'), { textContent: text })));
    sendButton.disabled = !sending.text;
    sendFiles.textContent = `${sending.files}은 복사되지 않으니 따로 보내주세요.`;
    sendFiles.hidden = !sending.files;
  }
  sendButton.addEventListener('click', async () => {
    const { text, files } = sending;
    const copied = await copyText(text);
    if (!copied) window.prompt('아래 내용을 길게 눌러 복사해 주세요.', text);
    open('main');
    tell(`${copied ? '복사했어요. ' : ''}청첩장을 만들어준 분께 보내주세요.${files ? ` ${files}도 따로 보내주세요.` : ''}`, 10000);
  });

  // Starting over erases this edition's changes, or every edition's with the photos and font files added;
  // leaving erases this edition's. Both ask first.
  async function clearEdits(everyEdition) {
    clearing = true;
    for (const name of everyEdition ? Object.keys(editions) : [theme]) {
      localStorage.removeItem('wedding-edit:' + name);
      await window.caches?.delete('wedding-gallery:' + name);
    }
    if (everyEdition) {
      await window.caches?.delete('wedding-photos');
      await window.caches?.delete('wedding-fonts');
      return;
    }
    const shelf = await pictureShelf;
    for (const keepsake of keepsakes) await shelf?.delete(pictureAddress(keepsake));
  }
  panel.querySelector('[data-reset]').addEventListener('click', async () => {
    const answer = await showDialog(`
      <h2>처음부터 다시 할까요?</h2>
      <p>고친 문구, 폰트, 글자 크기, 색상, 사진 순서, 갤러리 설정, 사진이 모두 처음대로 돌아가요. 지운 내용은 되살릴 수 없어요.</p>
      <form method="dialog" class="edit-dialog-stack">
        <button value="this" class="edit-dialog-danger">이 시안만</button>
        <button value="all" class="edit-dialog-danger">모든 시안 전부 초기화</button>
        <button value="">취소</button>
      </form>`);
    if (!answer) return;
    await clearEdits(answer === 'all');
    location.reload();
  });
  panel.querySelector('[data-leave]').addEventListener('click', async () => {
    if ((await gatherEdits({ [theme]: state })).names.includes(theme)) {
      const sure = await ask('편집 모드를 종료할까요?',
        "지금까지 설정한 문구, 폰트, 글자 크기, 색상, 사진이 전부 초기화돼요. 아직 보내지 않았다면 먼저 '보내기'를 눌러 주세요.", '종료하기');
      if (!sure) return;
    }
    await clearEdits();
    location.href = location.pathname;
  });

  // Ctrl+Z and Ctrl+Shift+Z (or Ctrl+Y; ⌘ on a Mac): the page goes back to, or forward to, how the edits were then.
  // Swapped story photos and added font files stay as they are.
  lastSaved = JSON.stringify(state);
  function showState() {
    for (const element of editables) {
      writeText(element, state.text[element.dataset.edit] ?? originals.get(element));
      applyParts(element);
      applySize(element);
      applyFont(element);
      applyColors(element);
    }
    drawnWords.forEach(applySize);
    drawnWords.forEach(applyColors);
    for (const count of dayCounts) {
      applySize(count);
      applyFont(count);
      applyColors(count);
    }
    movables.forEach(applyMove);
    applyFonts();
    applyPalette();
    applyScheme();
    applyGalleryButton();
    applyPhotoOrder();
    pick();
    placeTools();
    const mode = [...panel.querySelectorAll('[data-mode]')].find(part => !part.hidden)?.dataset.mode;
    if (mode === 'style') showStyle();
    else if (mode === 'colors') showColors();
    else if (mode === 'gallery-button') {
      fillLooks();
      fillMotion();
      fillRows();
    }
  }
  function step(from, to) {
    if (!from.length) {
      tell(from === undoSteps ? '되돌릴 내용이 없어요.' : '다시 할 내용이 없어요.', 2500);
      return;
    }
    to.push(lastSaved);
    lastSaved = from.pop();
    lastRun = undefined;
    for (const name of Object.keys(state)) delete state[name];
    Object.assign(state, JSON.parse(lastSaved));
    localStorage.setItem(storageKey, lastSaved);
    showState();
    tell(from === undoSteps ? '되돌렸어요.' : '다시 했어요.', 2500);
  }
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || previewing() || dialog.open) return;
    // Keys read by their place too, so a Korean keyboard layout still counts as z and y.
    const letter = /^[a-z]$/i.test(event.key) ? event.key.toLowerCase() : { KeyZ: 'z', KeyY: 'y' }[event.code];
    if (letter === 'z' && !event.shiftKey) step(undoSteps, redoSteps);
    else if (letter === 'z' || letter === 'y') step(redoSteps, undoSteps);
    else return;
    event.preventDefault();
  });
}
