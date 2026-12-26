import { useEffect, useRef, useState } from 'react';

const SPEED = 1.7; // plays every animation this much faster than written in index.css
const RUN_MS = 1850; // main sequence
const OUT_MS = 650; // zoom-through + curtain exit (about 2.5 seconds in all)

function shouldShow() {
  try {
    // ?splash forces it (even with reduced motion on); otherwise it plays once when the site is first opened unless the
    // visitor asked their system for reduced motion.
    if (new URLSearchParams(window.location.search).has('splash')) return true;
    // crawlers and speed-test bots get the page straight away
    if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(navigator.userAgent)) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    // only when the visitor first opens the site (per browser tab session), not on every refresh or revisit
    if (sessionStorage.getItem('bethel-splash-seen')) return false;
    return true;
  } catch {
    return true;
  }
}

// Sparks fly out of the impact point in an upward fan.
const SPARKS = Array.from({ length: 34 }, (_, i) => {
  const r = (n) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { a: -178 + r(1) * 176, d: 90 + r(2) * 260, s: 3 + r(3) * 5, t: 0.7 + r(4) * 0.7, w: r(5) * 0.12 };
});


// Dust clouds and flying dirt thrown up when the house hits the ground.
const rnd = (i, n) => { const x = Math.sin((i + 1) * 91.7 + n * 37.13) * 43758.5453; return x - Math.floor(x); };
const DUST = Array.from({ length: 12 }, (_, i) => ({ x: (i - 5.5) * 8 + (rnd(i, 1) - 0.5) * 6, dx: (i - 5.5) * 34 + (rnd(i, 2) - 0.5) * 40, dy: 18 + rnd(i, 3) * 40, s: 5 + rnd(i, 4) * 5, w: rnd(i, 5) * 0.12 }));
const DIRT = Array.from({ length: 22 }, (_, i) => ({ dx: (rnd(i, 6) - 0.5) * 720, up: 70 + rnd(i, 7) * 190, s: 5 + rnd(i, 8) * 9, r: (rnd(i, 9) - 0.5) * 540, t: 0.9 + rnd(i, 10) * 0.5, w: rnd(i, 11) * 0.1 }));

