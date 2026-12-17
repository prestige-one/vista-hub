import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

const gestureGap = 180;
const wheelThreshold = 10;
const tolerance = 5;

// Measure only when a gesture starts. Keep the map and hero flush with the viewport.
function stops(sections: HTMLElement[]) {
  const positions: number[] = [];
  for (const section of sections) {
    const { top, height } = section.getBoundingClientRect();
    const start = top + window.scrollY;
    const extra = height - window.innerHeight;
    // Centre an oversized section within its padding. Never skip tall content at high zoom.
    if (extra <= 0) {
      positions.push(start);
      continue;
    }
    const style = getComputedStyle(section);
    const padding = Math.min(parseFloat(style.paddingTop), parseFloat(style.paddingBottom));
    if (extra / 2 <= padding) positions.push(start + extra / 2);
    else positions.push(start, start + extra);
  }
  return positions;
}

export function initSectionScroll(signal: AbortSignal) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>(
    ".vh-hero, .vh-standard, .vh-explorer, .vh-partners, .vh-amenities"
  ));
  const developer = document.querySelector<HTMLElement>(".vh-dev");
  const brands = document.querySelector<HTMLElement>(".vh-credentials");
  if (!sections.length || !developer || !brands) return;

  let tween: gsap.core.Tween | undefined;
  let lastWheel = -Infinity;
  let delta = 0;
  let consumed = false;
  let lastDirection = 0;

  function finish() {
    tween = undefined;
    document.documentElement.classList.remove("vh-scrolling");
  }

  function interrupt() {
    tween?.kill();
    consumed = false;
    delta = 0;
  }

  const wheel = (event: WheelEvent) => {
    if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.buttons || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest("dialog, input, select, textarea, [contenteditable]") ||
        document.querySelector("dialog[open]")) return;

    const now = performance.now();
    const direction = Math.sign(event.deltaY);
    if (now - lastWheel > gestureGap || direction !== lastDirection) {
      consumed = false;
      delta = 0;
    }
    lastWheel = now;
    lastDirection = direction;
    // Swallow momentum from this gesture, without queuing a second section.
    if (tween || consumed) {
      consumed = true;
      event.preventDefault();
      return;
    }

    const list = target.closest(".vh-stops");
    if (list && (direction > 0 ? list.scrollTop + list.clientHeight < list.scrollHeight - 1 : list.scrollTop > 1)) return;

    const boundary = developer.getBoundingClientRect().top;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const pastForm = boundary < -tolerance;
    const nearBrands = brands.getBoundingClientRect().top <= window.innerHeight - 48;
    // Keep the form free to scroll until the brand strip comes into view.
    if (direction > 0) {
      if (window.scrollY >= end - tolerance || (boundary <= tolerance && !nearBrands)) return;
    } else if (window.scrollY <= tolerance || (pastForm && !nearBrands)) return;

    event.preventDefault();
    delta += event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? event.deltaY : direction * wheelThreshold;
    if (Math.abs(delta) < wheelThreshold) return;

    const points = stops(sections);
    points.push(Math.min(window.scrollY + boundary, end), end);
    // A hash link can leave the viewport at the section edge instead of the centred stop.
    const ordered = direction > 0 ? points : points.reverse();
    const destination = ordered.find(y => direction * (y - window.scrollY) > 100) ??
      ordered.find(y => direction * (y - window.scrollY) > tolerance);
    if (destination === undefined) return;

    consumed = true;
    document.documentElement.classList.add("vh-scrolling");
    tween = gsap.to(window, {
      scrollTo: { y: destination, autoKill: true },
      duration: 1.25,
      ease: "power2.inOut",
      onComplete: finish,
      onInterrupt: finish
    });
  };

  window.addEventListener("wheel", wheel, { passive: false, signal });
  for (const event of ["pointerdown", "keydown", "resize", "hashchange", "pagehide"]) {
    window.addEventListener(event, interrupt, { signal });
  }
  signal.addEventListener("abort", interrupt, { once: true });
}
