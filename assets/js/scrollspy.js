// Highlights the commissions sidebar link of the section currently in view.

export function initScrollspy() {
  const links = [...document.querySelectorAll('.sidebar a[href^="#"]')];
  if (!links.length) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'true');
        // Keep the active pill visible in the horizontal bar on mobile.
        const bar = link.closest('.sidebar');
        if (bar && bar.scrollWidth > bar.clientWidth) {
          bar.scrollTo({ left: link.offsetLeft - 16, behavior: 'smooth' });
        }
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
    { rootMargin: '-35% 0px -60% 0px' }
  );

  document.querySelectorAll('.csec[id]').forEach((section) => observer.observe(section));

  links.forEach((link) => link.addEventListener('click', () => setActive(link.getAttribute('href').slice(1))));
  setActive(location.hash ? location.hash.slice(1) : links[0].getAttribute('href').slice(1));
}
