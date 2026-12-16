// Count only time when readers can see the credits. A manual toggle takes precedence.
export function initCredits(credits, signal, on) {
  let visible = false;
  let timer;
  function stop() {
    observer.disconnect();
    clearTimeout(timer);
    visible = false;
  }
  function schedule() {
    clearTimeout(timer);
    if (!visible || document.hidden || !credits.open || credits.matches(':focus-within')) return;
    timer = setTimeout(() => {
      stop();
      credits.open = false;
    }, 5000);
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (signal.aborted) return;
    visible = entry.intersectionRatio >= .98;
    schedule();
  }, { threshold: .98 });
  observer.observe(credits);
  on(document, 'visibilitychange', schedule);
  on(credits, 'click', stop);
  on(credits, 'focusin', () => clearTimeout(timer));
  on(credits, 'focusout', () => queueMicrotask(schedule));
  on(credits, 'pointerenter', () => clearTimeout(timer));
  on(credits, 'pointerleave', schedule);
  on(credits, 'keydown', event => {
    if (event.key === 'Escape' && credits.open) {
      stop();
      credits.open = false;
      credits.querySelector('summary').focus({ preventScroll: true });
    }
  });
  signal.addEventListener('abort', stop, { once: true });
}
