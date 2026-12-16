'use strict';

const theme = document.body.className;
const design = submittedEditions[theme];
const designFonts = new Map(fontChoices);
// Each story entry has its date, photo and wording. A note keeps its beginnings in small type.
const storyWithNotes = [
  ['2023. 07', 'meeting', '첫 만남', 'in 대회장'],
  ['2024. 07', 'dating', '우리가 된 날'],
  ['2025. 01', 'trip', '첫 여행', 'to Sydney'],
  ['2025. 08', 'tournament', '함께한 첫 대회', 'in Jeju'],
  ['2027. 03', 'thousand', '1000일,', '그리고 결혼'],
];
const stories = {
  original: storyWithNotes.map(entry => entry[1] === 'tournament' ? [...entry.slice(0, 3), '\nin Jeju'] : entry),
  postcard: [
    ['2023. 07', 'meeting', '첫 만남 in 대회장'],
    ['2024. 07', 'dating', '우리가 된 날'],
    ['2025. 01', 'trip', '첫 여행 to Sydney'],
    ['2025. 08', 'tournament', '함께한 첫 대회\nin Jeju'],
    ['2027. 03', 'thousand', '1000일,\n그리고 결혼'],
  ],
  film: [
    ['2023. 07', 'meeting', '첫 만남 in 대회장'],
    ['2024. 07', 'dating', '우리가 된 날'],
    ['2025. 01', 'trip', '첫 여행 to Sydney'],
    ['2025. 08', 'tournament', '첫 대회 in Jeju'],
    ['2027. 03', 'thousand', '1000일,\n그리고 결혼'],
  ],
};
const story = stories[theme] || storyWithNotes;

// Keep the old keys for wording that changed so existing local edits can still find it.
const previousStoryWords = {
  meeting: '첫 만남&#10;in 대회장', trip: '첫 여행&#10;to Sydney', tournament: '첫 대회&#10;in Jeju',
};
const oldStoryWords = (image, edition = theme) => (edition === 'postcard' || edition === 'film') && previousStoryWords[image];
const part = (words, { size, color, font, small } = {}) => {
  const tag = small ? 'small' : 'span';
  const families = { barunpen: 'NanumBarunpen', ridibatang: 'RIDIBatang', suit: 'SUIT' };
  const fontSize = (small ? .75 : 1) * size / 100 + 'em';
  const styles = [size && `font-size:${fontSize}`, color && `color:${color}`,
    font && `font-family:${families[font]},var(--serif)`].filter(Boolean);
  return `<${tag} class="edit-part"${small ? ' data-small="1"' : ''}${size ? ` data-size="${size}"` : ''}${color ? ` data-color="${color}"` : ''}${font ? ` data-font="${font}"` : ''} style="${styles.join(';')}">${words}</${tag}>`;
};
const storyLettering = {
  original: {
    meeting: part('첫 만남 ', { size: 110 }) + part('in 대회장', { small: true, size: 110 }),
  },
  camellia: {
    meeting: '첫 만남 ' + part('in 대회장', { size: 75 }),
    trip: '첫 여행 ' + part('to Sydney', { size: 70 }),
  },
  postcard: {
    meeting: '첫 만남 ' + part('in 대회장', { size: 80 }),
    trip: part('첫 여행', { font: 'barunpen' }) + part(' to Sydney', { font: 'barunpen', size: 80 }),
    tournament: part('함께한 첫 대회', { font: 'barunpen' }) + '<br>' + part('in Jeju', { font: 'barunpen', size: 85 }),
    thousand: '1000일,<br>' + part('그리고 결혼', { size: 85 }),
  },
  film: {
    meeting: part('첫 만남', { size: 115 }) + part(' in 대회장', { size: 85 }),
    dating: part('우리가 된 날', { size: 115 }),
    trip: part('첫 여행', { size: 110 }) + ' ' + part('to Sydney', { size: 75 }),
    tournament: part('첫 대회', { size: 120 }) + ' ' + part('in Jeju', { size: 80 }),
    thousand: part('1000일,', { size: 120 }) + '<br>' + part('그리고 결혼', { size: 90 }),
  },
};
const timelineWording = (image, name, note, edition = theme) => storyLettering[edition]?.[image]
  ?? name.replaceAll('\n', '<br>') + (note ? `${note.startsWith('\n') ? '<br>' : ' '}<small>${note.trim()}</small>` : '');

