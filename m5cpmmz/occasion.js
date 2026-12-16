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
  // The timeline's last stop, in two lines where the draft wrote the old words in two.
  const lastStop = ['평생을 함께하기로', '한 날'];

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
    // The new words take the font and size each draft gave the first part of the old ones.
    for (const photo of document.querySelectorAll('.keepsake img[src*="story-thousand"]')) {
      photo.alt = lastStop.join(' ') + ' 기념사진';
      const words = photo.closest('li').querySelector('.milestone p');
      const lines = words.querySelector('br') ? [lastStop[0], document.createElement('br'), lastStop[1]] : [lastStop.join(' ')];
      const run = words.querySelector('.edit-part');
      (run || words).replaceChildren(...lines);
      if (run) words.replaceChildren(run);
      words.removeAttribute('data-edit-original');
      words.style.wordBreak = 'keep-all'; // a line too long for a narrow draft wraps between words, not inside one
    }
  });
}
