'use strict';

const theme = document.body.className;
const story = [
  ['2022. 10', '첫 만남', 'meeting'],
  ['2024. 07', '연애 시작', 'dating'],
  ['2025. 01', '첫 여행', 'trip'],
  ['2025. 08', '첫 대회', 'tournament'],
  ['2027. 03', '1000일', 'thousand'],
];
const photoDescriptions = {
  ring: '반지 너머로 보이는 바닷가의 프러포즈',
  rackets: '돌담에 나란히 앉아 꽃으로 꾸민 라켓을 든 모습',
  'forest-road': '긴 숲길 한가운데서 손을 잡은 두 사람',
  camellias: '동백꽃이 핀 정원에서의 포옹',
  'garden-sequence': '꽃길에서 부케를 들고 마주 본 세 장면',
  shore: '노을이 내려앉은 해변을 걷는 두 사람',
  'sunset-sequence': '주황빛 바닷가에서 함께한 세 장면',
};
const leadPhotos = {
  camellia: ['camellias', 'garden-sequence'],
  film: ['sunset-sequence', 'shore'],
  forest: ['forest-road'],
};
const photoOrder = new Set([...(leadPhotos[theme] || []), ...Object.keys(photoDescriptions)]);
const photos = Array.from(photoOrder, name => [name, photoDescriptions[name]]);
const titles = {
  original: ['저희, 결혼합니다', '예식 일정', '우리의 이야기', '갤러리'],
  camellia: ['소중한 분들께', '결혼하는 날', '함께한 날들', '사진첩'],
  postcard: ['소중한 분들께', '달력에 담은 날', '우리의 발자취', '엽서 속 두 사람'],
  forest: ['소중한 분들께', '결혼하는 날', '우리의 이정표', '길 위의 사진첩'],
  film: ['결혼 소식을 전합니다', '우리의 결혼식', '두 사람의 시간', '필름 속 장면들'],
};
const sectionOrder = {
  original: ['greeting', 'schedule', 'story', 'gallery'],
  camellia: ['greeting', 'story', 'gallery', 'schedule'],
  postcard: ['schedule', 'greeting', 'gallery', 'story'],
  film: ['gallery', 'greeting', 'story', 'schedule'],
  forest: ['story', 'greeting', 'schedule', 'gallery'],
};
const [greetingTitle, dateTitle, storyTitle, galleryTitle] = titles[theme];

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cover = document.querySelector('.cover');
const coverPhoto = cover.querySelector('img[fetchpriority="high"]');
const startPhotoEntrance = () => cover.classList.add('photo-ready');
if (coverPhoto.complete && coverPhoto.naturalWidth) startPhotoEntrance();
else coverPhoto.addEventListener('load', startPhotoEntrance, { once: true });

const opening = document.querySelector('.opening');
if (opening && !reducedMotion.matches) {
  const words = opening.querySelector('.opening-words');
  let order = 0;
  words.innerHTML = ['Together,', 'Always'].map(word =>
    '<span>' + Array.from(word, char =>
      '<i style="--order:' + order++ + '">' + char + '</i>'
    ).join('') + '</span>'
  ).join('');
  opening.hidden = false;
  const unveil = () => cover.classList.add('unveiled');
  opening.addEventListener('animationstart', event => {
    if (event.animationName === 'lift-veil') unveil();
  });
  const hideOpening = () => {
    unveil();
    opening.hidden = true;
  };
  const openingTimer = window.setTimeout(hideOpening, 3000);
  opening.addEventListener('click', () => {
    clearTimeout(openingTimer);
    hideOpening();
  });
}

const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
// March 2027 starts on Monday and ends on Wednesday.
const calendarRows = Array.from({ length: 5 }, (_, row) => {
  const cells = weekdays.map((_, column) => {
    const day = row * 7 + column;
    if (day < 1 || day > 31) return '<td></td>';
    if (day === 27) return '<td><time datetime="2027-03-27" aria-label="3월 27일 결혼식">27<svg class="date-ring" viewBox="0 0 44 44" aria-hidden="true"><path pathLength="1" d="M32 5 C14 -2 0 11 3 26 C6 43 30 46 39 31 C46 19 39 6 26 4"/></svg></time></td>';
    return '<td>' + day + '</td>';
  });
  return '<tr>' + cells.join('') + '</tr>';
}).join('');

