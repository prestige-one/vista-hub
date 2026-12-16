import spaces from '../lib/amenities.json';
import { listeners } from './events';

export default function vhInitAmenities(root, signal) {
  const on = listeners(signal);
  const frames = root.querySelector('.vh-motion-backgrounds');
  const base = new URL('/amenities/', document.baseURI);
  const controls = root.querySelectorAll('[data-vh-step]');
  const progress = root.querySelector('.vh-motion-progress span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let busy = false;
  let visible = false;
  let timer, fallback;
  let touch;
  progress.style.width = 100 / spaces.length + '%';

  function syncAutoplay() {
    clearInterval(timer);
    if (visible && !document.hidden && !reduced.matches) {
      timer = setInterval(() => move(1), 4000);
    }
  }

  function setBusy(value) {
    busy = value;
    controls.forEach(button => button.setAttribute('aria-disabled', String(value)));
  }

  async function move(step) {
    if (busy) return;
    setBusy(true);
    const nextIndex = (index + step + spaces.length) % spaces.length;
    const space = spaces[nextIndex];
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';
    image.src = new URL(space.id + '.webp', base).href;
    try {
      await image.decode();
    } catch {
      if (!image.naturalWidth) {
        setBusy(false);
        return;
      }
    }

    if (signal.aborted) return;
    // Keep the outgoing image visible until its replacement is ready.
    const current = frames.firstElementChild;
    const incoming = current.cloneNode(false);
    incoming.dataset.vhSlide = space.id;
    incoming.append(image);
    frames.append(incoming);
    index = nextIndex;
    root.querySelector('.vh-motion-title p').textContent = space.category + ' / Amenities';
    root.querySelector('.vh-motion-title h3').textContent = space.title;
    progress.style.width = (index + 1) / spaces.length * 100 + '%';


    function finish() {
      clearTimeout(fallback);
      incoming.removeEventListener('animationend', finish);
      current.remove();
      incoming.classList.remove('vh-motion-incoming');
      root.removeAttribute('data-moving');
      setBusy(false);
    }
    if (reduced.matches) return finish();
    root.style.setProperty('--vh-motion-direction', step);
    current.classList.add('vh-motion-outgoing');
    incoming.classList.add('vh-motion-incoming');
    incoming.addEventListener('animationend', finish, { once: true });
    root.setAttribute('data-moving', '');
    fallback = setTimeout(finish, 1200);
  }

  function navigate(step) {
    syncAutoplay();
    move(step);
  }
  controls.forEach(button => on(button, 'click', () => navigate(Number(button.dataset.vhStep))));
  on(root, 'keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    navigate(event.key === 'ArrowRight' ? 1 : -1);
  });
  on(root, 'pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('button')) return;
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  on(root, 'pointercancel', () => { touch = null; });
  on(root, 'pointerup', event => {
    if (touch?.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) navigate(dx < 0 ? 1 : -1);
  });

  on(document, 'visibilitychange', syncAutoplay);
  on(reduced, 'change', syncAutoplay);
  const observer = new IntersectionObserver(([entry]) => {
    if (signal.aborted) return;
    visible = entry.intersectionRatio >= 0.25;
    syncAutoplay();
  }, { threshold: 0.25 });
  observer.observe(root);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    clearInterval(timer);
    clearTimeout(fallback);
  }, { once: true });
}
