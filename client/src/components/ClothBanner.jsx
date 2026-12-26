import { useEffect, useRef, useState } from 'react';

// A banner hanging like real cloth (WebGL + a small Verlet cloth simulation): pinned along the top edge and
// waving in the wind, with real fold shading, a soft push where the pointer passes, and a different
// transition (wipe / circle / sweep / blinds, with a glowing edge and a gust) for every image change.
const W = 16 / 9; // plane width: same 16:9 shape as the banners, so nothing is cropped or padded
const H = 1; // plane height
const TEX_W = 1280;
const TEX_H = 720;
const COLS = 40;
const ROWS = 22;
const N = (COLS + 1) * (ROWS + 1);
const TRANSITION = 2000;
const SPEED = 0.45; // how fast the wind waves travel (1 = brisk)
const ASPECT = 1.35; // canvas width / height
const FOV = (26 * Math.PI) / 180;

const VERT = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec2 aUv;
uniform mat4 uMvp;
varying vec2 vUv;
varying vec3 vN;
void main() {
  vUv = aUv;
  vN = aNrm;
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

const FRAG = `
precision mediump float;
uniform sampler2D uTexA, uTexB;
uniform float uMix;
uniform float uType;
varying vec2 vUv;
varying vec3 vN;
void main() {
  float m;
  if (uType < 0.5) {
    // 0: wipe down
    float edge = vUv.y + (vUv.x - 0.5) * 0.16;
    m = 1.0 - smoothstep(uMix * 1.5 - 0.3, uMix * 1.5, edge);
  } else if (uType < 1.5) {
    // 1: circle opening from the centre
    float dist = length((vUv - 0.5) * vec2(${W.toFixed(2)}, 1.0));
    m = 1.0 - smoothstep(uMix * 1.25 - 0.18, uMix * 1.25, dist);
  } else if (uType < 2.5) {
    // 2: diagonal sweep from the right
    float edge = (1.0 - vUv.x) + (vUv.y - 0.5) * 0.35;
    m = 1.0 - smoothstep(uMix * 1.6 - 0.3, uMix * 1.6, edge);
  } else {
    // 3: vertical blinds
    float stripe = fract(vUv.x * 7.0);
    m = smoothstep(stripe - 0.06, stripe + 0.06, uMix * 1.3 - 0.07);
  }
  vec3 rgb = mix(texture2D(uTexA, vUv).rgb, texture2D(uTexB, vUv).rgb, m);
  // glowing front while changing
  rgb += (1.0 - abs(2.0 * m - 1.0)) * 0.4 * step(0.001, uMix) * step(uMix, 0.999);
  // rounded rect mask + thin white border
  vec2 p = (vUv - 0.5) * vec2(${W.toFixed(2)}, ${H.toFixed(2)});
  vec2 hs = vec2(${(W / 2).toFixed(2)}, ${(H / 2).toFixed(2)});
  float r = 0.06;
  float d = length(max(abs(p) - hs + r, 0.0)) - r;
  float a = 1.0 - smoothstep(-0.004, 0.002, d);
  rgb = mix(rgb, vec3(1.0), smoothstep(-0.016, -0.011, d));
  // fold shading (two-sided)
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(-0.35, 0.6, 0.72));
  float dl = abs(dot(n, L));
  float flat_ = abs(n.z);
  float shade = (0.5 + 0.62 * dl) * mix(0.62, 1.0, flat_);
  rgb *= clamp(shade, 0.35, 1.18);
  rgb += pow(dl, 8.0) * 0.1 * (1.0 - flat_);
  gl_FragColor = vec4(rgb * a, a);
}`;

const mul = (a, b) => {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
const persp = (fov, asp, n, f) => {
  const t = 1 / Math.tan(fov / 2);
  return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
};
const trans = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];

function loadTexture(gl, im) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = TEX_W;
      cv.height = TEX_H;
      const ctx = cv.getContext('2d');
      const s = Math.max(TEX_W / img.width, TEX_H / img.height);
      const w = img.width * s, h = img.height * s;
      ctx.drawImage(img, (TEX_W - w) / 2, (TEX_H - h) / 2, w, h);
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      resolve(t);
    };
    img.onerror = () => resolve(null);
    img.src = im.src;
  });
}

