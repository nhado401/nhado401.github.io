import { Dots } from './dots.js';
import { startScroll } from './scroll.js';
import { startDocuments } from './documents.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const dots = new Dots(document.getElementById('dots'));
const viewer = { open: false };

startScroll(dots, viewer, still);
startDocuments(dots, viewer, still);

// The first screen's button walks through the hidden pattern.
const box = document.querySelector('[data-pattern]'), steps = JSON.parse(box.dataset.pattern);
const button = box.querySelector('[data-next]');
button.addEventListener('click', () => {
  const i = (dots.step + 1) % steps.length;
  button.textContent = steps[i].button;
  box.querySelector('[data-say]').textContent = steps[i].text;
  box.querySelector('[data-slot]').setAttribute('aria-label', steps[i].alt);
  dots.show(i);
});
