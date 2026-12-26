import { useEffect, useRef, useState } from 'react';

// A banner that billows like a flag (WebGL): deep waves roll across it from left to right, the top and bottom
// edges ripple, light glides over the folds, the pointer raises a soft bump, and every image change has its own
// transition (wipe / circle / sweep / blinds, with a glowing edge and a gust).
const W = 16 / 9; // plane width: same 16:9 shape as the banners, so nothing is cropped or padded
const H = 1.16; // plane height: a little taller than 16:9 (the picture stretches to fit, nothing is cut off)
const TEX_W = 1280;
const TEX_H = 720;
const COLS = 40;
const ROWS = 22;
const N = (COLS + 1) * (ROWS + 1);
const TRANSITION = 2000;
const SPEED = 1.7; // how fast the waves roll (radians a second: calm)
const WAVE = 0.12; // how deep the folds are (plane height is 1)
const ASPECT = 1.34; // canvas width / height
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
  // light over the folds: shadowed hollows, a silky streak on the slopes facing the light, warm and cool sides
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(-0.55, 0.35, 0.76));
  float dl = max(dot(n, L), 0.0);
  rgb *= clamp(0.42 + 0.76 * dl, 0.45, 1.16);
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  float sheen = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 26.0);
  rgb += sheen * vec3(1.0, 0.95, 0.86) * (0.34 - 0.22 * lum);
  rgb += max(-n.x, 0.0) * vec3(0.16, 0.08, 0.0) + max(n.x, 0.0) * vec3(0.0, 0.04, 0.14);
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

// ---------- the flag ----------
const idx = (i, j) => j * (COLS + 1) + i;

// where every point of the banner is at time t (seconds)
function shape(x, t, power, bump) {
  for (let j = 0; j <= ROWS; j++) {
    const v = j / ROWS;
    for (let i = 0; i <= COLS; i++) {
      const u = i / COLS;
      const px = (u - 0.5) * W;
      const py = (0.5 - v) * H;
      const amp = WAVE * power * (0.45 + 0.55 * u); // the free side flies a little more
      const a = px * 4.6 + py * 1.7 - t * SPEED;
      const b = px * 8.5 - py * 4.0 - t * SPEED * 1.55;
      const k = idx(i, j) * 3;
      let z = amp * (Math.sin(a) + 0.28 * Math.sin(b));
      if (bump.power > 0.01) {
        const dx = px - bump.x, dy = py - bump.y;
        z += 0.09 * bump.power * Math.exp(-(dx * dx + dy * dy) / 0.03);
      }
      x[k] = px + 0.22 * amp * Math.cos(a);
      x[k + 1] = py + 0.5 * amp * Math.sin(a - 1.1) + 0.12 * amp * Math.sin(b);
      x[k + 2] = z;
    }
  }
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

    const x = new Float32Array(N * 3);
    const id = idx;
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

    // camera: the banner sits in the middle, with room around it for the waves
    const halfW = (W * 1.1) / 2;
    const halfH = halfW / ASPECT;
    const dist = halfH / Math.tan(FOV / 2);
    const yc = 0;
    const mvp = new Float32Array(mul(persp(FOV, ASPECT, 0.1, 50), trans(0, -yc, -dist)));

    // the pointer raises a soft bump that eases in and out
    const hover = { x: 0, y: 0, power: 0, active: false };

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
      hover.x = wx; hover.y = wy; hover.active = true;
    };
    const onLeave = () => { hover.active = false; };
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

      hover.power += ((hover.active ? 1 : 0) - hover.power) * 0.08;
      shape(x, reduce ? 0 : t, 1 + gust * 0.45, hover);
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
      phaseStart = performance.now();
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
      <canvas ref={canvas} role="img" aria-label={main.alt} className="block aspect-[1.34/1] w-full touch-pan-y cloth-glow" />
    </div>
  );
}
