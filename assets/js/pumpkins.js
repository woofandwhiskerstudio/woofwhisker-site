// October: pumpkins and old street lanterns on a strip of dark cobblestones
// at the bottom of the page. Clicking a pumpkin toggles a black & orange theme.
// Static drawing (also shown with reduced motion), same layout on every visit.

import { getSeason } from './season.js';

const THEME_KEY = 'ww-halloween-theme';

const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const H = 150;          // height of the strip
const PAVE = 14;        // height of the pavement
const GROUND = H - PAVE;

const storage = {
  on() { try { return localStorage.getItem(THEME_KEY) === '1'; } catch { return false; } },
  set(v) { try { v ? localStorage.setItem(THEME_KEY, '1') : localStorage.removeItem(THEME_KEY); } catch { /* ignore */ } },
};

/* ---------- Drawing ---------- */

function pumpkin(x, size, lit, tilt, id) {
  const w = size;
  const h = size * 0.78;
  const cy = GROUND - h / 2;
  const face = lit
    ? `<g fill="#FFC35C">
         <path d="M${x - w * 0.2},${cy - h * 0.06} l${w * 0.08},${-h * 0.16} l${w * 0.08},${h * 0.16}z"/>
         <path d="M${x + w * 0.04},${cy - h * 0.06} l${w * 0.08},${-h * 0.16} l${w * 0.08},${h * 0.16}z"/>
         <path d="M${x - w * 0.22},${cy + h * 0.08} q${w * 0.22},${h * 0.2} ${w * 0.44},0
                  l${-w * 0.07},${h * 0.07} l${-w * 0.07},${-h * 0.05} l${-w * 0.08},${h * 0.06}
                  l${-w * 0.08},${-h * 0.06} l${-w * 0.07},${h * 0.05}z"/>
       </g>`
    : '';
  return `
    <g class="pk" transform="rotate(${tilt} ${x} ${GROUND})">
      <title>Psst… click me</title>
      <ellipse cx="${x}" cy="${GROUND}" rx="${w * 0.48}" ry="${h * 0.08}" fill="rgba(0, 0, 0, .25)"/>
      <g class="pk__body" style="transform-origin: ${x}px ${GROUND}px">
        <ellipse cx="${x - w * 0.22}" cy="${cy}" rx="${w * 0.28}" ry="${h * 0.48}" fill="url(#pkSide${id})"/>
        <ellipse cx="${x + w * 0.22}" cy="${cy}" rx="${w * 0.28}" ry="${h * 0.48}" fill="url(#pkSide${id})"/>
        <ellipse cx="${x}" cy="${cy}" rx="${w * 0.3}" ry="${h * 0.5}" fill="url(#pkMid${id})"/>
        <path d="M${x - w * 0.03},${cy - h * 0.46} q${w * 0.02},${-h * 0.2} ${w * 0.12},${-h * 0.26}
                 l${w * 0.04},${h * 0.06} q${-w * 0.07},${h * 0.06} ${-w * 0.07},${h * 0.22}z" fill="#5E6B2F"/>
        ${face}
      </g>
    </g>`;
}

// A traditional cast-iron street lantern.
function lamp(x) {
  const top = 10;
  const iron = '#1C1A1F';
  return `
    <g class="lamp">
      <circle class="lamp__glow" cx="${x}" cy="${top + 26}" r="42" fill="url(#lampGlow)"/>
      <rect x="${x - 2.5}" y="${top + 40}" width="5" height="${GROUND - top - 48}" fill="${iron}"/>
      <rect x="${x - 5}" y="${top + 62}" width="10" height="3" rx="1" fill="${iron}"/>
      <rect x="${x - 4}" y="${GROUND - 34}" width="8" height="3" rx="1" fill="${iron}"/>
      <path d="M${x - 9},${GROUND} L${x - 5},${GROUND - 12} L${x + 5},${GROUND - 12} L${x + 9},${GROUND} Z" fill="${iron}"/>
      <path d="M${x - 8},${top + 40} L${x + 8},${top + 40} L${x + 5},${top + 46} L${x - 5},${top + 46} Z" fill="${iron}"/>
      <path d="M${x - 10},${top + 16} L${x + 10},${top + 16} L${x + 7},${top + 39} L${x - 7},${top + 39} Z" fill="#FFD27A"/>
      <path d="M${x - 10},${top + 16} L${x + 10},${top + 16} L${x + 7},${top + 39} L${x - 7},${top + 39} Z
               M${x},${top + 16} L${x},${top + 39}" fill="none" stroke="${iron}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M${x - 14},${top + 17} L${x},${top + 5} L${x + 14},${top + 17} Z" fill="${iron}"/>
      <circle cx="${x}" cy="${top + 3}" r="2.5" fill="${iron}"/>
    </g>`;
}

