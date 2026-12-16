import { loadContent } from './content.js';
import { initSprinkle } from './sprinkle.js';
import { initScrollspy } from './scrollspy.js';
import { initLightbox } from './lightbox.js';

initSprinkle();

loadContent().then(() => {
  // Content is rendered after the browser already jumped to #hash, so jump again.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  initScrollspy();
  initLightbox();
});