const photoDescriptions = {
  ring: '반지 너머로 보이는 바닷가의 프러포즈',
  rackets: '돌담에 나란히 앉아 꽃으로 꾸민 라켓을 든 모습',
  'forest-road': '긴 숲길 한가운데서 손을 잡은 두 사람',
  camellias: '동백꽃이 핀 정원에서의 포옹',
  'garden-sequence': '꽃길에서 부케를 들고 마주 본 세 장면',
  shore: '노을이 내려앉은 해변을 걷는 두 사람',
  'sunset-sequence': '주황빛 바닷가에서 함께한 세 장면',
  'KakaoTalk_Photo_2026-12-13-01-36-33 001': '초록 숲 앞에서 검은 드레스와 턱시도로 마주 본 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-34 002': '햇살이 비치는 숲길 가에서 끌어안은 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-36 004': '동백꽃 길에서 부케를 든 신부와 나란히 선 신랑',
  'KakaoTalk_Photo_2026-12-13-01-36-36 005': '햇빛 쏟아지는 동백꽃 길에 떨어져 선 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-38 006': '동백꽃 사이에서 부케를 함께 들고 웃는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-39 007': '동백꽃 앞에서 부케를 안고 눈을 감은 신부',
  'KakaoTalk_Photo_2026-12-13-01-48-08': '동백꽃 정원에서 부케를 든 신랑',
  'KakaoTalk_Photo_2026-12-13-01-36-41 009': '동백꽃 길 저편의 신부를 돌아보는 신랑',
  'KakaoTalk_Photo_2026-12-13-01-36-43 010': '뒷짐 진 신랑 너머로 부케를 든 신부',
  'KakaoTalk_Photo_2026-12-13-01-36-44 011': '동백나무 사이에서 마주 보고 선 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-46 012': '역광 속 동백꽃 길에서 드레스 자락을 잡은 신부와 신랑',
  'KakaoTalk_Photo_2026-12-13-01-36-46 013': '동백꽃 아래 이마를 맞대고 안은 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-48 015': '돌담 위에 앉아 라켓을 높이 든 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-49 017': '돌담 아래 앉아 신부의 운동화 끈을 묶어 주는 신랑',
  'KakaoTalk_Photo_2026-12-13-01-36-50 018': '돌담 아래 나란히 앉아 웃는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-51 019': '파란 하늘 아래 돌담 위에 나란히 앉은 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-52 020': '돌담 위에 앉아 먼 곳을 바라보는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-53 021': '돌담 앞에서 부케를 들고 서로 바라보는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-55 022': '부케를 사이에 두고 미소 짓는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-57 023': '오름이 보이는 돌담길에 기대 선 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-36-58 024': '초록 나무 앞에서 손을 맞잡은 검은 드레스의 신부와 신랑',
  'KakaoTalk_Photo_2026-12-13-01-36-59 025': '숲길 가에서 백합 부케를 든 신랑과 마주 선 신부',
  'KakaoTalk_Photo_2026-12-13-01-36-59 026': '나무 사이로 뻗은 도로 위에서 이마를 맞댄 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-01 027': '짙은 숲 앞에 나란히 서서 백합 부케를 든 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-03 028': '짙은 녹음 앞에 나란히 선 검은 옷의 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-04 029': '넓은 숲을 배경으로 작게 선 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-06 030': '햇살 비치는 숲길에서 신부를 향해 걷는 신랑',
  'KakaoTalk_Photo_2026-12-13-01-37-17 001': '노을빛 바닷가에서 신부를 안고 웃는 신랑',
  'KakaoTalk_Photo_2026-12-13-01-37-18 002': '노을 해변에서 손을 잡고 부케를 들어 올린 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-19 004': '노을 지는 바닷가에서 신부의 손을 잡아 이끄는 신랑',
  'KakaoTalk_Photo_2026-12-13-01-37-19 005': '초승달 뜬 밤바다 앞에서 무릎 꿇고 부케를 건네는 실루엣',
  'KakaoTalk_Photo_2026-12-13-01-37-20 006': '노을 진 바다 앞에서 이마를 맞댄 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-21 007': '야자수가 보이는 노을 해변에서 손을 잡은 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-22 008': '노을빛 바다 앞에서 손을 잡고 마주 본 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-23 009': '모래사장에서 부케를 든 신부와 손잡은 신랑',
  'KakaoTalk_Photo_2026-12-13-01-37-24 010': '노을을 등지고 신부를 안아 올린 신랑의 실루엣',
  'KakaoTalk_Photo_2026-12-13-01-37-24 011': '카페에서 함께 찍은 두 사람의 셀카',
  'KakaoTalk_Photo_2026-12-13-01-37-25 012': '숲 옆 도로를 걸어가는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-26 013': '숲 앞에서 백합 부케를 들고 마주 선 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-27 014': '신부의 손을 잡고 숲길을 걷는 신랑',
  'KakaoTalk_Photo_2026-12-13-01-37-27 015': '파란 하늘로 길게 날리는 베일 아래 입맞춤하는 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-28 017': '바닷가에서 무릎 꿇고 꽃을 건네는 신랑과 놀란 신부',
  'KakaoTalk_Photo_2026-12-13-01-37-29 018': '노을 해변에서 베일을 날리며 안은 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-30 019': '바닷가에서 베일을 길게 늘어뜨리고 이마를 맞댄 두 사람',
  'KakaoTalk_Photo_2026-12-13-01-37-31 020': '노을빛 바닷가에서 부케를 든 신부와 마주 본 신랑',
  'KakaoTalk_Photo_2026-12-13-01-37-32 021': '노을 해변의 부케와 포옹, 두 팔 벌린 신랑을 담은 세 장면',
  'KakaoTalk_Photo_2026-12-13-01-55-38': '숲 사이 도로 한가운데서 손을 잡고 위를 올려다보는 두 사람',
};
// Every thumbnail is 520px wide; its height lets the gallery hold the photo's own shape before it loads.
const thumbHeights = { ring: 780, rackets: 780, 'forest-road': 781, camellias: 347, 'garden-sequence': 650, shore: 780, 'sunset-sequence': 650,
  'KakaoTalk_Photo_2026-12-13-01-36-33 001': 780, 'KakaoTalk_Photo_2026-12-13-01-36-34 002': 780, 'KakaoTalk_Photo_2026-12-13-01-36-36 004': 780, 'KakaoTalk_Photo_2026-12-13-01-36-36 005': 780, 'KakaoTalk_Photo_2026-12-13-01-36-38 006': 780, 'KakaoTalk_Photo_2026-12-13-01-36-39 007': 780, 'KakaoTalk_Photo_2026-12-13-01-48-08': 347, 'KakaoTalk_Photo_2026-12-13-01-36-41 009': 347, 'KakaoTalk_Photo_2026-12-13-01-36-43 010': 347, 'KakaoTalk_Photo_2026-12-13-01-36-44 011': 780, 'KakaoTalk_Photo_2026-12-13-01-36-46 012': 780, 'KakaoTalk_Photo_2026-12-13-01-36-46 013': 780, 'KakaoTalk_Photo_2026-12-13-01-36-48 015': 780, 'KakaoTalk_Photo_2026-12-13-01-36-49 017': 780, 'KakaoTalk_Photo_2026-12-13-01-36-50 018': 780, 'KakaoTalk_Photo_2026-12-13-01-36-51 019': 780, 'KakaoTalk_Photo_2026-12-13-01-36-52 020': 780, 'KakaoTalk_Photo_2026-12-13-01-36-53 021': 780, 'KakaoTalk_Photo_2026-12-13-01-36-55 022': 780, 'KakaoTalk_Photo_2026-12-13-01-36-57 023': 780, 'KakaoTalk_Photo_2026-12-13-01-36-58 024': 780, 'KakaoTalk_Photo_2026-12-13-01-36-59 025': 780, 'KakaoTalk_Photo_2026-12-13-01-36-59 026': 780, 'KakaoTalk_Photo_2026-12-13-01-37-01 027': 347, 'KakaoTalk_Photo_2026-12-13-01-37-03 028': 780, 'KakaoTalk_Photo_2026-12-13-01-37-04 029': 347, 'KakaoTalk_Photo_2026-12-13-01-37-06 030': 780, 'KakaoTalk_Photo_2026-12-13-01-37-17 001': 347, 'KakaoTalk_Photo_2026-12-13-01-37-18 002': 780, 'KakaoTalk_Photo_2026-12-13-01-37-19 004': 780, 'KakaoTalk_Photo_2026-12-13-01-37-19 005': 780, 'KakaoTalk_Photo_2026-12-13-01-37-20 006': 780, 'KakaoTalk_Photo_2026-12-13-01-37-21 007': 780, 'KakaoTalk_Photo_2026-12-13-01-37-22 008': 347, 'KakaoTalk_Photo_2026-12-13-01-37-23 009': 347, 'KakaoTalk_Photo_2026-12-13-01-37-24 010': 780, 'KakaoTalk_Photo_2026-12-13-01-37-24 011': 520, 'KakaoTalk_Photo_2026-12-13-01-37-25 012': 780, 'KakaoTalk_Photo_2026-12-13-01-37-26 013': 780, 'KakaoTalk_Photo_2026-12-13-01-37-27 014': 780, 'KakaoTalk_Photo_2026-12-13-01-37-27 015': 780, 'KakaoTalk_Photo_2026-12-13-01-37-28 017': 780, 'KakaoTalk_Photo_2026-12-13-01-37-29 018': 780, 'KakaoTalk_Photo_2026-12-13-01-37-30 019': 347, 'KakaoTalk_Photo_2026-12-13-01-37-31 020': 347, 'KakaoTalk_Photo_2026-12-13-01-37-32 021': 650, 'KakaoTalk_Photo_2026-12-13-01-55-38': 390 };
