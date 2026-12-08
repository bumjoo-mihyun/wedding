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
const loadEdits = name => ({ text: {}, titleFont: '', bodyFont: '', sizes: {}, colors: {}, backgrounds: {}, inks: {}, papers: {}, photos: [], moves: {}, ...JSON.parse(localStorage.getItem('wedding-edit:' + name)) });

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
  if (saved.titleFont) list.push(`제목 글꼴: ${fontName(saved.titleFont)}`);
  if (saved.bodyFont) list.push(`본문 글꼴: ${fontName(saved.bodyFont)}`);
  const moves = Object.keys(saved.moves).length;
  if (moves) list.push(`표지 글씨 위치 ${moves}곳`);
  if (saved.photos.length) list.push('사진 순서');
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
    titleFont: fontName(saved.titleFont), bodyFont: fontName(saved.bodyFont),
    sizes: Object.fromEntries(Object.entries(saved.sizes).map(([key, size]) => [key, size + '%'])),
    colors: saved.colors, backgrounds: saved.backgrounds, inks: saved.inks, papers: saved.papers,
    moves: Object.fromEntries(Object.entries(saved.moves).map(([key, [x, y]]) => [key, `translate: ${x}cqw ${y}cqw`])),
    photos: saved.photos, pictures,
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
