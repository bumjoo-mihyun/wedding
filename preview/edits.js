'use strict';

// What the edit mode of each edition saved in this browser, gathered into one text to send.
// Every edition's edit mode and the collection page copy it from here.
const editions = { forest: '함께 걷는 길', original: '달빛의 약속', camellia: '동백 편지', postcard: '바다 엽서', film: '노을 필름' };
// The fonts this site carries: the name each is shown by, and the family that draws it.
const fontChoices = [
  ['', ['시안 기본']],
  ['myeongjo', ['나눔명조', '"Invitation Myeongjo"']],
  ['batang', ['고운바탕', '"Gowun Batang"']],
  ['songmyung', ['송명', '"Song Myung"']],
  ['diphylleia', ['디필레이아', 'Diphylleia']],
  ['gothic', ['고딕', 'var(--sans)']],
  ['dodum', ['고운돋움', '"Gowun Dodum"']],
  ['barunpen', ['나눔바른펜', 'NanumBarunpen']],
  ['pen', ['나눔손글씨 펜', '"Nanum Pen"']],
  ['gamja', ['감자꽃', '"Gamja Flower"']],
  ['melody', ['하이멜로디', '"Hi Melody"']],
  ['alex', ['Alex Brush (영문)', '"Alex Brush"']],
];
const inkNames = { ink: '본문 글씨', accent: '제목·강조' };
// Colour themes an edition can switch to as a whole. Each sets its page, wording and accent, plus what that
// edition also needs: a deeper accent, the band behind the story, or a dark colour with the light wording on it.
// The paler shades (lines, tinted boxes, quieter wording) follow from these in the stylesheet.
const colorThemes = {
  original: [
    ['j1', 'J1 · 연살구', { paper: '#fcd4cc', ink: '#4a3034', accent: '#bf4469', deep: '#963352' }],
    ['j2', 'J2 · 살구 크림', { paper: '#fae6da', ink: '#4a3a33', accent: '#c4566b', deep: '#94404f' }],
    ['j3', 'J3 · 복숭아꽃', { paper: '#f5d1d5', ink: '#47303d', accent: '#b1477d', deep: '#8b3461' }],
    ['j4', 'J4 · 안개 산호', { paper: '#ebcdc7', ink: '#45363a', accent: '#a35360', deep: '#7f3f4a' }],
    ['j5', 'J5 · 백도 살구', { paper: '#f8cdb5', ink: '#4b3128', accent: '#b9534a', deep: '#883c35' }],
    ['j6', 'J6 · 조개분홍', { paper: '#f6e8e9', ink: '#3e3337', accent: '#c24c7f', deep: '#9a3966' }],
    ['j7', 'J7 · 저녁 라일락', { paper: '#e5d7e9', ink: '#3b3145', accent: '#7e56a0', deep: '#614089' }],
    ['j8', 'J8 · 말린 장미', { paper: '#eec4c5', ink: '#47302f', accent: '#a0455d', deep: '#7b3447' }],
  ],
  camellia: [
    ['petal', '동백 꽃잎', { paper: '#f9eeec', ink: '#3d2e2d', accent: '#9a3a3f', band: '#f1dedb' }],
    ['leaf', '푸른 잎', { paper: '#f0f2e8', ink: '#2e3a2c', accent: '#4c6642', band: '#e2e9d8' }],
    ['stone', '돌담', { paper: '#f3efe8', ink: '#38342f', accent: '#6e5444', band: '#e7e0d5' }],
    ['sun', '겨울 햇살', { paper: '#fbf4e2', ink: '#3d3428', accent: '#94592b', band: '#f2e6c9' }],
  ],
  postcard: [
    ['sky', '맑은 하늘', { paper: '#f0f5f8', ink: '#22384a', accent: '#2d5b84', band: '#e1ecf4' }],
    ['sand', '모래사장', { paper: '#f8f3e8', ink: '#3b382f', accent: '#7d5f37', band: '#eee5d3' }],
    ['coral', '산호초', { paper: '#fbf0ed', ink: '#3e3135', accent: '#9a464b', band: '#f4e0dc' }],
    ['deep', '깊은 바다', { paper: '#eef3f3', ink: '#1f3440', accent: '#1f4d62', band: '#dce8ea' }],
  ],
  film: [
    ['gold', '황금빛 노을', { paper: '#fbf3e3', ink: '#3d2c1f', accent: '#8d511d', band: '#f2e1c4', dark: '#33261b', glow: '#f7e9d2' }],
    ['rose', '분홍 노을', { paper: '#faf0ee', ink: '#3e2a2d', accent: '#9c4556', band: '#f1dddd', dark: '#33232a', glow: '#f7e6e6' }],
    ['dusk', '보랏빛 황혼', { paper: '#f3eef4', ink: '#33293a', accent: '#68497f', band: '#e5dcea', dark: '#2a2231', glow: '#efe7f4' }],
    ['mono', '흑백 필름', { paper: '#f4f2ee', ink: '#2c2a28', accent: '#55504a', band: '#e5e1da', dark: '#262524', glow: '#f1eee8' }],
  ],
  forest: [
    ['moss', '이끼 숲', { paper: '#f2f4e7', ink: '#26352a', accent: '#4e6a39', dark: '#2e3d26', glow: '#f3f3e0' }],
    ['birch', '자작나무', { paper: '#f6f5f0', ink: '#2f3230', accent: '#5b604f', dark: '#383c36', glow: '#f5f3ed' }],
    ['autumn', '가을 숲', { paper: '#f9f1e4', ink: '#3b2c20', accent: '#83522a', dark: '#3d2d20', glow: '#f7ead8' }],
    ['mist', '새벽 안개', { paper: '#eff4f3', ink: '#25343a', accent: '#426167', dark: '#283c40', glow: '#eef5f3' }],
  ],
};
const themeNames = new Map(Object.values(colorThemes).flat().map(([id, name]) => [id, name]));
// The looks the gallery's 더보기 button can take. The first is what a draft shows until one is picked;
// a pick is kept even when it is that first one, so the text sent says it was chosen.
const galleryButtons = [['01', '글자만'], ['02', '짧은 밑줄'], ['03', '작은 꺾쇠'], ['07', '작은 테두리']];
const galleryButtonNames = new Map(galleryButtons.map(([id, name]) => [id, `${id} ${name}`]));
// How fast the gallery opens and folds, and how it moves: each with its name, a word on it, and what it is in CSS.
// The ones marked 기본 are what the page does until another is picked; as with the button, a pick is kept even then.
const gallerySpeeds = [['0.3', '0.3초', '빠르게', '.3s'], ['0.4', '0.4초', '기본', '.4s'], ['0.6', '0.6초', '여유 있게', '.6s'], ['0.8', '0.8초', '느리게', '.8s']];
const galleryEases = [
  ['ease-out', '부드럽게 멈춤', 'ease-out · 기본', 'cubic-bezier(.3,.6,.2,1)'],
  ['ease-in-out', '천천히 시작·끝', 'ease-in-out', 'ease-in-out'],
  ['ease-in', '점점 빠르게', 'ease-in', 'ease-in'],
  ['linear', '일정하게', 'linear', 'linear'],
  // A spring that runs about an eighth past where it is going, then settles back.
  ['spring', '통통 튀게', 'spring', 'linear(0, 0.028, 0.102, 0.207, 0.329, 0.458, 0.586, 0.705, 0.812, 0.903, 0.978, 1.036, 1.078, 1.106, 1.121, 1.126, 1.123, 1.115, 1.102, 1.086, 1.07, 1.054, 1.039, 1.025, 1.013, 1.004, 0.996, 0.991, 0.987, 0.985, 0.984, 0.984, 0.985, 0.987, 0.989, 0.991, 0.993, 0.995, 0.997, 0.998, 1)'],
];
const gallerySpeedNames = new Map(gallerySpeeds.map(([id, name]) => [id, name]));
const galleryEaseNames = new Map(galleryEases.map(([id, name, note]) => [id, `${note.split(' · ')[0]} (${name})`]));
const loadEdits = name => ({ text: {}, titleFont: '', bodyFont: '', scheme: '', galleryButton: '', gallerySpeed: '', galleryEase: '', sizes: {}, colors: {}, backgrounds: {}, inks: {}, papers: {}, photos: [], moves: {}, ...JSON.parse(localStorage.getItem('wedding-edit:' + name)) });