function galleryPhotoMarkup(photo, description) {
  return `<button type="button" data-full="../assets/${photo}.webp" data-name="${photo}" class="photo photo-${photo}" aria-label="${description}, 전체 화면으로 보기" aria-haspopup="dialog">
    <img src="../assets/thumb-${photo}.webp" width="520" height="${thumbHeights[photo]}" alt="${description}" loading="lazy" decoding="async">
  </button>`;
}
const photos = design.photos.map(name => [name, photoDescriptions[name]]);
const titles = {
  original: ['저희, 결혼합니다', '결혼하는 날', '우리의 이야기', '갤러리'],
  camellia: ['저희, 결혼합니다', '결혼하는 날', '우리의 기록', '갤러리'],
  postcard: ['소중한 분들께', 'Wedding Day', 'Our Chapters', 'Gallery'],
  forest: ['저희, 결혼합니다', '결혼하는 날', '우리가 걸어온 길', '갤러리'],
  film: ['소중한 분들께', 'Wedding Day', 'Our Chapters', 'Moments on Film'],
};
const sectionOrder = ['greeting', 'schedule', 'story', 'gallery'];
const [greetingTitle, dateTitle, storyTitle, galleryTitle] = titles[theme];
const familyInk = {
  forest: ['#a8c5dd', '#f2c9d2'], camellia: ['#5f91ec', '#d9839a'],
  postcard: ['#4b80e2', '#dd466c'], film: ['#60aae6'],
}[theme];
const familyName = (name, index) => familyInk?.[index] ? part(name, { color: familyInk[index] }) : name;
const fatherLine = theme === 'camellia' ? '박희봉·' + part('이', { font: 'ridibatang' }) + '진명의 아들' : '박희봉·이진명의 아들';
const promise = '양가 가족들만 모시고 조용히 식을 올리게 되어<br>직접 모시지 못하는 점 양해 부탁드리며,<br>보내주시는 응원 잊지 않고<br>서로 아끼며 성실히 살겠습니다.';

