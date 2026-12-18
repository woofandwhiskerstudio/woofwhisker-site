import { imageHTML, esc } from './content.js';

// Full-screen photo viewer for the gallery.
// Arrow buttons, arrow keys and swiping go to the previous/next visible photo.

export function initLightbox() {
  const grid = document.querySelector('[data-render="gallery"]');
  if (!grid) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = `
    <button type="button" class="lightbox__close" aria-label="Close">×</button>
    <button type="button" class="lightbox__nav lightbox__nav--prev" aria-label="Previous photo">‹</button>
    <div class="lightbox__inner">
      <div class="lightbox__stage"></div>
      <div class="lightbox__meta"><span class="lightbox__count"></span><span class="lightbox__link"></span></div>
    </div>
    <button type="button" class="lightbox__nav lightbox__nav--next" aria-label="Next photo">›</button>`;
  document.body.appendChild(box);

  const stage = box.querySelector('.lightbox__stage');
  const count = box.querySelector('.lightbox__count');
  const linkSlot = box.querySelector('.lightbox__link');
  const closeBtn = box.querySelector('.lightbox__close');
  const prevBtn = box.querySelector('.lightbox__nav--prev');
  const nextBtn = box.querySelector('.lightbox__nav--next');

  let tiles = [];
  let index = 0;
  let lastFocus = null;

  const show = (i) => {
    index = (i + tiles.length) % tiles.length;
    const { image, alt, link, tone } = tiles[index].dataset;
    stage.innerHTML = imageHTML({ image, alt }, Number(tone));
    count.textContent = `${index + 1} / ${tiles.length}`;
    linkSlot.innerHTML = link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">View on Instagram</a>` : '';
    const single = tiles.length < 2;
    prevBtn.hidden = single;
    nextBtn.hidden = single;
  };

  const open = (tile) => {
    // Only the photos currently visible (respects the gallery filter).
    tiles = [...grid.querySelectorAll('.tile')].filter((t) => !t.hidden && !t.closest('.year')?.hidden);
    lastFocus = tile;
    show(tiles.indexOf(tile));
    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const close = () => {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
    lastFocus?.focus();
  };

  grid.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile) open(tile);
  });

  prevBtn.addEventListener('click', () => show(index - 1));
  nextBtn.addEventListener('click', () => show(index + 1));
  closeBtn.addEventListener('click', close);
  box.addEventListener('click', (event) => {
    if (event.target === box) close();
  });

  document.addEventListener('keydown', (event) => {
    if (!box.classList.contains('is-open')) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  // Swipe left/right on touch screens.
  let startX = null;
  box.addEventListener('touchstart', (e) => (startX = e.touches[0].clientX), { passive: true });
  box.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
}
