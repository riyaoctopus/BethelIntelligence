import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Sun } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import CountUp from './CountUp.jsx';
import ClothBanner from './ClothBanner.jsx';
import HeroDeco from './HeroDeco.jsx';

const pick = (s) => s.mobile || s.src;
// Letters rise one by one from behind a mask.
function Letters({ text, from = 0, tone = '' }) {
  return (
    <span className="inline-block whitespace-nowrap">
      {[...text].map((ch, k) => (
        <span key={k} className="inline-block overflow-hidden align-bottom -mb-[0.2em]">
          <span className={'hero-word inline-block pb-[0.2em] ' + tone} style={{ animationDelay: (0.3 + (from + k) * 0.05) + 's' }}>{ch === ' ' ? '\u00A0' : ch}</span>
        </span>
      ))}
    </span>
  );
}

// Home hero: headline, copy and stats are layered over / around the main "Bethel Associates" banner, which
// stays fully visible in a tilting frame. The other banners swap inside floating cards and the backdrop.
export default function HeroSlider({ slides }) {
  const { home } = useContent();
  const stats = home?.dream?.stats || [];
  const main = slides.find((x) => /real-estate-banner/.test(x.src)) || slides[0];
  const others = slides.filter((x) => x !== main);
  const all = [main, ...others];
  const [i, setI] = useState(0);

  return (
    <section className="hero relative isolate overflow-hidden bg-[#05070d] text-white lg:flex lg:min-h-[calc(100dvh-5.7rem)] lg:items-center" aria-label="Featured banner">
      {/* Backdrop: near-black with a blue glow; photos fade in step with the cloth's image changes */}
      <div className="absolute inset-0 -z-30 bg-[#05070d]" aria-hidden="true">
        {all.map((s, k) => (
          <img
            key={s.src}
            src={pick(s)}
            alt=""
            loading={k === 0 ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover blur-[3px] transition-opacity duration-[1800ms] ${k === i ? 'opacity-45 ' + (k % 2 ? 'hero-kb-b' : 'hero-kb-a') : 'opacity-0'}`}
          />
        ))}
      </div>
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_90%_60%_at_50%_108%,rgb(37_99_235/0.75),rgb(29_58_138/0.35)_45%,transparent_75%),linear-gradient(180deg,rgb(5_7_13/0.9)_0%,rgb(5_7_13/0.55)_55%,rgb(5_7_13/0.25)_100%)]" aria-hidden="true" />
      <span className="hero-orb absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
      <span className="hero-orb hero-orb-2 absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" aria-hidden="true" />
      <span className="hero-bokeh absolute inset-0 -z-10" aria-hidden="true" />

      <div className="container-x relative grid w-full items-center gap-8 pb-20 pt-12 sm:pb-24 sm:pt-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-0 lg:pb-[calc(3.5rem+1.5vh)] lg:pt-[calc(2.75rem+1vh)]">
        {/* Waving cloth showing all three banners (main one first and longest) */}
        <div className="relative order-first lg:order-last lg:-my-[8vh]">
          <HeroDeco />
          <ClothBanner onImage={setI} images={[{ ...main, src: main.mobile || main.src, fit: 'contain', dwell: 8000 }, ...others.map((o) => ({ ...o, src: o.mobile || o.src, fit: o.overlay ? 'cover' : 'contain', dwell: 4000 }))]} className="hero-frame-in relative z-10 mx-auto w-full max-w-md sm:max-w-xl lg:ml-auto lg:mr-0 lg:max-w-[min(48rem,calc((100dvh-8rem)*1.5))]" />
        </div>

        {/* Copy (overlaps the frame on desktop) */}
        <div className="relative z-30 lg:pr-4">
          <p className="hero-rise inline-flex items-center gap-3 rounded-full border border-accent-400/40 bg-gradient-to-r from-accent-500/25 to-brand-500/30 py-1.5 pl-1.5 pr-5 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-white backdrop-blur sm:text-xs" style={{ animationDelay: '0.1s' }}>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-accent-400 to-accent-600 shadow-lg shadow-accent-600/40"><Sun size={15} className="hero-spin" aria-hidden="true" /></span>
            Bethel Associates <span className="h-3 w-px bg-white/40" aria-hidden="true" /> Since 2005
          </p>

          <div className="relative mt-6 lg:mt-[2vh]">
            <h1 className="font-display font-extrabold leading-[0.98] tracking-tight [filter:drop-shadow(0_8px_18px_rgb(0_0_0/0.45))]">
              <span className="block text-[2.4rem] text-white/95 sm:text-5xl lg:text-[min(3.1rem,6vh)] xl:text-[min(3.75rem,6.4vh)]"><Letters text="A Home" /></span>{' '}
              <span className="block text-[3.7rem] sm:text-[5.3rem] lg:text-[min(5rem,10.5vh)] xl:text-[min(6.4rem,11.5vh)]"><Letters text="Changes" from={6} tone="hero-gold" /></span>{' '}
              <span className="relative block text-[2.7rem] text-white sm:text-[3.9rem] lg:text-[min(3.7rem,7.5vh)] xl:text-[min(4.7rem,8.6vh)]">
                <Letters text="Everything" from={13} />
                <svg viewBox="0 0 300 16" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3.5 w-[78%] overflow-visible" aria-hidden="true">
                  <path className="hero-draw" d="M3 11 C 70 2, 170 2, 297 9" fill="none" stroke="#f28c28" strokeWidth="5" strokeLinecap="round" />
                  <path className="hero-draw hero-draw-2" d="M40 14 C 110 8, 190 8, 250 13" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
          </div>

          <p className="hero-rise mt-9 max-w-md border-l-4 border-accent-500 pl-4 text-base leading-relaxed text-white/90 sm:text-lg lg:mt-[calc(3vh+0.6rem)] lg:text-[min(1.125rem,2.2vh)]" style={{ animationDelay: '1.5s' }}>
            We strive to offer our customers the <b className="font-bold text-accent-400">RIGHT PLACE</b> at the <b className="font-bold text-accent-400">RIGHT VALUE</b>, from the best available options.
          </p>

          <div className="hero-rise mt-7 flex flex-wrap gap-3 lg:flex-nowrap lg:gap-2.5 xl:gap-3 lg:mt-[2.6vh]" style={{ animationDelay: '1.7s' }}>
            <Link to="/new-launch-properties" className="btn-accent hero-shine group lg:!px-4 lg:!py-2.5 lg:!text-xs xl:!px-6 xl:!py-3 xl:!text-sm">
              <Sparkles size={16} aria-hidden="true" /> New Launch Properties <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link to="/contact-us" className="btn-outline lg:!px-4 lg:!py-2.5 lg:!text-xs xl:!px-6 xl:!py-3 xl:!text-sm">Contact Us</Link>
          </div>

          {stats.length > 0 && (
            <ul className="mt-8 grid max-w-md grid-cols-3 gap-3 lg:mt-[2.8vh]">
              {stats.map((s, k) => (
                <li key={s.label} className="hero-pop rounded-xl border border-white/20 bg-white/10 px-3 py-3 backdrop-blur-md lg:py-[1.2vh]" style={{ animationDelay: `${1.9 + k * 0.15}s` }}>
                  <p className="font-display text-2xl font-extrabold text-accent-400"><CountUp value={s.value} /></p>
                  <p className="mt-0.5 text-[0.68rem] font-medium leading-tight text-white/80 sm:text-xs">{s.label}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