function pavement(w, rand) {
  let stones = '';
  let x = -6;
  while (x < w + 10) {
    const sw = 24 + rand() * 26;
    const shade = ['#46434C', '#3E3B44', '#4D4954', '#3A3740'][Math.floor(rand() * 4)];
    stones += `<rect x="${x.toFixed(1)}" y="${GROUND + 2.5}" width="${sw.toFixed(1)}" height="${PAVE - 5}" rx="3" fill="${shade}"/>`;
    x += sw + 3;
  }
  return `
    <rect x="0" y="${GROUND}" width="${w}" height="${PAVE}" fill="#29272D"/>
    ${stones}
    <rect x="0" y="${GROUND}" width="${w}" height="1" fill="#5B5763"/>`;
}

/* ---------- Theme ---------- */

const applyTheme = (on) => document.documentElement.classList.toggle('theme-halloween', on);

/* ---------- Entry ---------- */

export function initPumpkins() {
  if (!getSeason()?.pumpkins) return;

  applyTheme(storage.on());

  const strip = document.createElement('div');
  strip.className = 'pumpkins';
  strip.setAttribute('aria-hidden', 'true');
  document.body.appendChild(strip);

  const draw = () => {
    const w = document.documentElement.clientWidth;
    const rand = seeded(31);

    // Lanterns: roughly one per 500px, evenly spread with a little jitter.
    const lampCount = Math.max(1, Math.floor(w / 500));
    const lamps = Array.from({ length: lampCount }, (_, i) => ((i + 0.5) * w) / lampCount + (rand() - 0.5) * 80);

    const items = [];
    let x = 30 + rand() * 60;
    let i = 0;
    while (x < w - 20) {
      const size = 30 + rand() * 30;
      const clear = lamps.every((lx) => Math.abs(lx - x) > size * 0.6 + 14);
      if (clear) items.push(pumpkin(x, size, rand() < 0.35, (rand() - 0.5) * 10, i % 2));
      x += rand() < 0.3 ? size * 0.85 : 140 + rand() * 220;
      i++;
    }

    strip.innerHTML = `
      <svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="pkMid0" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#F6A04A"/><stop offset="1" stop-color="#D8721F"/></radialGradient>
          <radialGradient id="pkSide0" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#E88A33"/><stop offset="1" stop-color="#BF5D16"/></radialGradient>
          <radialGradient id="pkMid1" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#F2B05A"/><stop offset="1" stop-color="#D9802A"/></radialGradient>
          <radialGradient id="pkSide1" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#E4973E"/><stop offset="1" stop-color="#C2681C"/></radialGradient>
          <radialGradient id="lampGlow"><stop offset="0" stop-color="rgba(255, 196, 100, .55)"/><stop offset="1" stop-color="rgba(255, 196, 100, 0)"/></radialGradient>
        </defs>
        ${pavement(w, seeded(11))}
        ${lamps.map(lamp).join('')}
        ${items.join('')}
      </svg>`;
  };

  strip.addEventListener('click', (event) => {
    const pk = event.target.closest('.pk');
    if (!pk) return;
    const on = !document.documentElement.classList.contains('theme-halloween');
    applyTheme(on);
    storage.set(on);
    const body = pk.querySelector('.pk__body');
    body.classList.remove('is-boing');
    void body.getBoundingClientRect(); // restart the animation
    body.classList.add('is-boing');
  });

  let t = null;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(draw, 150);
  });
  draw();
}
