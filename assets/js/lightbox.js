import { imageHTML, esc } from './content.js';

// Opens gallery tiles in a full-screen overlay.

export function initLightbox() {
  const grid = document.querySelector('[data-render="gallery"]');
  if (!grid) return;

  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = `
    <button type="button" class="lightbox__close" aria-label="Close">×</button>
    <div class="lightbox__inner"></div>`;
  document.body.appendChild(box);

  const inner = box.querySelector('.lightbox__inner');
  const closeBtn = box.querySelector('.lightbox__close');
  let lastFocus = null;

  const close = () => {
    box.classList.remove('is-open');
    document.body.style.overflow = '';
    lastFocus?.focus();
  };

  grid.addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    lastFocus = tile;

    const { image, alt, link, tone } = tile.dataset;
    inner.innerHTML =
      imageHTML({ image, alt }, Number(tone)) +
      (link ? `<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">View on Instagram</a>` : '');

    box.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  });

  box.addEventListener('click', (event) => {
    if (event.target === box || event.target === closeBtn) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && box.classList.contains('is-open')) close();
  });
}
