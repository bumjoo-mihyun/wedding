'use strict';

// Opened with ?edit, each edition lets the couple try its own wording, fonts and photos.
// Changes stay in this browser until "보내기" copies every edition's changes as one text for whoever publishes the page.
if (new URLSearchParams(location.search).has('edit')) {
  const theme = document.body.className;
  const storageKey = 'wedding-edit:' + theme;
  const state = loadEdits(theme);
  const save = () => localStorage.setItem(storageKey, JSON.stringify(state));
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
        <button type="button" data-open="style">글꼴·색</button>
        <button type="button" data-preview>손님 화면</button>
        <button type="button" data-open="more">더보기</button>
        <button type="button" class="edit-primary" data-open="send">보내기</button>
      </div>
    </div>
    <div data-mode="style" hidden>
      <div class="edit-sheet-head">
        <div class="edit-tabs">
          <button type="button" data-style="schemes" hidden>테마</button>
          <button type="button" data-style="fonts">글꼴</button>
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
      <button type="button" class="edit-item" data-open="gallery-button">갤러리 버튼<small>사진 아래 '더보기' 버튼의 모양과 펼치는 움직임을 골라요.</small></button>
      <button type="button" class="edit-item" data-guide>사용법 다시 보기</button>
      <button type="button" class="edit-item" data-reset>처음부터 다시 하기<small>고친 내용을 모두 지우고 편집을 이어 가요.</small></button>
      <button type="button" class="edit-item edit-danger" data-leave>편집 모드 종료<small>고친 내용을 모두 지우고 원래 청첩장으로 돌아가요.</small></button>
    </div>
    <div data-mode="gallery-button" hidden>
      <div class="edit-sheet-head">
        <div class="edit-tabs">
          <button type="button" data-button-tab="looks">버튼 모양</button>
          <button type="button" data-button-tab="motion">펼치는 움직임</button>
        </div>
        <button type="button" class="edit-primary" data-open="main">완료</button>
      </div>
      <div class="edit-looks"></div>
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
          <button type="button" data-paint="colors">글자색</button>
          <button type="button" data-paint="backgrounds">배경색</button>
        </div>
        <button type="button" class="edit-primary" data-open="main">완료</button>
      </div>
      <p class="edit-note" data-color-hint></p>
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
    root.classList.toggle('edit-choosing-button', mode === 'gallery-button');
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
    return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true }));
  }
  const ask = (title, message, yes) => showDialog(`
    <h2>${title}</h2><p>${message}</p>
    <form method="dialog"><button value="">취소</button><button value="yes" class="edit-dialog-danger">${yes}</button></form>`);
  const storyTitle = document.querySelector('#story-title')?.textContent.trim() || '이야기';
  function showGuide() {
    showDialog(`
      <h2>이렇게 고쳐요</h2>
      <ol>
        <li><span><b>글자를 누르면</b> 바로 고칠 수 있어요. 위에 뜨는 버튼으로 글자 크기와 색상도 바꿔요. 표지 글씨는 끌어서 바로 자리를 옮기고, 그림 글씨는 두 손가락으로 크기도 바꿔요. 전체 글꼴과 색은 아래 '글꼴·색'에서 한 번에 바꿔요.</span></li>
        <li><span><b>사진은 꾹 누른 채 끌어서</b> 순서를 옮겨요. 사진을 누르면 나오는 앞으로 · 뒤로 버튼도 써요. <span data-story></span> 사진은 '사진 바꾸기'로 다른 사진을 넣어요.</span></li>
        <li><span><b>다 고쳤으면 '보내기'</b>에서 '복사하기'를 누르고, 청첩장을 만들어준 분께 보내주세요. 다른 시안에서 고친 내용도 한 번에 복사돼요.</span></li>
      </ol>
      <p>고친 내용은 이 기기에만 저장되고 손님에게는 보이지 않아요. 편집 모드를 종료하면 고친 내용이 지워져요.</p>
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
  // and the gallery button, whose words follow it as it opens and closes.
  // Each line is saved under its original wording, so the sent file reads as "before": "after".
  const fixed = '.top-links, .countdown, .days-left, table, .viewer, .opening, .sr-only, .invitation-footer, .more-photos, noscript';
  const isWords = node => node.nodeType === Node.TEXT_NODE && node.textContent.trim();
  const editables = [];
  function collect(element) {
    if (element.matches(fixed)) return;
    const nodes = [...element.childNodes];
    if (nodes.some(isWords)) {
      if ([...element.children].every(child => child.nodeName === 'BR')) {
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
  const movables = [...cover.querySelectorAll('.moon-words, .moon-names, .moon-date, .moon-place, .love-line, .camellia-cover h1, .garden-date, .forest-heading, .forest-imprint, .post-head > p, .address-lines, .film-meta, .negative p, .film-cover h1')];
  const moveKeys = new Map(movables.map(piece => [piece, piece.alt ? piece.alt + ' 그림' : piece.textContent.replace(/\s+/g, ' ').trim()]));
  const drawnWords = movables.filter(piece => piece.nodeName === 'IMG');
  for (const piece of movables) piece.classList.add('edit-movable');
  for (const picture of drawnWords) {
    picture.dataset.edit = moveKeys.get(picture);
    picture.draggable = false;
  }
  const pieceOf = element => movables.find(piece => piece.contains(element));
  function applyMove(piece) {
    const [x, y] = state.moves[moveKeys.get(piece)] || [0, 0];
    piece.style.translate = x || y ? `${x}cqw ${y}cqw` : '';
  }

  const readText = element => Array.from(element.childNodes, node => node.nodeName === 'BR' ? '\n' : node.textContent).join('').trim();
  const writeText = (element, text) => element.replaceChildren(...text.split('\n').flatMap((line, i) => i ? [document.createElement('br'), line] : [line]));
  const seen = new Map();
  const originals = new Map();
  for (const element of editables) {
    const original = readText(element);
    seen.set(original, (seen.get(original) || 0) + 1);
    const key = seen.get(original) > 1 ? `${original} (${seen.get(original)})` : original;
    element.dataset.edit = key;
    originals.set(element, original);
    if (key in state.text) writeText(element, state.text[key]);
    element.contentEditable = 'plaintext-only';
    element.addEventListener('input', () => {
      const text = readText(element);
      if (text === original) delete state.text[key];
      else state.text[key] = text;
      save();
    });
  }
  // Forget wording, sizes, colours and moves that no longer appear on the page.
  const onPage = new Set([...editables, ...drawnWords].map(element => element.dataset.edit));
  for (const saved of [state.text, state.sizes, state.colors, state.backgrounds]) {
    for (const key in saved) {
      if (!onPage.has(key)) delete saved[key];
    }
  }
  for (const key in state.moves) {
    if (![...moveKeys.values()].includes(key)) delete state.moves[key];
  }

  // Tapping a piece of wording or a gallery photo chooses it, and a small bar of tools appears just above:
  // letter size, colours and "원래대로" for wording, moving earlier or later for photos.
  const gallery = document.querySelector('.photographs');
  const tools = document.createElement('div');
  tools.className = 'edit-tools';
  tools.hidden = true;
  tools.innerHTML = `
    <div data-for="text">
      <button type="button" data-step="-5">작게</button><output></output><button type="button" data-step="5">크게</button>
      <button type="button" data-colors>색상</button><button type="button" data-restore>원래대로</button>
    </div>
    <div data-for="photo">
      <button type="button" data-move="-1">← 앞으로</button><button type="button" data-move="1">뒤로 →</button>
    </div>`;
  document.body.append(tools);
  let chosen;
  const isPhoto = element => element.parentNode === gallery;
  const paintable = element => element && !isPhoto(element) && element.nodeName !== 'IMG';
  function applySize(element) {
    const size = state.sizes[element.dataset.edit];
    if (element.nodeName === 'IMG') {
      element.style.scale = size ? size / 100 : '';
      return;
    }
    element.style.fontSize = '';
    if (size) element.style.fontSize = parseFloat(getComputedStyle(element).fontSize) * size / 100 + 'px';
  }
  function applyColors(element) {
    const key = element.dataset.edit;
    element.style.color = state.colors[key] || '';
    element.style.backgroundColor = state.backgrounds[key] || '';
    element.classList.toggle('edit-painted', key in state.backgrounds);
  }
  const changed = key => [state.text, state.sizes, state.colors, state.backgrounds].some(saved => key in saved);
  function placeTools() {
    tools.hidden = !chosen;
    if (!chosen) return;
    tools.dataset.kind = isPhoto(chosen) ? 'photo' : 'text';
    if (isPhoto(chosen)) {
      tools.querySelector('[data-move="-1"]').disabled = !chosen.previousElementSibling;
      tools.querySelector('[data-move="1"]').disabled = !chosen.nextElementSibling;
    } else {
      const key = chosen.dataset.edit;
      const piece = pieceOf(chosen);
      tools.querySelector('output').textContent = (state.sizes[key] || 100) + '%';
      tools.querySelector('[data-colors]').hidden = chosen.nodeName === 'IMG';
      tools.querySelector('[data-restore]').disabled = !changed(key) && !(piece && moveKeys.get(piece) in state.moves);
    }
    const box = chosen.getBoundingClientRect();
    const above = box.top - tools.offsetHeight - 8;
    tools.style.top = scrollY + (above < 4 ? box.bottom + 8 : above) + 'px';
    tools.style.left = scrollX + Math.max(4, Math.min(box.left + (box.width - tools.offsetWidth) / 2, root.clientWidth - tools.offsetWidth - 4)) + 'px';
  }
  let toldCarry = false;
  function choose(element) {
    chosen?.classList.remove('edit-chosen');
    chosen = element;
    chosen?.classList.add('edit-chosen');
    const piece = chosen && pieceOf(chosen);
    if (piece && !toldCarry) {
      toldCarry = true;
      tell(piece.nodeName === 'IMG' ? '끌어서 옮기고, 두 손가락으로 벌리거나 오므려 크기를 바꿔요.' : '표지 글씨는 끌어서 바로 옮길 수 있어요.', 6000);
    }
    placeTools();
    // The colour part of the panel follows the chosen wording, and closes when nothing is chosen.
    if (!panel.querySelector('[data-mode="colors"]').hidden) {
      if (paintable(chosen)) showColors();
      else open('main');
    }
  }
  editables.forEach(applySize);
  editables.forEach(applyColors);
  drawnWords.forEach(applySize);
  movables.forEach(applyMove);
  for (const picture of drawnWords) {
    picture.addEventListener('click', () => {
      if (previewing()) return;
      if (editables.includes(document.activeElement)) document.activeElement.blur();
      choose(picture);
    });
  }
  document.addEventListener('focusin', event => {
    if (!editables.includes(event.target)) return;
    choose(event.target);
    root.classList.add('edit-typing');
  });
  document.addEventListener('focusout', event => {
    if (editables.includes(event.target)) root.classList.remove('edit-typing');
  });
  document.addEventListener('pointerdown', event => {
    if (event.target.closest('[data-edit], .edit-tools, .photographs, [data-mode="colors"]')) return;
    if (editables.includes(document.activeElement)) document.activeElement.blur(); // Phones keep the keyboard up otherwise.
    choose(undefined);
  });
  tools.addEventListener('mousedown', event => event.preventDefault()); // Keep the cursor in the text.
  tools.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !chosen) return;
    const key = chosen.dataset.edit;
    if (button.dataset.step) {
      const size = Math.min(300, Math.max(50, (state.sizes[key] || 100) + Number(button.dataset.step)));
      if (size === 100) delete state.sizes[key];
      else state.sizes[key] = size;
      save();
      applySize(chosen);
    } else if (button.matches('[data-colors]')) {
      if (editables.includes(document.activeElement)) document.activeElement.blur(); // Let the panel show over the keyboard's place.
      open('colors');
    } else if (button.matches('[data-restore]')) {
      for (const saved of [state.text, state.sizes, state.colors, state.backgrounds]) delete saved[key];
      if (originals.has(chosen)) writeText(chosen, originals.get(chosen));
      const piece = pieceOf(chosen);
      if (piece) {
        delete state.moves[moveKeys.get(piece)];
        applyMove(piece);
      }
      save();
      applySize(chosen);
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
  // Cover lettering follows a finger or the mouse when dragged, with the rest of its line,
  // and lettering drawn as a picture grows or shrinks between two fingers. A tap without moving edits as before.
  // Swiping on the lettering moves it rather than scrolling, so the page scrolls from the rest of the cover.
  let gesture;
  const fingerGap = fingers => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  function lettersBox(piece) {
    if (piece.nodeName === 'IMG') return piece.getBoundingClientRect();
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
      // Moved far enough to be a drag: the letters themselves stay inside the cover, which hides anything past its edges.
      const edge = cover.getBoundingClientRect();
      const unit = edge.width / 100; // one cqw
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
      const words = gesture.pressed.closest('[data-edit]') || piece.querySelector('[data-edit]');
      if (editables.includes(document.activeElement) && !piece.contains(document.activeElement)) document.activeElement.blur();
      if (words && chosen !== words) choose(words);
    }
    getSelection().removeAllRanges(); // a mouse drag over words would otherwise select them
    const { unit, left, right, top, bottom } = gesture.carry;
    const keepIn = (value, low, high) => Math.round((low > high ? value : Math.min(Math.max(value, low), high)) * 10) / 10;
    let x = from[0] + (event.clientX - start.x) / unit;
    if (Math.abs(x) < 1.5) x = 0; // Close to its own column, it settles there, so centred lines stay centred.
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
  const swatches = panel.querySelector('.edit-swatches');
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
  function showColors() {
    if (!paintable(chosen)) return open('main');
    for (const tab of panel.querySelectorAll('[data-paint]')) tab.setAttribute('aria-pressed', tab.dataset.paint === paintTarget);
    const current = state[paintTarget][chosen.dataset.edit] || '';
    const words = readText(chosen).replace(/\s+/g, ' ');
    colorHint.textContent = `'${words.length > 14 ? words.slice(0, 14) + '…' : words}'의 ${paintTarget === 'colors' ? '글자색' : '배경색'}을 골라요.`;
    markSwatches(swatches, current, paintTarget === 'colors' ? '기본' : '없음');
    // Keep the chosen wording in view above the panel, so each colour shows at once.
    const box = chosen.getBoundingClientRect();
    if (box.top < 16 || box.bottom > innerHeight - panel.offsetHeight - 16) {
      scrollTo({ top: scrollY + box.top - innerHeight * 0.25, behavior: 'smooth' });
    }
  }
  function paint(value) {
    if (!paintable(chosen)) return;
    const key = chosen.dataset.edit;
    if (value) state[paintTarget][key] = value;
    else delete state[paintTarget][key];
    save();
    applyColors(chosen);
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
  ownColor.addEventListener('input', () => paint(ownColor.value));

  // "손님 화면": hide the outlines and this panel to see the page as guests will.
  function preview(on) {
    if (on) choose(undefined);
    foldPhotosAtOnce(); // guests first see the gallery folded
    root.classList.toggle('edit-preview', on);
    for (const element of editables) element.contentEditable = on ? 'false' : 'plaintext-only';
    returnButton.hidden = !on;
  }
  panel.querySelector('[data-preview]').addEventListener('click', () => preview(true));
  returnButton.addEventListener('click', () => preview(false));

  // The page carries only the letters it shows. While editing, whole fonts are loaded instead,
  // so newly typed words keep their look.
  const fontFiles = {
    'Invitation Myeongjo': 'nanum-myeongjo-full', 'Gamja Flower': 'gamja-flower-full', 'Hi Melody': 'hi-melody-full',
    'Alex Brush': 'alex-brush-full', 'Gowun Batang': 'gowun-batang', 'Gowun Dodum': 'gowun-dodum',
    'Song Myung': 'song-myung', 'Diphylleia': 'diphylleia', 'Nanum Pen': 'nanum-pen',
  };
  const fontFolder = new URL('fonts/', document.currentScript.src);
  document.head.appendChild(document.createElement('style')).textContent = Object.entries(fontFiles)
    .map(([family, file]) => `@font-face { font-family: "${family}"; src: url("${fontFolder}${file}.woff2") format("woff2"); font-display: swap; }`)
    .join('\n');

  // Fonts: the ones this site carries, plus files added on this device. Each choice is shown in its own letters.
  const fonts = new Map(fontChoices);
  const fontTargets = {
    titleFont: '#letter h2',
    bodyFont: '#letter :is(.letter-copy, .family, .milestone time, .milestone p, .wedding-date, .days-to-go, .more-photos)',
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
  fontFile.innerHTML = '<small>내 글꼴 파일 넣기</small><span>+ 파일 고르기</span><input class="sr-only" type="file" accept=".ttf,.otf,.woff,.woff2">';
  let fontTarget = 'titleFont';
  // Title fonts are tried on the couple's names, body fonts on a line from the greeting.
  const fontSamples = {
    titleFont: { korean: '범주와 미현', english: 'Bumjoo & Mihyun' },
    bodyFont: { korean: '평범한 날들을\n오래 나누며', english: 'Join us to\ncelebrate our day' },
  };
  function fillFontList() {
    const current = fonts.has(state[fontTarget]) ? state[fontTarget] : '';
    fontList.dataset.target = fontTarget;
    fontList.replaceChildren(...Array.from(fonts, ([id, [name, family]]) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'edit-font';
      option.dataset.font = id;
      option.setAttribute('aria-pressed', id === current);
      option.style.fontFamily = family ? `${family}, var(--serif)` : defaultFamily[fontTarget];
      option.innerHTML = '<small></small><span></span>';
      option.firstChild.textContent = name;
      option.lastChild.textContent = fontSamples[fontTarget][id === 'alex' ? 'english' : 'korean'];
      return option;
    }), fontFile);
  }
  fontList.addEventListener('click', event => {
    const option = event.target.closest('button[data-font]');
    if (!option) return;
    state[fontTarget] = option.dataset.font;
    save();
    applyFonts();
    fillFontList();
  });
  applyFonts();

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
  });
  fontFile.querySelector('input').addEventListener('change', async event => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    const id = 'upload-' + Date.now();
    try {
      await addFont(id, file.name, file);
    } catch {
      styleHint.textContent = '글꼴 파일을 읽지 못했어요. ttf, otf, woff 파일인지 확인해 주세요.';
      return;
    }
    (await fontShelf)?.put(`/wedding-fonts/${id}?name=${encodeURIComponent(file.name)}`, new Response(file));
    state[fontTarget] = id;
    save();
    applyFonts();
    fillFontList();
  });

  // "글꼴·색" also sets the two colours most wording follows, which also tint the decorations, and the background
  // of the whole page or of one section. Wording on dark sections and on the cover keeps its own colour;
  // it can still be changed piece by piece.
  const sections = [...document.querySelectorAll('#letter > section')];
  const sectionName = section => section.querySelector('h2')?.textContent.trim() || section.id;
  const themeColor = name => getComputedStyle(document.body).getPropertyValue(name).trim();
  const originalInks = { ink: themeColor('--ink'), accent: themeColor('--accent') };
  const originalPaper = themeColor('--paper');
  const isClear = color => color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
  const originalBackgrounds = Object.fromEntries(sections.map(section => [section.id, getComputedStyle(section).backgroundColor]));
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
    schemeList.replaceChildren(...[['', '시안 기본', plain], ...schemes].map(([id, name, colors]) => {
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
      return choice;
    }));
  }
  schemeList.addEventListener('click', event => {
    const choice = event.target.closest('[data-scheme]');
    if (!choice) return;
    state.scheme = choice.dataset.scheme;
    save();
    applyScheme();
    showStyle();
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
      const own = originalBackgrounds[section.id];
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
  function paintStyle(value) {
    const target = styleTarget[styleTab];
    if (value) state[styleTab][target] = value;
    else delete state[styleTab][target];
    save();
    applyPalette();
    showStyle();
  }
  styleSwatches.addEventListener('click', event => {
    const swatch = event.target.closest('button[data-value]');
    if (swatch) paintStyle(swatch.dataset.value);
  });
  styleSwatches.querySelector('input').addEventListener('input', event => paintStyle(event.target.value));

  // Photo order: tap a photo and move it with the buttons above it, or drag it to a new place.
  // On a touch screen a drag starts after holding for a moment, so a quick swipe still scrolls the page.
  // Each photo shows its place in the order, and a line above the gallery says how to change it.
  const orderHint = document.createElement('p');
  orderHint.className = 'edit-order-hint';
  orderHint.textContent = '사진을 꾹 누른 채 끌어서 옮기거나,\n사진을 누른 뒤 앞으로 · 뒤로 버튼을 눌러요';
  gallery.before(orderHint);
  const originalOrder = Array.from(gallery.children, photo => photo.dataset.name);
  const rank = photo => {
    const place = state.photos.indexOf(photo.dataset.name);
    return place < 0 ? Infinity : place;
  };
  gallery.append(...[...gallery.children].sort((a, b) => rank(a) - rank(b)));
  // An order back where it started is saved as no order, so other pages can tell it has not changed.
  function savePhotoOrder() {
    const order = Array.from(gallery.children, photo => photo.dataset.name);
    state.photos = order.join() === originalOrder.join() ? [] : order;
    save();
  }
  if (state.photos.length && state.photos.join() === originalOrder.join()) savePhotoOrder();
  let drag;
  let dragged = false;
  function startDrag() {
    drag.active = true;
    drag.photo.classList.add('dragging');
  }
  function endDrag() {
    if (!drag) return;
    clearTimeout(drag.timer);
    if (drag.active) {
      drag.photo.classList.remove('dragging');
      savePhotoOrder();
      dragged = true;
      placeTools();
    }
    drag = undefined;
  }
  gallery.addEventListener('pointerdown', event => {
    dragged = false;
    const photo = event.target.closest('[data-name]');
    if (!photo || !event.isPrimary || previewing()) return;
    drag = { photo, x: event.clientX, y: event.clientY, mouse: event.pointerType === 'mouse' };
    if (!drag.mouse) drag.timer = setTimeout(startDrag, 300);
  });
  window.addEventListener('pointermove', event => {
    if (!drag) return;
    if (!drag.active) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
      if (!drag.mouse) return endDrag(); // The finger moved before the hold, so the page scrolls instead.
      startDrag();
    }
    const over = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-name]');
    if (over && over !== drag.photo && over.parentNode === gallery) {
      const photos = [...gallery.children];
      if (photos.indexOf(over) > photos.indexOf(drag.photo)) over.after(drag.photo);
      else over.before(drag.photo);
    }
    // Scroll along when the photo is held near the top of the screen or the edit panel.
    if (event.clientY < 60) scrollBy(0, -12);
    else if (event.clientY > innerHeight - panel.offsetHeight - 60) scrollBy(0, 12);
  });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  gallery.addEventListener('touchmove', event => {
    if (drag?.active) event.preventDefault(); // Move the photo, not the page.
  }, { passive: false });
  gallery.addEventListener('click', event => {
    if (previewing()) return;
    event.stopPropagation(); // Choose the photo instead of opening the full-screen viewer.
    const photo = event.target.closest('[data-name]');
    if (photo && !dragged) choose(photo);
    dragged = false;
  }, true);

  // Gallery button: the look of the 더보기 button under the photos, and how fast and in what way the gallery opens
  // and folds. The button shows below the photos while editing too, and tapping it opens these choices. While they
  // are open, the gallery is shown folded with the button in view above the panel, and does not open;
  // '손님 화면에서 눌러 보기' tries it as a guest would, then comes back here.
  const buttonSheet = panel.querySelector('[data-mode="gallery-button"]');
  const looks = buttonSheet.querySelector('.edit-looks');
  const motion = buttonSheet.querySelector('.edit-motion');
  const buttonHint = buttonSheet.querySelector('[data-button-hint]');
  // A motion this browser cannot draw is left out, rather than offered and not working.
  const eases = galleryEases.filter(([, , , curve]) => CSS.supports('transition-timing-function', curve));
  const motions = { speed: ['gallerySpeed', gallerySpeeds, '--unfold-time', '0.4'], ease: ['galleryEase', eases, '--unfold-ease', 'ease-out'] };
  if (!galleryButtonNames.has(state.galleryButton)) state.galleryButton = '';
  for (const [setting, choices] of Object.values(motions)) {
    if (!choices.some(([id]) => id === state[setting])) state[setting] = '';
  }
  function applyGalleryButton() {
    if (state.galleryButton) morePhotos.dataset.look = state.galleryButton;
    else delete morePhotos.dataset.look;
    for (const [setting, choices, variable] of Object.values(motions)) {
      const choice = choices.find(([id]) => id === state[setting]);
      if (choice) photoFold.style.setProperty(variable, choice[3]);
      else photoFold.style.removeProperty(variable);
    }
  }
  applyGalleryButton();
  let buttonTab = 'looks';
  function showGalleryButtons() {
    choose(undefined);
    foldPhotosAtOnce();
    for (const tab of buttonSheet.querySelectorAll('[data-button-tab]')) tab.setAttribute('aria-pressed', tab.dataset.buttonTab === buttonTab);
    looks.hidden = buttonTab !== 'looks';
    motion.hidden = buttonTab !== 'motion';
    if (buttonTab === 'looks') {
      fillLooks();
      buttonHint.textContent = "손님 화면에서 누르면 사진이 펼쳐지고, 같은 모양의 '접기' 버튼으로 바뀌어요.";
    } else {
      fillMotion();
      buttonHint.textContent = '펼칠 때와 접을 때 모두 이 속도와 움직임으로 움직여요.';
    }
    makeRoom(); // the taller panel needs its room below the page before the page can scroll that far
    const box = morePhotos.getBoundingClientRect();
    scrollTo({ top: scrollY + box.bottom + 24 - (innerHeight - panel.offsetHeight), behavior: 'smooth' });
  }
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
    const current = state.galleryButton || galleryButtons[0][0];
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
  for (const list of [looks, ...motion.querySelectorAll('[data-motion]')]) {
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
  // While editing, the button opens its choices instead of the photos; while they are open, it only shows its look.
  // A press from the keyboard reaching a photo (see invitation.js) opens nothing either.
  morePhotos.closest('.gallery').addEventListener('click', event => {
    if (previewing()) return;
    if (root.classList.contains('edit-choosing-button')) event.stopPropagation();
    else if (event.target.closest('.more-photos')) {
      event.stopPropagation();
      if (event.isTrusted) open('gallery-button');
    }
  }, true);

  // Story pictures: each can be swapped for a photo from this device. Like added fonts,
  // the photos are kept in the browser's cache storage, one set per edition.
  const pictureShelf = window.caches?.open('wedding-photos');
  const pictureAddress = keepsake => `/wedding-photos/${theme}/${keepsake.dataset.picture}`;
  const keepsakes = [...document.querySelectorAll('.keepsake')];
  const pictureInput = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', className: 'sr-only' });
  document.body.append(pictureInput);
  let changing;
  function showPicture(keepsake, picture) {
    keepsake.querySelector('img').src = URL.createObjectURL(picture);
  }
  // Phone photos are large; a smaller copy is plenty for these little frames.
  async function shrink(file) {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, 800 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  }
  for (const keepsake of keepsakes) {
    keepsake.dataset.picture = keepsake.querySelector('img').src.split('/').pop().split('.')[0];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'keepsake-change';
    button.innerHTML = '<span>사진 바꾸기</span>';
    button.addEventListener('click', () => {
      changing = keepsake;
      pictureInput.click();
    });
    keepsake.append(button);
  }
  pictureShelf?.then(async shelf => {
    for (const keepsake of keepsakes) {
      const saved = await shelf.match(pictureAddress(keepsake));
      if (saved) showPicture(keepsake, await saved.blob());
    }
  });
  pictureInput.addEventListener('change', async () => {
    const [file] = pictureInput.files;
    pictureInput.value = '';
    if (!file) return;
    let picture;
    try {
      picture = await shrink(file);
    } catch {
      tell('사진을 읽지 못했어요. jpg나 png 사진인지 확인해 주세요.');
      return;
    }
    showPicture(changing, picture);
    (await pictureShelf)?.put(pictureAddress(changing), new Response(picture));
    tell('사진을 바꿨어요.');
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

  // Starting over and leaving both erase this edition's changes, after asking first.
  async function clearEdits() {
    localStorage.removeItem(storageKey);
    const shelf = await pictureShelf;
    for (const keepsake of keepsakes) await shelf?.delete(pictureAddress(keepsake));
  }
  panel.querySelector('[data-reset]').addEventListener('click', async () => {
    const sure = await ask('처음부터 다시 할까요?',
      '이 시안에서 고친 문구, 글꼴, 글자 크기, 색상, 사진 순서, 갤러리 버튼, 사진이 모두 처음대로 돌아가요. 지운 내용은 되살릴 수 없어요.', '모두 지우기');
    if (!sure) return;
    await clearEdits();
    location.reload();
  });
  panel.querySelector('[data-leave]').addEventListener('click', async () => {
    if ((await gatherEdits({ [theme]: state })).names.includes(theme)) {
      const sure = await ask('편집 모드를 종료할까요?',
        "지금까지 설정한 문구, 글꼴, 글자 크기, 색상, 사진이 전부 초기화돼요. 아직 보내지 않았다면 먼저 '보내기'를 눌러 주세요.", '종료하기');
      if (!sure) return;
    }
    await clearEdits();
    location.href = location.pathname;
  });
}
