'use strict';

const pages = document.querySelector('.pages');
const letters = Array.from(pages.children);
const tabs = Array.from(document.querySelectorAll('.turns nav button'));
const previous = document.querySelector('.prev');
const next = document.querySelector('.next');
const position = document.querySelector('#place');
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
let active = -1;

function go(index) {
  const letter = letters[index];
  if (letter) pages.scrollTo({ left: letter.offsetLeft, behavior: quiet.matches ? 'auto' : 'smooth' });
}

function sync() {
  const index = Math.max(0, Math.min(letters.length - 1, Math.round(pages.scrollLeft / pages.clientWidth)));
  if (index === active) return;
  active = index;
  tabs.forEach((tab, i) => {
    if (i === index) tab.setAttribute('aria-current', 'step');
    else tab.removeAttribute('aria-current');
  });
  previous.disabled = index === 0;
  next.textContent = index === letters.length - 1 ? '처음부터 ↺' : '다음 편지 →';
  position.value = (index + 1) + ' / ' + letters.length;
}

tabs.forEach((button, index) => button.addEventListener('click', () => go(index)));
previous.addEventListener('click', () => go(active - 1));
next.addEventListener('click', () => go((active + 1) % letters.length));
pages.addEventListener('scroll', sync, { passive: true });
window.addEventListener('resize', () => pages.scrollTo({ left: letters[active].offsetLeft }));
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const index = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: letters.length - 1 }[event.key];
  if (index === undefined) return;
  event.preventDefault();
  go(index);
});

const card = document.querySelector('.postcard');
const flip = document.querySelector('.flip');
flip.addEventListener('click', () => {
  const turned = card.classList.toggle('turned');
  card.querySelector('.photo-front').setAttribute('aria-hidden', String(turned));
  card.querySelector('.photo-back').setAttribute('aria-hidden', String(!turned));
  flip.setAttribute('aria-pressed', String(turned));
  flip.textContent = turned ? '사진 다시 보기 ↻' : '사진 뒤집기 ↻';
});
sync();
