import { useEffect, useRef, useState } from 'react';

// Full-bleed photo scene printed on waving cloth. Each photo drifts slowly (like film footage), and a change of
// `index` sweeps the next one across behind a rippling, glowing edge. Drawn with one small WebGL shader.
const CHANGE = 1900; // ms taken by a change of photo

const VERT = 'attribute vec2 p; varying vec2 v; void main() { v = vec2(p.x + 1.0, 1.0 - p.y) * 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uA, uB;
uniform vec2 uA2, uB2;  // x: photo aspect, y: seconds on screen
uniform float uAspect, uTime, uMix, uDirA, uDirB;

// cover-fit a photo and move the camera over it
vec3 shot(sampler2D tex, vec2 info, float dir, vec2 uv) {
  float zoom = 1.08 + min(info.y, 9.0) * 0.012;
  vec2 s = uAspect > info.x ? vec2(1.0, info.x / uAspect) : vec2(uAspect / info.x, 1.0);
  vec2 pan = vec2(dir * 0.022 * (min(info.y, 9.0) / 9.0 - 0.5), 0.0);
  return texture2D(tex, (uv - 0.5) * s / zoom + 0.5 + pan).rgb;
}

void main() {
  // the wind: two travelling waves, stronger toward the free right-hand side
  float free = 0.45 + 0.55 * v.x;
  float a = v.x * 9.0 * max(uAspect, 0.8) + v.y * 2.6 - uTime * 1.5;
  float b = v.x * 17.0 - v.y * 6.0 - uTime * 2.2;
  vec2 uv = v + free * vec2(0.0035 * sin(v.y * 8.0 - uTime), 0.010 * sin(a) + 0.0035 * sin(b));

  vec3 rgb = shot(uA, uA2, uDirA, uv);
  if (uMix > 0.0) {
    float front = uMix * 1.45 - 0.2;
    float edge = v.x * 0.9 + (v.y - 0.5) * 0.18 + 0.045 * sin(v.y * 11.0 + uTime * 5.0) + 0.05;
    float m = 1.0 - smoothstep(front - 0.035, front + 0.035, edge);
    rgb = mix(rgb, shot(uB, uB2, uDirB, uv), m);
    float line = 1.0 - smoothstep(0.0, 0.03, abs(edge - front));
    rgb = mix(rgb, vec3(1.0, 0.68, 0.3), line * 0.85);
  }

  float fold = 0.11 * free * cos(a) + 0.045 * cos(b);   // light and shade of the folds
  rgb *= 0.97 + fold;
  rgb += max(fold - 0.07, 0.0) * 0.5;
  gl_FragColor = vec4(rgb, 1.0);
}`;

export default function ClothScene({ photos, index, className = '' }) {
  const canvas = useRef(null);
  const target = useRef(index);
  target.current = index;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv.getContext('webgl', { antialias: false });
    if (!gl) return undefined;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['uA', 'uB', 'uA2', 'uB2', 'uAspect', 'uTime', 'uMix', 'uDirA', 'uDirB'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    gl.uniform1i(u.uA, 0);
    gl.uniform1i(u.uB, 1);
    const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 2560);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const textures = [];
    let raf = 0;
    let alive = true;
    let visible = true;
    let cur = target.current;
    let next = cur;
    let changedAt = -1;
    let curSince = performance.now();

    const load = (src, k) => new Promise((done) => {
      const img = new Image();
      img.onload = () => {
        if (!alive) return done();
        const scale = Math.min(1, limit / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
        [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
        textures[k] = { tex, aspect: img.width / img.height };
        return done();
      };
      img.onerror = () => done();
      img.src = src;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.max(1, Math.round(cv.clientWidth * dpr));
      cv.height = Math.max(1, Math.round(cv.clientHeight * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
    };

    const draw = (now) => {
      if (changedAt < 0 && target.current !== cur && textures[target.current]) { next = target.current; changedAt = now; }
      let mix = 0;
      if (changedAt >= 0) {
        const t = reduce ? 1 : Math.min((now - changedAt) / CHANGE, 1);
        mix = t * t * (3 - 2 * t);
        if (t >= 1) { cur = next; curSince = changedAt; changedAt = -1; mix = 0; }
      }
      const A = textures[cur];
      if (!A) return;
      const B = textures[changedAt >= 0 ? next : cur];
      const age = (since) => (reduce ? 4 : (now - since) / 1000);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.tex);
      gl.uniform2f(u.uA2, A.aspect, age(curSince));
      gl.uniform2f(u.uB2, B.aspect, age(changedAt >= 0 ? changedAt : curSince));
      gl.uniform1f(u.uDirA, cur % 2 ? -1 : 1);
      gl.uniform1f(u.uDirB, next % 2 ? -1 : 1);
      gl.uniform1f(u.uAspect, cv.width / cv.height);
      gl.uniform1f(u.uTime, reduce ? 0 : now / 2200); // under half speed: a slow, soft wave
      gl.uniform1f(u.uMix, mix);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now) => { raf = requestAnimationFrame(loop); if (visible) draw(now); };

    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    photos.reduce((chain, p, k) => chain.then(() => load(p.src, k)).then(() => { if (alive && k === 0 && textures[0]) { resize(); draw(performance.now()); setReady(true); raf = requestAnimationFrame(loop); } }), Promise.resolve());

    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [photos]);

  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      {/* plain photos underneath: shown until the cloth is ready, and on devices without WebGL */}
      {!ready && photos.map((p, k) => <img key={p.src} src={p.src} alt="" loading={k ? 'lazy' : 'eager'} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${k === index ? 'opacity-100' : 'opacity-0'}`} />)}
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
