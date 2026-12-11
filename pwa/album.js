export const editions = [
  { id: 'forest', title: '함께 걷는 길', paper: '#dfe7d9' },
  { id: 'original', title: '달빛의 약속', paper: '#e4dce8' },
  { id: 'camellia', title: '동백 편지', paper: '#ede4d7' },
  { id: 'postcard', title: '바다 엽서', paper: '#deebeb' },
  { id: 'film', title: '노을 필름', paper: '#eee0d5' },
];

export function invitationUrl(id) {
  const url = new URL('invitation.html', import.meta.url);
  url.searchParams.set('edition', id);
  return url.href;
}

// Each edition has its own key so two open windows can finish different letters independently.
const readKey = id => 'wedding-pwa-read:' + id;

export function readTime(id) {
  try { return Number(localStorage.getItem(readKey(id))) || 0; }
  catch { return 0; }
}

export function markRead(id) {
  try { localStorage.setItem(readKey(id), String(Date.now())); } catch {}
}

export function nextUnread(after) {
  const start = editions.findIndex(edition => edition.id === after) + 1;
  return [...editions.slice(start), ...editions.slice(0, start)]
    .find(edition => edition.id !== after && !readTime(edition.id));
}