// Opening: a big house crashes onto the page with a shockwave and sizzling sparks, the "Bethel Homes" name
// flickers in with a heat glow, and the camera zooms through the door into the website. Once per visit (first open of the site in a tab).
export default function Splash() {
  const [phase, setPhase] = useState(() => (shouldShow() ? 'in' : 'done'));

  const box = useRef(null);
  // speed up the animations of this phase, including the exit transitions that start on the next frame
  useEffect(() => {
    const hurry = () => box.current?.getAnimations?.({ subtree: true }).forEach((a) => { a.playbackRate = SPEED; });
    hurry();
    const frame = requestAnimationFrame(hurry);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  // remember that this visit has seen the opening (set in an effect so React's double-invoked initialiser can't skip it)
  useEffect(() => { try { if (phase !== 'done') sessionStorage.setItem('bethel-splash-seen', '1'); } catch { /* storage blocked */ } }, [phase]);

  useEffect(() => {
    if (phase === 'done') return undefined;
    const root = document.documentElement;
    root.classList.add('splash-active');
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    let timer;
    if (phase === 'in') {
      timer = setTimeout(() => setPhase('out'), RUN_MS);
    } else {
      root.classList.remove('splash-active');
      timer = setTimeout(() => setPhase('done'), OUT_MS);
    }
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'done') return;
    if (!window.location.hash) window.scrollTo(0, 0); // a link to a section keeps its place
    document.documentElement.classList.remove('splash-active');
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }, [phase]);

  if (phase === 'done') return null;
  const letters = (text, base) => text.split('').map((ch, i) => (
    <span key={`${text}-${i}`} className="sx-letter inline-block" style={{ '--i': i + base }}>{ch}</span>
  ));

  return (
    <div ref={box} className={`splash fixed inset-0 z-[300] overflow-hidden ${phase === 'out' ? 'splash-out' : ''}`} role="presentation" aria-hidden="true">
      <div className="splash-half splash-top" aria-hidden="true" />
      <div className="splash-half splash-bottom" aria-hidden="true" />

      <div className="splash-content absolute inset-0 overflow-hidden">
        <span className="sx-blob sx-b1" aria-hidden="true" />
        <span className="sx-blob sx-b2" aria-hidden="true" />
        <span className="sx-grid absolute inset-0" aria-hidden="true" />
        <span className="sx-flash" aria-hidden="true" />

        <div className="sx-stage absolute inset-0 grid place-items-center px-5">
          <div className="sx-shake flex flex-col items-center text-center">
            {/* house + impact effects */}
            <div className="relative mb-6 mt-2 h-[8.2rem] w-[16.7rem] sm:mb-10 sm:h-[15rem] sm:w-[30.5rem] lg:mb-12 lg:h-[18.5rem] lg:w-[37.7rem]">
              <span className="sx-glow absolute -inset-x-16 bottom-[-1.6rem] h-28 rounded-[50%] bg-[radial-gradient(ellipse,rgb(242_140_40/0.5),transparent_70%)]" aria-hidden="true" />
              <div className="pointer-events-none absolute inset-x-[4%] bottom-[-0.4rem] h-6 rounded-[50%] bg-[radial-gradient(ellipse,rgb(0_0_0/0.45),transparent_70%)]" aria-hidden="true" />
              <span className="sx-wave absolute bottom-[-1.6rem] left-1/2 h-44 w-44 -translate-x-1/2 rounded-full border-2 border-accent-400/80 sm:h-72 sm:w-72" aria-hidden="true" />
              <span className="sx-wave sx-wave-2 absolute bottom-[-1.6rem] left-1/2 h-44 w-44 -translate-x-1/2 rounded-full border border-blue-300/70 sm:h-72 sm:w-72" aria-hidden="true" />
              <div className="sx-squash absolute inset-0 origin-bottom">
                <div className="sx-land h-full w-full"><img src="/images/brand/bethel-logo-emblem.webp" alt="" width="4352" height="2136" decoding="async" fetchPriority="high" className="h-full w-full object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)]" /></div>
              </div>
              <div className="pointer-events-none absolute bottom-[0.6rem] left-1/2" aria-hidden="true">
                {DUST.map((d, k) => <span key={'d' + k} className="sx-dust" style={{ '--x': d.x + '%', '--dx': d.dx + 'px', '--dy': d.dy + 'px', '--s': d.s + 'rem', '--w': d.w + 's' }} />)}
                {DIRT.map((d, k) => <span key={'t' + k} className="sx-dirt" style={{ '--dx': d.dx + 'px', '--up': d.up + 'px', '--s': d.s + 'px', '--r': d.r + 'deg', '--t': d.t + 's', '--w': d.w + 's' }} />)}
              </div>
              <div className="pointer-events-none absolute bottom-0 left-1/2" aria-hidden="true">
                {SPARKS.map((s, k) => (
                  <span key={k} className="sx-spark" style={{ '--a': `${s.a}deg`, '--d': `${s.d}px`, '--s': `${s.s}px`, '--t': `${s.t}s`, '--w': `${s.w}s` }} />
                ))}
              </div>
            </div>

            <div className="mt-7 font-display font-extrabold leading-none">
              <span className="sx-name block whitespace-nowrap text-[2.5rem] tracking-[0.1em] text-white sm:mr-6 sm:inline sm:text-7xl sm:tracking-[0.14em]" aria-hidden="true">{letters('BETHEL', 0)}</span>
              <span className="sx-name sx-name-2 mt-1 block whitespace-nowrap text-[2.5rem] tracking-[0.1em] text-accent-500 sm:mt-0 sm:inline sm:text-7xl sm:tracking-[0.14em]" aria-hidden="true">{letters('HOMES', 6)}</span>
            </div>
            <p className="sx-tag mt-4 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-white/75 sm:text-base">A Home Changes Everything</p>
          </div>
        </div>

        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5 sm:p-8">
          <span className="sx-fadein font-display text-xs font-bold uppercase tracking-[0.3em] text-white/60 sm:text-sm">Since 2005</span>
        </div>
      </div>
    </div>
  );
}
