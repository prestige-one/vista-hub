import { initCredits } from './map-credits';
import { listeners } from './events';

import { vhMapCamera } from './map-camera';
import destinations from '../lib/destinations.json';
import roads from './roads.json';

// OSRM routes in Web Mercator pixels on dubai-map.webp, using OpenStreetMap data.
export default function initRoutes(root, signal) {
  const on = listeners(signal);
  const map = root.querySelector('.vh-map');
  const world = root.querySelector('.vh-world');
  const credits = root.querySelector('.vh-credits');
  initCredits(credits, signal, on);
  const northArrow = root.querySelector('.vh-north');
  const markers = root.querySelector('.vh-markers');
  const origin = root.querySelector('.vh-origin');
  const panel = root.querySelector('.vh-route-panel');
  const overview = root.querySelector('.vh-overview');
  const road = root.querySelector('#vh-road');
  const head = root.querySelector('.vh-traveller');
  const arrival = root.querySelector('.vh-arrival');
  const stops = root.querySelector('.vh-stops');
  const timer = root.querySelector('.vh-timer');
  const playback = root.querySelector('.vh-playback');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const image of root.querySelectorAll('[data-vh-src]')) {
    image.loading = image.closest('.vh-world') ? 'eager' : 'lazy';
    image.src = image.dataset.vhSrc;
  }
  let mapVisible = false;
  const cycle = 5100;
  const drawTime = 1860;
  const routes = destinations.map((data, i) => {
    const path = roads[i];
    road.setAttribute('d', path);
    const length = road.getTotalLength();
    const marker = document.createElement('button');
    marker.type = 'button';
    marker.className = 'vh-marker';
    marker.setAttribute('aria-label', data.name + ', ' + data.minutes + ' min, ' + data.km.toFixed(1) + ' km');
    on(marker, 'click', () => choose(i));
    on(marker, 'focus', () => {
      if (marker.matches(':focus-visible')) previewPin(i);
    });
    on(marker, 'blur', () => clearPreview(i));
    on(marker, 'keydown', event => {
      if (event.key === 'Escape') clearPreview(i);
    });
    const label = document.createElement('span');
    label.textContent = data.name;
    marker.append(label);
    markers.append(marker);
    return { ...data, road: path, photo: '/location/photos/' + data.photo + '.webp', length, marker, label,
      end: road.getPointAtLength(length), bounds: road.getBBox() };
  });
  const start = road.getPointAtLength(0);
  let active = -1;
  let elapsed = 0;
  let lastTime = 0;
  let frame = 0;
  let playing = !reducedMotion.matches;
  const tools = map.querySelector('.vh-map-tools');
  const tilt = map.querySelector('.vh-tilt');
  const hint = map.querySelector('.vh-drag-note');
  let tilted = true;
  let manual = false;
  let focused = false;
  let previewIndex = -1;
  let lastScale;
  let panelWidth, right, bottom, fixed, originSize, cardSize, stroke;
  let samples = [];
  let arrivalFrame, userPanned = false, viewportTimer;
  const camera = vhMapCamera(map, world, layoutMap, on);
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const sizeOf = el => ({ w: el.offsetWidth, h: el.offsetHeight });
  const box = (x, y, w, h) => ({ x, y, w, h });
  const hit = (a,b,p) => a.x < b.x+b.w+p && a.x+a.w+p > b.x && a.y < b.y+b.h+p && a.y+a.h+p > b.y;
  const move = (el, {x,y}) => { el.style.transform = 'translate(' + x + 'px,' + y + 'px)'; };

  // Choose a neighbouring side without covering another pin, label or the route.
  function labelBox(pin, size, preferred, obstacles, path, gap, isCard = false, frame = null) {
    const {x,y} = pin;
    const {w,h} = size;
    const left = frame?.left ?? panelWidth + 5, edge = frame?.right ?? right;
    const top = frame?.top ?? 5, floor = frame?.bottom ?? bottom;
    let best, score = Infinity;
    for (const fraction of [.5, .15, .85, .32, .68]) {
      const px = clamp(x-w*fraction, left, edge-w);
      const py = clamp(y-h*fraction, top, floor-h);
      const choices = {
        left: box(x-gap-w, py, w, h), right: box(x+gap, py, w, h),
        above: box(px, y-gap-h, w, h), below: box(px, y+gap, w, h)
      };
      for (const side of [preferred, 'above', 'below', 'right', 'left']) {
        const rect = choices[side];
        if (rect.x < left || rect.x+w > edge || rect.y < top || rect.y+h > floor) continue;
        let cost = 0;
        for (const other of obstacles) if (hit(rect,other,2)) cost += isCard && other.origin ? 2000 : 100;
        for (const pt of path) if (hit(rect,pt,4)) cost++;
        if (cost >= score) continue;
        best = { ...rect, side };
        score = cost;
        if (!score) return best;
      }
    }
    // Try nearby gaps between pins when the photo would hide a different stop.
    if (isCard && score && !camera.moving) {
      const xs = [left, edge-w, x-w/2, x+gap, x-gap-w];
      const ys = [top, floor-h, y-h/2, y+gap, y-gap-h];
      for (const o of obstacles) {
        xs.push(o.x+o.w+5, o.x-w-5);
        ys.push(o.y+o.h+5, o.y-h-5);
      }
      let limit = score >= 100 ? Infinity : score*6 + gap;
      for (const px of xs) {
        if (px < left || px+w > edge) continue;
        for (const py of ys) {
          if (py < top || py+h > floor) continue;
          const rect = box(px,py,w,h);
          const dx = x-clamp(x,px,px+w), dy = y-clamp(y,py,py+h);
          let cost = Math.hypot(dx,dy);
          if (cost < gap-2 || cost >= limit || obstacles.some(o=>hit(rect,o,3))) continue;
          for (const pt of path) if (hit(rect,pt,4)) cost += 6;
          if (cost >= limit) continue;
          best = { ...rect, side: Math.abs(dx)>Math.abs(dy) ? (dx<0?'right':'left') : (dy<0?'below':'above') };
          limit = cost;
        }
      }
    }
    // In tight clusters, connect a displaced name back to its exact pin.
    if (score >= 100 && !isCard) {
      let distance = Infinity;
      for (let dy=-5; dy<=5; dy++) {
        const py = clamp(y-h/2+dy*(h+4), top, floor-h);
        for (let dx=-5; dx<=5; dx++) {
          const px = clamp(x-w/2+dx*w/4, left, edge-w);
          const dist = Math.hypot(px+w/2-x, py+h/2-y);
          if (dist >= distance) continue;
          const rect = box(px,py,w,h);
          if (obstacles.some(o => hit(rect,o,2))) continue;
          best = { ...rect, displaced: true };
          distance = dist;
        }
      }
    }
    return best;
  }

  function fillCard(route) {
    arrival.style.setProperty('--vh-photo', 'url("' + route.photo + '")');
    arrival.querySelector('h2, h3').textContent = route.name;
    arrival.querySelector('.vh-km').textContent = route.km.toFixed(1);
    arrival.querySelector('.vh-min').textContent = route.minutes;
  }

  // Borrow the arrival card without changing the selected journey or its clock.
  function previewPin(index) {
    if (previewIndex === index || camera.moving) return;
    if (previewIndex !== -1) routes[previewIndex].marker.classList.remove('vh-previewing');
    previewIndex = index;
    routes[index].marker.classList.add('vh-previewing');
    fillCard(routes[index]);
    layoutMap(lastScale);
    syncPlayback();
  }

  function clearPreview(index = previewIndex) {
    if (index === -1 || previewIndex !== index) return;
    routes[index].marker.classList.remove('vh-previewing');
    previewIndex = -1;
    if (active >= 0) fillCard(routes[active]);
    else arrival.style.opacity = 0;
    layoutMap(lastScale);
    syncPlayback();
  }

  // Measure at selection and after scrolling, never on every animation frame.
  function visibleFrame() {
    const rect = map.getBoundingClientRect();
    const viewport = window.visualViewport;
    const x = (viewport?.offsetLeft ?? 0) - rect.left;
    const y = (viewport?.offsetTop ?? 0) - rect.top;
    const left = Math.max(panelWidth, x);
    const edge = Math.min(right + 5, x + (viewport?.width ?? innerWidth));
    const top = Math.max(0, y);
    const floor = Math.min(bottom, y + (viewport?.height ?? innerHeight));
    const [controls, north, note] = fixed;
    const safeTop = Math.max(top, controls.y+controls.h+8, north.y+north.h+8);
    const safeBottom = note.h ? Math.min(floor, note.y-8) : floor;
    const pad = Math.min(24, (edge-left-cardSize.w)/2, (floor-top-cardSize.h-24)/2);
    if (pad < 0) return null;
    const frame = { left: left+pad, right: edge-pad, top: Math.max(safeTop,top+pad), bottom: Math.min(safeBottom,floor-pad) };
    if (frame.bottom-frame.top < cardSize.h+20) {
      // In a short landscape view the photo can sit between the controls.
      frame.left = Math.max(frame.left, controls.x+controls.w+8);
      frame.right = Math.min(frame.right, north.x-8);
      frame.top = top+pad;
      if (frame.right-frame.left < cardSize.w+20) return null;
    }
    return frame;
  }

  function fitArrival(project) {
    const { pins, obstacles, path, home, cardGap } = mapGeometry(project);
    const dest = pins[active];
    const { left, right, top, bottom } = arrivalFrame;
    // On short screens the card can sit beside the pin. Avoid pushing the
    // opposite end of the road out of view to make space above it.
    const roomBeside = right-left >= 2*(cardSize.w+cardGap+1);
    const card = labelBox(dest, cardSize, 'above', obstacles, path, cardGap, true,
      roomBeside ? arrivalFrame : null);
    // Keep the current card placement where possible, with the pin still in view.
    const dx = card ? clamp(0, left-card.x, right-card.x-card.w) : 0;
    const dy = card ? clamp(0, top-card.y, bottom-card.y-card.h) : 0;
    if (card && !dx && !dy && dest.x >= left && dest.x <= right && dest.y >= top && dest.y <= bottom) return;
    const x = clamp(dest.x+dx, left, right);
    let y = clamp(dest.y+dy, top, bottom);
    const space = cardSize.h+cardGap+1;
    if (right-left < 2*(cardSize.w+cardGap) && Math.abs(dest.y-home.y) < cardSize.h) {
      // In tight clusters leave room on the side away from the Vista Hub badge.
      const clearance = Math.min(bottom-top, space+originSize.h/2+4);
      if (dest.y > home.y-originSize.gap-originSize.h/2) y = Math.min(y, bottom-clearance);
      else y = Math.max(y, top+clearance);
    } else if (Math.max(x-left, right-x) < cardSize.w+cardGap+1 && Math.max(y-top,bottom-y) < space) {
      y = y < (top+bottom)/2 ? bottom-space : top+space;
    }
    if (Math.abs(x-dest.x) < .5 && Math.abs(y-dest.y) < .5) return false;
    return { point: routes[active].end, x, y };
  }

  function mapGeometry(project) {
    const pins = routes.map(route => project(route.end));
    const home = project(start);
    const obstacles = fixed.slice();
    const path = samples.map(p => {
      const {x,y} = project(p);
      return box(x,y,0,0);
    });
    const visible = p => p.x > panelWidth+4 && p.x < right && p.y > 5 && p.y < bottom &&
      !fixed.some(o => hit(box(p.x-4,p.y-4,8,8),o,1));
    for (const pin of pins) if (visible(pin)) obstacles.push(box(pin.x-5,pin.y-5,10,10));
    const { w, h, gap } = originSize;
    // Shift the label around the route while keeping the pin at the exact origin.
    const above = box(home.x-w/2, home.y-gap-h, w, h);
    const blocked = rect => rect.x < panelWidth || rect.x+w > right || rect.y < 5 ||
      rect.y+h > bottom || obstacles.some(o => hit(rect,o,2)) || path.some(p => hit(rect,p,3));
    const shift = blocked(above);
    if (shift) above.x = home.x-w*.9;
    const beside = box(home.x+gap, home.y-h/2, w, h);
    const side = shift && blocked(above) && !blocked(beside);
    const badge = side ? beside : above;
    badge.origin = true;
    obstacles.push(box(home.x-7,home.y-7,14,14), badge);
    const cardGap = panelWidth ? 18 : side ? 24 : 14;
    return { pins, home, shift, side, obstacles, path, visible, cardGap };
  }

  function layoutMap(scale) {
    lastScale = scale;
    const short = !panelWidth;
    const { pins, home, shift, side, obstacles, path, visible, cardGap } = mapGeometry(camera.project);
    move(origin, home);
    origin.style.setProperty('--vh-anchor', shift ? '90%' : '50%');
    origin.classList.toggle('vh-side-origin', side);
    let card;
    const target = previewIndex === -1 ? active : previewIndex;
    if (target >= 0) {
      if (active >= 0) road.style.strokeWidth = stroke / scale;
      const dest = pins[target];
      const frame = previewIndex === -1 ? arrivalFrame : null;
      card = visible(dest) && labelBox(dest, cardSize, 'above', obstacles, path, cardGap, true, frame);
      arrival.hidden = !card;
      if (card) {
        arrival.dataset.side = card.side;
        move(arrival, card);
        const x = dest.x-card.x, y = dest.y-card.y;
        const ax = card.side === 'left' ? card.w : card.side === 'right' ? 0 : clamp(x,15,card.w-15);
        const ay = card.side === 'above' ? card.h : card.side === 'below' ? 0 : clamp(y,15,card.h-15);
        arrival.style.setProperty('--vh-anchor-x', ax+'px');
        arrival.style.setProperty('--vh-anchor-y', ay+'px');
        arrival.style.setProperty('--vh-length', (Math.hypot(y-ay,x-ax)-3)+'px');
        arrival.style.setProperty('--vh-angle', Math.atan2(y-ay,x-ax)+'rad');
        obstacles.push(card);
      }
    }
    // Keep the keyboard-focused label still and move neighbouring names around the photo.
    if (previewIndex !== -1) {
      arrival.style.opacity = 1;
      const label = routes[previewIndex].label.getBoundingClientRect();
      const bounds = map.getBoundingClientRect();
      obstacles.push(box(label.left-bounds.left, label.top-bounds.top, label.width, label.height));
    }
    for (let i=0; i<routes.length; i++) {
      if (i === previewIndex) continue;
      const { marker, label, size } = routes[i];
      const pin = pins[i];
      marker.hidden = !visible(pin);
      if (marker.hidden) continue;
      move(marker, pin);
      const preferred = short && i===9 ? 'above' : routes[i].side;
      let rect;
      if (i === target && card) {
        rect = box(clamp(pin.x-size.w/2,card.x,card.x+card.w-size.w),
          clamp(pin.y-size.h/2,card.y+2,card.y+card.h-size.h-2),size.w,size.h);
      } else {
        rect = labelBox(pin, size, preferred, obstacles, path, short ? 9 : 13);
      }
      if (!rect) continue;
      move(label, {x:rect.x-pin.x, y:rect.y-pin.y});
      marker.classList.toggle('vh-linked', !!rect.displaced);
      if (rect.displaced) {
        const dx = clamp(pin.x,rect.x+2,rect.x+size.w-2)-pin.x;
        const dy = clamp(pin.y,rect.y+2,rect.y+size.h-2)-pin.y;
        marker.style.setProperty('--vh-length', Math.hypot(dx,dy)+'px');
        marker.style.setProperty('--vh-angle', Math.atan2(dy,dx)+'rad');
      }
      if (i !== target || !card) obstacles.push(rect);
    }
    if (active >= 0 && previewIndex === -1) renderRoute();
  }

  function focusRoute(animate) {
    const route = routes[active];
    clearTimeout(viewportTimer);
    userPanned = false;
    arrivalFrame = route && visibleFrame();
    const close = route && route.km < 4;
    const zoom = close ? (active === 0 ? 4.2 : 2.55) : 1.35;
    const frameRoute = close || (focused && (map.clientWidth > 560 || route?.icon !== 'dxb'));
    camera.focus(route && frameRoute ? route.bounds : null, zoom, tilted,
      animate && !reducedMotion.matches, arrivalFrame && fitArrival);
  }

  function resizeMap() {
    if (signal.aborted) return;
    clearPreview();
    panelWidth = getComputedStyle(panel).position === 'absolute' ? panel.offsetWidth : 0;
    right = map.clientWidth - 5;
    bottom = map.clientHeight - credits.offsetHeight - 10;
    stroke = panelWidth ? clamp(innerWidth*.0031,3,7) : 2.5;
    camera.resize(panelWidth);
    for (const {marker} of routes) marker.hidden = false;
    arrival.hidden = false;
    originSize = sizeOf(origin);
    originSize.gap = panelWidth ? Math.max(20, innerWidth*.012) : 15;
    origin.style.setProperty('--vh-leader', originSize.gap+'px');
    cardSize = sizeOf(arrival);
    for (const route of routes) route.size = sizeOf(route.label);
    fixed = [tools,northArrow,hint].map(el=>box(el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight));
    focusRoute(false);
  }

  function showOverview() {
    clearPreview();
    active = -1;
    elapsed = 0;
    manual = false;
    samples = [];
    overview.setAttribute('aria-pressed', 'true');
    stops.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    markers.querySelector('.vh-current')?.classList.remove('vh-current');
    map.classList.remove('vh-arrived');
    road.style.opacity = head.style.opacity = arrival.style.opacity = 0;
    timer.style.strokeDashoffset = 1;
    focusRoute(true);
  }

  // Rasterize the glowing line in a small viewport around the route. Close-ups
  // get four samples per map unit without allocating a city-sized 4x layer.
  function frameRoad({ bounds, km }) {
    const svg = road.ownerSVGElement;
    const density = km < 4 ? 4 : 1;
    const pad = 32; // Leave space for the stroke and its shadow on all sides.
    const left = Math.floor(bounds.x) - pad;
    const top = Math.floor(bounds.y) - pad;
    const width = Math.ceil(bounds.width) + 2 * pad;
    const height = Math.ceil(bounds.height) + 2 * pad;
    svg.setAttribute('viewBox', [left, top, width, height].join(' '));
    svg.style.width = width * density + 'px';
    svg.style.height = height * density + 'px';
    svg.style.transform = 'translate(' + left + 'px, ' + top + 'px) scale(' + 1 / density + ')';
  }

  function selectRoute(index, startTime = 0, focus = false) {
    active = index;
    focused = focus;
    elapsed = reducedMotion.matches && !playing ? leadTime + drawTime + 400 : startTime;
    const route = routes[index];
    overview.setAttribute('aria-pressed', 'false');
    frameRoad(route);
    road.setAttribute('d', route.road);
    road.style.strokeDasharray = route.length;
    arrival.hidden = false;
    fillCard(route);
    markers.querySelector('.vh-current')?.classList.remove('vh-current');
    route.marker.classList.add('vh-current');
    stops.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
    stops.children[index].setAttribute('aria-pressed', 'true');
    samples = Array.from({length: 60}, (_, i) => road.getPointAtLength(route.length*i/60));
    focusRoute(true);
    renderRoute();
  }

  // Panel selections continue the tour. Map pins stay focused until Play.
  function choose(index, continueTour = false) {
    clearPreview();
    playing = continueTour && (playing || !reducedMotion.matches);
    manual = !playing;
    selectRoute(index, 0, true);
    syncPlayback();
  }

  const leadTime = 600;
  function renderRoute() {
    const route = routes[active];
    const progress = clamp((elapsed-leadTime)/drawTime,0,1);
    const drawn = route.length * (.5 - .5 * Math.cos(Math.PI * progress));
    const fade = manual ? 1 : clamp((cycle - elapsed) / 550,0,1);
    const reveal = clamp((elapsed - leadTime - drawTime) / 320,0,1);
    road.style.strokeDashoffset = route.length - drawn;
    road.style.opacity = progress === 0 ? 0 : fade;
    head.style.opacity = progress === 0 ? 0 : 1 - reveal;
    if (progress > 0 && reveal < 1) move(head, camera.project(road.getPointAtLength(drawn)));
    arrival.style.opacity = fade * reveal;
    map.classList.toggle('vh-arrived', !arrival.hidden && fade*reveal >= .5);
    timer.style.strokeDashoffset = manual ? 1 : 1 - elapsed / cycle;
  }

  function needsFrame() {
    return playing || camera.moving || (manual && active >= 0 && elapsed < leadTime+drawTime+320);
  }

  function tick(now) {
    const delta = Math.max(0, now - lastTime);
    lastTime = now;
    if (playing || manual) elapsed += delta;
    const moving = camera.moving;
    camera.advance(delta);
    if (playing && active === -1 && elapsed >= 2000) selectRoute(0, elapsed - 2000);
    else if (playing && active >= 0 && elapsed >= cycle) selectRoute((active + 1) % routes.length, elapsed % cycle);
    else if (!moving && active >= 0) renderRoute();
    if (needsFrame()) frame = requestAnimationFrame(tick);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    playback.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    if (mapVisible && previewIndex === -1 && needsFrame() && !document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  camera.enableDrag(() => {
    userPanned = true;
    arrivalFrame = null;
    clearPreview();
    playing = false;
    manual = active >= 0;
    overview.setAttribute('aria-pressed','false');
    syncPlayback();
  });
  on(tilt, 'click', () => {
    clearPreview();
    tilted = !tilted;
    tilt.textContent = tilted ? '2D' : '3D';
    tilt.setAttribute('aria-label', tilted ? 'Switch to 2D top view' : 'Switch to 3D perspective view');
    focusRoute(true);
    syncPlayback();
  });

  routes.forEach((route, index) => {
    const button = stops.children[index];
    on(button, 'click', () => {
      choose(index, true);
      if (!panelWidth && map.getBoundingClientRect().top < -40) {
        map.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth'});
      }
    });
  });
  on(playback, 'click', () => {
    clearPreview();
    if (manual) elapsed = Math.min(elapsed, leadTime + drawTime + 400);
    manual = false;
    playing = !playing;
    if (playing && active === -1) selectRoute(0);
    syncPlayback();
  });
  on(document, 'visibilitychange', syncPlayback);
  function queueViewportFit() {
    clearTimeout(viewportTimer);
    if (!mapVisible || active < 0 || userPanned) return;
    viewportTimer = setTimeout(() => {
      if (!mapVisible || active < 0 || userPanned || previewIndex !== -1) return;
      const frame = visibleFrame();
      if (!frame) return;
      if (!camera.moving && !arrival.hidden) {
        const rect = map.getBoundingClientRect();
        const card = arrival.getBoundingClientRect();
        const pin = camera.project(routes[active].end);
        if (Math.min(card.left-rect.left,pin.x) >= frame.left && Math.max(card.right-rect.left,pin.x) <= frame.right &&
            Math.min(card.top-rect.top,pin.y) >= frame.top && Math.max(card.bottom-rect.top,pin.y) <= frame.bottom) return;
      }
      arrivalFrame = frame;
      camera.reframe(fitArrival, !reducedMotion.matches);
      syncPlayback();
    }, 140);
  }
  on(window, 'scroll', queueViewportFit, { passive: true });
  on(window, 'resize', queueViewportFit);
  on(window.visualViewport, 'resize', queueViewportFit);
  on(window.visualViewport, 'scroll', queueViewportFit);
  // Start the tour when the section comes into view. Preserve the current stop offscreen.
  const visibility = new IntersectionObserver(([entry]) => {
    if (signal.aborted) return;
    mapVisible = entry.isIntersecting && entry.intersectionRatio >= .15;
    if (!mapVisible) clearPreview();
    syncPlayback();
  }, { threshold: [0, .15] });
  visibility.observe(map);
  on(overview, 'click', () => {
    playing = false;
    showOverview();
    syncPlayback();
  });
  on(reducedMotion, 'change', () => {
    clearPreview();
    manual = false;
    playing = !reducedMotion.matches;
    if (active !== -1) selectRoute(active);
    syncPlayback();
  });
  const resize = new ResizeObserver(resizeMap);
  resize.observe(map);
  const creditResize = new ResizeObserver(() => {
    const edge = map.clientHeight - credits.offsetHeight - 10;
    if (signal.aborted || edge === bottom) return;
    bottom = edge;
    layoutMap(lastScale);
    queueViewportFit();
  });
  creditResize.observe(credits);
  document.fonts.ready.then(resizeMap);
  resizeMap();
  overview.setAttribute("aria-pressed", "true");
  road.style.opacity = head.style.opacity = 0;
  syncPlayback();
  map.dataset.vhReady = 'true';
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    clearTimeout(viewportTimer);
    visibility.disconnect();
    resize.disconnect();
    creditResize.disconnect();
    markers.replaceChildren();
    delete map.dataset.vhReady;
  }, { once: true });
}
