import { countUp } from "./count-up";

// Use the section's existing scroll trigger. Cap the stagger on longer headlines.
function revealWords(root: Element, delay: number) {
  const words = root.querySelectorAll(".vh-title-word");
  if (!words.length) return;
  const stagger = Math.min(110, 560 / words.length);
  words.forEach((word, index) => {
    word.animate([
      { transform: "translateY(.85em)", clipPath: "inset(0 -.15em 100%)", opacity: 0 },
      { transform: "translateY(0)", clipPath: "inset(-.15em)", opacity: 1 }
    ], {
      duration: 1050, delay: delay + index * stagger,
      easing: "cubic-bezier(.25, .65, .25, 1)", fill: "backwards"
    });
  });
}

// Only the looping drawings need to stay observed after entering the viewport.
export function initSectionReveals(signal: AbortSignal) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  let finishCounters: (() => void) | undefined;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (target.hasAttribute("data-vh-draw")) {
        target.setAttribute("data-vh-draw", isIntersecting ? "active" : "");
        continue;
      }
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.classList.remove("vh-reveal-pending");
      if (target.matches(":focus-within") || reduced.matches) continue;
      if (target.hasAttribute("data-vh-count")) {
        finishCounters = countUp(target, 1250, 160);
        continue;
      }
      const reveal = target.getAttribute("data-vh-reveal");
      // Fade the map in place so its screen coordinates stay fixed while panning.
      const fadeOnly = reveal === "fade";
      const delay = fadeOnly ? 0 : Number(reveal);
      revealWords(target, delay);
      target.animate(
        fadeOnly ? [{ opacity: 0 }, { opacity: 1 }] :
          [{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }],
        { duration: 1150, delay, easing: "cubic-bezier(.27, .65, .3, 1)", fill: "backwards" }
      );
    }
  });

  const drawings = document.querySelectorAll("[data-vh-draw]");
  for (const drawing of drawings) observer.observe(drawing);
  const blocks = document.querySelectorAll("[data-vh-reveal], [data-vh-count]");
  for (const block of blocks) {
    block.classList.add("vh-reveal-pending");
    observer.observe(block);
  }
  function stop() {
    observer.disconnect();
    finishCounters?.();
    for (const drawing of drawings) drawing.setAttribute("data-vh-draw", "");
    for (const block of blocks) block.classList.remove("vh-reveal-pending");
    reduced.removeEventListener("change", stop);
  }
  reduced.addEventListener("change", stop);
  signal.addEventListener("abort", stop, { once: true });
}
