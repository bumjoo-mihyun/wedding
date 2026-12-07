'use strict';

// Cancel image menus and dragging on the photo frames as well as on images.
function preventPhotoAction(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest('img, .photo, .viewer figure, .keepsake, .art, .mount, .story-excerpt') || target.querySelector(':scope > img')) {
    event.preventDefault();
  }
}
document.addEventListener('contextmenu', preventPhotoAction);
document.addEventListener('dragstart', preventPhotoAction);
