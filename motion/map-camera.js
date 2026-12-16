// Use the same perspective for the road plane and the upright HTML pins.
export function vhMapCamera(map, world, onMove, on) {
  let view, from, to, motion = 1, pointer, suppressClick = false;
  let cx, cy, width, height, depth, cos, sin;
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

  function resize(left) {
    width = map.clientWidth - left;
    height = map.clientHeight;
    cx = left + width / 2;
    cy = height / 2;
    depth = 2.35 * height;
  }

  function apply(next) {
    view = next;
    const { x, y, scale, pitch } = view;
    cos = Math.cos(pitch);
    sin = Math.sin(pitch);
    // Below 1:1 the browser can downsample the map and route together.
    world.classList.toggle('vh-magnified', scale > 1);
    world.style.transform = `translate(${cx}px,${cy}px) perspective(${depth}px) rotateX(${pitch}rad) scale(${scale}) translate(${-x}px,${-y}px)`;
    onMove(scale);
  }

  function project(point, state = view, c = cos, s = sin) {
    const dy = (point.y - state.y) * state.scale;
    const perspective = 1 / Math.max(.01, 1 - dy * s / depth);
    return { x: cx + (point.x - state.x) * state.scale * perspective, y: cy + dy * c * perspective };
  }

  // Plan the pan at the destination scale and pitch, before starting the move.
  function transition(next, animate, align) {
    if (align) {
      const c = Math.cos(next.pitch), s = Math.sin(next.pitch);
      const target = align(point => project(point, next, c, s));
      if (target) {
        const at = ground(target.x, target.y, next, c, s);
        next = { ...next, x: next.x + target.point.x - at.x, y: next.y + target.point.y - at.y };
      }
    }
    from = view;
    to = next;
    motion = animate && view && next !== view ? 0 : 1;
    if (motion === 1) apply(to);
  }

  function focus(bounds, zoom, tilted, animate, align) {
    const pitch = tilted ? .64 : 0;
    // The mobile map can be taller than the screen when the phone is sideways.
    const fitHeight = Math.min(height, innerHeight) / Math.cos(pitch);
    const base = Math.min(width * .76 / 1940, fitHeight * .67 / 1561);
    const home = { x: 1840, y: tilted ? 1480 : 1415, scale: base, pitch };
    let next = home;
    if (bounds) {
      const fit = Math.min(width * .72 / bounds.width, fitHeight * .61 / bounds.height);
      next = {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height * (tilted ? .56 : .5),
        scale: Math.min(base * zoom, fit), pitch
      };
    }
    transition(next, animate, align);
  }

  function advance(delta) {
    if (motion === 1) return;
    motion = Math.min(1, motion + delta / 760);
    const f = motion * motion * (3 - 2 * motion);
    const lerp = key => from[key] + (to[key] - from[key]) * f;
    apply({ x: lerp('x'), y: lerp('y'), scale: lerp('scale'), pitch: lerp('pitch') });
  }

  // Unproject the pointer so the map under the fingertip stays attached on a tilt.
  function ground(x, y, state = view, c = cos, s = sin) {
    const dy = (y - cy) / (c + (y - cy) * s / depth);
    return { x: state.x + (x - cx) * (1 - dy * s / depth) / state.scale, y: state.y + dy / state.scale };
  }

  function reframe(align, animate) {
    transition(motion < 1 ? to : view, animate, align);
  }

  function pan(dx, dy) {
    motion = 1;
    const mx = Math.min(1550, width * .48 / view.scale);
    const my = Math.min(1450, height * .54 / view.scale / cos);
    apply({ ...view, x: clamp(view.x + dx, mx, 3840 - mx), y: clamp(view.y + dy, my, 3200 - my) });
  }

  function enableDrag(onPan) {
    on(map, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      if (event.target.closest('.vh-map-tools, .vh-credits')) return;
      const rect = map.getBoundingClientRect();
      const scrollsPage = event.pointerType === 'touch' && getComputedStyle(map).touchAction.includes('pan-y');
      pointer = { id: event.pointerId, left: rect.left, top: rect.top, x: event.clientX, y: event.clientY, scrollsPage };
    });
    on(map, 'pointermove', event => {
      if (!pointer || event.pointerId !== pointer.id) return;
      if (!pointer.anchor) {
        const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
        // Leave vertical swipes to the browser without pausing the route tour.
        if (Math.hypot(dx, dy) < 5 || (pointer.scrollsPage && Math.abs(dy) >= Math.abs(dx))) return;
        map.setPointerCapture(pointer.id);
        map.classList.add('vh-dragging');
        suppressClick = true;
        pointer.anchor = ground(pointer.x - pointer.left, pointer.y - pointer.top);
        onPan();
      }
      const current = ground(event.clientX - pointer.left, event.clientY - pointer.top);
      pan(pointer.anchor.x - current.x, pointer.anchor.y - current.y);
    });
    function release(event) {
      if (pointer?.id !== event.pointerId) return;
      pointer = null;
      map.classList.remove('vh-dragging');
    }
    on(window, 'pointerup', release);
    on(window, 'pointercancel', release);
    on(map, 'click', event => {
      if (suppressClick && event.detail) event.stopPropagation();
      suppressClick = false;
    }, { capture: true });
    on(map, 'keydown', event => {
      const direction = {ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowDown: [0,1], ArrowUp: [0,-1]}[event.key];
      if (!direction) return;
      event.preventDefault();
      onPan();
      pan(direction[0] * 65 / view.scale, direction[1] * 65 / view.scale);
    });
  }
  return { resize, project, focus, reframe, advance, enableDrag, get moving() { return motion < 1; } };
}
