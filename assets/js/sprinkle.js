import { getSeason } from './season.js';

// Small burst of paws and stars when a button is clicked.

const COLORS = getSeason()?.sprinkle ?? ['#3B6EA8', '#2E8582', '#8FB4DE', '#F2B66D'];
const COUNT = 9;

export function initSprinkle() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.addEventListener('click', (event) => {
    const button = event.target.closest('.btn');
    if (!button || reduce.matches) return;

    const rect = button.getBoundingClientRect();
    // Keyboard clicks have no pointer position, so fall back to the button centre.
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;

    for (let i = 0; i < COUNT; i++) {
      const isPaw = i % 3 === 0;
      const size = isPaw ? 13 : 8 + Math.random() * 5;

      const el = document.createElement('span');
      el.className = 'sprinkle';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<svg viewBox="0 0 24 24"><use href="#${isPaw ? 'paw' : 'star'}"/></svg>`;
      Object.assign(el.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${x - size / 2}px`,
        top: `${y - size / 2}px`,
        color: COLORS[i % COLORS.length],
      });
      document.body.appendChild(el);

      const angle = ((Math.PI * 2) / COUNT) * i + Math.random() * 0.4;
      const dist = 26 + Math.random() * 22;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;

      el.animate(
        [
          { transform: 'translate(0, 0) scale(.4) rotate(0deg)', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(${(Math.random() - 0.5) * 90}deg)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${dx * 1.2}px, ${dy * 1.2 + 8}px) scale(.6)`, opacity: 0 },
        ],
        { duration: 520, easing: 'cubic-bezier(.2, .7, .3, 1)' }
      ).onfinish = () => el.remove();
    }
  });
}
