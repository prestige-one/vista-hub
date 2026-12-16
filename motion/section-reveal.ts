import { countUp } from "./count-up";

// One observer for all sections. Only content gets a reveal, so backgrounds
// and the map's coordinate system stay fixed while scrolling.
export function initSectionReveals(signal: AbortSignal) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  let finishCounters: (() => void) | undefined;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.classList.remove("vh-reveal-pending");
      if (target.matches(":focus-within") || reduced.matches) continue;
      if (target.hasAttribute("data-vh-count")) {
        finishCounters = countUp(target, 1250, 160);
        continue;
      }
      const delay = Number(target.getAttribute("data-vh-reveal"));
      target.animate(
        [{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }],
        { duration: 650, delay, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" }
      );
    }
  });

  const blocks = document.querySelectorAll("[data-vh-reveal], [data-vh-count]");
  for (const block of blocks) {
    block.classList.add("vh-reveal-pending");
    observer.observe(block);
  }
  function stop() {
    observer.disconnect();
    finishCounters?.();
    for (const block of blocks) block.classList.remove("vh-reveal-pending");
    reduced.removeEventListener("change", stop);
  }
  reduced.addEventListener("change", stop);
  signal.addEventListener("abort", stop, { once: true });
}
