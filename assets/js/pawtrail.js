import { getSeason } from './season.js';

// Every 15–20 seconds a little trail of paw prints walks across the background.

const MIN_DELAY = 15000;
const MAX_DELAY = 20000;
const FIRST_DELAY = 4000;

const STEP = 46;        // distance between prints along the path (px)
const SIDE = 9;         // left/right offset of the alternating prints (px)
const SIZE = 18;        // paw size (px)
const STEP_TIME = 170;  // time between two prints appearing (ms)
const LINGER = 1400;    // how long a print stays before fading (ms)

const rand = (min, max) => min + Math.random() * (max - min);

export function initPawTrail() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const layer = document.createElement('div');
  layer.className = 'pawtrail';
  layer.setAttribute('aria-hidden', 'true');
  document.body.prepend(layer);

  const season = getSeason();

  const walk = () => {
    if (reduce.matches || document.hidden) return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Start just outside the left or right edge, at a random height,
    // and walk across with a slight random angle.
    const fromLeft = Math.random() < 0.5;
    const tilt = rand(-18, 18) * (Math.PI / 180);
    const angle = (fromLeft ? 0 : Math.PI) + tilt;
    const startX = fromLeft ? -SIZE * 2 : w + SIZE * 2;
    const startY = rand(h * 0.15, h * 0.85);

    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const steps = Math.ceil((w + SIZE * 4) / (STEP * Math.abs(dx)));
    const rotation = (angle * 180) / Math.PI + 90; // paw toes point up in the icon

    for (let i = 0; i < steps; i++) {
      const side = i % 2 === 0 ? -SIDE : SIDE;
      const x = startX + dx * STEP * i - dy * side;
      const y = startY + dy * STEP * i + dx * side;
      if (y < -SIZE || y > h + SIZE) break;

      const paw = document.createElement('span');
      paw.className = `pawtrail__paw ${season?.pawClass ?? ''}`;
      if (season) paw.style.color = season.paws[i % season.paws.length];
      paw.innerHTML = '<svg viewBox="0 0 24 24"><use href="#paw"/></svg>';
      paw.style.left = `${x - SIZE / 2}px`;
      paw.style.top = `${y - SIZE / 2}px`;
      paw.style.transform = `rotate(${rotation}deg)`;
      layer.appendChild(paw);

      paw.animate(
        [
          { opacity: 0, transform: `rotate(${rotation}deg) scale(.6)` },
          { opacity: 1, transform: `rotate(${rotation}deg) scale(1)`, offset: 0.12 },
          { opacity: 1, transform: `rotate(${rotation}deg) scale(1)`, offset: 0.6 },
          { opacity: 0, transform: `rotate(${rotation}deg) scale(1)` },
        ],
        { duration: LINGER + 600, delay: i * STEP_TIME, easing: 'ease-out', fill: 'backwards' }
      ).onfinish = () => paw.remove();
    }
  };

  const schedule = (delay) => {
    setTimeout(() => {
      walk();
      schedule(rand(MIN_DELAY, MAX_DELAY));
    }, delay);
  };

  schedule(FIRST_DELAY);
}
