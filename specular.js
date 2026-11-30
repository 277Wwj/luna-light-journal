(() => {
  'use strict';

  const factory = window.createSpecularRenderer;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.getElementById('series-dialog');
  const controls = new Map();
  const visible = new Set();
  const pointer = { x: 0, y: 0, known: false };
  const idle = 0.35;
  let frameId = 0;
  let lastFrame = 0;
  let fallback = false;

  function wake() {
    if (!frameId && !document.hidden) frameId = requestAnimationFrame(frame);
  }

  const renderer = factory(() => setFallback(!renderer.available()));
  function setFallback(value) {
    if (value === fallback) return;
    fallback = value;
    document.documentElement.classList.toggle('specular-fallback', value);
    for (const item of controls.values()) item.dirty = true;
    wake();
  }

  const sizes = new ResizeObserver(entries => {
    for (const entry of entries) {
      const item = controls.get(entry.target);
      const box = entry.borderBoxSize?.[0];
      item.width = box?.inlineSize ?? entry.target.offsetWidth;
      item.height = box?.blockSize ?? entry.target.offsetHeight;
      const radius = getComputedStyle(entry.target).borderTopLeftRadius.split(' ')[0];
      const pixels = radius.endsWith('%') ? parseFloat(radius) * item.width / 100 : parseFloat(radius);
      item.radius = Math.min(pixels || 0, item.width / 2, item.height / 2);
      item.rest = factory.restSpot(item.width, item.height, item.radius);
      if (item.spot === null) item.spot = item.rest;
      if (entry.target.matches('.service-rack button')) {
        entry.target.style.setProperty('--specular-width', item.width + 'px');
        entry.target.style.setProperty('--specular-height', item.height + 'px');
      }
      item.dirty = true;
    }
    wake();
  });

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = controls.get(entry.target);
      if (entry.isIntersecting) {
        visible.add(item);
        item.dirty = true;
      } else {
        visible.delete(item);
        item.press = 0;
        item.level = idle;
        item.spot = item.rest;
      }
    }
    wake();
  });

  for (const host of document.querySelectorAll('button, a[href]')) {
    const canvas = document.createElement('canvas');
    canvas.className = 'specular-light';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = canvas.height = 1;
    host.classList.add('specular-control');
    host.append(canvas);
    const item = {
      host, canvas, width: 0, height: 0, radius: 0, spot: null, rest: null,
      level: idle, press: 0, dirty: true,
      print: host.classList.contains('print'), inReader: dialog.contains(host)
    };
    controls.set(host, item);
    sizes.observe(host);
    visibility.observe(host);
  }

  function paint(item) {
    if (!fallback) {
      if (renderer.draw(item.canvas, item)) return;
      setFallback(true);
    }
    const [x, y] = factory.rimPoint(item.spot, item.width, item.height, item.radius);
    const angle = Math.atan2(x - item.width / 2, item.height / 2 - y) * 180 / Math.PI;
    item.host.style.setProperty('--specular-angle', angle.toFixed(2) + 'deg');
    item.host.style.setProperty('--specular-level', (item.level + item.press * 0.8).toFixed(3));
  }

  function frame(now) {
    frameId = 0;
    if (document.hidden) return;
    if (!fallback && !renderer?.available()) setFallback(true);
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60;
    const snap = reducedMotion.matches;
    const turn = snap ? 1 : 1 - Math.exp(-dt * 8);
    const brighten = snap ? 1 : 1 - Math.exp(-dt * 7);
    const touched = pointer.known && document.elementFromPoint(pointer.x, pointer.y)?.closest('.specular-control');
    const focus = document.activeElement?.matches(':focus-visible') ? document.activeElement : null;
    let moving = false;

    for (const item of visible) {
      if (!item.width || !item.height) continue;
      const { host, width, height, radius } = item;
      const enabled = !host.matches(':disabled') && (!dialog.open || item.inReader);
      let spot = item.rest;
      let level = enabled && focus === host ? 1 : idle;
      // Overlapping photo buttons share the pointer, but only the top print receives light.
      if (enabled && pointer.known && (!item.print || touched === host)) {
        const bounds = host.getBoundingClientRect();
        if (bounds.width && bounds.height) {
          const x = (pointer.x - bounds.left) * width / bounds.width;
          const y = (pointer.y - bounds.top) * height / bounds.height;
          const aim = factory.aim(x, y, width, height, radius);
          if (aim.near > 0) {
            spot = aim.spot;
            level = Math.max(level, idle + (1 - idle) * aim.near);
          }
        }
      }

      let distance = spot - item.spot;
      distance -= Math.round(distance);
      const settling = Math.abs(distance) > 0.0002 || Math.abs(level - item.level) > 0.001 || item.press > 0.002;
      if (!item.dirty && !settling) continue;
      item.spot += distance * turn;
      item.spot -= Math.floor(item.spot);
      item.level += (level - item.level) * brighten;
      item.press = snap || !enabled || item.press < 0.002 ? 0 : item.press * Math.exp(-dt * 5);
      // Large portfolio covers need fewer backing pixels than a compact text button.
      item.ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(700000 / (width * height)));
      paint(item);
      item.dirty = false;
      if (!snap && settling) moving = true;
    }
    lastFrame = moving ? now : 0;
    if (moving) wake();
  }

  function track(event) {
    if (!event.isPrimary) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.known = true;
    wake();
  }

  function release() {
    pointer.known = false;
    wake();
  }

  function press(target) {
    const item = controls.get(target.closest?.('.specular-control'));
    if (!item || item.host.matches(':disabled') || reducedMotion.matches) return;
    item.press = 1;
    wake();
  }

  window.addEventListener('pointermove', track, { passive: true });
  window.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    track(event);
    press(event.target);
  }, { passive: true });
  window.addEventListener('pointerup', event => {
    if (event.isPrimary && event.pointerType !== 'mouse') release();
  }, { passive: true });
  window.addEventListener('pointercancel', release);
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', release);
  window.addEventListener('keydown', event => {
    release();
    if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) press(event.target);
  });
  document.addEventListener('focusin', wake);
  document.addEventListener('focusout', wake);
  window.addEventListener('scroll', wake, { capture: true, passive: true });
  window.addEventListener('resize', () => {
    for (const item of visible) item.dirty = true;
    wake();
  });
  new MutationObserver(wake).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  reducedMotion.addEventListener('change', wake);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId);
      frameId = lastFrame = 0;
      pointer.known = false;
    } else wake();
  });
  wake();
})();