const sections = {
  greeting: `<section id="greeting" class="greeting" aria-labelledby="greeting-title">
    <h2 id="greeting-title">${greetingTitle}</h2>
    <div class="letter-paper">
      <p class="letter-copy">특별한 날이 아니어도 서로를 웃게 하는 사람과<br>평범한 날들을 오래 나누며,<br>이제 더 넓은 세상에서의 새로운 내일을<br>함께 열어가려 합니다.</p>
      <p class="letter-copy">양가 가족들만 모시고 조용히 식을 올리게 되어<br>직접 모시지 못하는 점 양해 부탁드리며,<br>보내주시는 응원 잊지 않고 서로 아끼며<br>성실히 살겠습니다.</p>
      <div class="family">
        <p>박희봉·이진명의 아들<strong>범주</strong></p>
        <p>박영환·최다온의 딸<strong>미현</strong></p>
      </div>
    </div>
  </section>`,
  schedule: `<section id="schedule" class="schedule" aria-labelledby="schedule-title">
    <h2 id="schedule-title">${dateTitle}</h2>
    <p class="wedding-date"><time datetime="2027-03-27">2027년 3월 27일 토요일</time></p>
    <div class="almanac">
      <p class="month">3월</p>
      <table aria-label="2027년 3월 예식 달력">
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
      ${story.map(([date, name, image]) => `
        <li>
          <span class="waypoint" aria-hidden="true"></span>
          <div class="keepsake"><img src="../assets/story-${image}.webp" alt="${name} 기념사진" loading="lazy"></div>
          <div class="milestone"><time datetime="${date.replace('. ', '-')}">${date}</time><p>${name}</p></div>
        </li>`).join('')}
      </ol>
    </div>
  </section>`,
  gallery: `<section id="gallery" class="gallery" aria-labelledby="gallery-title">
    <h2 id="gallery-title">${galleryTitle}</h2>
    <div class="photographs">
      ${photos.map(([photo, description], index) => `
        <button type="button" data-photo="${index}" class="photo photo-${photo}" aria-label="${description}, 전체 화면으로 보기" aria-haspopup="dialog">
          <img src="../assets/thumb-${photo}.webp" alt="${description}" loading="lazy" decoding="async">
        </button>`).join('')}
    </div>
  </section>`,
};
document.querySelector('#letter').innerHTML = sectionOrder[theme].map(name => sections[name]).join('') + `
  <dialog class="viewer" aria-label="결혼 사진 크게 보기">
    <div class="viewer-top" tabindex="-1" autofocus><p class="photo-count" aria-live="polite"></p><button type="button" class="viewer-close" aria-label="사진 닫기">×</button></div>
    <figure><div class="photo-strip"><img alt="" aria-hidden="true"><img alt="" class="current-photo"><img alt="" aria-hidden="true"></div></figure>
    <button type="button" class="previous" aria-label="이전 사진">‹</button>
    <button type="button" class="next" aria-label="다음 사진">›</button>
  </dialog>`;

// Only the date is public. Count down to the start of that date in Brisbane (UTC+10).
const weddingDay = Date.parse('2027-03-27T00:00:00+10:00');
const dayLength = 86400000;
const countdown = document.querySelector('.countdown');
const digits = countdown.querySelectorAll('b');
const dayMessage = document.querySelector('.days-to-go');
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
  dayMessage.textContent = '범주 ♥ 미현의 결혼식이 ' + Math.ceil(remaining / dayLength) + '일 남았습니다.';
}
updateCountdown();
if (Date.now() < weddingDay + dayLength) {
  window.setInterval(updateCountdown, 1000);
}

