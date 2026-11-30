/*! SpecularButton by David Haz / React Bits. See crosshair/REACT-BITS-LICENSE.md. */
(() => {
  'use strict';

  const PAD = 12;

  const VERTEX = `#version 300 es
  in vec2 aPosition;
  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`;

  const FRAGMENT = `#version 300 es
  precision highp float;
  uniform vec2 uCenter;
  uniform vec2 uHalf;
  uniform float uRadius;
  uniform float uPx;
  uniform float uSpot;
  uniform vec2 uEntry;
  uniform vec3 uLineColor;
  uniform vec3 uBaseColor;
  uniform float uIntensity;
  uniform vec2 uWindow;
  uniform float uThickness;
  uniform float uGlow;
  out vec4 outColor;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  float loopPosition(vec2 p, vec2 b, float r) {
    vec2 inner = b - r;
    float arc = 1.5707963 * r;
    float quarter = inner.x + inner.y + arc;
    vec2 a = abs(p);
    vec2 q = a - inner;
    float s = q.x > 0.0 && q.y > 0.0
      ? inner.y + atan(q.y, q.x) * r
      : (q.x > q.y ? min(a.y, inner.y) : inner.y + arc + inner.x - min(a.x, inner.x));
    if (p.x < 0.0) s = p.y >= 0.0 ? 2.0 * quarter - s : 2.0 * quarter + s;
    else if (p.y < 0.0) s = 4.0 * quarter - s;
    return s / max(4.0 * quarter, 0.0001);
  }

  float lobe(float position, float center) {
    float gap = abs(fract(position - center + 0.5) - 0.5);
    return 1.0 - smoothstep(uWindow.x, uWindow.x + uWindow.y, gap);
  }

  void main() {
    vec2 p = gl_FragCoord.xy - uCenter;
    float d = roundedBox(p, uHalf, uRadius);
    float position = loopPosition(p, uHalf, uRadius);
    float key = lobe(position, uSpot);
    float back = lobe(position, uSpot + 0.5);
    float streak = key + back * 0.45;
    float width = max(uThickness * uPx * mix(1.0, max(key, back), 0.6), 0.35);
    float band = smoothstep(-width - 0.6, -width + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
    float hair = smoothstep(-uPx - 0.6, -uPx + 0.6, d) * (1.0 - smoothstep(-0.6, 0.6, d));
    float inside = 1.0 - smoothstep(-0.6, 0.6, d);
    vec2 pool = (p - uEntry) / (uHalf.y * vec2(1.6, 1.1));
    float glow = streak * 0.2 * exp(-abs(d + width * 0.5) / (5.0 * uPx)) + inside * 0.08 * exp(-dot(pool, pool));
    float light = clamp((band * streak + glow * uGlow) * uIntensity, 0.0, 1.0);
    vec4 base = vec4(uBaseColor, 1.0) * hair * 0.28;
    outColor = vec4(uLineColor, 1.0) * light + base * (1.0 - light);
  }`;

  const UNIFORMS = [
    'uCenter',
    'uHalf',
    'uRadius',
    'uPx',
    'uSpot',
    'uEntry',
    'uLineColor',
    'uBaseColor',
    'uIntensity',
    'uWindow',
    'uThickness',
    'uGlow'
  ];

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const wrap = value => value - Math.floor(value);

  const loopPosition = (x, y, halfX, halfY, r) => {
    const innerX = halfX - r;
    const innerY = halfY - r;
    const arc = (Math.PI / 2) * r;
    const quarter = innerX + innerY + arc;
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const qx = ax - innerX;
    const qy = ay - innerY;
    let s;
    if (qx > 0 && qy > 0) s = innerY + Math.atan2(qy, qx) * r;
    else if (qx > qy) s = Math.min(ay, innerY);
    else s = innerY + arc + innerX - Math.min(ax, innerX);
    if (x < 0) s = y >= 0 ? 2 * quarter - s : 2 * quarter + s;
    else if (y < 0) s = 4 * quarter - s;
    return wrap(s / Math.max(4 * quarter, 0.0001));
  };

  const rimPoint = (position, halfX, halfY, r) => {
    const innerX = halfX - r;
    const innerY = halfY - r;
    const arc = (Math.PI / 2) * r;
    const quarter = innerX + innerY + arc;
    let s = wrap(position) * 4 * quarter;
    let signX = 1;
    let signY = 1;
    if (s > 3 * quarter) {
      s = 4 * quarter - s;
      signY = -1;
    } else if (s > 2 * quarter) {
      s -= 2 * quarter;
      signX = -1;
      signY = -1;
    } else if (s > quarter) {
      s = 2 * quarter - s;
      signX = -1;
    }
    let x = innerX - (s - innerY - arc);
    let y = halfY;
    if (s <= innerY) {
      x = halfX;
      y = s;
    } else if (s <= innerY + arc) {
      const angle = (s - innerY) / Math.max(r, 0.0001);
      x = innerX + Math.cos(angle) * r;
      y = innerY + Math.sin(angle) * r;
    }
    return [x * signX, y * signY];
  };

  function restSpot(width, height, radius) {
    const halfX = width / 2;
    const halfY = height / 2;
    const r = clamp(radius, 0, Math.min(halfX, halfY));
    const inset = r * (1 - Math.SQRT1_2);
    return loopPosition(inset - halfX, halfY - inset, halfX, halfY, r);
  }

  function aim(localX, localY, width, height, radius) {
    const halfX = Math.max(0.5, width / 2);
    const halfY = Math.max(0.5, height / 2);
    const r = clamp(radius, 0, Math.min(halfX, halfY));
    const x = localX - halfX;
    const y = halfY - localY;
    const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
    const proximity = clamp(1 - distance / 250, 0, 1);
    const near = proximity * proximity * (3 - 2 * proximity);
    const nearest = loopPosition(x, y, halfX, halfY, r);
    if (distance > 0) return { spot: nearest, near };

    const depth = clamp(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / (halfY * 0.8), 0, 1);
    const sway = restSpot(width, height, r) - (x / halfX) * 0.06 - (y / halfY) * 0.02;
    const offset = sway - nearest - Math.round(sway - nearest);
    return { spot: wrap(nearest + offset * depth * depth * (3 - 2 * depth)), near };
  }

  function setupProgram(gl) {
    const program = gl.createProgram();
    if (!program) return null;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const shader = gl.createShader(type);
      if (!shader) {
        gl.deleteProgram(program);
        return null;
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uniforms = {};
    for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name);
    gl.uniform3f(uniforms.uLineColor, 1, 1, 1);
    gl.uniform3f(uniforms.uBaseColor, 82 / 255, 82 / 255, 82 / 255);
    gl.uniform1f(uniforms.uThickness, 1.2);
    gl.uniform1f(uniforms.uGlow, 1);
    return uniforms;
  }

  function createSpecularRenderer(onContextChange) {
    // One grow-only drawing buffer serves the entire page. Copying each result onto
    // its own button keeps the original stacking, transforms and dialog clipping.
    const surface = document.createElement('canvas');
    surface.width = surface.height = 1;
    const gl = surface.getContext('webgl2', {
      alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false
    });
    if (!gl) return null;
    let uniforms = setupProgram(gl);
    if (!uniforms) return null;
    surface.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      uniforms = null;
      onContextChange?.();
    });
    surface.addEventListener('webglcontextrestored', () => {
      uniforms = setupProgram(gl);
      onContextChange?.();
    });
    const available = () => Boolean(uniforms) && !gl.isContextLost();

    function draw(canvas, { width, height, radius, spot, level, press, ratio }) {
      if (!available() || !(width > 0 && height > 0)) return false;
      const dpr = clamp(ratio || 1, 1, 2);
      const w = Math.round((width + PAD * 2) * dpr);
      const h = Math.round((height + PAD * 2) * dpr);
      if (w > surface.width) surface.width = w;
      if (h > surface.height) surface.height = h;
      if (gl.drawingBufferWidth < w || gl.drawingBufferHeight < h) return false;
      const scaleX = w / (width + PAD * 2);
      const scaleY = h / (height + PAD * 2);
      const halfX = width / 2;
      const halfY = height / 2;
      const r = clamp(radius, 0, Math.min(halfX, halfY));
      const [rimX, rimY] = rimPoint(spot, halfX, halfY, r);
      const length = Math.max(0.0001, Math.hypot(rimX, rimY));
      const pull = 1 - Math.min(0.35 * halfY, length) / length;

      gl.viewport(0, 0, w, h);
      gl.uniform2f(uniforms.uCenter, w / 2, h / 2);
      gl.uniform2f(uniforms.uHalf, halfX * scaleX, halfY * scaleY);
      gl.uniform1f(uniforms.uRadius, r * scaleX);
      gl.uniform1f(uniforms.uPx, dpr);
      gl.uniform1f(uniforms.uSpot, spot);
      gl.uniform2f(uniforms.uEntry, rimX * pull * scaleX, rimY * pull * scaleY);
      gl.uniform1f(uniforms.uIntensity, level + press * 0.8);
      gl.uniform2f(uniforms.uWindow, 10 / 360 + press * 0.06, 34 / 360 + 0.0001);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      const output = canvas.getContext('2d');
      if (!output || output.isContextLost?.()) return false;
      output.globalCompositeOperation = 'copy';
      // WebGL's viewport begins at the bottom left. Canvas source rectangles begin at the top left.
      output.drawImage(surface, 0, surface.height - h, w, h, 0, 0, w, h);
      return true;
    }
    return { available, draw };
  }

  createSpecularRenderer.aim = aim;
  createSpecularRenderer.restSpot = restSpot;
  createSpecularRenderer.rimPoint = (spot, width, height, radius) => {
    const halfX = width / 2;
    const halfY = height / 2;
    const [x, y] = rimPoint(spot, halfX, halfY, clamp(radius, 0, Math.min(halfX, halfY)));
    return [halfX + x, halfY - y];
  };
  window.createSpecularRenderer = createSpecularRenderer;
})();
