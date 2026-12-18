// Loads the JSON files in /content and fills the page with them.
// The control panel (Decap CMS) edits these same files.

const FILES = ['settings', 'home', 'commissions', 'gallery'];
const TONES = ['t1', 't2', 't3', 't4', 't5', 't6'];

export const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const get = (obj, path) => path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const paw = '<div class="ph" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#paw"/></svg></div>';

export function imageHTML({ image = '', alt = '' } = {}, index = 0, extraClass = '', caption = '') {
  const tone = TONES[index % TONES.length];
  const inner = image
    ? `<img src="${esc(image)}" alt="${esc(alt)}" loading="lazy" decoding="async">`
    : `${paw}${caption ? `<span class="cap">${esc(caption)}</span>` : ''}`;
  return `<div class="img ${tone} ${extraClass}">${inner}</div>`;
}

async function fetchAll() {
  const entries = await Promise.all(
    FILES.map(async (name) => {
      const res = await fetch(`/content/${name}.json`, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`Could not load content/${name}.json`);
      return [name, await res.json()];
    })
  );
  return Object.fromEntries(entries);
}

/* ---------- Generic bindings ---------- */
function fillBindings(c) {
  $$('[data-c]').forEach((el) => {
    const value = get(c, el.dataset.c);
    if (value != null) el.textContent = value;
  });
  $$('[data-href]').forEach((el) => {
    const value = get(c, el.dataset.href);
    if (value) el.setAttribute('href', value);
  });
  $$('[data-img]').forEach((el, i) => {
    el.outerHTML = imageHTML(get(c, el.dataset.img), Number(el.dataset.tone ?? i), el.dataset.class ?? '', el.dataset.cap ?? '');
  });
}

/* ---------- Commission status ---------- */
function applyStatus(c) {
  const open = Boolean(c.settings.commissionsOpen);
  const s = c.settings.status;
  document.documentElement.classList.toggle('is-closed', !open);

  $$('[data-status="short"]').forEach((el) => (el.textContent = open ? s.openShort : s.closedShort));
  $$('[data-status="title"]').forEach((el) => (el.textContent = open ? s.openTitle : s.closedTitle));
  $$('[data-status="text"]').forEach((el) => (el.textContent = open ? s.openText : s.closedText));
  $$('[data-status="form-nav"]').forEach((el) => (el.textContent = open ? c.commissions.form.heading : c.commissions.form.closedHeading));

  // Remove the form from the page entirely when closed, so it can't be submitted.
  if (!open) $$('form[name="commission"]').forEach((form) => form.remove());
}

/* ---------- Home ---------- */
function renderHome(c) {
  const h = c.home;

  const about = $('[data-render="about-paragraphs"]');
  if (about) about.innerHTML = h.about.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('');

  const facts = $('[data-render="facts"]');
  if (facts) facts.innerHTML = h.about.facts.map((f) => `<div class="fact"><b>${esc(f.value)}</b><span class="muted">${esc(f.label)}</span></div>`).join('');

  const team = $('[data-render="team"]');
  if (team) {
    team.innerHTML = h.team.members
      .map((m, i) => {
        const link = m.link ? ` · <a href="${esc(m.link)}" target="_blank" rel="noopener">${esc(m.linkLabel || m.link)}</a>` : '';
        return `<article class="member">
          ${m.image ? imageHTML({ image: m.image, alt: m.alt }, i + 3) : ''}
          <div class="member__role">${esc(m.role)}${link}</div>
          <h3>${esc(m.name)}</h3>
          ${m.text ? `<p class="member__text">${esc(m.text)}</p>` : ''}
        </article>`;
      })
      .join('');
  }

  const teaser = $('[data-render="teaser"]');
  if (teaser) {
    const latest = [...c.gallery.years].sort((a, b) => String(b.year).localeCompare(String(a.year)))[0];
    const items = (latest?.items ?? []).slice(0, 4);
    teaser.innerHTML = items.map((item, i) => imageHTML(item, i + 1)).join('');
  }
}

