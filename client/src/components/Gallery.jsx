import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from 'lucide-react';
import Lightbox from './Lightbox.jsx';
import Reveal from './Reveal.jsx';

const DELAY = 5000;

// Showcase gallery: a large cinematic stage (cross-fade + slow zoom, auto-advancing with a progress bar) above a
// thumbnail filmstrip. Click the stage to open the full-screen viewer. Pauses on hover, while the viewer is open,
// and when the visitor prefers reduced motion.
export default function Gallery({ images, alt = 'Gallery photo' }) {
  const list = images.map((src, k) => ({ src, alt: `${alt} ${k + 1}` }));
  const n = list.length;
  const [cur, setCur] = useState(0);
  const [viewer, setViewer] = useState(null);
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const strip = useRef(null);
  const touch = useRef(null);
  const running = !paused && !hover && viewer == null && n > 1;

  useEffect(() => {
    if (!running) return undefined;
    const t = setTimeout(() => setCur((c) => (c + 1) % n), DELAY);
    return () => clearTimeout(t);
  }, [running, cur, n]);

  // keep the active thumbnail in view (scroll the strip only, never the page)
  useEffect(() => {
    const box = strip.current;
    const el = box?.children[cur];
    if (box && el) box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.clientWidth) / 2, behavior: 'smooth' });
  }, [cur]);

  const go = (d) => setCur((c) => (c + d + n) % n);
  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  };

  return (
    <Reveal>
      <div className="mx-auto max-w-6xl">
        <div
          className="group relative overflow-hidden rounded-[1.5rem] bg-brand-900 shadow-2xl shadow-brand-900/30 ring-1 ring-brand-900/10 sm:rounded-[2rem]"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touch.current == null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            touch.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
          onKeyDown={onKey}
          role="group"
          aria-roledescription="carousel"
          aria-label={`${alt} showcase`}
        >
          <div className="relative aspect-[4/3] w-full sm:aspect-[16/9]">
            {list.map((im, k) => (
              <div key={im.src} className={`absolute inset-0 transition-opacity duration-[900ms] ease-in-out ${k === cur ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={k !== cur}>
                {/* soft blurred backdrop so photos of any shape fill the stage */}
                <img src={im.src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-2xl" loading="lazy" />
                <img
                  src={im.src}
                  alt={im.alt}
                  loading={k === 0 ? 'eager' : 'lazy'}
                  className={`relative h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${k === cur ? 'scale-110' : 'scale-100'}`}
                />
              </div>
            ))}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-900/70 via-transparent to-brand-900/20" aria-hidden="true" />

            <button type="button" onClick={() => setViewer(cur)} aria-label="Open photo full screen" className="absolute inset-0 cursor-zoom-in focus-visible:outline-none" />

            {/* top row */}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between sm:inset-x-5 sm:top-5">
              <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 font-display text-xs font-bold text-white backdrop-blur-md sm:text-sm">
                <span className="text-accent-400">{String(cur + 1).padStart(2, '0')}</span><span className="mx-1 text-white/50">/</span>{String(n).padStart(2, '0')}
              </span>
              <span className="pointer-events-auto flex gap-2">
                {n > 1 && (
                  <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-accent-500 sm:h-10 sm:w-10">
                    {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
                  </button>
                )}
                <button type="button" onClick={() => setViewer(cur)} aria-label="View full screen" className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-accent-500 sm:h-10 sm:w-10"><Expand size={15} aria-hidden="true" /></button>
              </span>
            </div>

            {n > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-accent-500 sm:left-5 sm:h-12 sm:w-12 sm:opacity-0 sm:group-hover:opacity-100"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-accent-500 sm:right-5 sm:h-12 sm:w-12 sm:opacity-0 sm:group-hover:opacity-100"><ChevronRight aria-hidden="true" /></button>
              </>
            )}

            {/* autoplay progress */}
            {n > 1 && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/20" aria-hidden="true">
                <span key={`${cur}-${running}`} className="block h-full origin-left bg-gradient-to-r from-accent-500 to-amber-300" style={running ? { animation: `gal-progress ${DELAY}ms linear forwards` } : { transform: 'scaleX(0)' }} />
              </span>
            )}
          </div>
        </div>

        {/* filmstrip */}
        {n > 1 && (
          <div ref={strip} className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-1 py-2 sm:mt-4 sm:gap-3" role="tablist" aria-label="Choose photo">
            {list.map((im, k) => (
              <button
                key={im.src}
                type="button"
                role="tab"
                aria-selected={k === cur}
                aria-label={`Show photo ${k + 1}`}
                onClick={() => setCur(k)}
                className={`relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl transition duration-300 sm:w-28 lg:w-32 ${k === cur ? 'scale-105 ring-[3px] ring-accent-500 ring-offset-2 shadow-lg shadow-accent-500/30' : 'opacity-60 hover:opacity-100'}`}
              >
                <img src={im.src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
      <Lightbox images={list} index={viewer} onChange={setViewer} />
    </Reveal>
  );
}
