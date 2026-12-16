import { countUp } from "./count-up";
import { listeners } from './events';

export function initHero(hero, signal) {
  const on = listeners(signal);
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

  // Keep the roof mask attached to the photograph as the lettering moves behind it.
  let scrollFrame = 0;
  let previousDistance = -1;
  function positionScene() {
    scrollFrame = 0;
    const height = hero.offsetHeight;
    const distance = Math.min(Math.max(window.scrollY, 0), height);
    if (previousDistance === distance && distance === height) return;
    previousDistance = distance;
    const progress = distance / height;
    hero.style.setProperty('--vh-scene-shift', distance * .2 + 'px');
    hero.style.setProperty('--vh-title-shift', distance * .25 + 'px');
    hero.style.setProperty('--vh-title-opacity', Math.max(0, Math.min(1, 1.5 - progress * 4)));
    hero.style.setProperty('--vh-copy-opacity', Math.max(0, Math.min(1, 1.8 - progress * 3)));
  }

  function queueSceneUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(positionScene);
  }

  let finishCounters;
  function syncMotion() {
    if (motion.matches) {
      on(window, 'scroll', queueSceneUpdate, { passive: true });
      on(window, 'resize', queueSceneUpdate);
      queueSceneUpdate();
    } else {
      window.removeEventListener('scroll', queueSceneUpdate);
      window.removeEventListener('resize', queueSceneUpdate);
      cancelAnimationFrame(scrollFrame);
      finishCounters?.();
      scrollFrame = 0;
      previousDistance = -1;
      hero.style.removeProperty('--vh-scene-shift');
      hero.style.removeProperty('--vh-title-shift');
      hero.style.removeProperty('--vh-title-opacity');
      hero.style.removeProperty('--vh-copy-opacity');
    }
  }

  on(hero.querySelector('.vh-stats'), 'animationstart', () => {
    finishCounters?.();
    finishCounters = countUp(hero);
  });
  on(motion, 'change', syncMotion);
  syncMotion();

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(scrollFrame);
    finishCounters?.();
  }, { once: true });
}
