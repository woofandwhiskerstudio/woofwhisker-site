// Small quality-of-life bits: tab title when you leave, and a back-to-top button.

export function initTabTitle() {
  const original = document.title;
  let timer = null;

  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer);
    if (document.hidden) {
      document.title = 'Come back! 🐾';
    } else {
      document.title = 'Welcome back!';
      timer = setTimeout(() => (document.title = original), 1500);
    }
  });
}

export function initBackToTop() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#paw"/></svg><span>Top</span>';
  document.body.appendChild(btn);

  const update = () => btn.classList.toggle('is-visible', window.scrollY > window.innerHeight * 1.2);
  window.addEventListener('scroll', update, { passive: true });
  update();

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0 });
    document.querySelector('.site-header a')?.focus({ preventScroll: true });
  });
}
