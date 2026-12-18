import { loadContent } from './content.js';
import { initSprinkle } from './sprinkle.js';
import { initScrollspy } from './scrollspy.js';
import { initLightbox } from './lightbox.js';
import { initPawTrail } from './pawtrail.js';
import { initCommissionForm, DRAFT_KEY } from './commissionform.js';
import { initTabTitle, initBackToTop } from './extras.js';
import { initSnow } from './snow.js';
import { initPumpkins } from './pumpkins.js';
import { initNovember } from './november.js';

initSprinkle();
initPawTrail();
initSnow();
initPumpkins();
initTabTitle();
initBackToTop();

// The request was sent, so the saved draft is no longer needed.
if (location.pathname.includes('thanks')) {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
}

loadContent().then((content) => {
  initNovember(content);
  // Content is rendered after the browser already jumped to #hash, so jump again.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  initScrollspy();
  initLightbox();
  initCommissionForm();
});
