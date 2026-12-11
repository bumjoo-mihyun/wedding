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
  async function play() {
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
    }
  }
  audio.addEventListener('playing', () => {
    if (!audio.paused) {
      autoplayBlocked = false;
      display('playing');
    }
  });
  audio.addEventListener('waiting', () => {
    if (!audio.paused && !autoplayBlocked) display('ready');
  });
  audio.addEventListener('pause', () => {
    if (audio.paused) display('off');
  });
  for (const event of ['ended', 'error']) audio.addEventListener(event, () => display('off'));
  button.addEventListener('click', () => {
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
    else play();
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
  window.addEventListener('pagehide', () => audio.pause());
  window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
  document.addEventListener('wedding-phone-closed', resume);
  resume();
  audio.after(dock);
}
