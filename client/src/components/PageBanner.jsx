import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

// Page title banner: a slow cross-fading photo slideshow behind the title and breadcrumbs, with a blue wash,
// soft orange glow, concentric sun rings and a wave that melts into the page below (set waveColor to match it).
export default function PageBanner({ title, subtitle, crumbs = [], slides = [], waveColor = '#ffffff' }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section className="relative isolate -mb-px overflow-hidden bg-brand-900">
      {slides.map((src, n) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          loading={n === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-1000 ${n === i ? 'animate-kenburns opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div className="banner-ov absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgb(8_18_48/0.95)_0%,rgb(20_38_96/0.86)_48%,rgb(43_76_155/0.55)_100%)]" aria-hidden="true" />
      <span className="hero-orb absolute -left-20 bottom-0 -z-10 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl" aria-hidden="true" />
      <span className="hero-orb hero-orb-2 absolute -right-16 -top-16 -z-10 h-80 w-80 rounded-full bg-sky-400/25 blur-3xl" aria-hidden="true" />
      <span className="hero-dots absolute right-8 top-6 -z-10 hidden h-24 w-40 sm:block" aria-hidden="true" />
      {/* sun rings */}
      <div className="pointer-events-none absolute -right-28 top-1/2 -z-10 hidden h-[30rem] w-[30rem] -translate-y-1/2 sm:block" aria-hidden="true">
        <span className="absolute inset-0 rounded-full border border-white/10" />
        <span className="absolute inset-12 rounded-full border border-white/15" />
        <span className="absolute inset-24 rounded-full border-2 border-dashed border-accent-400/40" />
        <span className="absolute inset-40 rounded-full bg-gradient-to-br from-accent-400/30 to-transparent blur-sm" />
      </div>

      <div className="container-x pb-20 pt-14 sm:pb-24 sm:pt-18 lg:pb-28 lg:pt-20">
        <nav aria-label="Breadcrumb" className="animate-fade-up">
          <ol className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm text-white/85 backdrop-blur">
            <li><Link to="/" className="inline-flex items-center gap-1 hover:text-accent-400"><Home size={14} aria-hidden="true" />Home</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5"><ChevronRight size={14} aria-hidden="true" />{c.to ? <Link to={c.to} className="hover:text-accent-400">{c.label}</Link> : <span aria-current="page" className="font-semibold text-accent-400">{c.label}</span>}</li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-5 max-w-4xl animate-fade-up font-display text-[1.9rem] font-extrabold leading-tight text-white [animation-delay:120ms] [text-shadow:0_6px_24px_rgb(0_0_0/0.45)] sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl animate-fade-up text-lg text-white/85 [animation-delay:220ms]">{subtitle}</p>}
        <span className="mt-6 flex animate-fade-up items-center gap-1.5 [animation-delay:320ms]"><span className="h-1.5 w-20 rounded-full bg-accent-500" /><span className="h-1.5 w-6 rounded-full bg-sky-400" /><span className="h-1.5 w-2 rounded-full bg-white/60" /></span>
      </div>

      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-[-2px] h-8 w-full sm:h-12" aria-hidden="true">
        <path d="M0 38 C 220 4 460 62 720 32 S 1180 4 1440 34 L1440 60 L0 60 Z" fill={waveColor} />
      </svg>
    </section>
  );
}
