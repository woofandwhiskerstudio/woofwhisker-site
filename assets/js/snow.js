// Light snowfall in the background (only in seasons that have `snow: true`).
// Drawn on one canvas behind the content; pauses when the tab is hidden.

import { getSeason } from './season.js';

export function initSnow() {
  if (!getSeason()?.snow) return;
  // Static snow layer at the bottom of the page (also shown with reduced motion).
  document.documentElement.classList.add('is-snowy');
  initSnowbank();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0;
  let h = 0;
  let flakes = [];

  const makeFlake = (anywhere) => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : -10,
    r: 1.2 + Math.random() * 2.3,           // radius in px
    speed: 0.25 + Math.random() * 0.55,     // px per frame
    drift: Math.random() * Math.PI * 2,     // sway phase
    sway: 0.3 + Math.random() * 0.6,        // sway amount
  });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 700 ? 22 : 45;
    flakes = Array.from({ length: count }, () => makeFlake(true));
  };

  let running = true;
  const tick = () => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      f.drift += 0.01;
      f.y += f.speed;
      f.x += Math.sin(f.drift) * f.sway * 0.5;
      if (f.y > h + 10) Object.assign(f, makeFlake(false));

      // Soft flake: white core fading into pale blue, so it reads on the light background.
      const R = f.r * 1.7;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.45, 'rgba(196, 214, 236, .9)');
      g.addColorStop(1, 'rgba(196, 214, 236, 0)');
      ctx.beginPath();
      ctx.arc(f.x, f.y, R, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(tick);
  });

  resize();
  requestAnimationFrame(tick);
}

/* ---------- Snowbank at the bottom of the page ---------- */

// Small seeded random generator, so the drifts keep the same shape on resize.
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

// Irregular mounds: random widths and heights, smoothed into one soft curve.
function driftPath(width, height, base, amp, rand) {
  const pts = [];
  for (let x = -40; x < width + 120; x += 60 + rand() * 140) {
    pts.push([x, base - rand() * amp]);
  }
  let d = `M${pts[0][0]},${height} L${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return `${d} L${pts[pts.length - 1][0]},${height} Z`;
}

function initSnowbank() {
  const H = 84;
  const bank = document.createElement('div');
  bank.className = 'snowbank';
  bank.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bank);

  const draw = () => {
    const w = document.documentElement.clientWidth;
    const back = driftPath(w, H, 40, 26, seeded(7));
    const front = driftPath(w, H, 56, 22, seeded(19));
    bank.innerHTML = `
      <svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="snowFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#FFFFFF"/>
            <stop offset=".55" stop-color="#F8FBFE"/>
            <stop offset="1" stop-color="#E7EFF8"/>
          </linearGradient>
          <linearGradient id="snowBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#EEF3FA"/>
            <stop offset="1" stop-color="#D5E1EF"/>
          </linearGradient>
          <filter id="snowSoft" x="-5%" y="-50%" width="110%" height="200%">
            <feGaussianBlur stdDeviation="3"/>
          </filter>
        </defs>
        <path d="${back}" fill="url(#snowBack)"/>
        <path d="${front}" fill="rgba(110, 145, 190, .28)" filter="url(#snowSoft)" transform="translate(0 2)"/>
        <path d="${front}" fill="url(#snowFront)"/>
      </svg>`;
  };

  let t = null;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(draw, 150);
  });
  draw();
}
