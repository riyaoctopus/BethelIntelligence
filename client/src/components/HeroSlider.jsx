import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Sun, Building2 } from 'lucide-react';
import { useContent } from '../context/ContentContext.jsx';
import CountUp from './CountUp.jsx';
import ClothBanner from './ClothBanner.jsx';
import HeroDeco from './HeroDeco.jsx';

const pick = (s) => s.mobile || s.src;
const ARCHES = [
  { src: '/images/new-launch/prestige-greenbrook/hero.webp', label: 'Apartments', to: '/new-launch-properties' },
  { src: '/images/new-launch/sumadhura-panorama/hero.webp', label: 'Villas', to: '/property' },
  { src: '/images/new-launch/arvind-the-park/hero.webp', label: 'Plots', to: '/property' },
];
// Letters rise one by one from behind a mask (words never break across lines).
function Letters({ text, from = 0, tone = '' }) {
  let n = 0;
  return (
    <span className="inline-block">
      {text.split(' ').map((w, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap">
          {[...w].map((ch, k) => (
            <span key={k} className="inline-block overflow-hidden align-bottom -mb-[0.2em]">
              <span className={'hero-word inline-block pb-[0.2em] ' + tone} style={{ animationDelay: (0.3 + (from + n++) * 0.05) + 's' }}>{ch}</span>
            </span>
          ))}
          {'\u00A0'}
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
            className={`absolute inset-0 h-full w-full object-cover blur-[3px] transition-opacity duration-[1800ms] ${k === i ? 'opacity-65 ' + (k % 2 ? 'hero-kb-b' : 'hero-kb-a') : 'opacity-0'}`}
          />
        ))}
      </div>
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_90%_60%_at_50%_108%,rgb(37_99_235/0.75),rgb(29_58_138/0.35)_45%,transparent_75%),linear-gradient(180deg,rgb(5_7_13/0.9)_0%,rgb(5_7_13/0.55)_55%,rgb(5_7_13/0.25)_100%)]" aria-hidden="true" />
      <span className="hero-orb absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" aria-hidden="true" />
      <span className="hero-orb hero-orb-2 absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" aria-hidden="true" />
      <span className="hero-bokeh absolute inset-0 -z-10" aria-hidden="true" />

      <div className="container-x relative grid w-full items-center gap-6 pb-14 pt-8 sm:gap-8 sm:pb-24 sm:pt-16 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-stretch lg:gap-0 lg:pb-[calc(3.5rem+1.5vh)] lg:pt-[calc(2.5rem+3vh)]">
        {/* Waving cloth showing all three banners (main one first and longest) */}
        <div className="relative order-last lg:-my-[3vh] lg:-ml-[3%] lg:-mr-5">
          <HeroDeco />
          <ClothBanner onImage={setI} images={[{ ...main, src: main.mobile || main.src, fit: 'contain', dwell: 8000 }, ...others.map((o) => ({ ...o, src: o.mobile || o.src, fit: o.overlay ? 'cover' : 'contain', dwell: 4000 }))]} className="hero-frame-in relative z-10 mx-auto w-full max-w-md sm:max-w-xl lg:ml-auto lg:mr-0 lg:max-w-[min(54rem,calc((100dvh-8rem)*1.45))]" />
          {/* three arch "doorways" sit in the empty space under the hanging cloth */}
          <div className="relative z-20 mx-auto -mt-2 hidden w-full max-w-md grid-cols-3 sm:grid items-end gap-3 sm:max-w-xl lg:ml-auto lg:mr-0 lg:-mt-[8%] lg:max-w-[min(54rem,calc((100dvh-8rem)*1.45))] lg:gap-4 lg:px-[10%]">
            {ARCHES.map((a, k) => (
              <Link key={a.label} to={a.to} className={'hero-pop group relative aspect-[3/3.5] overflow-hidden rounded-t-[999px] rounded-b-xl border-[3px] border-white/35 shadow-2xl shadow-black/50 ' + (k === 1 ? '-translate-y-3' : '')} style={{ animationDelay: `${1.6 + k * 0.15}s` }}>
                <img src={a.src} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-8 text-center text-[0.6rem] font-bold uppercase tracking-widest sm:text-[0.68rem]">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Copy */}
        <div className="relative z-30 lg:flex lg:flex-col lg:justify-between lg:pr-4">
          <p className="hero-rise inline-flex w-fit items-center gap-3 self-start rounded-full border border-accent-400/40 bg-gradient-to-r from-accent-500/25 to-brand-500/30 py-1.5 pl-1.5 pr-6 text-[0.7rem] font-bold uppercase tracking-[0.2em] text-white backdrop-blur sm:text-xs" style={{ animationDelay: '0.1s' }}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-400 to-accent-600 shadow-lg shadow-accent-600/40"><Sun size={15} className="hero-spin" aria-hidden="true" /></span>
            <span className="leading-none">Bethel Associates</span> <span className="h-3.5 w-px bg-white/40" aria-hidden="true" /> <span className="leading-none">Since 2005</span>
          </p>

          <div className="relative mt-7 sm:mt-9 lg:mt-[3vh]">
            <h1 className="hero-title leading-[1.04] [filter:drop-shadow(0_10px_22px_rgb(0_0_0/0.5))] lg:leading-[1]">
              <span className="block text-[1.7rem] font-[600] tracking-[0.01em] text-white sm:text-[2.3rem] lg:whitespace-nowrap lg:text-[min(2.9vw,2.8rem,6.4vh)]">
                <Letters text="Open the door to your" />
              </span>
              <span className="mt-1 block text-[3.2rem] font-[900] leading-[1] tracking-[-0.01em] sm:text-[5rem] lg:whitespace-nowrap lg:text-[min(4.7vw,5rem,11.5vh)]"><Letters text="dream home" from={21} tone="hero-gold" /></span>
              <span className="mt-2 flex items-center gap-3 text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-white/80 sm:text-sm lg:text-[min(1.1rem,2.5vh)] lg:font-extrabold">
                <span className="h-[3px] w-10 shrink-0 rounded-full bg-gradient-to-r from-accent-500 to-accent-300" aria-hidden="true" />Kammanahalli, Bengaluru
              </span>
            </h1>
          </div>

          <p className="hero-rise mt-5 max-w-md border-l-4 border-accent-500 py-0.5 pl-3.5 text-[0.95rem] leading-[1.6] text-white/90 sm:mt-9 sm:max-w-lg sm:text-lg lg:mt-[3.2vh] lg:max-w-[34rem] lg:text-[min(1.4rem,3vh)] lg:font-medium" style={{ animationDelay: '1.5s' }}>
            Plots, houses, apartments and the latest new launches, with <b className="font-bold text-accent-400">home loans, construction and interiors</b> under one roof.
          </p>

          <ul className="hero-rise mt-5 hidden flex-wrap gap-2 sm:flex lg:mt-[2vh]" style={{ animationDelay: '1.6s' }} aria-label="What we offer">
            {['Plots', 'Villas', 'Apartments', 'New Launches', 'Home Loans', 'Construction', 'Interiors'].map((t) => (
              <li key={t} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[0.68rem] font-semibold tracking-wide text-white/90 backdrop-blur sm:text-xs lg:text-[min(0.95rem,2.3vh)] lg:font-bold">{t}</li>
            ))}
          </ul>

          <div className="hero-rise mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:flex-wrap sm:gap-4 lg:mt-[2.6vh] lg:flex-nowrap lg:gap-2.5 xl:gap-3" style={{ animationDelay: '1.7s' }}>
            <Link to="/new-launch-properties" className="btn-accent hero-shine group justify-center whitespace-nowrap lg:!px-5 lg:!py-3 lg:!text-sm xl:!px-7 xl:!py-3.5 xl:!text-base">
              <Sparkles size={16} aria-hidden="true" /> New Launches <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link to="/property" className="btn-outline justify-center whitespace-nowrap lg:!px-5 lg:!py-3 lg:!text-sm xl:!px-7 xl:!py-3.5 xl:!text-base"><Building2 size={16} aria-hidden="true" /> Properties</Link>
          </div>

          {stats.length > 0 && (
            <ul className="mt-6 flex max-w-lg items-stretch divide-x divide-white/15 rounded-2xl border border-white/15 bg-white/[0.07] py-3 backdrop-blur-md sm:mt-10 lg:mt-[2.8vh] lg:max-w-[34rem] lg:py-[1.2vh]">
              {stats.map((s, k) => (
                <li key={s.label} className="hero-pop min-w-0 flex-1 px-3 sm:px-4" style={{ animationDelay: `${1.9 + k * 0.15}s` }}>
                  <p className="font-display text-xl font-extrabold leading-none text-accent-400 sm:text-2xl"><CountUp value={s.value} /></p>
                  <p className="mt-1 text-[0.66rem] font-medium leading-tight text-white/80 sm:text-xs">{s.label}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
