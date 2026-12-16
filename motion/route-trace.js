// Each road is one SVG moveto followed by absolute x,y pairs. Index only
// the selected road so both the pin and visible line use the same distance.
export function createRouteTrace(path) {
  let distance = 0;
  const points = [];
  for (const match of path.matchAll(/[\d.]+,[\d.]+/g)) {
    const [x, y] = match[0].split(',').map(Number);
    const last = points.at(-1);
    if (last) {
      if (last.x === x && last.y === y) continue;
      distance += Math.hypot(x - last.x, y - last.y);
    }
    points.push({ x, y, distance, end: match.index + match[0].length });
  }

  function pointAt(fraction) {
    const target = fraction * distance;
    if (target <= 0) return points[0];
    if (target >= distance) return points.at(-1);
    let lo = 0, hi = points.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].distance < target) lo = mid;
      else hi = mid;
    }
    const a = points[lo], b = points[hi];
    const t = (target - a.distance) / (b.distance - a.distance);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, end: a.end };
  }

  // Never send a future segment to the renderer. Repeating SVG dashes can
  // otherwise expose a second stretch of road before the traveller arrives.
  let previous, tip;
  function draw(road, fraction) {
    if (fraction !== previous) {
      previous = fraction;
      tip = pointAt(fraction);
      const prefix = path.slice(0, tip.end);
      road.setAttribute('d', fraction === 1 ? path : fraction === 0 ? prefix : prefix + ' ' + tip.x + ',' + tip.y);
    }
    return tip;
  }

  return { pointAt, draw };
}