/* ---------- Commissions ---------- */
function renderCommissions(c) {
  const cm = c.commissions;

  const suitImages = $('[data-render="suit-images"]');
  if (suitImages) suitImages.innerHTML = (cm.suit.images ?? []).map((img, i) => imageHTML(img, i)).join('');

  const included = $('[data-render="included"]');
  if (included) included.innerHTML = cm.suit.included.map((item) => `<li>${esc(item)}</li>`).join('');

  const prices = $('[data-render="prices"]');
  if (prices) prices.innerHTML = cm.prices.items.map((p) => `<div class="price"><span>${esc(p.name)}</span><b>${esc(p.price)}</b></div>`).join('');

  const payment = $('[data-render="payment"]');
  if (payment) payment.innerHTML = cm.prices.payment.map((item) => `<li>${esc(item)}</li>`).join('');

  const steps = $('[data-render="steps"]');
  if (steps) steps.innerHTML = cm.timeline.steps.map((s) => `<li><h3>${esc(s.title)}</h3><p class="muted">${esc(s.text)}</p></li>`).join('');
}

/* ---------- Gallery ---------- */
const countLabel = (n) => `${n} ${n === 1 ? 'photo' : 'photos'}`;

function renderGallery(c) {
  const target = $('[data-render="gallery"]');
  if (!target) return;

  const years = [...c.gallery.years].sort((a, b) => String(b.year).localeCompare(String(a.year)));
  const ORDER = ['Heads', 'Paws', 'Tails', 'Feetpaws', 'Partials', 'Fullsuits'];
  const categories = [...new Set(years.flatMap((y) => y.items.flatMap((item) => item.categories ?? [])))]
    .sort((x, y) => (ORDER.indexOf(x) + 1 || 99) - (ORDER.indexOf(y) + 1 || 99));

  const filter = categories.length > 1
    ? `<div class="filter" role="group" aria-label="Filter photos">
        <button type="button" class="filter__btn is-active" data-filter="all" aria-pressed="true">All</button>
        ${categories.map((cat) => `<button type="button" class="filter__btn" data-filter="${esc(cat)}" aria-pressed="false">${esc(cat)}</button>`).join('')}
      </div>`
    : '';

  target.innerHTML = filter + years
    .map((y, yi) => {
      const tiles = y.items
        .map((item, i) => {
          const label = item.alt || `Suit ${i + 1} from ${y.year}`;
          return `<button type="button" class="tile" aria-label="Open ${esc(label)}"
                    data-image="${esc(item.image)}" data-alt="${esc(item.alt)}" data-link="${esc(item.link)}"
                    data-tone="${i + yi}" data-cats="${esc((item.categories ?? []).join('|'))}">
                    ${imageHTML(item, i + yi)}
                  </button>`;
        })
        .join('');
      return `<section class="year">
        <h2>${esc(y.year)} <small data-count>${countLabel(y.items.length)}</small></h2>
        <div class="gallery-grid">${tiles}</div>
      </section>`;
    })
    .join('');

  target.querySelectorAll('.filter__btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      const value = btn.dataset.filter;
      target.querySelectorAll('.filter__btn').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      target.querySelectorAll('.year').forEach((section) => {
        let visible = 0;
        section.querySelectorAll('.tile').forEach((tile) => {
          const show = value === 'all' || tile.dataset.cats.split('|').includes(value);
          tile.hidden = !show;
          if (show) visible++;
        });
        section.hidden = visible === 0;
        section.querySelector('[data-count]').textContent = countLabel(visible);
      });
    })
  );
}

/* ---------- FAQ ---------- */
function renderFaq(c) {
  const target = $('[data-render="faq"]');
  if (!target) return;
  const items = c.commissions.faq?.items ?? [];
  if (!items.length) {
    $('#faq')?.remove();
    $('.sidebar a[href="#faq"]')?.parentElement.remove();
    return;
  }
  target.innerHTML = items
    .map((q) => `<details class="faq__item"><summary>${esc(q.question)}</summary><p>${esc(q.answer)}</p></details>`)
    .join('');
}

/* ---------- Entry ---------- */
export async function loadContent() {
  let c;
  try {
    c = await fetchAll();
  } catch (err) {
    console.error(err);
    document.documentElement.classList.add('ready');
    return null;
  }

  renderHome(c);
  renderCommissions(c);
  renderGallery(c);
  renderFaq(c);
  fillBindings(c);
  applyStatus(c);

  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  document.documentElement.classList.add('ready');
  return c;
}