const viewer = document.querySelector('.viewer');
const frame = viewer.querySelector('figure');
const strip = frame.querySelector('.photo-strip');
const photoCount = viewer.querySelector('.photo-count');
let photoIndex = 0;
let drag;
let offset = 0;
let slide;

function trackPosition(distance) {
  return 'translateX(calc(-100% + ' + distance + 'px))';
}

function displayPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  [...strip.children].forEach((image, position) => {
    const [name, description] = photos[(photoIndex + position - 1 + photos.length) % photos.length];
    const current = position === 1;
    image.classList.toggle('current-photo', current);
    image.setAttribute('aria-hidden', String(!current));
    image.alt = current ? description : '';
    const src = '../assets/' + name + '.webp';
    if (image.getAttribute('src') !== src) image.src = src;
  });
  photoCount.textContent = (photoIndex + 1) + ' / ' + photos.length;
}

function resetSlide() {
  slide?.animation.cancel();
  slide = null;
  drag = null;
  offset = 0;
  strip.style.transform = '';
}

function finishSlide(step) {
  if (step > 0) strip.append(strip.firstElementChild);
  if (step < 0) strip.prepend(strip.lastElementChild);
  resetSlide();
  if (step) displayPhoto(photoIndex + step);
}

function movePhoto(step) {
  if (slide) finishSlide(slide.step);
  const width = frame.clientWidth;
  const destination = -step * width;
  if (reducedMotion.matches || offset === destination) {
    finishSlide(step);
    return;
  }
  const animation = strip.animate([
    { transform: trackPosition(offset) },
    { transform: trackPosition(destination) },
  ], {
    duration: Math.max(140, 310 * Math.abs(destination - offset) / width),
    easing: 'cubic-bezier(.2,.7,.25,1)',
    fill: 'forwards',
  });
  slide = { animation, step };
  animation.onfinish = () => {
    if (slide?.animation === animation) finishSlide(step);
  };
}

document.querySelector('.photographs').addEventListener('click', event => {
  const button = event.target.closest('[data-photo]');
  if (!button || viewer.open) return;
  if (event.detail > 0 && document.activeElement === button) button.blur();
  resetSlide();
  displayPhoto(Number(button.dataset.photo));
  viewer.showModal();
  document.documentElement.classList.add('viewing-photo');
});
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.querySelector('.previous').addEventListener('click', () => movePhoto(-1));
viewer.querySelector('.next').addEventListener('click', () => movePhoto(1));
viewer.addEventListener('close', () => {
  if (viewer.open) return;
  resetSlide();
  document.documentElement.classList.remove('viewing-photo');
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

function cancelSwipe() {
  if (!drag) return;
  drag = null;
  if (offset) movePhoto(0);
}

frame.addEventListener('touchstart', event => {
  if (event.touches.length !== 1) {
    cancelSwipe();
    return;
  }
  if (slide) finishSlide(slide.step);
  const touch = event.touches[0];
  drag = { x: touch.clientX, y: touch.clientY, started: event.timeStamp, axis: null };
}, { passive: true });
frame.addEventListener('touchmove', event => {
  if (!drag) return;
  if (event.touches.length !== 1) {
    cancelSwipe();
    return;
  }
  const touch = event.touches[0];
  const dx = touch.clientX - drag.x;
  const dy = touch.clientY - drag.y;
  if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 6) {
    drag.axis = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
  }
  if (drag.axis !== 'horizontal') return;
  const width = frame.clientWidth;
  offset = Math.max(-width, Math.min(width, dx));
  strip.style.transform = trackPosition(offset);
}, { passive: true });
frame.addEventListener('touchend', event => {
  if (!drag) return;
  const distance = Math.abs(offset);
  const threshold = Math.min(frame.clientWidth * .25, 96);
  const flick = distance > 32 && event.timeStamp - drag.started < 240;
  drag = null;
  if (distance) movePhoto(distance >= threshold || flick ? -Math.sign(offset) : 0);
}, { passive: true });
frame.addEventListener('touchcancel', cancelSwipe, { passive: true });
reducedMotion.addEventListener?.('change', event => {
  if (event.matches && slide) finishSlide(slide.step);
});
