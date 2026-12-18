import spaces from "../lib/amenities.json";
import { createMorphRenderer } from "./morph-renderer";

const MORPH_DURATION_MS = 1600;

export default function initMorphGallery(root: HTMLElement, signal: AbortSignal) {
  const stage = root.querySelector<HTMLElement>(".vh-motion-backgrounds")!;
  const frame = stage.querySelector<HTMLElement>(".vh-motion-frame")!;
  const title = root.querySelector<HTMLElement>(".vh-motion-title h3")!;
  const category = root.querySelector<HTMLElement>(".vh-motion-title p")!;
  const progress = root.querySelector<HTMLElement>(".vh-motion-progress span")!;
  const controls = root.querySelectorAll<HTMLButtonElement>("[data-vh-step]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "vh-morph-canvas";
  canvas.hidden = true;
  stage.append(canvas);
  let renderer: ReturnType<typeof createMorphRenderer> | undefined;
  let active = Math.max(0, spaces.findIndex(item => item.id === frame.dataset.vhSlide));
  let visible = false, busy = false;
  let timer = 0;
  let pendingSteps = 0;
  let fade: Animation | undefined;
  let finish: (() => void) | undefined;
  let touch: { id: number; x: number; y: number } | undefined;
  const setProgress = () => { progress.style.width = (active + 1) / spaces.length * 100 + "%"; };
  setProgress();

  function syncAutoplay() {
    clearInterval(timer);
    if (signal.aborted || !visible || document.hidden || reduced.matches) {
      finish?.();
      return;
    }
    timer = window.setInterval(() => move(1), 4000);
  }

  function settle() {
    busy = false;
    finish = undefined;
    fade = undefined;
    if (!pendingSteps || signal.aborted) return;
    const steps = pendingSteps;
    pendingSteps = 0;
    void move(steps);
  }

  async function move(step: number) {
    if (busy || signal.aborted) return;
    busy = true;
    const direction = Math.sign(step);
    const index = (active + step + spaces.length) % spaces.length;
    const item = spaces[index];
    const next = new Image();
    next.alt = "";
    next.draggable = false;
    next.decoding = "async";
    next.src = "/amenities/" + item.id + ".webp";
    try {
      await next.decode();
    } catch {
      if (!next.naturalWidth) {
        settle();
        return;
      }
    }
    if (signal.aborted) return;

    const current = frame.querySelector("img")!;
    let raf = 0;
    finish = () => {
      cancelAnimationFrame(raf);
      fade?.cancel();
      frame.replaceChildren(next);
      frame.dataset.vhSlide = item.id;
      canvas.hidden = true;
      renderer?.releasePhotos();
      root.removeAttribute("data-moving");
      settle();
    };
    active = index;
    title.textContent = item.title;
    category.textContent = item.category + " / Amenities";
    setProgress();
    if (reduced.matches || document.hidden || !visible || !current.naturalWidth) {
      finish();
      return;
    }

    root.style.setProperty("--vh-motion-direction", String(direction));
    root.setAttribute("data-moving", "");
    let ready = false;
    try {
      if (renderer === undefined) renderer = createMorphRenderer(canvas);
      ready = renderer?.prepare(current, next, direction) ?? false;
    } catch {
      // Browsers can deny GPU access even when the WebGL API exists.
      ready = false;
    }
    if (!ready) {
      renderer?.dispose();
      renderer = null;
      frame.append(next);
      fade = next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 680, easing: "ease-in-out" });
      fade.onfinish = finish;
      if (pendingSteps) fade.playbackRate = 4;
      return;
    }

    let previous = performance.now();
    let t = 0;
    canvas.hidden = false;
    const draw = (now: number) => {
      // Complete the current blend quickly when another slide was requested.
      t += Math.max(0, now - previous) / (pendingSteps ? 180 : MORPH_DURATION_MS);
      previous = now;
      if (t >= 1) return finish?.();
      renderer!.draw(t);
      raf = requestAnimationFrame(draw);
    };
    draw(previous);
  }

  function navigate(step: number) {
    syncAutoplay();
    if (busy) {
      // Count manual steps during image decoding or autoplay without stacking animations.
      pendingSteps = (pendingSteps + step) % spaces.length;
      if (fade) fade.playbackRate = 4;
      return;
    }
    void move(step);
  }

  controls.forEach(button => button.addEventListener("click", () => navigate(Number(button.dataset.vhStep)), { signal }));
  root.addEventListener("keydown", event => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    navigate(event.key === "ArrowRight" ? 1 : -1);
  }, { signal });
  root.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch" || !event.isPrimary || (event.target as Element).closest("button")) return;
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }, { signal });
  root.addEventListener("pointercancel", () => { touch = undefined; }, { signal });
  root.addEventListener("pointerup", event => {
    if (touch?.id !== event.pointerId) return;
    const dx = event.clientX - touch.x;
    const dy = event.clientY - touch.y;
    touch = undefined;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.3)) navigate(dx < 0 ? 1 : -1);
  }, { signal });

  canvas.addEventListener("webglcontextlost", () => {
    finish?.();
    renderer = null;
  }, { signal });
  document.addEventListener("visibilitychange", syncAutoplay, { signal });
  reduced.addEventListener("change", syncAutoplay, { signal });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    syncAutoplay();
  }, { threshold: .25 });
  observer.observe(root);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    clearInterval(timer);
    finish?.();
    renderer?.dispose();
    canvas.remove();
  }, { once: true });
}