// ---------- cloth simulation ----------
function createCloth() {
  const x = new Float32Array(N * 3);
  const p = new Float32Array(N * 3);
  const idx = (i, j) => j * (COLS + 1) + i;
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= COLS; i++) {
      const k = idx(i, j) * 3;
      x[k] = (i / COLS - 0.5) * W;
      x[k + 1] = 0.5 - (j / ROWS) * H;
      x[k + 2] = 0;
      p[k] = x[k]; p[k + 1] = x[k + 1]; p[k + 2] = 0;
    }
  }
  const cons = []; // [a, b, rest, stiffness]
  const add = (a, b, k) => {
    const dx = x[a * 3] - x[b * 3], dy = x[a * 3 + 1] - x[b * 3 + 1];
    cons.push([a, b, Math.hypot(dx, dy), k]);
  };
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= COLS; i++) {
      const a = idx(i, j);
      if (i < COLS) add(a, idx(i + 1, j), 1);
      if (j < ROWS) add(a, idx(i, j + 1), 1);
      if (i < COLS && j < ROWS) { add(a, idx(i + 1, j + 1), 0.55); add(idx(i + 1, j), idx(i, j + 1), 0.55); }
      if (i + 2 <= COLS) add(a, idx(i + 2, j), 0.3);
      if (j + 2 <= ROWS) add(a, idx(i, j + 2), 0.3);
    }
  }
  return { x, p, cons, idx };
}