// A saved photo order is kept only while it differs from the gallery's own.
function changeList(saved, pictures, fontName) {
  const list = [];
  const wording = Object.keys(saved.text).length;
  const sizes = Object.keys(saved.sizes).length;
  if (wording) list.push(`문구 ${wording}곳`);
  if (sizes) list.push(`글자 크기 ${sizes}곳`);
  const colors = Object.keys(saved.colors).length;
  const backgrounds = Object.keys(saved.backgrounds).length;
  if (colors) list.push(`글자색 ${colors}곳`);
  if (backgrounds) list.push(`배경색 ${backgrounds}곳`);
  const inks = Object.keys(saved.inks).map(name => inkNames[name]);
  const papers = Object.keys(saved.papers).length;
  if (inks.length) list.push(`전체 글자색: ${inks.join(', ')}`);
  if (papers) list.push(`구간 배경색 ${papers}곳`);
  if (saved.scheme) list.push(`테마: ${themeNames.get(saved.scheme)}`);
  if (saved.titleFont) list.push(`제목 글꼴: ${fontName(saved.titleFont)}`);
  if (saved.bodyFont) list.push(`본문 글꼴: ${fontName(saved.bodyFont)}`);
  const moves = Object.keys(saved.moves).length;
  if (moves) list.push(`표지 글씨 위치 ${moves}곳`);
  if (saved.photos.length) list.push('사진 순서');
  if (galleryButtonNames.has(saved.galleryButton)) list.push(`갤러리 버튼: ${galleryButtonNames.get(saved.galleryButton)}`);
  const motion = [gallerySpeedNames.get(saved.gallerySpeed), galleryEaseNames.get(saved.galleryEase)].filter(Boolean);
  if (motion.length) list.push(`갤러리 펼침: ${motion.join(', ')}`);
  if (pictures.length) list.push(`타임라인 사진 ${pictures.length}장`);
  return list;
}

