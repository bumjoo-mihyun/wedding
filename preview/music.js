'use strict';

{
  const audio = document.querySelector('audio[data-bgm]');
  const dock = document.createElement('div');
  dock.className = 'music-dock';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music-toggle';
  button.setAttribute('aria-label', '배경음악');
  button.innerHTML = '<span class="music-face" aria-hidden="true"><span class="music-bars"><i></i><i></i><i></i><i></i></span></span>';
  dock.append(button);

  // Coordinates are CSS pixels from the cover's top/right edges and the play triangle's left edge.
  const guideLayouts = {
    forest:   { points: [[-26.91,14.57],[-24.89,7.2],[-13.68,2.08],[0,4.36]], right: 5.07, top: 41.94, gap: 4.25, font: 10 },
    original: { points: [[-38.46,16.97],[-30.62,3.56],[-15.92,2.46],[0,4.36]], right: 3.93, top: 45.6, gap: 4.5, font: 10.5 },
    camellia: { points: [[-32.08,14.53],[-26.96,6.27],[-14.92,0.73],[0,5.25]], right: 21.86, top: 52.64, gap: 5.5, font: 10.5 },
    postcard: { points: [[-32.08,14.53],[-26.96,6.27],[-14.92,0.73],[0,5.25]], right: 0, top: 44.36, gap: 5.5, font: 10.5 },
    film:     { points: [[-30.42,16.56],[-28.17,4.66],[-14.49,2.62],[0,4.79]], right: 7.05, top: 44.59, gap: 3.5, font: 10.5 }
  };
  let guide;
  let guideShown = false;
  function dismissGuide() {
    guide?.remove();
    button.removeAttribute('aria-describedby');
  }
  function showGuide() {
    if (guideShown || !document.querySelector('.opening') || document.querySelector('.cover.unveiled')) return;
    const theme = Object.keys(guideLayouts).find(id => document.body.classList.contains(id));
    if (!theme) return;
    guideShown = true;
    const { points, right, top, gap, font } = guideLayouts[theme];
    const [start, first, second, end] = points;
    // Match the editor's 80% bend strength, blending each control point from its straight-line position.
    const bend = (point, t) => point.map((value, i) => .8 * value + .2 * (start[i] + t * (end[i] - start[i])));
    const c1 = bend(first, 1/3), c2 = bend(second, 2/3);
    const angle = Math.atan2(end[1] - c2[1], end[0] - c2[0]) * 180 / Math.PI;
    guide = document.createElement('span');
    guide.className = 'music-guide';
    guide.style.setProperty('--label-right', right + 'px');
    guide.style.setProperty('--label-top', top + 'px');
    guide.style.setProperty('--label-font', font + 'px');
    guide.innerHTML = `<svg class="music-guide-arrow" aria-hidden="true" viewBox="0 0 8 10">
      <g transform="translate(${-gap} 0)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${start} C${c1} ${c2} ${end}"/>
        <path d="M-4.5 2.16 L0 0 L-4.5 -2.16" transform="translate(${end}) rotate(${angle})"/>
      </g></svg><span class="music-guide-label" id="music-guide-label">화면을 한 번 톡 누르면 음악이 시작돼요.</span>`;
    button.append(guide);
    button.setAttribute('aria-describedby', 'music-guide-label');
  }

  const preference = 'wedding-music-off';
  let off = false;
  let autoplayBlocked = false;
  function readPreference() {
    try { off = sessionStorage.getItem(preference) === '1'; } catch {}
  }
  function remember(value) {
    off = value;
    try {
      if (off) sessionStorage.setItem(preference, '1');
      else sessionStorage.removeItem(preference);
    } catch {}
  }
  function display(state) {
    button.toggleAttribute('data-ready', state === 'ready');
    button.setAttribute('aria-pressed', String(state === 'playing'));
    button.title = state === 'playing' || !audio.paused ? '배경음악 끄기' : '배경음악 켜기';
  }
  async function play(guideOnBlock = false) {
    if (off || !audio.paused || document.querySelector('.phone-frame[open]')) return;
    try {
      if (audio.error) audio.load();
      const started = audio.play();
      if (!autoplayBlocked) display('ready');
      await started;
    } catch (error) {
      if (error.name === 'AbortError' || off) return;
      autoplayBlocked = error.name === 'NotAllowedError';
      display('off');
      if (guideOnBlock && autoplayBlocked) showGuide();
    }
  }
  audio.addEventListener('playing', () => {
    if (!audio.paused) { dismissGuide(); autoplayBlocked = false; display('playing'); }
  });
  audio.addEventListener('waiting', () => {
    if (!audio.paused && !autoplayBlocked) display('ready');
  });
  audio.addEventListener('pause', () => {
    if (audio.paused) display('off');
  });
  for (const event of ['ended', 'error']) audio.addEventListener(event, () => display('off'));
  button.addEventListener('click', () => {
    dismissGuide();
    if (audio.paused) {
      remember(false);
      play();
    } else {
      remember(true);
      autoplayBlocked = false;
      audio.pause();
    }
  });
  function resume() {
    readPreference();
    if (off || autoplayBlocked) display('off');
    else play(true);
  }
  function retryOnInteraction(event) {
    if (!event.isTrusted || !autoplayBlocked || off || button.contains(event.target)) return;
    // Try the first scroll once. A webview that requires a tap can still start on touchend or click.
    if (event.type === 'scroll') document.removeEventListener('scroll', retryOnInteraction);
    play();
  }
  document.addEventListener('scroll', retryOnInteraction, { passive: true });
  document.addEventListener('touchstart', retryOnInteraction, { passive: true, capture: true });
  document.addEventListener('touchend', retryOnInteraction, { passive: true, capture: true });
  document.addEventListener('click', retryOnInteraction, true);
  document.addEventListener('wedding-opening-start', () => {
    if (autoplayBlocked && audio.paused && !off) showGuide();
  }, { once: true });
  document.addEventListener('wedding-opening-end', dismissGuide, { once: true });
  window.addEventListener('pagehide', () => { dismissGuide(); audio.pause(); });
  window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
  document.addEventListener('wedding-phone-closed', resume);
  resume();
  audio.after(dock);
}