const promisePassage = '히 식을 올리게 되어<br>직접 모시지 못하는 점 양해 부탁드리며,<br>보내주시는 응원 잊지 않고<br>서로 아끼며 성실히';
const greetingPromise = theme === 'postcard'
  ? promise.replace(promisePassage, part(promisePassage, { font: 'suit' }))
  : promise;
const weddingDate = theme === 'camellia'
  ? '<time datetime="2027-03-27" data-edit-original="2027년 3월 27일 토요일" lang="en">2027. 03. 27. Sat</time>'
  : '<time datetime="2027-03-27">2027년 3월 27일 토요일</time>';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cover = document.querySelector('.cover');
const coverPhoto = cover.querySelector('img[fetchpriority="high"]');
const startPhotoEntrance = () => cover.classList.add('photo-ready');
if (coverPhoto.complete && coverPhoto.naturalWidth) startPhotoEntrance();
else coverPhoto.addEventListener('load', startPhotoEntrance, { once: true });

// Every draft opens as the invitation the couple pointed to does: "Together, Always" written in letter by letter over
// the page's colour, then lifted away to show the cover, whose own entrance starts then. It cannot be skipped: until
// it is gone, it lies over the page and takes every tap. The parts of the letter wait for it too (see reading.js).
let unveil;
const coverUnveiled = new Promise(resolve => {
  unveil = () => {
    cover.classList.add('unveiled');
    resolve();
  };
});
{
  const opening = document.createElement('div');
  opening.className = 'opening';
  opening.setAttribute('aria-hidden', 'true');
  let order = 0;
  opening.innerHTML = '<span class="opening-words" lang="en">' + ['Together,', 'Always'].map(word =>
    '<span>' + Array.from(word, char =>
      '<i style="--order:' + order++ + '">' + char + '</i>'
    ).join('') + '</span>'
  ).join('') + '</span>';
  document.body.append(opening);
  document.dispatchEvent(new Event('wedding-opening-start'));
  // The page behind stays still until the opening is gone (the stylesheet stops the rest of the scrolling).
  opening.addEventListener('touchmove', event => event.preventDefault(), { passive: false });
  opening.addEventListener('animationstart', event => {
    if (event.animationName === 'lift-veil') unveil();
  });
  window.setTimeout(() => {
    unveil();
    opening.remove();
    document.dispatchEvent(new Event('wedding-opening-end'));
  }, 2500);
}

// The day the calendar marks and the countdown runs to. The invitation for another gathering sets its own day before
// this script (see its occasion.js); every other page shows the wedding's.
const invitationDay = window.invitationDay || '2027-03-27';
const [calendarYear, calendarMonth, markedDay] = invitationDay.split('-').map(Number);
const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
// The month is laid out from the weekday it starts on.
const firstWeekday = new Date(calendarYear, calendarMonth - 1, 1).getDay();
const monthLength = new Date(calendarYear, calendarMonth, 0).getDate();
const calendarRows = Array.from({ length: Math.ceil((firstWeekday + monthLength) / 7) }, (_, row) => {
  const cells = weekdays.map((_, column) => {
    const day = row * 7 + column - firstWeekday + 1;
    if (day < 1 || day > monthLength) return '<td></td>';
    if (day === markedDay) return `<td><time datetime="${invitationDay}" aria-label="${calendarMonth}월 ${markedDay}일 결혼식">${markedDay}<svg class="date-ring" viewBox="0 0 44 44" aria-hidden="true"><path pathLength="1" d="M22 2a20 20 0 1 1 0 40 20 20 0 1 1 0-40"/></svg></time></td>`;
    return '<td>' + day + '</td>';
  });
  return '<tr>' + cells.join('') + '</tr>';
}).join('');