export default function ClothBanner({ images, className = '', onImage }) {
  const canvas = useRef(null);
  const onImageRef = useRef(onImage);
  onImageRef.current = onImage;
  const [failed, setFailed] = useState(false);
  const main = images[0];

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv && (cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) || cv.getContext('experimental-webgl'));
    if (!gl) { setFailed(true); return undefined; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFailed(true); return undefined; }
    gl.useProgram(prog);

    const { x, p, cons, idx: id } = createCloth();
    const nrm = new Float32Array(N * 3);
    const uv = new Float32Array(N * 2);
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) { const k = id(i, j) * 2; uv[k] = i / COLS; uv[k + 1] = j / ROWS; }
    const tri = [];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const a = id(i, j), b = a + 1, c = a + COLS + 1, d = c + 1;
      tri.push(a, c, b, b, c, d);
    }

    const mkBuf = (data, attr, size, usage) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      const l = gl.getAttribLocation(prog, attr);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
      return b;
    };
    const bufPos = mkBuf(x, 'aPos', 3, gl.DYNAMIC_DRAW);
    const bufNrm = mkBuf(nrm, 'aNrm', 3, gl.DYNAMIC_DRAW);
    mkBuf(uv, 'aUv', 2, gl.STATIC_DRAW);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW);

    const U = (n) => gl.getUniformLocation(prog, n);
    const u = { mvp: U('uMvp'), texA: U('uTexA'), texB: U('uTexB'), mix: U('uMix'), type: U('uType') };
    gl.uniform1i(u.texA, 0);
    gl.uniform1i(u.texB, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    // camera: fit the plane width, plane top near the top of the canvas
    const halfW = (W * 1.04) / 2;
    const halfH = halfW / ASPECT;
    const dist = halfH / Math.tan(FOV / 2);
    const yc = 0.5 + 0.07 - halfH;
    const mvp = new Float32Array(mul(persp(FOV, ASPECT, 0.1, 50), trans(0, -yc, -dist)));

    // soft pointer push (no grabbing / pulling)
    const hover = { x: 0, y: 0, vx: 0, active: false, has: false };

    let alive = true;
    let visible = true;
    let raf = 0;
    let textures = [];
    let cur = 0;
    let next = 0;
    let phaseStart = performance.now();
    let transStart = -1;
    let transCount = 0;
    let transType = 0;
    let gust = 0;
    let acc = 0;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cv.clientWidth * dpr));
      const h = Math.max(1, Math.round(cv.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const onMove = (e) => {
      if (reduce) return;
      const r = cv.getBoundingClientRect();
      const wx = ((e.clientX - r.left) / r.width - 0.5) * 2 * halfW;
      const wy = yc + (0.5 - (e.clientY - r.top) / r.height) * 2 * halfH;
      if (hover.has) hover.vx = (wx - hover.x) * 0.6;
      hover.x = wx; hover.y = wy; hover.active = true; hover.has = true;
    };
    const onLeave = () => { hover.active = false; hover.has = false; };
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerdown', onMove);
    cv.addEventListener('pointerleave', onLeave);
    cv.addEventListener('pointercancel', onLeave);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
    io.observe(cv.closest('section') || cv); // keep changing while any of the hero is on screen

    const bind = (a, b) => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures[a] || textures[0]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, textures[b] || textures[0]);
    };

    const step = (t) => {
      t *= SPEED;
      const wind = (0.8 + gust * 1.5) * (1 + 0.35 * Math.sin(t * 0.45));
      for (let j = 1; j <= ROWS; j++) {
        const fall = j / ROWS;
        for (let i = 0; i <= COLS; i++) {
          const k = id(i, j) * 3;
          const vx = (x[k] - p[k]) * 0.986, vy = (x[k + 1] - p[k + 1]) * 0.986, vz = (x[k + 2] - p[k + 2]) * 0.986;
          p[k] = x[k]; p[k + 1] = x[k + 1]; p[k + 2] = x[k + 2];
          // travelling waves in the wind: stronger toward the free (bottom) edge
          const wz = (0.0006 * Math.sin(t * 1.9 - x[k] * 3.4 + x[k + 1] * 1.6) + 0.00035 * Math.sin(t * 3.2 + x[k] * 5.5 - x[k + 1] * 2.5)) * wind * (0.25 + fall);
          const wx = 0.00018 * Math.sin(t * 1.2 + x[k + 1] * 2.4) * wind * fall;
          let hx = 0, hz = 0;
          if (hover.active) {
            const dx = x[k] - hover.x, dy = x[k + 1] - hover.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 0.08) { const f = 1 - d2 / 0.08; hz = 0.0045 * f; hx = hover.vx * 0.05 * f; }
          }
          x[k] += vx + wx + hx;
          x[k + 1] += vy - 0.0032;
          x[k + 2] += vz + wz + hz;
        }
      }
      hover.vx *= 0.9;
      for (let it = 0; it < 8; it++) {
        for (let c = 0; c < cons.length; c++) {
          const [a, b, rest, k] = cons[c];
          const a3 = a * 3, b3 = b * 3;
          const dx = x[b3] - x[a3], dy = x[b3 + 1] - x[a3 + 1], dz = x[b3 + 2] - x[a3 + 2];
          const dd = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
          const diff = ((dd - rest) / dd) * k;
          const wa = a < COLS + 1 ? 0 : 0.5;
          const wb = b < COLS + 1 ? 0 : 0.5;
          const s = wa + wb;
          if (s === 0) continue;
          const fa = wa / s, fb = wb / s;
          x[a3] += dx * diff * fa; x[a3 + 1] += dy * diff * fa; x[a3 + 2] += dz * diff * fa;
          x[b3] -= dx * diff * fb; x[b3 + 1] -= dy * diff * fb; x[b3 + 2] -= dz * diff * fb;
        }
      }
    };

    const updateNormals = () => {
      for (let j = 0; j <= ROWS; j++) {
        for (let i = 0; i <= COLS; i++) {
          const l = id(Math.max(i - 1, 0), j) * 3, r = id(Math.min(i + 1, COLS), j) * 3;
          const t = id(i, Math.max(j - 1, 0)) * 3, b = id(i, Math.min(j + 1, ROWS)) * 3;
          const ux = x[r] - x[l], uy = x[r + 1] - x[l + 1], uz = x[r + 2] - x[l + 2];
          const vx = x[b] - x[t], vy = x[b + 1] - x[t + 1], vz = x[b + 2] - x[t + 2];
          const nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux;
          const len = Math.hypot(nx, ny, nz) || 1;
          const k = id(i, j) * 3;
          nrm[k] = nx / len; nrm[k + 1] = ny / len; nrm[k + 2] = nz / len;
        }
      }
    };

    const t0 = performance.now();
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dtMs = Math.min(now - last, 50);
      last = now;
      if (!alive || !visible || !textures.length) return;
      const t = (now - t0) / 1000;

      // image sequencing: main dwells longest; every change uses the next transition style
      let mixv = 0;
      const dwell = images[cur].dwell || 4500;
      if (transStart < 0 && images.length > 1 && now - phaseStart > dwell) {
        transStart = now;
        next = (cur + 1) % images.length;
        transType = transCount % 4;
        transCount++;
        gust = 1;
        if (onImageRef.current) onImageRef.current(next);
      }
      if (transStart >= 0) {
        const pr = Math.min((now - transStart) / TRANSITION, 1);
        mixv = pr * pr * (3 - 2 * pr);
        if (pr >= 1) { cur = next; transStart = -1; phaseStart = now; mixv = 0; }
      }
      if (transStart >= 0) bind(cur, next); else bind(cur, cur);
      gust *= 0.985;

      if (!reduce) {
        acc += dtMs;
        let steps = 0;
        while (acc >= 16.67 && steps < 3) { step(t); acc -= 16.67; steps++; }
        if (steps === 3) acc = 0;
      }
      updateNormals();

      gl.bindBuffer(gl.ARRAY_BUFFER, bufPos);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, x);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufNrm);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nrm);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(u.mvp, false, mvp);
      gl.uniform1f(u.mix, mixv);
      gl.uniform1f(u.type, transType);
      gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
    };

    Promise.all(images.map((im) => loadTexture(gl, im))).then((ts) => {
      if (!alive) return;
      textures = ts.map((tx, i) => tx || (i === 0 ? null : ts[0]));
      if (!textures[0]) { setFailed(true); return; }
      resize();
      for (let s = 0; s < 40; s++) step(s / 60); // settle the cloth before first paint
      phaseStart = performance.now();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerdown', onMove);
      cv.removeEventListener('pointerleave', onLeave);
      cv.removeEventListener('pointercancel', onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) {
    return <img src={main.src} alt={main.alt} className={`block h-auto w-full rounded-2xl border-[3px] border-white/90 ${className}`} />;
  }
  return (
    <div className={className}>
      <canvas ref={canvas} role="img" aria-label={main.alt} className="block aspect-[1.35/1] w-full touch-pan-y cloth-glow" />
    </div>
  );
}
