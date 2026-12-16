'use strict';

// The same invitation, for another gathering on another day. index.html runs this in the draft's <head>, before the
// draft's own scripts: they draw the calendar and countdown for this day, and once they have laid out the page, every
// date written in it, in whichever style the draft writes it, is turned into this day, as is the timeline's last stop.
window.invitationDay = '2027-01-16';

// Kept in a block, so its names cannot clash with the draft's own scripts.
{
  const dateRewrites = [
    ['2027년 3월 27일 토요일', '2027년 1월 16일 토요일'],
    ['Saturday, 27 March 2027', 'Saturday, 16 January 2027'],
    ['2027. 03. 27. Sat', '2027. 01. 16. Sat'],
    ['2027.03.27 SAT', '2027.01.16 SAT'],
    ['2027. 03. 27', '2027. 01. 16'],
    ['2027년 3월 27일', '2027년 1월 16일'],
    ['27 MAR 2027', '16 JAN 2027'],
    ['27 MAR', '16 JAN'],
    ['2027. 03', '2027. 01'],
    ['2027-03-27', '2027-01-16'],
    ['2027-03', '2027-01'],
  ];
  // The timeline's last stop, in two lines: too long for one in every draft.
  const lastStop = ['서로의 평생이', '되기로 한 날'];

  const rewriteDates = text => dateRewrites.reduce((result, [from, to]) => result.replaceAll(from, to), text);

  document.addEventListener('DOMContentLoaded', () => {
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const rewritten = rewriteDates(text.data);
      if (rewritten !== text.data) text.data = rewritten;
    }
    const attributes = ['datetime', 'content', 'alt', 'aria-label', 'data-edit-original'];
    for (const element of document.querySelectorAll(attributes.map(name => `[${name}]`).join())) {
      for (const name of attributes) {
        const value = element.getAttribute(name);
        if (value && rewriteDates(value) !== value) element.setAttribute(name, rewriteDates(value));
      }
    }
    // The new words are dressed as the trip's stop is (its font, size and colour), which in every draft matches most
    // of the other stops; the old words had looks of their own.
    const model = document.querySelector('.keepsake img[src*="story-trip"]').closest('li').querySelector('.milestone p');
    for (const photo of document.querySelectorAll('.keepsake img[src*="story-thousand"]')) {
      photo.alt = lastStop.join(' ') + ' 기념사진';
      const words = model.cloneNode(false);
      const run = model.querySelector('.edit-part')?.cloneNode(false);
      (run || words).replaceChildren(lastStop[0], document.createElement('br'), lastStop[1]);
      if (run) words.replaceChildren(run);
      words.removeAttribute('data-edit-original');
      words.style.wordBreak = 'keep-all'; // a line too long for a narrow draft wraps between words, not inside one
      photo.closest('li').querySelector('.milestone p').replaceWith(words);
    }
  });
}