const sections = {
  greeting: `<section id="greeting" class="greeting" aria-labelledby="greeting-title">
    <h2 id="greeting-title">${greetingTitle}</h2>
    <div class="letter-paper">
      <p class="letter-copy">특별한 날이 아니어도 서로를 웃게 하는 사람과<br>평범한 날들을 오래 나누며,<br>이제 더 넓은 세상에서의 새로운 내일을<br>함께 열어가려 합니다.</p>
      <p class="letter-copy">${greetingPromise}</p>
      <div class="family">
        <p><span class="parent-name">${fatherLine}</span><strong>${familyName('범주', 0)}</strong></p>
        <p><span class="parent-name">박영환·최다온의 딸</span><strong>${familyName('미현', 1)}</strong></p>
      </div>
    </div>
  </section>`,
  schedule: `<section id="schedule" class="schedule" aria-labelledby="schedule-title">
    <h2 id="schedule-title">${dateTitle}</h2>
    <p class="wedding-date">${weddingDate}</p>
    <div class="almanac">
      <p class="month">${calendarMonth}월</p>
      <table aria-label="${calendarYear}년 ${calendarMonth}월 예식 달력">
        <thead><tr>${weekdays.map(name => '<th scope="col">' + name + '</th>').join('')}</tr></thead>
        <tbody>${calendarRows}</tbody>
      </table>
      <div class="countdown" aria-label="예식 날짜까지 남은 시간">
        ${[['Day', '일'], ['Hour', '시간'], ['Min', '분'], ['Sec', '초']].map(([label, unit]) => `
          <div><span lang="en" aria-hidden="true">${label}</span><b>00</b><span class="sr-only">${unit}</span></div>
        `).join('')}
      </div>
    </div>
    <p class="days-to-go"></p>
  </section>`,
  story: `<section id="story" class="story" aria-labelledby="story-title">
    <h2 id="story-title">${storyTitle}</h2>
    <div class="story-map">
      <svg class="trail" aria-hidden="true">
        <defs><clipPath id="read-trail" clipPathUnits="userSpaceOnUse"><rect width="100%" height="100%"/></clipPath></defs>
        <path class="trail-guide"/><path class="trail-ink" clip-path="url(#read-trail)"/>
      </svg>
      <ol class="timeline">
      ${story.map(([date, image, name, note]) => `
        <li>
          <span class="waypoint" aria-hidden="true"></span>
          <div class="keepsake"><img src="../assets/story-${image}.webp" alt="${[name, note].filter(Boolean).join(' ').replace(/\s+/g, ' ')} 기념사진" loading="lazy"></div>
          <div class="milestone"><time datetime="${date.replace('. ', '-')}">${date}</time><p${oldStoryWords(image) ? ` data-edit-original="${oldStoryWords(image)}"` : ''}>${timelineWording(image, name, note)}</p></div>
        </li>`).join('')}
      </ol>
    </div>
  </section>`,
  gallery: `<section id="gallery" class="gallery" aria-labelledby="gallery-title">
    <h2 id="gallery-title">${galleryTitle}</h2>
    <div class="photo-fold"><div class="photographs" id="gallery-edge-check">
      ${photos.map(([photo, description]) => galleryPhotoMarkup(photo, description)).join('')}
    </div></div>
    <button type="button" class="more-photos" data-look="03" aria-expanded="false" hidden>더보기</button>
  </section>`,
};
document.querySelector('#letter').innerHTML = sectionOrder.map(name => sections[name]).join('') + `
  <dialog class="viewer" aria-label="결혼 사진 크게 보기">
    <div class="viewer-top" tabindex="-1" autofocus><button type="button" class="viewer-close" aria-label="사진 닫기">×</button></div>
    <figure><div class="photo-strip"></div></figure>
    <div class="viewer-nav">
      <button type="button" class="previous" aria-label="이전 사진">‹</button>
      <p class="photo-count" aria-live="polite"></p>
      <button type="button" class="next" aria-label="다음 사진">›</button>
    </div>
  </dialog>`;

const formats = {
  bold: ['fontWeight', '700', '400'],
  italic: ['fontStyle', 'italic', 'normal'],
  underline: ['textDecorationLine', 'underline', 'none'],
};
function applyFormat(element, look) {
  for (const [name, [property]] of Object.entries(formats)) element.style[property] = look?.[name] || '';
  // Most invitation fonts have one face. Give their intermediate weights distinct strokes.
  element.style.fontSynthesisWeight = look?.bold ? 'none' : '';
  element.style.webkitTextStrokeWidth = look?.bold ? (Number(look.bold) - 400) / 100 * .02 + 'em' : '';
}

// The editor reads these runs as the starting design. Keep the original wording as the key
// so an existing draft can still replace a caption after its printed wording changes.
function applySubmittedWording() {
  const seen = new Map();
  const read = node => node.nodeType === Node.TEXT_NODE ? node.data : node.nodeName === 'BR' ? '\n' : Array.from(node.childNodes, read).join('');
  const lines = words => words.split('\n').flatMap((line, i) => i ? [document.createElement('br'), line] : [line]);
  const wording = '.forest-heading p > span, .camellia-cover h1 > :is(span, i), #letter h2, .letter-copy, .parent-name, .family strong, .milestone time, .milestone p';
  for (const element of document.querySelectorAll(wording)) {
    const original = element.dataset.editOriginal ?? read(element).trim();
    const count = (seen.get(original) || 0) + 1;
    seen.set(original, count);
    const key = count === 1 ? original : `${original} (${count})`;
    const replacement = design.text[key];
    if (replacement !== undefined) {
      element.dataset.editOriginal = original;
      element.replaceChildren(...lines(replacement));
    }
    const font = design.fonts?.[key];
    const size = design.sizes?.[key];
    const color = design.colors?.[key];
    if (font) {
      element.style.setProperty('--word-font', designFonts.get(font)[1]);
      element.classList.add('design-font');
    }
    if (size) {
      element.style.setProperty('--word-size', parseFloat(getComputedStyle(element).fontSize) * size / 100 + 'px');
      element.classList.add('design-size');
    }
    if (color) {
      element.style.setProperty('--word-color', color);
      element.classList.add('design-color');
    }
    const runs = design.parts[key];
    if (runs) {
      const text = read(element);
      const content = [];
      let at = 0;
      for (const { text: words, ...look } of runs) {
        const start = text.indexOf(words, at);
        if (start < 0) continue;
        const span = document.createElement(look.small ? 'small' : 'span');
        span.className = 'edit-part';
        Object.assign(span.dataset, look);
        span.append(...lines(words));
        if (look.font) span.style.fontFamily = designFonts.get(look.font)[1] + ', var(--serif)';
        if (look.color) span.style.color = look.color;
        applyFormat(span, look);
        if (look.size) span.style.fontSize = (look.small ? .75 : 1) * Number(look.size) / 100 + 'em';
        content.push(...lines(text.slice(at, start)), span);
        at = start + words.length;
      }
      element.replaceChildren(...content, ...lines(text.slice(at)));
    }
    const image = element.closest('.milestone')?.previousElementSibling?.querySelector('img');
    if (image && replacement !== undefined) image.alt = replacement.replace(/\s+/g, ' ') + ' 기념사진';
  }
}
applySubmittedWording();