// Every edition with changes: a line for each, the text to copy, and the files that cannot travel as text.
// An edition open in edit mode passes its own state, which has already let go of wording no longer on the page.
async function gatherEdits(open = {}) {
  const keys = async shelf => (await (await window.caches?.open(shelf))?.keys()) || [];
  const pictures = {};
  for (const request of await keys('wedding-photos')) {
    const [, , name, picture] = new URL(request.url).pathname.split('/');
    (pictures[name] ||= []).push(picture);
  }
  const fontNames = new Map(fontChoices.map(([id, [name]]) => [id, name]));
  for (const request of await keys('wedding-fonts')) {
    const address = new URL(request.url);
    fontNames.set(address.pathname.split('/').pop(), address.searchParams.get('name'));
  }
  const fontName = id => fontNames.get(id) || '시안 기본';
  const drafts = Object.keys(editions).map(name => {
    const saved = open[name] || loadEdits(name);
    const swapped = pictures[name] || [];
    return { name, saved, pictures: swapped, list: changeList(saved, swapped, fontName) };
  }).filter(draft => draft.list.length);
  const report = drafts.map(({ name, saved, pictures }) => ({
    edition: editions[name], theme: name,
    text: saved.text,
    scheme: themeNames.get(saved.scheme) || '시안 기본',
    titleFont: fontName(saved.titleFont), bodyFont: fontName(saved.bodyFont),
    sizes: Object.fromEntries(Object.entries(saved.sizes).map(([key, size]) => [key, size + '%'])),
    colors: saved.colors, backgrounds: saved.backgrounds, inks: saved.inks, papers: saved.papers,
    moves: Object.fromEntries(Object.entries(saved.moves).map(([key, [x, y]]) => [key, `translate: ${x}cqw ${y}cqw`])),
    photos: saved.photos,
    galleryButton: galleryButtonNames.get(saved.galleryButton) || '시안 기본',
    gallerySpeed: gallerySpeedNames.get(saved.gallerySpeed) || '시안 기본',
    galleryEase: galleryEaseNames.get(saved.galleryEase) || '시안 기본',
    pictures,
  }));
  return {
    names: drafts.map(draft => draft.name),
    summary: drafts.map(draft => `${editions[draft.name]}: ${draft.list.join(', ')}`),
    text: drafts.length ? `[청첩장 고친 내용 · ${report.map(draft => draft.edition).join(' · ')}]\n${JSON.stringify(report, null, 2)}` : '',
    files: [
      drafts.some(draft => draft.pictures.length) && '바꾼 사진',
      drafts.some(({ saved }) => [saved.titleFont, saved.bodyFont].some(id => id.startsWith('upload-'))) && '직접 넣은 글꼴 파일',
    ].filter(Boolean).join('과 '),
  };
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Some in-app browsers give no clipboard access; selecting the text and copying it still works there.
    const box = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    box.style.cssText = 'position: fixed; top: 0; left: 0; opacity: 0;';
    document.body.append(box);
    box.select();
    box.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    box.remove();
    return copied;
  }
}
