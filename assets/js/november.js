// November: a scattered layer of confetti at the bottom of the page, and a birthday
// cake with the number of years since `settings.foundedDate` (YYYY-MM, editable in
// the control panel). The number is worked out from today's date, so it updates
// by itself every year. Clicking the cake throws a little confetti.

import { getSeason } from './season.js';

const H = 160;
const GROUND = H - 6;
const COLORS = ['#3B6EA8', '#2E8582', '#F2B66D', '#D67096', '#8FB4DE', '#E8812A', '#7A5CC2'];

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

// Whole years between the founding month and now.
export function yearsSince(founded, now = new Date()) {
  const m = /^(\d{4})-(\d{1,2})/.exec(founded || '');
  if (!m) return 0;
  const [y, mo] = [Number(m[1]), Number(m[2]) - 1];
  let years = now.getFullYear() - y;
  if (now.getMonth() < mo) years--;
  return Math.max(0, years);
}

function confettiPiece(x, y, rand) {
  const color = COLORS[Math.floor(rand() * COLORS.length)];
  const rot = Math.round(rand() * 180);
  const kind = rand();
  if (kind < 0.45) {
    return `<rect x="${(x - 4).toFixed(1)}" y="${(y - 1.5).toFixed(1)}" width="8" height="3" rx="1" fill="${color}" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  if (kind < 0.75) {
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8 + rand() * 1.4).toFixed(1)}" fill="${color}"/>`;
  }
  // little curl
  return `<path d="M${(x - 5).toFixed(1)},${y.toFixed(1)} q2.5,-4 5,0 t5,0" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
}

function cake(x, years) {
  const g = GROUND;
  // tiers
  const bw = 88, bh = 34, tw = 60, th = 26;
  const by = g - 6 - bh;
  const ty = by - th;
  const drips = (cx, w, y, n) => {
    let d = `M${cx - w / 2},${y} h${w} v6`;
    const step = w / n;
    for (let i = n; i > 0; i--) {
      const depth = i % 2 ? 9 : 5;
      d += ` q${-step / 4},${depth} ${-step / 2},0 q${-step / 4},${-depth / 2} ${-step / 2},0`;
    }
    return `${d} Z`;
  };
  const sprinkles = (cx, w, y, h, seed) => {
    const r = seeded(seed);
    let s = '';
    for (let i = 0; i < 9; i++) {
      const sx = cx - w / 2 + 6 + r() * (w - 12);
      const sy = y + 12 + r() * (h - 16);
      s += `<rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="4" height="1.6" rx=".8" fill="${COLORS[i % COLORS.length]}" transform="rotate(${Math.round(r() * 160)} ${sx.toFixed(1)} ${sy.toFixed(1)})"/>`;
    }
    return s;
  };
  const label = String(years);
  return `
    <g class="cake" transform="translate(${x} ${g}) scale(1.3) translate(${-x} ${-g})">
      <title>Happy birthday!</title>
      <ellipse cx="${x}" cy="${g - 3}" rx="${bw * 0.66}" ry="5" fill="#E3E9F1"/>
      <ellipse cx="${x}" cy="${g - 4}" rx="${bw * 0.62}" ry="4" fill="#FFFFFF"/>
      <rect x="${x - bw / 2}" y="${by}" width="${bw}" height="${bh}" rx="4" fill="#F6D9E4"/>
      <path d="${drips(x, bw, by, 6)}" fill="#FFFFFF"/>
      ${sprinkles(x, bw, by, bh, 3)}
      <rect x="${x - tw / 2}" y="${ty}" width="${tw}" height="${th}" rx="4" fill="#DCE7F4"/>
      <path d="${drips(x, tw, ty, 4)}" fill="#FFFFFF"/>
      ${sprinkles(x, tw, ty, th, 9)}
      <text x="${x}" y="${ty - 3}" text-anchor="middle" font-family="Young Serif, Georgia, serif" font-size="30"
            fill="#F2B66D" stroke="#C98A2E" stroke-width="1">${label}</text>
      <g class="cake__flame">
        <ellipse cx="${x}" cy="${ty - 36}" rx="9" ry="11" fill="rgba(255, 196, 100, .35)"/>
        <path d="M${x},${ty - 44} q6,8 0,13 q-6,-5 0,-13z" fill="#FFB547"/>
        <path d="M${x},${ty - 39} q2.5,4 0,7 q-2.5,-3 0,-7z" fill="#FFF1C9"/>
      </g>
      <rect x="${x - 0.8}" y="${ty - 32}" width="1.6" height="4" fill="#4A3B2A"/>
    </g>`;
}

function burst(x, y) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 26; i++) {
    const el = document.createElement('span');
    el.className = 'confetti-bit';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.background = COLORS[i % COLORS.length];
    document.body.appendChild(el);
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const dist = 60 + Math.random() * 90;
    el.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${Math.cos(angle) * dist * 1.1}px, ${Math.sin(angle) * dist + 60}px) rotate(${Math.random() * 540}deg)`, opacity: 0 },
      ],
      { duration: 1100, easing: 'cubic-bezier(.2, .7, .3, 1)' }
    ).onfinish = () => el.remove();
  }
}

export function initNovember(content) {
  if (!getSeason()?.confetti) return;
  const years = yearsSince(content?.settings?.foundedDate);

  const strip = document.createElement('div');
  strip.className = 'confetti-floor';
  strip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(strip);

  const draw = () => {
    const w = document.documentElement.clientWidth;
    const rand = seeded(23);
    const cakeX = Math.round(w * (w < 700 ? 0.5 : 0.72));

    // Confetti: dense near the floor, a few pieces higher up (still falling).
    let bits = '';
    const count = Math.round(w / 6);
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const high = rand() < 0.12;
      const y = high ? 20 + rand() * (GROUND - 40) : GROUND - rand() * 16;
      if (!high && Math.abs(x - cakeX) < 64) continue; // keep the cake's plate clear
      bits += confettiPiece(x, y, rand);
    }

    strip.innerHTML = `
      <svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xmlns="http://www.w3.org/2000/svg">
        ${bits}
        ${years >= 1 ? cake(cakeX, years) : ''}
      </svg>`;
  };

  strip.addEventListener('click', (event) => {
    if (event.target.closest('.cake')) burst(event.clientX, event.clientY);
  });

  let t = null;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(draw, 150);
  });
  draw();
}