if (design.titleFont) document.body.style.setProperty('--title-font', designFonts.get(design.titleFont)[1]);
if (design.inks?.accent) document.body.style.setProperty('--design-accent', design.inks.accent);
for (const [key, color] of Object.entries(design.papers || {})) {
  if (key === 'page') document.body.style.setProperty('--design-page', color);
  else document.getElementById(key).style.setProperty('--section-paper', color);
}
if (design.moves) cover.style.setProperty('--moon-words-y', design.moves['Will You Marry Me? 그림'][1] + 'cqw');

// Keep the family separator as editable text, with a legible glyph even in the handwritten fonts.
function markFamilyDots(element) {
  if (!element.matches('.parent-name')) return;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const text = walker.currentNode;
    if (/[·•]/.test(text.data) && !text.parentElement.closest('.family-dot')) nodes.push(text);
  }
  for (const text of nodes) {
    const ownSize = text.parentElement.matches('.edit-part[data-size]') && /^[·•]$/.test(text.parentElement.textContent);
    text.replaceWith(...text.data.split(/([·•])/).map(piece => {
      if (!/^[·•]$/.test(piece)) return piece;
      const dot = document.createElement('span');
      dot.className = 'family-dot';
      dot.textContent = '•';
      if (ownSize) dot.style.fontSize = 'inherit';
      return dot;
    }));
  }
}
document.querySelectorAll('.parent-name').forEach(element => {
  element.dataset.editOriginal ??= element.textContent;
  markFamilyDots(element);
});

// Only the date is public. Count down to the start of that date in Brisbane (UTC+10).
const weddingDay = Date.parse(invitationDay + 'T00:00:00+10:00');
const dayLength = 86400000;
const countdown = document.querySelector('.countdown');
const digits = countdown.querySelectorAll('b');
const dayMessage = document.querySelector('.days-to-go');
// Only the number changes each second, so the words around it can be edited in edit mode.
dayMessage.innerHTML = '범주 ♥ 미현의 결혼식이 <span class="days-left"></span>일 남았습니다.';
const daysLeft = dayMessage.querySelector('.days-left');
function updateCountdown() {
  const remaining = weddingDay - Date.now();
  countdown.hidden = remaining <= 0;
  if (remaining <= 0) {
    dayMessage.textContent = remaining > -dayLength
      ? '오늘, 범주와 미현이 결혼합니다.'
      : '따뜻한 축복에 감사드립니다.';
    return;
  }
  const seconds = Math.floor(remaining / 1000);
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
  values.forEach((value, i) => { digits[i].textContent = String(value).padStart(2, '0'); });
  const days = String(Math.ceil(remaining / dayLength));
  if (daysLeft.textContent !== days) daysLeft.textContent = days; // left alone between days, as it sits in wording being typed
}
updateCountdown();
if (Date.now() < weddingDay + dayLength) {
  window.setInterval(updateCountdown, 1000);
}

