// Share one frame loop per row and keep suffixes outside the changing text.
export function countUp(root: Element, duration = 940, delay = 0) {
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-vh-value]"), node => ({
    node, value: Number(node.dataset.vhValue), finalText: node.textContent, last: -1
  }));
  const start = performance.now() + delay;
  const format = new Intl.NumberFormat("en-US");
  let frame = 0;

  function tick(now: number) {
    const progress = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = 1 - (1 - progress) ** 3;
    for (const item of items) {
      const value = Math.round(item.value * eased);
      if (value === item.last) continue;
      item.last = value;
      item.node.textContent = format.format(value);
    }
    if (progress < 1) frame = requestAnimationFrame(tick);
  }
  tick(start);
  return () => {
    cancelAnimationFrame(frame);
    for (const item of items) item.node.textContent = item.finalText;
  };
}
