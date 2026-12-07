'use strict';

function revealAsRead(letter) {
  if (!('IntersectionObserver' in window)) return;

  function show(item) {
    observer.unobserve(item);
    item.classList.replace('awaiting', 'arrived');
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) show(entry.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });

  const targets = letter.querySelectorAll('section h2, .letter-copy, .family, .almanac, .date-ring, .milestone, .keepsake, .photo');
  for (const item of targets) {
    // Leave the reader's current page visible on refresh or direct-section entry.
    if (item.getBoundingClientRect().top < window.innerHeight * .92) continue;
    item.classList.add('awaiting');
    observer.observe(item);
  }
  letter.addEventListener('focusin', event => {
    const item = event.target.closest('.awaiting');
    if (item) show(item);
  });
}

function drawStoryTrail(map) {
  const markers = [...map.querySelectorAll('.waypoint')];
  const paths = map.querySelectorAll('.trail path');
  const clip = map.querySelector('clipPath rect');
  let points = [];
  let frame = 0;
  let nearby = true;

  function paint() {
    frame = 0;
    const box = map.getBoundingClientRect();
    const readingLine = window.innerHeight * .58 - box.top;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const depth = reducedMotion.matches || atBottom ? box.height : Math.max(0, Math.min(box.height, readingLine));
    clip.setAttribute('height', depth);
    markers.forEach((marker, i) => marker.classList.toggle('reached', points[i].y <= depth));
  }

  function measure() {
    const box = map.getBoundingClientRect();
    points = markers.map(marker => {
      const dot = marker.getBoundingClientRect();
      return { x: dot.left + dot.width / 2 - box.left, y: dot.top + dot.height / 2 - box.top };
    });
    let route = 'M ' + points[0].x + ' ' + points[0].y;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const middle = (a.y + b.y) / 2;
      route += ' C ' + a.x + ' ' + middle + ', ' + b.x + ' ' + middle + ', ' + b.x + ' ' + b.y;
    }
    for (const path of paths) path.setAttribute('d', route);
    schedulePaint();
  }

  function schedulePaint() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function watchScroll() {
    document.removeEventListener('scroll', schedulePaint);
    if (nearby && !reducedMotion.matches) {
      document.addEventListener('scroll', schedulePaint, { passive: true });
    }
    schedulePaint();
  }

  measure();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      watchScroll();
    }, { rootMargin: '80px 0px' }).observe(map);
  } else {
    watchScroll();
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(map);
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  document.fonts?.ready.then(measure);
  reducedMotion.addEventListener?.('change', watchScroll);
}

const letterBody = document.querySelector('#letter');
revealAsRead(letterBody);
drawStoryTrail(letterBody.querySelector('.story-map'));