// The photos keep their own shapes and run down the columns at their own pace: the grid's rows are 1px tall and each
// photo spans as many as it needs, so the next one starts in whichever column is shorter. Until 더보기 is pressed
// the gallery stops a little over two rows down, the lower row fading out; pressing it lets the rest slide down,
// and the same button, now 접기, folds them away again.
const photoFold = document.querySelector('.photo-fold');
const photographs = photoFold.firstElementChild;
const morePhotos = document.querySelector('.more-photos');
let photosOpen = false;
// Edit mode can lay the photos out in rows instead, saying how many each row holds from the top (2 when it does
// not say). The photos in a row share one height and keep their shapes, so a wider one takes more of the row;
// a last row with room to spare keeps its photos as tall as a full one would be, in the middle.
let photoRows = design.galleryRows || [];
if (design.gallerySpeed) photoFold.parentElement.style.setProperty('--unfold-time', design.gallerySpeed + 's');
if (design.galleryEase) photoFold.parentElement.style.setProperty('--unfold-ease', design.galleryEase);
function fitPhotos() {
  const look = getComputedStyle(photographs);
  const rowGap = parseFloat(look.getPropertyValue('--row-gap'));
  const gap = parseFloat(look.columnGap);
  photographs.classList.toggle('in-rows', photoRows.length > 0);
  if (photoRows.length) fitRows(gap);
  else {
    for (const photo of photographs.children) {
      photo.style.width = '';
      photo.style.gridRowEnd = `span ${Math.ceil(photo.offsetHeight + rowGap)}`;
    }
  }
  const column = (photographs.clientWidth - parseFloat(look.paddingLeft) - parseFloat(look.paddingRight) - gap) / 2;
  // Laid out in rows, it stops at two of them and a peek at the third, whatever their heights; with no third, it does not fold.
  const third = photoRows.length && photographs.children[(photoRows[0] || 2) + (photoRows[1] || 2)];
  const fold = third ? third.getBoundingClientRect().top - photographs.getBoundingClientRect().top + column * .2 : column * 3.2;
  photoFold.style.setProperty('--column', column + 'px');
  photoFold.style.setProperty('--fold', fold + 'px');
  if (photoFold.matches('.unfolding, .refolding')) return;
  const folds = photoRows.length ? Boolean(third) : photographs.offsetHeight > fold + column * .6;
  photoFold.classList.toggle('folded', folds && !photosOpen);
  morePhotos.hidden = !folds;
}
// Each photo's width is a share of the row's, less its part of the gaps and its own frame, which the photos in
// a row share by their shapes; a hair less, so a full row never spills onto the next line.
function fitRows(gap) {
  const photos = [...photographs.children];
  if (!photos.length) return;
  const box = getComputedStyle(photos[0]);
  const frame = ['borderLeftWidth', 'borderRightWidth', 'paddingLeft', 'paddingRight'].reduce((sum, side) => sum + parseFloat(box[side]), 0);
  for (let start = 0, row = 0; start < photos.length; row++) {
    const room = photoRows[row] || 2;
    const inRow = photos.slice(start, start += room);
    const shapes = inRow.map(photo => {
      const picture = photo.querySelector('img');
      return picture.getAttribute('width') / picture.getAttribute('height');
    });
    const across = shapes.reduce((sum, shape) => sum + shape) * room / shapes.length;
    const besides = gap * (room - 1) + frame * room;
    inRow.forEach((photo, index) => {
      const share = shapes[index] / across;
      photo.style.width = `calc(${share * 100}% + ${frame - besides * share - .1}px)`;
    });
  }
}
new ResizeObserver(() => requestAnimationFrame(fitPhotos)).observe(photographs);
function markPhotos(open) {
  photosOpen = open;
  morePhotos.textContent = open ? '접기' : '더보기';
  morePhotos.setAttribute('aria-expanded', open);
}
function settlePhotos(event) {
  if (event && (event.target !== photoFold || event.propertyName !== 'height')) return;
  photoFold.classList.remove('unfolding', 'refolding');
  photoFold.classList.toggle('folded', !photosOpen);
  photoFold.style.height = '';
}
photoFold.addEventListener('transitionend', settlePhotos);
// The gallery's own height moves, rather than a limit on it, so a springy motion can carry it a little past
// its full or folded height and back. Pressed again while still moving, it turns back from wherever it has got to.
function showAllPhotos(open) {
  const moving = photoFold.classList.contains('unfolding');
  const pageTop = scrollY;
  const foldFrom = photoFold.getBoundingClientRect().height;
  markPhotos(open);
  if (open) {
    photoFold.style.height = photographs.offsetHeight + 'px';
  } else {
    if (!moving) {
      photoFold.style.height = photographs.offsetHeight + 'px';
      photoFold.offsetHeight; // fold from the full height
    }
    photoFold.style.height = 'var(--fold)';
  }
  photoFold.classList.remove('folded', 'unfolding', 'refolding');
  photoFold.classList.add(open ? 'unfolding' : 'refolding');
  if (reducedMotion.matches) settlePhotos();
  if (open) return;
  // Folding shortens the page above the button, so the page follows it and the button stays under the finger.
  // Each frame sets where the page should be by how far the gallery has shrunk; measuring the button instead
  // reads a scroll position on iPhone that is a frame or two old, and correcting it again shakes the page.
  const follow = () => {
    scrollTo({ top: pageTop - (foldFrom - photoFold.getBoundingClientRect().height), behavior: 'instant' });
    if (photoFold.classList.contains('refolding')) requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}
morePhotos.addEventListener('click', () => showAllPhotos(!photosOpen));
// Edit mode sets the gallery straight to folded, to show it as a guest first sees it, or to open while editing.
function foldPhotosAtOnce(open = false) {
  markPhotos(open);
  photoFold.classList.remove('unfolding', 'refolding');
  photoFold.style.height = '';
  fitPhotos();
}
// A photo reached with the keyboard opens the rest, rather than staying hidden under the fold.
photographs.addEventListener('focusin', event => {
  if (!photosOpen && !morePhotos.hidden && event.target.matches(':focus-visible')) morePhotos.click();
});

const viewer = document.querySelector('.viewer');
const frame = viewer.querySelector('figure');
const photoCount = viewer.querySelector('.photo-count');
let slides = [];
const themeColor = document.querySelector('meta[name="theme-color"]');
const pageThemeColor = themeColor.content;
let gallery;
let dragStart;

function startDrag(swiper, event) {
  const x = (event.changedTouches?.[0] || event).clientX;
  dragStart = { x, time: event.timeStamp, index: swiper.realIndex, path: [[event.timeStamp, x]] };
}

function followDrag(swiper, event) {
  dragStart?.path.push([event.timeStamp, (event.changedTouches?.[0] || event).clientX]);
}

function finishDrag(swiper, event) {
  if (!dragStart || !swiper.swipeDirection || event.type.endsWith('cancel')) return;
  const x = (event.changedTouches?.[0] || event).clientX;
  const distance = x - dragStart.x;
  const quick = event.timeStamp - dragStart.time < 300;
  // How fast the finger was going as it let go, in px a second; one that stopped before lifting was not.
  const [since, from] = dragStart.path.find(([time]) => event.timeStamp - time < 100) || [event.timeStamp, x];
  const speed = event.timeStamp - since > 10 ? (x - from) / (event.timeStamp - since) * 1000 : 0;
  const startIndex = dragStart.index;
  dragStart = undefined;
  // As on iPhone, where the photo would coast to decides: a flick carries it over, a pull back keeps it.
  const reach = distance + speed * .2;
  let step = 0;
  if (quick && Math.abs(distance) >= 24) step = distance < 0 ? 1 : -1;
  else if (Math.abs(reach) >= swiper.width * .4) step = reach < 0 ? 1 : -1;
  // Advance from the selected photo even when the preceding animation is still moving.
  const index = (startIndex + step + slides.length) % slides.length;
  glide(swiper, swiper.slides.indexOf(slides[index]), speed);
}

// Let go, the photo carries on at the finger's speed and eases into place like iPhone Photos, measured there
// as a spring that never swings past its place (it settles at about 9 a second, quicker after a fast flick).
// The curve is handed to the browser, so it stays smooth while the next photo is being decoded.
function glide(swiper, index, speed) {
  const from = swiper.translate;
  swiper.slideTo(index);
  const offset = from - swiper.translate;
  if (reducedMotion.matches || Math.abs(offset) < 1) return;
  const rate = Math.max(9, -speed / offset);
  const stops = [];
  for (let t = 0; t < 1.5; t += 1 / 60) {
    const left = (offset + (speed + rate * offset) * t) * Math.exp(-rate * t);
    stops.push(+(1 - left / offset).toFixed(4));
    if (t > 0 && Math.abs(left) < .5) break;
  }
  stops[stops.length - 1] = 1;
  swiper.setTransition((stops.length - 1) * 1000 / 60);
  swiper.wrapperEl.style.transitionTimingFunction = `linear(${stops.join(', ')})`;
}

function showSlide(swiper) {
  const position = swiper.realIndex;
  const count = (position + 1) + ' / ' + slides.length;
  if (photoCount.textContent !== count) photoCount.textContent = count;
  slides.forEach((slide, index) => {
    const current = index === position;
    slide.setAttribute('aria-hidden', String(!current));
    const image = slide.lastElementChild;
    image.classList.toggle('current-photo', current);
    const distance = Math.abs(index - position);
    if ((distance <= 1 || distance === slides.length - 1) && !image.hasAttribute('src')) {
      image.src = image.dataset.src;
    }
  });
}

viewer.addEventListener('touchstart', event => {
  if (event.touches.length > 1) event.preventDefault();
}, { passive: false });

document.querySelector('.photographs').addEventListener('click', event => {
  const button = event.target.closest('.photo');
  if (!button || viewer.open) return;
  if (event.detail > 0 && document.activeElement === button) button.blur();
  themeColor.content = getComputedStyle(viewer).backgroundColor;
  document.documentElement.classList.add('viewing-photo');
  viewer.showModal();
  gallery?.destroy();
  const buttons = [...photographs.children];
  for (const arrow of viewer.querySelectorAll('.previous, .next')) arrow.hidden = buttons.length === 1;
  slides = buttons.map(photo => {
    const thumb = photo.querySelector('img');
    const slide = document.createElement('div');
    slide.className = 'photo-slide';
    slide.setAttribute('aria-hidden', 'true');
    const preview = new Image();
    preview.loading = 'lazy';
    preview.alt = '';
    preview.src = thumb.src;
    const full = new Image();
    full.alt = thumb.alt;
    full.dataset.src = photo.dataset.full || thumb.src;
    slide.append(preview, full);
    return slide;
  });
  frame.querySelector('.photo-strip').replaceChildren(...slides);
  gallery = new Swiper(frame, {
    wrapperClass: 'photo-strip',
    slideClass: 'photo-slide',
    initialSlide: buttons.indexOf(button),
    loop: buttons.length > 1,
    loopAdditionalSlides: 1,
    loopPreventsSliding: false,
    shortSwipes: false,
    longSwipes: false,
    threshold: 0,
    speed: reducedMotion.matches ? 0 : 165,
    mousewheel: { forceToAxis: true },
    a11y: { enabled: false }, // The dialog provides its own labelled controls and live count.
    on: {
      init: showSlide, realIndexChange: showSlide, touchStart: startDrag, touchMove: followDrag, touchEnd: finishDrag,
      // The buttons, keys and wheel keep the stylesheet's own short slide.
      beforeTransitionStart: swiper => { swiper.wrapperEl.style.transitionTimingFunction = ''; },
    },
  });
});
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.querySelector('.previous').addEventListener('click', () => gallery.slidePrev());
viewer.querySelector('.next').addEventListener('click', () => gallery.slideNext());
viewer.addEventListener('close', () => {
  if (viewer.open) return;
  gallery?.destroy();
  gallery = undefined;
  themeColor.content = pageThemeColor;
  document.documentElement.classList.remove('viewing-photo');
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    if (event.key === 'ArrowLeft') gallery.slidePrev();
    else gallery.slideNext();
  }
});
