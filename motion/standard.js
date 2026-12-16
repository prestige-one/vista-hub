import { listeners } from './events';

export default function vhInitStandard(section, signal) {
  const on = listeners(signal);
  const gallery = section.querySelector('.vh-standard-gallery');
  const photos = gallery.querySelectorAll('img');
  const buttons = [...section.querySelectorAll('.vh-feature button')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Load the other two photos only once the gallery enters view.
  function preparePhotos() {
    for (const photo of photos) {
      if (!photo.dataset.vhFeatureSrc || photo.hasAttribute('src')) continue;
      photo.loading = 'eager';
      photo.src = photo.dataset.vhFeatureSrc;
    }
  }

  let active = 0;
  let visible = false;

  // The fill is the slideshow clock, so the next photo appears as it reaches the edge.
  const progress = gallery.querySelector('.vh-standard-progress span').animate(
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: 6000, fill: 'both' }
  );
  progress.pause();
  progress.onfinish = () => select(active + 1);

  // Open and close the same amount of space so the photo stays still.
  const resize = new ResizeObserver(() => {
    const height = Math.max(...panels.map(panel => panel.firstElementChild.offsetHeight));
    section.style.setProperty('--vh-copy-height', height + 'px');
  });
  panels.forEach(panel => resize.observe(panel.firstElementChild));

  function syncPlayback() {
    if (visible && !document.hidden && !reducedMotion.matches) progress.play();
    else progress.pause();
  }

  function select(index) {
    preparePhotos();
    const next = (index + buttons.length) % buttons.length;
    if (next !== active) {
      gallery.querySelector('.vh-outgoing')?.classList.remove('vh-outgoing');
      photos[active].classList.add('vh-outgoing');
      for (const i of [active, next]) {
        buttons[i].setAttribute('aria-expanded', String(i === next));
        panels[i].setAttribute('aria-hidden', String(i !== next));
        photos[i].setAttribute('aria-hidden', String(i !== next));
      }
      active = next;
    }
    progress.currentTime = 0;
    syncPlayback();
  }

  buttons.forEach((button, index) => {
    on(button, 'click', () => select(index));
    on(button, 'keydown', event => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      select(index + (event.key === 'ArrowDown' ? 1 : -1));
      buttons[active].focus({ preventScroll: true });
    });
  });

  let swipe;
  on(gallery, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    swipe = { x: event.clientX, y: event.clientY };
    gallery.setPointerCapture(event.pointerId);
  });
  on(gallery, 'pointercancel', () => { swipe = null; });
  on(gallery, 'pointerup', event => {
    if (!event.isPrimary || !swipe) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) select(active + (dx < 0 ? 1 : -1));
  });

  on(reducedMotion, 'change', syncPlayback);
  on(document, 'visibilitychange', syncPlayback);
  const observer = new IntersectionObserver(([entry]) => {
    if (signal.aborted) return;
    if (entry.isIntersecting) preparePhotos();
    visible = entry.isIntersecting && entry.intersectionRatio >= .25;
    syncPlayback();
  }, { threshold: [0, .25] });
  observer.observe(gallery);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    resize.disconnect();
    progress.onfinish = null;
    progress.cancel();
  }, { once: true });
}
